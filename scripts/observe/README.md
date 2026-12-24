# observe: use hum while agents watch and criticize

One agent (the driver) uses the real hum desktop app. Observer agents review what it did,
chapter by chapter, and write findings and ask it to try things.

Claude Code can't let one agent watch another live, so the session goes through files:

```
driver ── hd.mjs ──► real hum (sandboxed copy) via WebKit's remote inspector
   │
   └─► observe-sessions/current/
          journal.md      what the driver did, expected and saw, per chapter
          shots/*.png     a screenshot per step
          app.log         the app's own log (engine timings, [ui] webview errors)
          observers/*.md  each observer's findings, appended per chapter
```

After each chapter the driver messages the observers (background agents kept alive across
chapters with SendMessage). Each one reads the new chapter, the shots, the log and the source,
appends its findings, and replies with its top findings plus `TRY:` items the driver works into
the next chapter.

## The driver: hd.mjs

`node scripts/observe/hd.mjs up` copies his profile (DB, settings, downloads; not his
sign-in or WebKitCache) into `observe-sessions/current/sandbox/`, starts vite on :5173 and
`target/debug/hum` with `XDG_DATA_HOME`/`XDG_CACHE_HOME` pointed at the sandbox and
`WEBKIT_INSPECTOR_HTTP_SERVER=127.0.0.1:9333`. His real data folder is never written.
The sandbox is signed out. `up --with-account` copies his sign-in too: close his real hum first,
since two copies renewing one session may get it ended by Google, and account-side actions
(likes, playlist edits) then reach his YouTube account.
`up --signed-out` starts with an empty profile instead, and `up --fresh` re-copies.

The hum window opens on the desktop and audio plays out loud. Nothing drives his mouse or
keyboard: clicks and keys are DOM events sent through the inspector, and screenshots come
from `Page.snapshotRect`, so only the hum window is captured.

Commands: `up`, `down`, `js`, `shot`, `click`, `type`, `key`, `text`, `state`, `chapter`,
`note`, `log`. Run it with no arguments for usage.

Limits: synthetic events skip backdrops and native behaviour. A click goes straight to the
element even if an overlay covers it, so check `[role=dialog]`/backdrop state before blaming
the app. Build first with `cargo build -p hum`, since it runs `target/debug/hum` as it is.
Desktop only: the phone needs adb (`adb exec-out screencap`, `input tap`) or the Android
dev build's WebView DevTools socket.

## The observers

`.claude/agents/observer-{newcomer,poweruser,skeptic}.md`: three personas that each cover
everything (UI, UX, design, discoverability, features present and missing, bugs, product),
seen from different eyes. The shared rules are in `observer-brief.md`. Claude Code loads agent
files at startup; in the session that creates them, spawn `general-purpose` agents told to
read their file.

## Running a session

1. `cargo build -p hum`, then `hd up`.
2. For each area: `hd chapter '<name>'`, then use the app with `click`, `type`, `shot` and a
   `note` after each step (what you did, what you expected, what you saw), and `hd log` for
   errors.
3. Send the observers the chapter; work their `TRY:` items into the next chapter.
4. At the end, ask each for a verdict, merge the three files into one report, and `hd down`.

Sessions are gitignored (`observe-sessions/`). Move `current` aside to keep an old one.
