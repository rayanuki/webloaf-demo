import { useCallback, useEffect, useRef, useState } from 'react'
import { isAppContainer, hasBridge, send } from './bridge.js'
import { installMock, removeMock } from './mock.js'

const ts = () => new Date().toLocaleTimeString([], { hour12: false })

// Central hook: handshake, listener, response state and the event log.
export function useWebloaf() {
  const native = useRef(isAppContainer()).current
  const [simulate, setSimulate] = useState(!native)
  const [log, setLog] = useState([])
  const [device, setDevice] = useState(null)
  const [last, setLast] = useState({}) // message -> latest detail
  const [pushes, setPushes] = useState([])
  const [appState, setAppState] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [, bump] = useState(0)

  const addLog = useCallback((dir, message, payload) => {
    setLog((l) => [{ id: Math.random(), t: ts(), dir, message, payload }, ...l].slice(0, 200))
  }, [])

  // Install / remove the simulator before anything is sent.
  if (simulate && !native && !hasBridge()) installMock()
  if (!simulate && !native && window.mobileApp?.__mock) removeMock()

  // Listener from Native -> Webpage.
  useEffect(() => {
    const onMsg = (event) => {
      const resp = event.detail || {}
      addLog('in', resp.message, resp.data)
      setLast((s) => ({ ...s, [resp.message]: resp }))
      switch (resp.message) {
        case 'appLoaded': setDevice(resp.data?.device ?? resp.data); setLoaded(true); break
        case 'pushNotification': setPushes((p) => [resp, ...p].slice(0, 20)); break
        case 'appStateChange': setAppState(resp.data); break
        default:
      }
    }
    window.addEventListener('messageFromNative', onMsg)
    return () => window.removeEventListener('messageFromNative', onMsg)
  }, [addLog])

  const post = useCallback((message, params = {}) => {
    const ok = send(message, params)
    addLog(ok ? 'out' : 'err', message, ok ? params : { ...params, error: 'No bridge: not running in the app' })
    return ok
  }, [addLog])

  // Handshake: only after the page is 100% loaded.
  const handshake = useCallback(() => {
    setLoaded(false); setDevice(null)
    return post('onPageLoaded')
  }, [post])

  useEffect(() => {
    const go = () => setTimeout(handshake, 100)
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => window.removeEventListener('load', go)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulate])

  const toggleSimulate = (v) => { setSimulate(v); bump((n) => n + 1) }

  return {
    native, simulate, toggleSimulate, bridge: hasBridge(), loaded, device, last, pushes,
    appState, log, clearLog: () => setLog([]), post,
  }
}
