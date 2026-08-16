const CHANNEL_NAME = 'react-3d-text-controller'

let controlRefs = null

// Capture the query string ONCE at module load, before any syncURL() rewrite.
const INITIAL_SEARCH =
  typeof window !== 'undefined' ? window.location.search : ''

/**
 * setController - called by TextEngine after all setters are built.
 * Exposes an API that lets an AI / script / other tab drive the app.
 */
export function setController(refs) {
  controlRefs = refs
  if (typeof window !== 'undefined') {
    window.__text3d = api
    setupChannel()
  }
}

function setupChannel() {
  if (typeof BroadcastChannel === 'undefined') return
  const channel = new BroadcastChannel(CHANNEL_NAME)
  channel.onmessage = (event) => {
    const { action, payload } = event.data || {}
    if (action && typeof api[action] === 'function') {
      api[action](payload)
    }
  }
  window.__text3dChannel = channel
}

/** Parse URL query params (e.g. ?text=HELLO&size=14&color=%23ff00cc) into state. */
export function stateFromURL(search = INITIAL_SEARCH) {
  const params = new URLSearchParams(search)
  const result = {}
  const numericKeys = [
    'size', 'depth', 'bevelSize', 'letterSpacing', 'lineHeight',
    'metalness', 'roughness', 'clearcoat', 'transmission', 'ior', 'thickness',
    'textureScale', 'displacementScale', 'embossScale', 'envIntensity',
    'strokeThickness', 'lightAngle', 'lightTilt',
  ]
  const boolKeys = [
    'wireframe', 'useGradient', 'autoRotate', 'transparentBg',
    'useLayeredStroke', 'strokeEnabled', 'effectsEnabled', 'bloom',
    'godRays', 'chromaticAberration', 'vignette', 'contactShadows',
    'stars', 'sparkles',
  ]
  const stringKeys = [
    'text', 'color', 'gradientStart', 'gradientEnd', 'gradientType',
    'bgColor', 'materialType', 'envPreset', 'textureStyle',
    'strokeColor', 'layeredStrokeColor',
  ]

  for (const key of stringKeys) {
    if (params.has(key)) result[key] = params.get(key)
  }
  for (const key of numericKeys) {
    if (params.has(key)) {
      const v = parseFloat(params.get(key))
      if (!isNaN(v)) result[key] = v
    }
  }
  for (const key of boolKeys) {
    if (params.has(key)) result[key] = params.get(key) === 'true' || params.get(key) === '1'
  }
  return result
}

/** Update the URL with the current state (so links are shareable / requestable). */
export function syncURL(state) {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  const params = new URLSearchParams(url.search)
  // Only persist keys that have a corresponding setter (i.e. are controllable).
  const controllable = [
    'text', 'color', 'gradientStart', 'gradientEnd', 'gradientType', 'bgColor',
    'materialType', 'envPreset', 'textureStyle', 'strokeColor', 'layeredStrokeColor',
    'size', 'depth', 'bevelSize', 'letterSpacing', 'lineHeight', 'metalness',
    'roughness', 'clearcoat', 'transmission', 'ior', 'thickness', 'textureScale',
    'displacementScale', 'embossScale', 'envIntensity', 'strokeThickness',
    'lightAngle', 'lightTilt',
    'wireframe', 'useGradient', 'autoRotate', 'transparentBg', 'useLayeredStroke',
    'strokeEnabled', 'effectsEnabled', 'bloom', 'godRays', 'chromaticAberration',
    'vignette', 'contactShadows', 'stars', 'sparkles',
  ]
  for (const key of controllable) {
    if (state[key] !== undefined && state[key] !== null && typeof state[key] !== 'object') {
      params.set(key, String(state[key]))
    }
  }
  params.delete('tab')
  url.search = params.toString()
  window.history.replaceState({}, '', url)
}

const api = {
  /** Set any state value: api.set('text', 'HELLO') or api.setText('HELLO') */
  set(key, value) {
    if (!controlRefs) return false
    const setter = controlRefs[`set${key.charAt(0).toUpperCase()}${key.slice(1)}`]
    if (typeof setter === 'function') {
      setter(value)
      return true
    }
    return false
  },
  /** Set many at once: api.apply({ text: 'NEON', color: '#ff00cc', size: 14 }) */
  apply(patch) {
    if (!patch || typeof patch !== 'object') return false
    let ok = false
    for (const [key, value] of Object.entries(patch)) {
      if (this.set(key, value)) ok = true
    }
    return ok
  },
  setText(v) { return this.set('text', v) },
  setColor(v) { return this.set('color', v) },
  setSize(v) { return this.set('size', v) },
  setDepth(v) { return this.set('depth', v) },
  setEnvPreset(v) { return this.set('envPreset', v) },
  setMaterialType(v) { return this.set('materialType', v) },
  setBloom(v) { return this.set('bloom', v) },
  setStars(v) { return this.set('stars', v) },
  setSparkles(v) { return this.set('sparkles', v) },
  setGodRays(v) { return this.set('godRays', v) },
  setContactShadows(v) { return this.set('contactShadows', v) },
}

/**
 * Remote control: any AI/agent (or a second tab / injected script) can post to the channel:
 *   new BroadcastChannel('react-3d-text-controller').postMessage({ action: 'apply', payload: { text: 'HELLO' } })
 * or call window.__text3d.apply(...) directly.
 */
export const channelName = CHANNEL_NAME