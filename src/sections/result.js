import { FRIENDLY } from '../bridge.js'

// How a section reads the app's reply to a message.
export const OK = (r) => r && Number(r.data?.msgCode) === 0
export const bioTone = (r) => (OK(r) ? 'ok' : 'bad')
export const why = (r) => FRIENDLY[Number(r.data?.msgCode)] || `Something went wrong (code ${r.data?.msgCode}).`
