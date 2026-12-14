# Feature survey: what other music apps have, and whether hum does (2026-12-14)

Compared against: Spotify, Apple Music, YouTube Music (official), Android open-source YT clients
(Metrolist, SimpMusic, InnerTune, OuterTune, RiMusic, Harmony, Namida), desktop clients
(th-ch YouTube Music desktop and its 41 plugins, Spotube, Feishin, Nuclear, Tauon, Strawberry,
foobar2000, Spicetify, Cider, Amberol/Lollypop/Elisa), plus user sentiment threads.

How solid is this: two passes. Open-source rows come from READMEs, changelogs and plugin
folders (fetched). The big three were checked against official support pages and newsrooms in the
second pass (about 40 claims settled). Demand numbers come from GitHub 👍 and Reddit scores, see
the ranking. Gaps: Reddit beyond r/YoutubeMusic and r/truespotify was blocked; Tidal credits,
YT crossfade and YT radio tuning have no official source. **"Love" is a judgment from press and forum sentiment, not measured.**
hum's column was checked against the code on `main` (v0.1.0 + #93).

hum legend: **yes** · **part** (partial) · **no** · **later** (ROADMAP Later/Next) · **against** (ROADMAP Decided against) · n/a

Who-has legend: S = Spotify, AM = Apple Music, YT = YouTube Music, OA = Android OSS clients,
OD = desktop OSS clients.

---

## Biggest gaps, ranked by measured demand

Evidence columns: **GH** = summed 👍 on feature requests across 11 open-source client repos
(top 200 issues each, clustered by title); **Reddit** = post scores on r/YoutubeMusic and
r/truespotify (via the PullPush archive; Reddit blocks direct fetches). Both are small samples:
the biggest single GitHub request anywhere is 90 👍. "Everyone" means all four groups of apps have it.

| # | Gap | Evidence | Who has it | hum today |
|---|-----|----------|-----------|-----------|
| 1 | **Queue actions**: play next, add to queue, reorder, remove, save queue as playlist | GH 159 👍 / 42 issues / 9 repos; Reddit "Please fix the queue" 36, "Can I actually build my own queue" 16; Spotify brought back queue bulk edit in May 2026 | everyone | none: the queue is only what radio, album or playlist put there |
| 2 | **Hide AI-generated music** | Reddit 170, 167, 108, 99, 86, 85, 68 ("Tidal has a sensible AI policy, your turn YTM"), 59; the loudest theme in r/YoutubeMusic in 2026 | Deezer filter (Oct 2026), Qobuz AI charter, Spotify human-artist badge, Metrolist and SimpMusic skip-AI | artist block only, one at a time. Needs a spike: what signal is there (YouTube's "altered or synthetic" label, channel metadata, a shared list)? |
| 3 | **Gapless, then crossfade** | Reddit "PLEASE YOUTUBE ADD CROSSFADE" 83, 47, 44, a crossfade extension 52; GH 52 👍 | S, AM, Tidal (back in 2026), OA, OD; **YT has gapless, not crossfade** | later. Crossfade would beat the official app. |
| 4 | **Playlist organisation**: sort, search inside, pins, folders, cover | GH 290 👍 / 80 issues / 10 repos (the biggest cluster); Reddit sorting comment 48, folders, playlist search | S, AM (folders on iOS 26), YT (pins) | playlists A-Z only; no sort, search, pins or folders |
| 5 | **Mini player / tray** | Reddit mini-player extensions 109, 101; GH PiP + mini player 95 👍 (feishin 35, top-6 single request) | S, AM (Mac), OD | later |
| 6 | **Exclude from taste / keep sleep and noise out of recs** | Reddit comment 169, post 67 | Spotify (playlist or track) | no. Cheap with hum's local taste model: one flag per playlist. |
| 7 | **Genres, moods, new releases** (and new-release alerts) | Reddit "YTM please SHOW Genres!" 186, notifications 26; GH new releases 10 | everyone | no browse; no alerts |
| 8 | **Cast** (Chromecast, UPnP/DLNA) | GH 174 + 104 👍 across 7 repos; 3 of the top 11 single requests | YT, S, Metrolist, SimpMusic, Feishin | no. Expensive; desktop-to-speaker is niche for hum's users today. |
| 9 | **Scrobbling and Discord presence** | GH 96 + 61 👍; Reddit "Scrobbler IS BACK" 59 | OA, OD | later |
| 10 | **Share link; save album; follow artist** | no requests (everyone already has them) | everyone | no; all cheap |
| 11 | **Widgets, Android Auto** | GH 88 + 66 👍 | YT, S, AM, OA | no |
| 12 | **Downloads usable outside the app** (export files with tags) | GH 248 👍 download-management cluster; "access downloaded music from outside" 17 + 16 | th-ch, Spotube, Namida, LastWave | no (downloads are cache files) |
| 13 | **Lyrics translation and romanization** | GH lyrics cluster 233 👍; Spotify made translation global (Feb 2026), AM (iOS 26), YT testing | S, AM, OA, pear-desktop | no |

Demand that hum already meets: block artist (GH 164 👍, top Metrolist request 21), Flatpak
(GH 125 👍, already ROADMAP Next), a real desktop app (Reddit: open-source desktop clients score
1164, 514, 379), resume the session after a restart (Reddit comment 9), random shuffle (Reddit
comments 64 and 29 say YTM's shuffle always starts with the same song), loudness normalization,
sleep timer.

### Competitors that matter most to hum

All are new since the first pass, and most are desktop clients, hum's home ground:

- **ytm-rs** (Rust, native desktop; 4.5k ★, nightly 2026-12-13): gapless, smart shuffle, AirPlay, crossfade that skips trailing silence, drag songs onto sidebar playlists, find box in any list. The nearest in tech and aim.
- **YTubic** (open-source; Reddit launch post 1164, v0.2.0 575): pitched on UI and multi-account.
- **Kodama** (desktop; Reddit 379), and a Windows/macOS client (Reddit 514).
- **ArchiveTune** (Android, 9.5k ★, v16.1 2026-11-23) and **BitChord** (8.6k ★): modules for lossless, lyrics and Canvas, Automix, and ArchiveTune prefers the official audio track over the music video.
- **pear-desktop** (the renamed th-ch client, 34k ★) remains the big incumbent on desktop.

## Where hum is already ahead or unusual

- **Reason per song in Up next** ("You like this", "New to you", "Not since May"). None of the surveyed apps explain their queue.
- **Auto quality that drops to Data saver on stalls and steps back up**, with a visible pill. Others offer only a fixed per-network setting.
- **Data used this month / in total.** No app surveyed shows this.
- **Anonymous by default**: search, playback and radio need no account; sign-in only for likes and playlists. Only Harmony/NewPipe go that far, and they have no account sync at all.
- **Two-way sync of likes and playlists** while staying anonymous for playback. The OA complaint list's #6 is sync gaps (Metrolist and OuterTune can't edit signed-in playlists).
- **Radio hygiene**: drops songs skipped early in the last 14 days and songs heard in the last 2 hours; "Haven't played these in a while" shelf (closest rival: Namida's Lost Memories).
- **Sleep timer with fade-out** and minutes-left on the button (fade is listed as a "little delight").
- **Readable playback errors with Copy details** and Report a problem. OA's top complaint is unexplained playback errors.

---

## Full list by category

### Playback & audio

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Ad-free, background play | YT Premium, OA, OD | high | **yes** (foreground service on Android) |
| Play/pause/seek/prev/next | all | high | **yes** |
| Repeat off/all/one, shuffle | all | high | **yes** (unshuffle restores order) |
| True random shuffle / reshuffle button | S (2026 reshuffle), top request at S | high | **part**: plain shuffle, no reshuffle button |
| Smart Shuffle (inject recs into playlist) | S | low (complained about) | no, and shouldn't |
| Gapless | S, AM, OA, OD | high | **later** |
| Crossfade (1-12 s) | S, AM, SimpMusic, Namida, th-ch | medium-high | **later** |
| AutoMix / beat-matched transitions | AM (iOS 26), S (some mixes), Namida | high at AM | no |
| Loudness normalization | all | medium-high | **yes** (turns down only, per-song saved) |
| ReplayGain for local files | OD | high (local users) | n/a (no local files) |
| Equalizer (presets / bands) | S, AM (presets), SimpMusic 10-band, Namida parametric, th-ch | high | **later** |
| AutoEq headphone profiles | SimpMusic, Namida | medium | no |
| Audio compressor / bass / reverb / 8D | th-ch, Namida, SimpMusic | low | no |
| Exponential volume curve | th-ch | medium | **no** (linear slider, desktop only) |
| Precise volume / scroll-wheel volume | th-ch | medium | **no** |
| Playback speed / pitch | S (spoken word), OA, th-ch | medium | no |
| Skip silence | YT (podcasts), OA, th-ch | low-medium | **later** |
| Stream quality setting | all | medium | **yes** (Auto / High / Data saver) |
| Lossless / hi-res | AM, S (2025), Tidal, Qobuz | high | n/a (YouTube has no lossless) |
| Spatial audio / Atmos | AM | high | n/a |
| Sing / vocal remover | AM, Namida | high at AM | no |
| Output device picker | th-ch, OD, SimpMusic, Namida | medium | no (system default) |
| Bit-perfect / exclusive output | Strawberry, fb2k, Namida | medium (audiophiles) | no |
| Disable autoplay radio | S, AM, YT, th-ch plugin (high love) | high | **yes** |
| Sleep timer | all | high | **yes** (fades out, end-of-song option) |
| Resume last session on launch | YT, Metrolist, most OD | medium | **yes** (restored paused) |
| Playback errors explained | (rare) | — | **yes** |
| Skip disliked songs automatically | th-ch | medium | **part** (artist block; no per-song dislike) |
| Fade on pause/play | Namida | low | no |
| Pause on headphone disconnect | all mobile | expected | **yes** (becoming-noisy) |

### Queue

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Play next | all | high | **no** |
| Add to queue (play last) | all | high | **no** |
| Swipe a row to queue | S, Namida, Metrolist | high | **no** |
| Drag to reorder queue | all | high | **no** |
| Remove from queue | all | medium | **no** |
| Bulk edit / clear queue | S (2026) | high | **no** |
| Save queue as playlist | YT, OD | medium | **no** |
| Queue visible with past + upcoming | S, AM, YT | medium | **yes** |
| Tap a queued song to jump | all | high | **yes** |
| Autoplay section labelled | S ("Next from"), AM (∞) | medium | **yes** ("Autoplay: songs like X") |
| Reason per song | none | — | **yes** (unique) |
| Persistent queue across restarts | OA, OD, YT | high | **yes** |
| Queue sync across devices | S (Connect) | high | no |
| Multiple named queues | OuterTune | medium | no |
| Shared queue (Jam / Listen Together / SharePlay) | S, AM, Metrolist, SimpMusic, th-ch | medium-high | no |
| Start radio from current song | all | high | **yes** |
| Custom radio builder (mix seeds) | SimpMusic, YT Ask Music | medium | no (Quick picks fuse 4 seeds internally) |

### Library & playlists

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Liked songs | all | high | **yes** (synced) |
| Create / rename / delete playlists | all | high | **yes** |
| Drag reorder in playlist, remove song | all | high | **yes** |
| Add to playlist from anywhere, shows membership | all | high | **yes** |
| Duplicate warning on add | S, YT | medium | **part** (toggle shows membership) |
| Add whole album to playlist | some | medium | **yes** |
| Save album to library | all | high | **no** |
| Follow / save artist | all | high | **no** |
| Pins at top of library | S, AM (iOS 26), YT | high | no |
| Playlist folders | S (mobile 2026), AM (Mac) | high | no |
| Smart / rule-based playlists | AM (Mac), OD, Namida | high (power users) | no |
| Sort & filter library / playlist | all; top request at S | high | **no** (playlists A-Z only) |
| Search within a playlist | S | high | no |
| Playlist cover upload, description | S, AM, YT | medium-high | no (mosaic covers) |
| Collaborative playlists | S, AM, YT | medium-high | no |
| Saved playlists by others show in library | all | high | **no** (known issue) |
| Multi-select / bulk edit | S (2026) | high | no |
| Account playlist picker / hide | none quite like it | — | **yes** |
| Local files library | S, AM, OuterTune, Namida, OD | high (niche) | no |
| Uploads (own songs to account) | YT, AM Match | high (niche) | no |
| Playlist import from Spotify / others | Metrolist, SimpMusic, Nuclear, Spotube | high | no |
| M3U / CSV export | OD, RiMusic | medium | no |
| Ratings / star | fb2k, Strawberry, Namida; request at S | medium | no |

### Discovery & recommendations

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Home with quick picks | YT, OA | high | **yes** |
| Listen again / recently played | all | high | **yes** |
| Your artists shelf | YT, S | medium | **yes** |
| Forgotten favourites | Namida (Lost Memories) | medium | **yes** |
| YT Music's own home shelves | YT, OA | medium | **yes** (account home when signed in) |
| Song / artist / album / playlist radio | all | high | **yes** (song, artist, album via card) |
| Radio tuning (familiar vs discover, filters) | YT | high | **no** (ROADMAP Next 1 mentions steering) |
| Personal mixes (Supermix, My Mix, Discover Weekly, Daily Mix) | YT, S, AM | high | **part** (YT shelves show them when signed in) |
| Release Radar / new releases from followed artists | S, YT, SimpMusic | high | no |
| Daylist (time-of-day playlist) | S | high | no |
| Moods & genres browse | all | medium | **no** |
| Charts | YT, AM, OA | medium | no |
| New releases | all | medium | no |
| Artist page (top songs, albums, singles) | all | high | **yes** |
| Artist page extras (fans also like, appears on, videos, bio) | all | medium | no |
| Don't play this artist | S, YT, Spicetify | high | **yes** (with Allow again) |
| Hide song / not interested / thumbs-down | S, YT, SimpMusic | medium-high | **no** (skips count, no explicit dislike) |
| Exclude a playlist from taste / private session | S | high | no |
| Filter AI-generated music | Metrolist, SimpMusic; top 2026 request | medium-high, rising | no |
| Concerts / tour dates | S, AM | medium | no |
| Music recognition (Shazam) | AM, Metrolist, SimpMusic | high | no |
| AI playlist from a prompt | S, YT (2026) | medium | no |
| Podcasts / audiobooks | S, YT, AM | mixed (people complain they clutter) | no, and fine |
| Live radio stations | AM, OD | medium | no |

### Lyrics

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Synced lyrics | all | high | **yes** (LRCLIB, YT fallback) |
| Tap line to seek | AM, S | medium | **yes** |
| Auto-scroll that yields to the user | AM, S | — | **yes** |
| Multiple providers with fallback | OA, OD | high | **part** (2 providers) |
| Word-by-word / karaoke | AM, SimpMusic, OuterTune, Metrolist, Namida | high | no |
| Translation | AM, S (2026), InnerTune, RiMusic, Metrolist, SimpMusic | high | no |
| Romanization / pronunciation | AM, Metrolist, SimpMusic | medium | no |
| Timing offset | SimpMusic | medium | no |
| Edit / add own lyrics | RiMusic, SimpMusic, Namida | medium | no |
| Share lyrics as a card | S, AM, YT, SimpMusic | medium-high | no |
| Offline lyrics | S (2026) | medium | **yes** (cached per song in DB) |
| Full-screen lyrics | S, AM | high | **part** (Lyrics tab in Now Playing) |
| Search by lyrics | YT, AM, S | medium | **part** (YT search handles some) |
| Lyrics in notification / status bar | Namida | medium | no |

### Social & sharing

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Share song / album / playlist link | all | medium | **no** |
| Share to stories with a card | S, AM | medium-high | no |
| Discord Rich Presence | OA, OD (top-5 loved) | high | **later** |
| Last.fm / ListenBrainz scrobbling | OA, OD | high | **later** |
| Listen together / Jam / SharePlay | S, AM, Metrolist, SimpMusic | medium-high | no |
| Blend | S | medium | no |
| Friend activity | S | high (desktop users) | no |
| Comments | YT, SimpMusic | low | no |
| OBS now-playing (Tuna) | th-ch | medium (streamers) | no |

### Offline & data

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Download songs / playlists | all | high | **yes** (liked + local playlists, follows edits) |
| Download albums | all | high | **no** (album not savable) |
| Auto cache of played songs | OA | high | **yes** (Off-5 GB, 20 ms replays) |
| Smart downloads (auto most-played) | YT, SimpMusic | high | **part** (cache does this implicitly) |
| Wi-Fi only downloads | all mobile | medium | **yes** |
| Download quality setting | YT, S, AM | medium | no (uses playback quality) |
| Offline mode switch | S, YT | medium | **later** |
| Storage view / clear | all | medium | **yes** |
| Data used counter | none | — | **yes** (unique) |
| Download to SD / external | YT, SimpMusic request | medium | no |
| Export downloads as files | th-ch, Spotube, Namida | high (OD) | no |

### Now-playing & visuals

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Full-screen now playing | all | high | **yes** |
| Cover-colour background / accent | all, th-ch album-color-theme | high | **yes** |
| Ambient / blurred glow | th-ch (high love), AM | high | **part** (tint, no blur glow) |
| Swipe sideways to skip, drag down to close | YT, OA | medium | **yes** (phone) |
| Mini player gestures | YT, OA | medium | **yes** (swipe player bar to skip) |
| Canvas / animated covers | S, AM, Metrolist, SimpMusic | medium | no |
| Video / song toggle | YT signature, Metrolist, Namida, th-ch | high | no |
| Visualizer | th-ch, Tauon, RiMusic, Namida | medium | no |
| Waveform seekbar | fb2k, Namida | medium | no |
| Credits (writers, producers) | AM, S, Tidal | medium-high | no |
| Player style choices | SimpMusic, Metrolist | high (OA) | no |
| Pure black / AMOLED theme | OA | high (OA) | **no** (dark only) |
| Light / dark / system | all | high | **yes** |
| Playing-song equalizer animation | most | — | **yes** |

### Search

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Catalog search with top result | all | high | **yes** |
| Filters / sections: albums, artists, playlists, videos | all | medium | **part** (top result + songs) |
| Suggestions as you type | all | medium | no |
| Recent searches | all | high | **yes** (picks, removable) |
| Search your library | S, AM, YT | high | no |
| Search inside a playlist | S | high | no |
| Hum to search | YT | medium | no |
| Search inside Settings | SimpMusic | medium | no |
| Keyboard shortcut to search | S, YT web | — | **yes** (Ctrl+K) |

### Platform integration

| Feature | Who has it | Love | hum |
|---|---|---|---|
| MPRIS / SMTC, media keys | all desktop | high | **yes** |
| Lock screen + notification controls | all mobile | high | **yes** |
| Watch controls | S, YT, AM, Metrolist | medium | **yes** (via MediaSession) |
| Android Auto | YT, S, every OA | high | **no** |
| Home-screen widget | S, YT, AM, SimpMusic, Metrolist | medium | no |
| Cast / Chromecast / DLNA | YT, S, Metrolist, SimpMusic | medium | no |
| Spotify-Connect-style handoff | S (top AM complaint is lacking it) | high | no |
| System tray | S, OD | high (OD) | **later** |
| Mini player / always-on-top | S, AM, OD | high (OD) | **later** |
| Global hotkeys | S, OD | high (OD) | no |
| In-app transport shortcuts (space, arrows) | S, YT web, AM Mac | medium | **no** |
| Desktop notifications on track change | th-ch, Strawberry | medium | no |
| Remote control API / phone remote | th-ch, Nuclear | medium | no |
| Auto-update | most OD | medium | **part** (checks daily, opens download) |
| Tablet / wide layouts | OA | medium | **yes** (one UI scales) |
| Flatpak | most Linux OD | — | **later** |

### Account, sync & import/export

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Use with no account | Harmony, NewPipe, Metrolist | high | **yes** |
| Sign in with YouTube account | all YT clients | high | **yes** |
| Two-way likes / playlist sync | Metrolist, SimpMusic (partial) | high | **yes** |
| Followed artists / saved albums sync | SimpMusic, Metrolist | high | no |
| Send plays to YT history | OA | medium | **later** (`feat/play-history`) |
| Multiple accounts / brand accounts | SimpMusic, Namida, YT | medium | no (deferred on purpose) |
| Backup and restore | Metrolist, SimpMusic, InnerTune | high | **no** |
| Import from other clients | Metrolist (30+) | high | no |
| Takeout / history import | Namida | low-medium | **later** (blocks Music memory) |

### Stats & history

| Feature | Who has it | Love | hum |
|---|---|---|---|
| Listening history page | all | high | **yes** |
| Clear history | all | medium | **yes** |
| Remove single item from history | YT | medium | no |
| Stats (top songs / artists, minutes, charts) | OA, S (2026) | high | no |
| Year in review | S, AM, YT, Metrolist, SimpMusic, Namida | high | **later** |
| Play counts visible | fb2k, Strawberry, Namida | medium | no |

### Settings, privacy & misc

| Feature | Who has it | Love | hum |
|---|---|---|---|
| No telemetry | Spotube, Strawberry | high (OSS crowd) | **yes** |
| SponsorBlock | th-ch, Metrolist, SimpMusic, Namida | high (video users) | n/a (audio-only song streams) |
| Return YouTube Dislike | SimpMusic, Namida | medium | no |
| Proxy setting | OA | medium | no |
| Content language / region | YT, OA | medium | no |
| UI language / localization | all | medium | no (English only) |
| Custom themes / CSS / accent picker | OD, Spicetify | high (OD) | no (accent from cover) |
| Explicit content filter | S, AM, YT | medium | no |
| Report a problem in-app | rare | — | **yes** |
| Accessibility (screen reader, text size) | S, AM | medium-high | **part** (48 aria-labels in 19 files; not tested with TalkBack/Orca) |

---

## What people complain about elsewhere (and where hum stands)

| Complaint | Where | hum |
|---|---|---|
| Shuffle not random / Smart Shuffle forced | S | fine: plain shuffle |
| AI-generated filler in radio and mixes | YT, S (top 2026) | exposed: radio follows YouTube; artist block only |
| Thumbs-down removes one song, not the pattern | YT | hum has no thumbs-down at all |
| Repetitive autoplay | YT, S | addressed: skip and 2-hour filters, but see TODO drift item |
| Wrong version plays (live, cover, video) | YT | unchecked |
| Clunky queue, resets | YT, S | queue persists, but can't be edited at all |
| Playback errors / stalls without reason | OA (#1) | addressed: readable errors, Auto quality |
| Fails on mobile data (403) | OA | unchecked on Android at scale |
| Regressions that lose likes / downloads on upgrade | Metrolist | 0.1.1 is the first update test |
| Electron RAM use | OD | budget tracked (desktop ~335 MB idle) |
| Upstream breakage | all third-party | ongoing risk (solver, ytmusic-rs fork) |
| Cluttered home with podcasts | S, YT | fine |
| No data export / lock-in | all | no export yet |
| Shuffle of a big playlist only plays the first ~50, or the same 30-40 of 2000 likes | YT (BGR), S (Community) | **fine**: Fisher-Yates over the whole queue, no cap (engine.rs `shuffle_upcoming`) |
| Sort Liked songs by artist / album / date (live Community idea) | S, YT (support forum) | no sort at all |
| Music likes mixed with YouTube video likes | YT (Android Central) | inherits it (likes sync to the same account list) |
| Video autoplay, "turning into TikTok" | S, YT (BGR) | fine: audio only |
| No desktop app | YT (BGR) | **hum's reason to exist** on desktop |
| Recommendations drift out of the mood | AM (BGR), hum TODO | open (ROADMAP Next 1) |

Sources for this table and the love ratings: TechCrunch "Why I finally left Spotify" (2025-08),
BGR on ditching Spotify / Apple Music / YT disadvantages, Spotify Community Ideas, Engadget,
Android Authority (AI slop in YT recs, 2026-01), Android Central "8 things YouTube Music still
needs", Spotify newsroom year-in-features 2025, project READMEs and Metrolist release notes.
Reddit and HN didn't surface in search; claims sourced only from there were dropped or marked
as judgment.

## Recommendation

1. **Queue actions first** (play next, add to queue, reorder, remove, swipe-to-queue on phone,
   save queue as playlist). Every app has them, users hit them daily, and hum has no workaround.
2. **Exclude a playlist from taste** and **share link / save album / follow artist**: cheap, and
   hum's local taste model makes the first one a flag.
3. **Spike on hiding AI music** before building: it's the loudest complaint in hum's own
   audience, and an answer here would beat the official app. First find out what signal exists.
4. **Gapless, then crossfade.** The official app has no crossfade, so it's a reason to switch.
   Measure the engine cost first, because hum loads one song at a time.
5. **Playlist sort and search inside**, then mini player / tray (both already have Later entries).

Don't chase: lossless, Atmos, podcasts, AI playlists, Smart Shuffle, comments. YouTube can't
give the first two, and users complain about the rest.
