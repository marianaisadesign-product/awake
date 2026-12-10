# Privacy policy — Awake

*Last updated: 10 December 2026*

Awake is a free, open-source timer that keeps your screen or your computer awake for a duration you choose. It comes in two parts: a website and a Chrome extension. This policy covers both.

## What Awake collects

**Nothing.** Awake does not collect, transmit, sell or share any personal data or usage data. It has no account, no analytics, no advertising, no tracking and no server.

## What Awake stores on your device

- **Chrome extension:** the timer state (whether it is on, the level, the chosen duration and the end time) is saved with `chrome.storage.local`. This data stays on your device, is never sent anywhere, and is only used to run the timer.
- **Website:** your language choice is saved in your browser's `localStorage`. It stays on your device.

You can delete this data at any time by removing the extension or clearing your browser's site data.

## Permissions the extension uses

| Permission | Why |
|---|---|
| `power` | To keep the screen or the system awake while the timer is running. This is the extension's single purpose. |
| `storage` | To remember the timer state on your device. |
| `alarms` | To end the timer on time and refresh the countdown on the toolbar icon. |

The extension requests **no host permissions**: it cannot read, see or change any web page you visit. You can check this in [`extension/manifest.json`](extension/manifest.json).

## Third parties

Awake does not send data to any third party. The website is hosted on GitHub Pages, and GitHub may keep standard server logs as described in [GitHub's privacy statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement). The website loads no other external services.

## Changes

If this policy ever changes, the new version will be published in this file, and its history will be visible in the repository.

## Contact

Questions: open an issue at [github.com/marianaisadesign-product/awake/issues](https://github.com/marianaisadesign-product/awake/issues).

---

# Política de privacidad — Awake

*Última actualización: 10 de diciembre de 2026*

Awake es un temporizador gratuito y open source que mantiene despierta la pantalla o el equipo durante el tiempo que elijas. Tiene dos partes, una web y una extensión de Chrome, y esta política cubre las dos.

**Awake no recopila nada.** No recoge, envía, vende ni comparte datos personales ni de uso. No tiene cuentas, analytics, publicidad, rastreo ni servidor.

Lo único que guarda queda en tu dispositivo. La extensión guarda el estado del temporizador en `chrome.storage.local`, y la web guarda el idioma elegido en `localStorage`. Nada de eso sale de tu equipo, y podés borrarlo quitando la extensión o limpiando los datos del sitio.

La extensión usa solo tres permisos: `power`, `storage` y `alarms`. No tiene **ningún permiso de host**, así que no puede leer ni modificar las páginas que visitás.

Para consultas, abrí un issue en [github.com/marianaisadesign-product/awake/issues](https://github.com/marianaisadesign-product/awake/issues).
