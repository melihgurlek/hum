//! The signed-in YouTube Music account, used only for likes and playlists. Search and playback
//! stay on the anonymous client, so a lapsed session never stops music.

use std::path::{Path, PathBuf};
use std::sync::{Arc, RwLock};
use std::time::{Duration, SystemTime};

use anyhow::{Context, Result, bail};
use serde::Serialize;
use tokio::sync::watch;
use ytmusic::YtMusic;

#[derive(Clone, Debug, Serialize)]
pub struct Profile {
    pub name: String,
    pub email: Option<String>,
    pub photo: Option<String>,
}

/// How often the session's cookies are rotated.
pub const ROTATE_EVERY: Duration = Duration::from_secs(10 * 60);

/// Due when never rotated, when the interval has passed, or when the clock went backwards.
fn rotation_due(last: Option<SystemTime>, now: SystemTime) -> bool {
    last.is_none_or(|t| now.duration_since(t).map_or(true, |age| age >= ROTATE_EVERY))
}

pub struct Account {
    dir: PathBuf,
    signed_in: RwLock<Option<Signed>>,
    /// Google ended the session: signed in here, but YouTube Music answers as if to a guest.
    expired: watch::Sender<bool>,
}

#[derive(Clone)]
struct Signed {
    ytm: Arc<YtMusic>,
    profile: Option<Profile>,
}

/// Signed-in requests are authorized from SAPISID.
pub fn has_session(cookie_header: &str) -> bool {
    cookie_header
        .split(';')
        .filter_map(|p| p.trim().split_once('='))
        .any(|(name, _)| name == "SAPISID" || name == "__Secure-3PAPISID")
}

impl Account {
    pub fn open(dir: PathBuf) -> Self {
        let signed_in = std::fs::read_to_string(dir.join("cookies.txt"))
            .ok()
            .filter(|seed| has_session(seed))
            .map(|seed| Signed { ytm: Arc::new(client(&dir, &seed)), profile: None });
        Account { dir, signed_in: RwLock::new(signed_in), expired: watch::Sender::new(false) }
    }

    pub fn is_signed_in(&self) -> bool {
        self.signed_in.read().unwrap().is_some()
    }

    pub fn client(&self) -> Option<Arc<YtMusic>> {
        self.signed_in.read().unwrap().as_ref().map(|s| s.ytm.clone())
    }

    /// `cookie_header` is from music.youtube.com; saved only if the account answers.
    pub async fn sign_in(&self, cookie_header: &str) -> Result<Profile> {
        if !has_session(cookie_header) {
            bail!("no Google session in the cookies");
        }
        // A store left from an earlier account would replace the new cookies.
        let _ = std::fs::remove_file(self.dir.join("cookies.json"));
        let ytm = Arc::new(client(&self.dir, cookie_header));
        let profile = to_profile(ytm.profile().await.context("YouTube Music didn't accept the sign-in")?);
        std::fs::create_dir_all(&self.dir).ok();
        write_private(&self.dir.join("cookies.txt"), cookie_header.as_bytes())?;
        // Google answers a rotation with fresh cookies, which writes cookies.json.
        if let Err(e) = ytm.rotate_cookies().await {
            log::debug!("account: rotation right after sign-in: {e:#}");
        }
        let _ = write_private(&self.dir.join("rotated"), b"");
        let _ = write_private(&self.dir.join("renewed"), b"");
        *self.signed_in.write().unwrap() = Some(Signed { ytm, profile: Some(profile.clone()) });
        self.set_expired(false);
        log::info!("account: signed in");
        Ok(profile)
    }

    pub fn sign_out(&self) {
        *self.signed_in.write().unwrap() = None;
        for f in ["cookies.txt", "cookies.json"] {
            let _ = std::fs::remove_file(self.dir.join(f));
        }
        self.set_expired(false);
        log::info!("account: signed out");
    }

    pub async fn profile(&self) -> Result<Option<Profile>> {
        let Some(signed) = self.signed_in.read().unwrap().clone() else { return Ok(None) };
        if let Some(p) = signed.profile {
            return Ok(Some(p));
        }
        let p = to_profile(signed.ytm.profile().await?);
        if let Some(s) = self.signed_in.write().unwrap().as_mut()
            && Arc::ptr_eq(&s.ytm, &signed.ytm)
        {
            s.profile = Some(p.clone());
        }
        Ok(Some(p))
    }

    /// True while Google no longer accepts the sign-in; watch it for changes.
    pub fn expired(&self) -> watch::Receiver<bool> {
        self.expired.subscribe()
    }

    fn set_expired(&self, now: bool) {
        self.expired.send_if_modified(|was| std::mem::replace(was, now) != now);
    }

    /// Asks YouTube Music whether the sign-in still counts, after something failed that an ended
    /// session would explain. Any other failure (no network) leaves the answer as it was.
    pub async fn check(&self) -> bool {
        let Some(ytm) = self.client() else { return false };
        let expired = match ytm.profile().await {
            Ok(_) => false,
            Err(e) if session_ended(&format!("{e:#}")) => true,
            Err(e) => {
                log::debug!("account: cannot check the sign-in: {e:#}");
                return *self.expired.borrow();
            }
        };
        // A new sign-in while this one was being checked has its own answer.
        if self.client().is_some_and(|now| Arc::ptr_eq(&now, &ytm)) {
            if expired && !*self.expired.borrow() {
                log::warn!("account: the sign-in expired; cookies last renewed {}", self.last_renewed());
            }
            self.set_expired(expired);
        }
        *self.expired.borrow()
    }

    /// For the log: how long the session went without a renewal before it ended.
    fn last_renewed(&self) -> String {
        match std::fs::metadata(self.dir.join("renewed")).and_then(|m| m.modified()) {
            Ok(t) => format!("{} min ago", t.elapsed().unwrap_or_default().as_secs() / 60),
            Err(_) => "at an unknown time".into(),
        }
    }

    /// Google stops accepting a session nobody rotates, as an open tab would. At most once per
    /// [`ROTATE_EVERY`], across restarts too: rotating on every launch got 429s from Google when
    /// the app restarted every minute. A failed attempt waits the same interval.
    pub async fn rotate(&self) {
        let Some(ytm) = self.client() else { return };
        let marker = self.dir.join("rotated");
        let last = std::fs::metadata(&marker).and_then(|m| m.modified()).ok();
        if !rotation_due(last, SystemTime::now()) {
            log::debug!("account: rotated recently, skipping");
            return;
        }
        let _ = write_private(&marker, b"");
        match ytm.rotate_cookies().await {
            Ok(()) => {
                let _ = write_private(&self.dir.join("renewed"), b"");
                log::debug!("account: cookies rotated");
                if *self.expired.borrow() {
                    self.check().await;
                }
            }
            Err(e) => {
                log::warn!("account: cookie rotation: {e:#}");
                self.check().await;
            }
        }
    }
}

/// The account menu came back without an account, which is how YouTube Music answers a guest.
fn session_ended(error: &str) -> bool {
    error.contains("no active account") || error.contains("401 Unauthorized")
}

fn client(dir: &Path, seed: &str) -> YtMusic {
    YtMusic::with_cookies(seed).persist_cookies(dir.join("cookies.json"))
}

fn to_profile(p: ytmusic::Profile) -> Profile {
    let photo = p.thumbnails.iter().max_by_key(|t| t.width).map(|t| t.url.clone());
    Profile { name: p.name, email: p.email, photo }
}

fn write_private(path: &Path, body: &[u8]) -> Result<()> {
    use std::io::Write as _;
    let mut options = std::fs::OpenOptions::new();
    options.write(true).create(true).truncate(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt as _;
        options.mode(0o600);
    }
    let mut f = options.open(path).with_context(|| format!("cannot write {}", path.display()))?;
    f.write_all(body)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn session_needs_sapisid() {
        assert!(has_session("SID=a; SAPISID=b/c; HSID=d"));
        assert!(has_session("__Secure-3PAPISID=x"));
        assert!(!has_session("VISITOR_INFO1_LIVE=abc; YSC=def"));
        assert!(!has_session(""));
    }

    #[test]
    fn only_a_guest_answer_ends_the_session() {
        assert!(session_ended("account menu has no active account"));
        assert!(!session_ended("cannot reach account/account_menu: connection refused"));
        assert!(!session_ended("account/account_menu failed with status 503 Service Unavailable"));
    }

    #[test]
    fn rotation_waits_its_interval() {
        let now = SystemTime::now();
        assert!(rotation_due(None, now));
        assert!(!rotation_due(Some(now - Duration::from_secs(60)), now));
        assert!(rotation_due(Some(now - ROTATE_EVERY), now));
        assert!(rotation_due(Some(now + Duration::from_secs(60)), now), "clock went backwards");
    }

    #[test]
    fn signed_out_without_a_seed() {
        let dir = std::env::temp_dir().join(format!("hum-account-test-{}", std::process::id()));
        let a = Account::open(dir.clone());
        assert!(!a.is_signed_in());
        let _ = std::fs::remove_dir_all(dir);
    }
}
