// Browser simulator that mimics the native side so every feature can be tried
// outside the app. It speaks the same protocol: receives postMessage({detail})
// and answers with a "messageFromNative" CustomEvent.
const saved = {} // server -> {username,password}
let reviewAsked = false // the simulator allows one review request per page load

const reply = (message, data, delay = 250) =>
  setTimeout(() => {
    window.dispatchEvent(new CustomEvent('messageFromNative', { detail: { message, data } }))
  }, delay)

const ui = (kind, payload) =>
  window.dispatchEvent(new CustomEvent('sim-ui', { detail: { kind, ...payload } }))

function handle(d) {
  const { message: m } = d
  switch (m) {
    case 'onPageLoaded':
      reply('appLoaded', {
        platform: 'simulator', operatingSystem: 'web', model: 'Browser Simulator',
        osVersion: navigator.platform, appVersion: '1.50', appBuild: '103',
        isVirtual: true, webViewVersion: navigator.userAgent.slice(0, 40),
      })
      break
    case 'checkBiometric':
      reply('checkBiometric', { msgCode: !d.server ? 1 : saved[d.server] ? 0 : 4 })
      break
    case 'runBiometric': {
      if (!d.server) return reply('runBiometric', { msgCode: 1 })
      const c = saved[d.server]
      reply('biometricStatus', {
        strongBiometryIsAvailable: true, authenticationStrength: 'strong',
        deviceIsSecure: true, biometryType: 'fingerprint (simulated)',
      }, 100)
      if (!c) return reply('runBiometric', { msgCode: 4 })
      ui('biometric')
      reply('runBiometric', { msgCode: 0, ...c, server: d.server }, 900)
      break
    }
    case 'activateBiometric':
      if (!d.server) return reply('activateBiometric', { msgCode: 1 })
      if (!d.username || !d.password) return reply('activateBiometric', { msgCode: 6 })
      saved[d.server] = { username: d.username, password: d.password }
      reply('activateBiometric', { msgCode: 0 })
      break
    case 'deactivateBiometric':
      delete saved[d.server]
      reply('deactivateBiometric', { msgCode: 0 })
      break
    case 'requestReview':
      if (reviewAsked) {
        const msgValue = 'Google Play limits how often reviews can be requested. You can ask again in 30 days.'
        ui('toast', { text: msgValue, position: 'bottom', duration: 'long' })
        return reply('requestReview', { msgCode: 10, msgValue, daysLeft: 30 })
      }
      reviewAsked = true
      reply('requestReview', { msgCode: 0 })
      ui('toast', { text: '★ Simulated in-app review dialog', position: 'center', duration: 'long' })
      break
    case 'download': {
      if (!d.name || !d.url) return reply('download', { msgCode: 9 })
      try {
        const a = document.createElement('a')
        if (d.url.startsWith('data:') || /^[A-Za-z0-9+/=]+$/.test(d.url)) {
          a.href = d.url.startsWith('data:') ? d.url : 'data:application/octet-stream;base64,' + d.url
        } else a.href = d.url
        a.download = d.name
        a.target = '_blank'
        document.body.appendChild(a); a.click(); a.remove()
        reply('download', { msgCode: 0 }, 500)
      } catch { reply('download', { msgCode: 9 }) }
      break
    }
    case 'share':
      if (navigator.share) navigator.share({ title: d.title, text: d.text, url: d.url }).catch(() => {})
      else ui('sheet', { title: d.title, text: d.text, url: d.url })
      break
    case 'toast':
      ui('toast', { text: d.text, position: d.position || 'bottom', duration: d.duration || 'short' })
      break
    case 'pushLocalNotification':
      ui('notice', { title: d.title, body: d.body })
      reply('pushNotification', {
        value: 'pushNotificationReceived',
        data: { title: d.title, body: d.body, badge: 1, subtitle: '', data: {} },
      }, 600)
      break
  }
}

export function installMock() {
  if (window.mobileApp) return
  window.mobileApp = { __mock: true, postMessage: (p) => handle(p.detail || {}) }
  // Push registration + app state, as the real app does on startup.
  reply('pushNotification', { value: 'registration', data: { value: 'sim-token' } }, 600)
}

export function removeMock() {
  if (window.mobileApp?.__mock) delete window.mobileApp
}

export function simulatePush() {
  reply('pushNotification', {
    value: 'pushNotificationReceived',
    data: { title: 'Firebase push', body: 'Simulated remote notification', badge: 2, subtitle: 'demo', data: { promo: 'x' } },
  }, 100)
}

export function simulateAppState(state) {
  reply('appStateChange', { state, msg: state ? 'App is on Foreground' : 'App is on Background' }, 50)
}
