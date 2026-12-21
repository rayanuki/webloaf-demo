// Thin wrapper around the Webloaf native bridge.
export const APP_UA = import.meta.env.VITE_APP_UA || ''

export const hasBridge = () =>
  typeof window !== 'undefined' && typeof window.mobileApp?.postMessage === 'function'

// Inside the container if the UA token matches (or the bridge object is injected).
export const isAppContainer = () => {
  const ua = navigator.userAgent || ''
  return (APP_UA !== '' && ua.includes(APP_UA)) || hasBridge()
}

// Always wrapped in try/catch: outside the app window.mobileApp is undefined.
export function send(message, params = {}) {
  try {
    window.mobileApp.postMessage({ detail: { message, ...params } })
    return true
  } catch (e) {
    return false
  }
}

export const BIO_CODES = {
  0: 'Success',
  1: 'No server indicated',
  2: 'Biometric not found',
  3: 'Device unsecured',
  4: 'No credentials found for server',
  5: 'Device is rooted — DO NOT ACCEPT',
  6: 'Invalid credentials',
  7: 'Biometric authentication error',
  9: 'Unable to save file',
}

// Plain-language explanations of the numeric result codes.
export const FRIENDLY = {
  0: 'It worked.',
  1: 'No website name was given.',
  2: 'This device has no fingerprint or face unlock set up.',
  3: 'This device has no screen lock, so it cannot be used securely.',
  4: 'No saved login was found yet. Tap “Save my login” first.',
  5: 'This device looks modified (rooted), so it is not allowed.',
  6: 'That username or password is not valid.',
  7: 'The fingerprint / face check failed or was cancelled.',
  9: 'The file could not be saved.',
  10: 'A review was requested too recently.',
  11: 'The review box could not be requested.',
}

// Friendly names for every message, used by the activity feed.
export const LABELS = {
  onPageLoaded: 'Page said “I\'m ready”',
  appLoaded: 'App said hello and shared device details',
  checkBiometric: 'Check if fingerprint / face login is available',
  runBiometric: 'Log in with fingerprint / face',
  biometricStatus: 'Device security report',
  activateBiometric: 'Save login behind fingerprint / face',
  deactivateBiometric: 'Forget the saved login',
  requestReview: 'Ask for an app review',
  setOrientation: 'Lock the screen rotation',
  unlockOrientation: 'Unlock the screen rotation',
  download: 'Download a file',
  share: 'Open the share menu',
  openWindow: 'Open a link in a new window',
  toast: 'Show a small pop-up message',
  pushLocalNotification: 'Send a notification to the phone',
  pushNotification: 'Notification activity',
  appStateChange: 'App moved to background / foreground',
}
