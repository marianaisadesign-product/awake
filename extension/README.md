# Awake — Chrome extension

Stop your screen *or your computer* from sleeping. One switch, two power levels, twelve languages, no tracking.

![license: MIT](https://img.shields.io/badge/license-MIT-lightgrey) ![manifest v3](https://img.shields.io/badge/manifest-v3-ffb24d)

This is the extension half of [Awake](../README.md). The [web version](../index.html) is zero-install but can only keep the *screen* on, and only while its tab is visible. The extension removes both limits.

## Why an extension at all

Chrome gives extensions the `chrome.power` API, which the web platform does not expose. It has two levels, and the second one is the whole reason this exists:

| | Keeps screen on | Keeps computer working | Screen may turn off |
|---|---|---|---|
| `display` | yes | yes | no |
| `system` | no | yes | **yes** |

`system` is what you want for a render, an export or a long upload: the machine keeps working and the panel goes dark instead of burning for four hours. A web page cannot do this at all.

The extension also runs from a service worker rather than a tab, so Chrome can be minimised and the lock holds.

## Features

- **One button** that reads *Start* and becomes *Stop* once running.
- **Duration**: presets (no limit, 30 min, 1 h, 2 h, 4 h) plus any custom value up to 24 h. Auto-releases when the time is up.
- **Two power levels**, with a plain-language description of what each one does.
- **Live countdown** in the popup, and the remaining time on the toolbar badge (`45m`, `2h`, `ON`) so you can read the state without opening anything.
- **Twelve languages**, picked up from Chrome's own UI language.
- Icon changes between a hollow ring and a lit amber dot.

## Honest limitations

- **Chrome has to be running.** Quit the browser and the request goes with it.
- **Closing a laptop lid still suspends the machine.** This is deliberate on Chromium's side: extensions may only override power management while the lid is open. Not a bug here, and not fixable here.
- **It does not keep other apps alive.** It changes power management, nothing else.
- For a keep-awake that survives Chrome being closed, you need a native app calling `caffeinate` (macOS) or `SetThreadExecutionState` (Windows). That is a different project.

## Permissions, and what is *not* requested

```json
"permissions": ["power", "storage", "alarms"]
```

- `power` — the actual job.
- `storage` — remembers your level and duration between sessions.
- `alarms` — wakes the service worker to re-assert the request and to fire the auto-release.

There are **no host permissions**. The extension cannot read, see or touch any page you visit, which is also why it sends nothing anywhere.

## Design notes

Warm amber on near-black ink. The metaphor is a lamp: the interface warms up visibly when it is on, so the state is readable at a glance rather than by reading a label. The primary button inverts on activation — solid amber to start, outlined to stop — so the destructive-ish action never wears the loudest styling.

Honours `prefers-reduced-motion`.

## Install from source

```bash
git clone https://github.com/<user>/awake.git
# chrome://extensions → enable Developer mode → Load unpacked → pick the extension/ folder
```

## Implementation notes

A Manifest V3 service worker is **not** a long-lived process; Chrome suspends it when idle. Two consequences drove the design:

1. **State lives in `chrome.storage.local`, not in a variable.** The popup is a pure view — it reads state and sends commands, and holds no truth of its own.
2. **A one-minute `chrome.alarms` heartbeat re-asserts the power request** and keeps the badge countdown current. Requesting the same level twice is a no-op, so this is safe to run forever.

A separate `when` alarm fires at the deadline, so auto-release lands on time rather than up to a minute late.

`chrome.runtime.onStartup` force-releases the lock. Resurrecting a keep-awake request after a browser restart would mean the machine stays up because of something the user set days ago and has forgotten — a rule Awake does not get to make on their behalf.

## Translations

Twelve locales live in `_locales/`: English, Spanish, Catalan, Brazilian Portuguese, French, German, Italian, Dutch, Japanese, Simplified Chinese, Korean and Russian. The web version generates its strings from these same files, so the two halves cannot drift apart.

## Credits

Built by [Mariana Isa](https://www.linkedin.com/in/marianaisa). MIT licensed.
