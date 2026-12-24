# hum roadmap

Updated in every PR. Newest done items at the top of each section.

## Done

| PR | What |
|---|---|
| #104 | hum says when Google ended the YouTube Music sign-in: a notice on Home and in Settings with Sign in again, and the log tells how long the cookies went without a renewal. The observe sandbox no longer copies the sign-in unless asked (`up --with-account`) |
| #103 | hum always opens on Home instead of the page it was closed on (closing it in Settings reopened Settings every time) |
| #102 | Song and album menus open from ⋮ (song rows, Now Playing, the album header) instead of +, as other apps do; the album page's top takes the cover's color |
| #101 | Copy link: a song's menu, and a link button on album and artist pages, copy its music.youtube.com link. A copy the system refuses now says so instead of "Copied" |
| #100 | `scripts/phone` talks to Melih's phone by serial, so an emulator another session runs doesn't make adb fail with "more than one device" |
| #99 | Phone shared with another agent session: `scripts/phone` takes a turn through `phone-lock` (~/.local/bin) per command; CLAUDE.md says to hold it around install-and-check rounds and build first |
| #98 | One radio control: the radio button left Now Playing, since with autoplay on it did what autoplay does. Autoplay is the one switch; Start radio in a song's menu fills Up next once (on the song playing, it keeps playing) |
| #97 | 0.1.1: queue actions (#95, #96) and the fixes since 0.1.0; the release checklist's update check now starts at 0.1.1 |
| #96 | Queue, the rest: Save the queue as a playlist (button by the Up next tab), and swipe a song right in any list to add it to the queue on the phone (not in Home's sideways shelves) |
| #95 | Queue actions: Play next and Add to queue in every song menu (an album's + or a right-click on an album card queues the whole album); Up next songs can be dragged by a grip to move them and removed with × on desktop or a swipe left on the phone. Add to queue lines songs up after the current one and those queued before, ahead of radio |
| #94 | Feature survey (`docs/FEATURE-SURVEY.md`): what Spotify, Apple Music, YouTube Music and about 25 open-source clients have, demand from GitHub 👍 and r/YoutubeMusic, each feature marked against hum. Next is reordered from it |
| #92 | ytmusic-rs back on upstream (sonorahq main merged into the fork, no force-push). Upstream's #21 fixes #91's stalled deciphering better; fork-only: QuickJS on Android, URL check past the first MB |
| #91 | Songs YouTube refuses to the guest client play again: the deciphering solver is updated (yt-dlp/ejs 0.9.0) and a failed build is remembered for 10 minutes, instead of ~14 s and 230 MB per fallback |
| #90 | Escape closes one layer at a time; plays of songs YouTube sent without a length keep the length mpv reported, so lists stop showing `–:––` |
| #89 | A song listed twice under one video id no longer freezes the album page, breaks Up next, or makes unshuffle replay songs |
| #88 | Observe kit: `scripts/observe/hd.mjs` drives a sandboxed desktop hum while three observer agents (newcomer, power user, skeptic) critique it |
| #87 | Home: two shelves with the same title no longer throw `each_key_duplicate` |
| #86 | Sign-in reads cookies when YouTube's page starts loading, not after it finishes: the Windows peak was a 500 MB WebView2 process for music.youtube.com |
| #84–#85 | Update notice: once a day hum asks GitHub for the latest release; a banner and a Settings › Help row open the right file per platform. A 404 (no release yet) means up to date |
| #83 | Windows CI builds the installer only for tags (~3 of ~13.6 min per main push) |
| #82 | v0.1.0 test fixes: Android sign-in stays in the app's page, a tapped song plays alone with autoplay songs labelled in Up next, touch feedback, Linux install |
| #81 | `docs/RELEASE-CHECKLIST.md`: what to check by hand on each platform before publishing a draft release |
| #80 | Settings › Help › Report a problem opens a prefilled GitHub issue with the log's warnings; panics go to the log; `scripts/downloads.sh` |
| #79 | This roadmap through #78 and v0.1.0 |
| v0.1.0 | First release (2026-12-02): Android APK signed with a release key, Windows installer built by CI from the tag, Fedora RPM. A `v*` tag builds the installer and attaches it to a draft release; the APK and RPM are added by hand |
| #78 | Windows smoke test waits up to 90 s for the engine's first log line instead of a fixed 25 s; the fixed wait failed twice with hum up and no log yet |
| #77 | README: measurements without naming other apps, the stale "under 3 % with the screen off" claim (offload era) replaced, downloads from Releases. Fedora RPM depends on `mpv-libs` |
| #76 | Skipping fast pauses the old song: while each skip's stream lookup was cancelled by the next, the song from before the skips played on under every new title and cover |
| #75 | Phone: hum reopens on the tab it was left on with no back history, so Back left the app; now Back goes Home first, and Back on Home sends hum to the background |
| #74 | Radio plays in YouTube's order, minus blocked artists, songs skipped early in 14 days and songs heard in 2 hours; the taste ranking had pulled favorites up from deep in the list. Quick picks keep the ranking |
| #73 | Android: audio offload off. Streamed songs took ~2.5 s to sound with it, ~0.4 s without; screen-off CPU 4.4 % → 54.6 % of a core |
| #72 | Search: tapping it again goes to the top with the field focused; recent searches stay put when played |
| #71 | Phone: watch controls work (Media3 accepts every controller), swiping hum away stops the music, Now Playing cover stays put |
| #70 | Home: Your artists, and your YouTube Music shelves below |
| #69 | Artist Play plays all their songs (the ~150-song artist playlist); radio waits for an album's end; fast skipping no longer jumps back to an earlier song |
| #68 | Up next keeps its place when you tap a song |
| #66–#67 | Sharper covers on Now Playing, album pages and the lock screen |
| #63–#65 | App icon: the wave, sized like other desktop icons |
| #60, #62 | README rewritten for going public; #51 added the GPL-3.0 license |
| #61 | Recently played shows a song once, not once per release |
| #59 | Playlists A to Z; CLAUDE.md for agents |
| #58 | Accent matches the cover's main color |
| #57 | Settings: clear listening history |
| #55–#56 | Desktop: the sidebar is the Library, no webview right-click menu, one set of controls under Now Playing |
| #53 | Saved queue kept by the engine, not the page |
| #52 | Home: dropped Keep going and Play all |
| #50, #54 | Android: no position updates while the page is hidden; memory measured with the WebView renderer counted |
| #49 | Android: saved songs, downloads, cache size setting |
| #48 | Android audio offload (later turned off in #73) |
| #47 | Android tap to sound ~1.15 s → ~0.5 s: 0.5 s start buffer, prefetch on touch-down |
| #46 | Phone layout, repeat and shuffle |
| #45 | Android spike, passed: hum runs on a Galaxy S23 FE with the Rust engine driving Media3 ExoPlayer in a foreground service; songs keep advancing with the app swiped away and the screen off. Against Metrolist and SimpMusic on the same phone: smallest APK (16 MB), fastest tap to sound (1.34 s vs 2.1 and 2.4), least memory and screen-off CPU (16.9 % vs 34.8 and 25.9) |
| #44 | Sleep timer (moon in the player bar): pause after 15, 30, 45 or 60 minutes or at the end of this song, fading out over the last 30 s (10 s at a song's end), then the volume goes back for next time. The button shows the minutes left |
| #43 | The queue and your place in it come back on launch, paused: the song, its cover color and the position. Nothing loads until you press play (no requests at launch); play resumes where you left off, and seeking first moves that spot |
| #42 | Even out loudness (Settings → Playback, on by default): songs mastered louder than YouTube's reference are turned down by the difference, as YouTube does (measured 2–7 dB on four songs); quieter ones are left alone. Loudness is saved per song, so cached replays play at the same level |
| #41 | A song that won't play says why: no connection, YouTube's bot check, age-restricted, not available (with YouTube's reason), or every stream refused, instead of the raw error chain. The toast has Copy details: hum version, OS, song link, quality and the full error, for a bug report |
| #40 | ytmusic-rs now comes from the fork (`melihgurlek/ytmusic-rs`). A stream link is checked at a byte past 1.2 MB as well as the first, side by side, so a link served at the start and refused later (as iOS links without a token are) falls through to the next client. Resolve time unchanged (median ~115 ms) |
| #39 | Radio: your taste now counts against your favorite artist, not the sum of all of them (it used to be ~5 % of the score); songs heard in the last 2 hours dropped, earlier ones pushed down by how recently (a lot for yesterday, half for a week ago) instead of dropping the last 6 hours; "Don't play this artist" in a song's right-click menu, undone in Settings. Radio continuations dropped: radio already re-seeds from the playing song |
| #38 | Home on a first launch: YouTube Music's own home page (the account's when signed in) until something is played; quick picks fuse up to four seeds' radios (latest plays, favorites, then account likes), so likes from the account fill Home at once |
| #33 | Song cache: a song played to the end without a seek is kept on disk (mpv records it as it plays, no extra data), up to 1 GB, oldest first. Replays start in ~20 ms instead of ~900 ms and use no data. Settings shows saved songs, with Clear |
| #32 | Settings → Playback: "Radio from my YouTube Music account" (off by default, shown when signed in). Measured: it replaces about half of each radio (13–30 of 50 shared with the anonymous one, which repeats itself 48–50 of 50) |
| #29 | Google sign-in (Settings), and likes and playlists synced both ways with the YouTube Music account: changes go up at once, the account's come down at startup and when Liked songs or a playlist opens. Search and playback stay anonymous |
| #28 | Every play button resolves its song while the pointer is on it, not just track rows: Home tiles and buttons, Play on album, artist and playlist pages, Up next, recent searches. A hovered click skips the 100–350 ms resolve (click→sound ~750 ms cold → ~400 ms) |
| #27 | Playing no longer costs a fifth of a CPU core: the progress bar steps once a second instead of gliding (a CSS transition restarted every second kept the webview drawing 60 fps), and the playing mark in lists is static. Linux webview 19 % → 1.8 % of a core while playing. Windows installer tested on a real machine: sound, covers, media keys work ([PERFORMANCE.md](PERFORMANCE.md)) |
| #25 | Windows build in GitHub Actions: NSIS installer (38 MB) with shinchiro's libmpv (version and SHA-256 recorded per build), smoke test on every relevant PR; first run green |
| #24 | Performance: idle player sleeps until needed (was 50 wakeups/s), search and quick-picks caches survive navigation, 20 s read-ahead, stripped release binary |
| #22 | A song played from search continues with its own radio, not the other search results |
| #21 | Now Playing fits the window: lyrics panel no longer runs under the player bar, cover shrinks in short windows |
| #20 | Player bar takes the cover tint while Now Playing is open; sidebar stays neutral |
| #19 | Design cleanup: equalizer marks the playing song (the white default accent hid it), search border quiet until focused; dropped Home greeting and fake mood chips, hint text, confirmation toasts and the timing stat; heading scale, three corner sizes, one filled button per screen |
| #18 | Search top result follows YouTube Music: an artist card ("justin") or album card ("radiohead ok computer"), else the first song. Recent searches are the songs, artists and albums you picked, one click to replay or open |
| #16 | Auto steps back up only when a recent download ran at 3x what High needs, and waits twice as long after each step-down (15, 30, 60, 120 min), so a borderline connection settles instead of stuttering every 15 minutes |
| #15 | Quality changes apply to the playing song at once (same spot); Back button stays in view while scrolling; History in the sidebar; recent searches; spacing fixes (row durations, Now Playing album line) |
| #14 | Auto quality reacts: after two stalls in two minutes it switches to Data saver (~50 kbps), reloading the current song at the same spot; back to High after 15 calm minutes. "Data used" (this month, in all) in Settings. Removed "Normal", which was the same stream as High |
| #13 | Play icon right on the first song after startup; search field text centered |
| #12 | Artist and album pages: top songs, albums, singles, the artist's own Radio (YouTube Music's Mix); artist names and albums are links everywhere (rows, player bar, Now Playing, search); Back button, Alt+Left and mouse back |
| #10 | Playlists: create from the sidebar or the add menu, inline rename, drag to reorder, remove, delete; add songs with the hover +, right-click, or from Now Playing |
| #8 | Now Playing background picks the cover's real color, not tinted black (Relapse was green) |
| #7 | Synced lyrics: LRCLIB, YouTube Music fallback, cached; click a line to seek |
| #6 | Neutral default accent: all color comes from the current cover |
| #5 | Listening history, likes, taste-ranked radio and quick picks, "Haven't played these in a while", reasons in Up next, Library (Liked songs, History) |
| #4 | Button labels centered on their capital letters (were ~1.5 px low) |
| #3 | Media keys and OS media controls (MPRIS on Linux, SMTC on Windows) |
| #2 | Fix unstyled UI after dev-server restarts |
| #1 | First playable app: search, play, radio autoplay, Now Playing tinted by cover, Settings, cover-art cache, Auto quality |
| — | Spike: rustypipe broken against YouTube (2026-11), switched to ytmusic-rs; click→sound ~460 ms cold, ~140 ms prefetched |

## Next

Status 2026-12-14: ordered by the feature survey (`docs/FEATURE-SURVEY.md`, ranked gaps and
evidence). Checks that are already running stay at the bottom.

1. **Cheap basics**: save album, follow artist, and "Don't use this playlist
   for recommendations" (for sleep and noise playlists; a 169-point r/YoutubeMusic comment).
2. **Spike: hide AI-generated music.** The loudest complaint in r/YoutubeMusic in 2026 (six
   threads at 85-170). Find what signal exists (YouTube's "altered or synthetic" label, channel
   metadata, a shared list) before designing anything.
3. **Videos in search**, as their own section under songs (covers, live sets, fan uploads that
   aren't on YouTube Music as songs). Count first how many of Melih's searches the songs results
   missed; under ~5 %, drop it.
4. **Gapless, then crossfade.** The official app has gapless but no crossfade. Measure what the
   engine change costs first: hum loads one song at a time.
5. **Playlist sort and search inside a playlist** (GitHub's biggest cluster, 290 👍), then the
   mini player / tray from Later (Reddit mini-player extensions at 109 and 101).
6. Ongoing checks:
   - Listen to the new radio for a week (#74). If it still drifts off theme, mock up radio
     steering ("more like this", "not this artist today") before writing engine code.
   - **Flatpak** for Linux beyond Fedora (GitHub 125 👍 across clients).
   - **Test on Windows** (WebView2) by hand: sign-in, account sync, the song cache. And the
     song cache anywhere: seeking or skipping mid-song must discard the recording.
7. Music memory (history as the product) waits: there's about a month of play history, so it
   would show little until a Google Takeout import exists.

## Later

- Send plays to the account's history, as an off-by-default setting (as Stash does). Code parked
  on `feat/play-history`: YouTube accepts the pings, but it couldn't be confirmed they count,
  since the test account's history has been paused since 2026-02. Paused history also means
  YouTube ignores listening for recommendations, so it only matters to people who keep it on.
- Offline mode: play saved songs with no connection (the cache is there since #33).
- Tray and mini player.
- Scrobbling (ListenBrainz, Last.fm), Discord status.
- Skip silence, equalizer; gapless before crossfade (crossfade is buggy in every client that has it).
- Cookie fallback for users whose IP gets YouTube's bot check (the guest VisionOS client fails there, SimpMusic #2861).
- Year in review from local history (SimpMusic's analytics are the template).
- Flatpak / COPR packaging.
- From the feature survey, by demand: playlist pins and folders; genres, moods and new-release
  alerts; lyrics translation and romanization; Android Auto and widgets; Cast (Chromecast,
  UPnP); downloads exported as tagged files; multiple accounts.
- Code signing for the Windows installer (costs money; worth it once hum is public).

## Decided against (and why)

- **Cipher configs from the community registries** (`MetrolistGroup/faraday`,
  `ZemerTeam/zemer-cipher`): hum's first client (VisionOS guest) needs no deciphering, and the
  fallbacks run YouTube's own player code through yt-dlp's solver in QuickJS, which doesn't
  break the way pattern configs do. If deciphering ever fails, update the solver script rather
  than add a registry.

- **Forking ytmusic-rs to drop its URL probe**: measured on 12 songs, the probe is 4–250 ms
  (median ~50 ms) of a ~750 ms cold click; mpv's own connection (~400 ms) and the player request
  (100–320 ms) are the rest. Not worth a fork, and the probe catches refused URLs. Hovering
  pre-resolves instead (#28).
- **Fluid progress bar**: 60 fps costs ~19 % of a core, 4 updates a second ~4.6 %, once a second
  ~1.8 %. Steps of 2–3 px a second are barely visible.

- **Search field on Home**: Search is one click in the sidebar and opens with the field focused.
- **Keyboard-shortcut hints**: nobody drives a music player by shortcuts.
- **Stricter artist spread in radio**: hum's radio is YouTube Music's own and measured as varied
  (about 1 in 4 songs by the seed artist, same as YouTube continued). Easy to tighten if wanted.
- **Patching souvlaki** (100 idle wakeups/s from its 10 ms poll): left as is. It accepts outside
  PRs and has no AI policy, if that changes.
- **Memory trims that cost UX**: capping mpv's back buffer (slow seek-back), smaller tile covers
  (blurry on HiDPI), paging long lists, `MALLOC_ARENA_MAX` (−4 MB, noise). Most of the ~287 MB is
  WebKit's fixed cost; no unbounded growth found in our code.
- **Leaving the webview for a native UI (egui, like spotifast)**: would save ~150 MB but means
  rewriting the UI and losing cover-tinted design and the shared Android `ui/`.

## Known issues

- Playlists saved from other people don't show; only your own sync.
- Edits to a synced playlist made while signed out (other than deleting it) are overwritten by the
  account's copy at the next sync.

- libmpv-2.dll is 116 of the 133 MB installed (shinchiro's build has every codec, video too).

- Artist top songs have no durations until played (YouTube Music doesn't list them there).
- Only a song's first artist links to a page; YouTube Music's song lists carry one artist id.
- Skipping a song early costs up to ~0.3 MB at High: mpv reads 20 s ahead.
- Only two stream sizes are used (~130 and ~50 kbps AAC); YouTube's ~65 kbps Opus stream would
  need ytmusic-rs to stop preferring AAC.
- The dev app needs `~/.local/share/com.melihgurlek.hum/WebKitCache` cleared if the window
  ever shows unstyled after switching branches.
