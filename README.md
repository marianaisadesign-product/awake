# Awake

A timer that stops your screen — or your computer — from going to sleep. No sign-up, no accounts, no tracking.

**[Live demo →](https://marianaisadesign-product.github.io/awake/)** · **[Chrome extension →](extension/)** · [How it works](#how-it-works) · [Limitations](#what-it-deliberately-does-not-do)

![license: MIT](https://img.shields.io/badge/license-MIT-lightgrey) ![manifest v3](https://img.shields.io/badge/manifest-v3-black) ![languages: 12](https://img.shields.io/badge/languages-12-black)

---

## The premise

Operating-system power management was designed for a user who is either **present** or **absent**. Modern work has a third state nobody planned for: **the machine is working and the human isn't.**

A render, an export, a long upload, an AI agent grinding through a task, a backup, a batch of photos — the computer is at full tilt and the person is getting a coffee. The system sees no keystrokes, concludes nobody needs this machine, and dims, locks, sleeps. Exactly backwards.

For years the workaround was ugly: autoclickers and "mouse jigglers" faking input every thirty seconds, burning battery and polluting the event log. The Screen Wake Lock API exists specifically to replace that hack with something the browser sanctions.

## The idea: a timer, not a switch

Every existing tool is a switch with no notion of time. Amphetamine, Caffeine, changing the OS power settings, the autoclicker — all of them hand you an on/off that *you* have to remember to turn off, and nobody remembers. The usual outcome is a machine that never sleeps because you flipped it on last Tuesday.

But the need always has an end. The export takes forty minutes. The recipe lasts until the dough is done. The upload takes as long as it takes.

So in Awake the duration isn't an advanced option — it's part of the request. You don't say "stay awake", you say **"stay awake for ninety minutes"**, and it releases itself when the time is up.

That premise is also why it looks like a watch. The form isn't decoration; it's the thesis.

## Two halves

| | [Web](index.html) | [Extension](extension/) |
|---|---|---|
| Keeps the screen on | yes | yes |
| Keeps the computer working with the screen **off** | no | **yes** |
| Needs a visible tab | yes | no |
| Needs the browser running | yes | yes |
| Install required | no | yes |

The **web version** is the front door: one URL, nothing to install, works on desktop and mobile. Right for anything you are present for — reading, presenting, watching a progress bar.

The **extension** is the product. Chrome exposes `chrome.power` to extensions, which the web platform does not, and its `system` level keeps the machine working while letting the panel go dark. That is the one for a render. See [extension/README.md](extension/README.md).

## What it deliberately does not do

The part worth reading before filing a bug.

**It keeps the screen awake, not necessarily the machine.** In the web version, holding the screen on usually stops an idle desktop from sleeping, but that is a side effect, not a guarantee.

**The browser releases the web version's lock when the tab is hidden.** That is in the spec, not a bug. Switch tabs or minimise and the lock drops; come back and Awake takes it again. So the web version is *not* the tool for an unattended overnight render — that is what the extension's `system` level is for.

**Neither half keeps another app alive.** They change power management, nothing else. On mobile, iOS and Android suspend background apps regardless of screen state, and no web page changes that.

**Your editing software may already handle this.** Premiere and Media Encoder usually ask the OS not to sleep during an export. Awake makes it explicit and bounded; it does not claim to rescue renders that were never at risk.

Four limitations stated up front is cheaper than four support threads.

## Browser support

The Screen Wake Lock API reached all three major engines in May 2024.

| Browser | Version |
|---|---|
| Chrome / Edge | 84+ |
| Firefox | 126+ |
| Safari (macOS) | 16.4+ |
| Safari (iOS) | 18.4+ |

Unsupported browsers get an explicit message instead of a button that silently does nothing. One platform quirk: on iOS the API does not work when the page is installed to the home screen as a PWA — only in Safari itself. Awake is therefore intentionally a website, not an installable app.

## Twelve languages

English, Spanish, Catalan, Brazilian Portuguese, French, German, Italian, Dutch, Japanese, Simplified Chinese, Korean, Russian.

The extension picks the language up from Chrome's UI language. The web version detects the browser's and offers a switcher that remembers the choice.

The web version's strings are **generated from the extension's `_locales/` files**, so the two halves cannot drift apart and adding a language is one JSON file and nothing else.

## Running it

The web half is a single `index.html` — no build step, no dependencies, no bundler.

```bash
git clone https://github.com/marianaisadesign-product/awake.git
cd awake
python3 -m http.server 8000   # navigator.wakeLock needs a secure context: localhost or https, not file://
```

The extension: `chrome://extensions` → Developer mode → Load unpacked → pick `extension/`.

## How it works

The whole mechanism in the web half is about fifteen lines:

```js
const lock = await navigator.wakeLock.request('screen');
lock.addEventListener('release', render);

document.addEventListener('visibilitychange', async () => {
  if (wanted && document.visibilityState === 'visible' && lock.released) {
    await acquire();          // the browser dropped it; take it back
  }
});
```

Everything else is state handling and making the state legible: the depleting ring, the counter, the generated favicon, the auto-release timer.

## Design notes

Black and white, with exactly one metallic element: the button. A two-pixel ring, four marks at the quarters, a dot at twelve, and the remaining time drawn as an arc that empties — so the number gives you the exact figure and the ring gives you the glance, which is how an analog watch actually works. The silver disc depresses when pressed, because if it is the only physical object on screen it should behave like one.

Honours `prefers-reduced-motion`. No external requests beyond one Google font.

## Privacy

The extension requests `power`, `storage` and `alarms` — and **no host permissions at all**, so it cannot read, see or touch any page you visit. The web version stores one thing, your language choice, in `localStorage`. There is no analytics, no account and no server. The manifest is right there if you would rather check than take my word. Full policy: [PRIVACY.md](PRIVACY.md).

## Credits

Built by [Mariana Isa](https://www.linkedin.com/in/marianaisa). MIT licensed — fork it, host it, strip the branding.
