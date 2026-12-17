# hum: notes for coding agents

## Desktop and Android share one UI

`ui/` serves both: desktop (Linux, Windows) and the phone (`layout.phone`, `@media (max-width: 640px)`).
`crates/core` is shared too; `src-tauri` has desktop and Android paths (`#[cfg(target_os = "android")]`).

Every fix or improvement on one platform gets checked on the other in the same task:
- Does the other platform have the same bug, or need the same change? Fix it there too.
- Did the change alter the other platform without meaning to (a shared component, a default,
  a CSS rule outside a media query)? Look at it there before calling it done.
- Say in the PR what was checked on each platform, and what wasn't.

Desktop UI can be checked in Chrome (vite on :5174 with a stubbed Tauri). The phone layout needs
a 412x891 viewport or the phone itself (`adb exec-out screencap -p`); safe-area insets only show
on the phone.

## Checking on the phone yourself

`scripts/phone` drives the phone over adb: `check` after installing a build (launch, crash check,
screenshot), `tap <text>` / `ui` to work the UI, `tap-to-sound`, `wait-playing`, `sample` (CPU and
memory), `recents-close`, `logs`. Run `scripts/phone help`. Use it before asking Melih to tap,
play or report back; ask him only for what it can't do (a PIN unlock, listening for how it sounds,
a Bluetooth device). If the phone isn't connected, say what is unchecked on Android.

The phone is shared with another agent session (wordwidget). `scripts/phone` takes a turn per
command through `phone-lock`; for a round of several steps (install, then drive and check) build
first, then `phone-lock hold hum 5`, run the steps, and `phone-lock release hum` at once.
Wrap raw adb calls as `phone-lock run hum -- adb ...`. `phone-lock status` says who has it.

## Where we are

`docs/ROADMAP.md` is the state between sessions. On "where were we" or "continue", read its Next
and Known issues sections and `docs/TODO.md` (Melih's own bug list from daily use). Every PR adds
its row at the top of Done, and moves or rewrites Next items it changes, in that same PR.

## Judgment

- Challenge his ideas, bug reports and priorities when you think otherwise, before building.
  Say what you'd do instead and why, with numbers when you have them. Recommend, don't survey.
- Keep solutions plain. Don't add machinery, special cases or a second code path to save a
  megabyte or two, or a few milliseconds nobody notices. Measure first; if the gain is small,
  say so and leave the code simple.
