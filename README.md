<p align="center">
  <img src="public/logo.png" alt="Webloaf logo: a slice of bread with a code symbol" width="200">
</p>

<h1 align="center">Webloaf Demo</h1>

A one-page website that shows what a web page can do when it runs inside the Webloaf app: fingerprint login, app reviews, file downloads, sharing, pop-up messages, notifications and more. It also works as a reference for adding those features to your own site.

Built with React 19, Vite and Tailwind CSS 4.

## Getting started

```sh
npm install
cp .env.sample .env   # skip if you already have a .env
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |

### Configuration

| Variable | Purpose |
|---|---|
| `VITE_APP_UA` | Text the app adds to the browser's user agent. Use the same value as `WEBLOAF_ENV_UA` in the app's `.env`. |

The value is fixed at build time, so rebuild after changing it.

### Deploying

Upload the contents of `dist/` to any static web host. Asset paths are relative, so a subfolder works too. Point the app's `WEBLOAF_ENV_PAGE_URL` at the page.

## Demo mode

In a normal browser there is no app to answer, so the page starts in demo mode: a simulator (`src/mock.js`) replies to messages and acts out toasts, notifications, the share sheet and the fingerprint prompt. A checkbox near the top turns it off.

The simulator is for trying the page out. Always check behavior on a real device.

## Talking to the app

The page counts as "inside the app" when the user agent contains `VITE_APP_UA` or `window.mobileApp` exists.

**Send** a message:

```js
try {
  window.mobileApp.postMessage({ detail: { message: 'toast', text: 'Hello' } })
} catch (e) {
  // not running in the app
}
```

**Receive** replies:

```js
window.addEventListener('messageFromNative', (event) => {
  const { message, data } = event.detail
})
```

Send `onPageLoaded` once, after the page has fully loaded. The app answers with `appLoaded` and device details.

### Messages used by this page

| Feature | Message | Parameters | Reply |
|---|---|---|---|
| Handshake | `onPageLoaded` | none | `appLoaded` |
| Save login | `activateBiometric` | `server`, `username`, `password` | `activateBiometric` |
| Check login | `checkBiometric` | `server` | `checkBiometric` |
| Log in | `runBiometric` | `server` | `biometricStatus`, then `runBiometric` |
| Forget login | `deactivateBiometric` | `server` | `deactivateBiometric` |
| Rate the app | `requestReview` | none | `requestReview` |
| Download | `download` | `name`, `url` (https address or base64) | `download` |
| Share | `share` | `title`, `text`, `url` | none |
| Pop-up message | `toast` | `text`, `duration` (`short`, `long`), `position` (`top`, `center`, `bottom`) | none |
| Notification | `pushLocalNotification` | `title`, `body` | none |
| Lock rotation | `setOrientation` | `orientation` (`portrait`, `landscape`) | none |
| Unlock rotation | `unlockOrientation` | none | none |
| Contact links | `openWindow` | `id`, `url` | none |

The app can also send these at any time:

- `pushNotification`: registration and incoming push notifications
- `appStateChange`: `data.state` is 0 (background) or 1 (foreground)

The app's own README describes the full protocol, including messages this page doesn't use.

### Result codes (`data.msgCode`)

| Code | Meaning |
|---|---|
| 0 | Success |
| 1 | No server given |
| 2 | Fingerprint / face unlock not set up |
| 3 | Device has no screen lock |
| 4 | No saved login for this server |
| 5 | Device is rooted: do not accept |
| 6 | Invalid credentials |
| 7 | Fingerprint / face check failed or cancelled |
| 8 | Notifications are turned off |
| 9 | Unable to save file |
| 10 | Review requested too soon (`data.daysLeft` says how long to wait) |
| 11 | Review could not be requested |

## Behavior worth knowing

- **Saved logins** are stored under the page's domain name, shown read-only as "Website name".
- **Review requests** are limited by the app: 3 per 365 days on iOS, 1 per 30 days on Android. A successful reply means the app asked; the store decides whether the box appears.
- **Screen rotation** controls appear only inside the app. The app sends no confirmation.
- **New versions:** every build writes `version.json` next to `index.html` and stamps the same ID into the page. The page checks that file every minute and whenever you come back to it. If the ID has changed, a floating "New version available. Refresh" button appears. Upload the whole of `dist/` together, and keep `version.json` out of long-term caches. This is separate from `app.json`, which is for app updates.
- **Small screens** (below 1024px) get a bottom navigation bar, a "More" sheet and a slide-up activity log.

## Update information

`public/app.json` is the file the app can check for new versions:

```json
{
  "version": "1.0",
  "build": "26",
  "priority": "false",
  "appstore": "",
  "playstore": ""
}
```

Set the app's `WEBLOAF_ENV_UPDATE_URL` to its public address. If `build` is higher than the installed build and `priority` is `"true"`, Android forces the update and iOS opens the `appstore` address.

## Project layout

```
index.html
public/
  app.json            update information for the app
  icons/              feature icons
  download/           sample file for the download demo
src/
  App.jsx             page layout, header and menu
  bridge.js           sending messages, result codes, log labels
  useWebloaf.js       handshake, replies, activity log
  mock.js             demo mode simulator
  style.css           theme colors and safe-area utilities
  sections/           one file per feature section, plus ContactUs.jsx
  components/
    MobileNav.jsx     top bar, bottom navigation, "More" sheet
    LogPanel.jsx      activity log
    Select.jsx        dropdown
    SimOverlay.jsx    demo mode pop-ups
    SafeAreaReadout.jsx
    ui.jsx            sections, buttons, form fields
```

## Adding a feature

1. Add a file in `src/sections/` with a `<Section>` that sends its message with `post(message, params)`, and render it in `src/App.jsx`.
2. Add it to the `NAV` list in `src/App.jsx`, with an icon in `public/icons/`.
3. Add a readable name to `LABELS` in `src/bridge.js`, plus any new result codes to `FRIENDLY`.
4. Add a simulated reply in `src/mock.js`.

The app must also handle the message.

## Testing safe areas

Add `?insets=top,right,bottom,left` (in pixels) to the address to fake a notch or home bar in a desktop browser:

```
http://localhost:5173/?insets=47,0,34,0
```
