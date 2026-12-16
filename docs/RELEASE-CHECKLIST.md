# Release checklist

Run this on the files attached to the draft release, not on a dev build. Each build takes about
15 minutes. Publish only when every box is ticked, or the failure is written down as a known limit.

CI's Windows smoke test only proves the engine starts. It doesn't play sound or look at the UI.

## Every build

- [ ] Installs and opens without a console window or an error. Home fills in (Quick picks, Recently played).
- [ ] Search a song and play it. Sound starts within about 2 s.
- [ ] Seek, pause, next and previous work. The progress bar follows.
- [ ] Start radio from a song. The queue fills and the next song plays on its own.
- [ ] Lyrics show and scroll in time on a song that has synced lyrics.
- [ ] Sign in. Likes and playlists appear; like a song and check it on music.youtube.com.
- [ ] Download a short playlist, go offline, and play from it.
- [ ] Settings › Report a problem opens the browser on a prefilled issue whose first line shows the right version and platform.
- [ ] Quit and reopen: the queue and position come back.
- [ ] From 0.1.1 on: the previous release shows the update notice on Home; installing over it keeps the library, history and sign-in.

## Android (`hum-X.Y.Z-android.apk`)

The release APK can't update over a debug-signed build. Install it on a phone without hum or with a
release build, or uninstall first and accept losing history and downloads.

- [ ] Installs from the browser after allowing installs from unknown sources.
- [ ] Lock screen and notification controls play, pause and skip. The cover art is right.
- [ ] Screen off for 10 minutes: music keeps playing with no gaps.
- [ ] Back from Home moves hum to the background and music continues. Swiping it from recents stops it.
- [ ] Watch controls work (Redmi Watch through Mi Fitness).
- [ ] With "Download over mobile data" off, downloads wait for Wi-Fi.
- [ ] Nothing sits under the status bar or the gesture bar.

## Windows (`hum_X.Y.Z_x64-setup.exe`)

- [ ] SmartScreen shows a warning; *More info* › *Run anyway* installs.
- [ ] A Start menu entry with the hum icon appears.
- [ ] Media keys work, and the Windows media overlay shows the song and cover.
- [ ] Cover art loads everywhere (Home, the player, the media overlay).
- [ ] Uninstalling from Settings › Apps removes it.

## Fedora (`hum-X.Y.Z-1.x86_64.rpm`)

- [ ] `sudo dnf install ./hum-X.Y.Z-1.x86_64.rpm` pulls in `mpv-libs` and installs.
- [ ] hum appears in the app launcher with its icon.
- [ ] The KDE media widget shows the song and cover, and its buttons control hum.
- [ ] `sudo dnf remove hum` removes it.
