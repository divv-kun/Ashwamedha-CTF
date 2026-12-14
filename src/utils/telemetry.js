// Chandransh : Poora site ka observability, step-by-step tracing, Web Vitals aur error reporting yahin se control hota hai.

const MAX_SPANS = 500
const MAX_EVENTS = 250

const state = {
  initialized: false,
  sessionId: `ses_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
  activeTraceId: null,
  spans: [],
  events: [],
  vitals: {},
  errors: [],
}

// Chandransh : Check karo ki debug trace console mein dikhana hai ya nahi (DEV mode ya ?trace=1).
function isTraceVerbose() {
  if (typeof window === 'undefined') return false
  if (import.meta.env.DEV) return true
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.has('trace')) return true
    return localStorage.getItem('ashwamedha:trace') === '1'
  } catch {
    return false
  }
}

// Chandransh : Secrets ya lambi strings log na ho jayein isliye metadata ko safe size aur type mein redact karte hain.
function redactMeta(value, depth = 0) {
  if (value == null) return value
  if (depth > 2) return '[max-depth]'
  if (typeof value === 'string') {
    return value.length > 120 ? `[string:${value.length}]` : value
  }
  if (typeof value === 'number' || typeof value === 'boolean') return value
  if (Array.isArray(value)) return `[array:${value.length}]`
  if (typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      if (/token|secret|password|key|auth|cookie|email|phone/i.test(k)) {
        out[k] = '***'
      } else {
        out[k] = redactMeta(v, depth + 1)
      }
    }
    return out
  }
  return `[${typeof value}]`
}

function pushBounded(arr, item, limit) {
  arr.push(item)
  if (arr.length > limit) arr.shift()
}

function sendToEndpoint(kind, payload) {
  const endpoint = import.meta.env.VITE_TELEMETRY_ENDPOINT
  if (!endpoint || typeof window === 'undefined') return
  const body = JSON.stringify({
    kind,
    sessionId: state.sessionId,
    ts: new Date().toISOString(),
    url: window.location.pathname,
    payload,
  })
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, new Blob([body], { type: 'application/json' }))
      return
    }
    fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {})
  } catch {
    // Chandransh : Telemetry transport fail ho toh app flow kabhi nahi rukna chahiye.
  }
}

// Chandransh : Har entry point (boot, click, scroll, fetch) ke liye naya traceId banate hain.
export function newTrace(entryName, meta = {}) {
  const traceId = `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
  state.activeTraceId = traceId
  if (isTraceVerbose()) {
    console.debug(`[TRACE:START] ${traceId} -> ${entryName}`, redactMeta(meta))
  }
  return traceId
}

export function getActiveTraceId() {
  return state.activeTraceId
}

// Chandransh : Har step ka file, function, duration, touched resources aur status record karne wala span helper.
export function startSpan({ step, file, fn, line = null, traceId = state.activeTraceId, inputs = null }) {
  const tid = traceId || newTrace(step)
  const spanId = `sp_${Math.random().toString(36).slice(2, 8)}`
  const startedAt = performance.now()
  const touches = []

  const span = {
    traceId: tid,
    spanId,
    step,
    file,
    fn,
    line,
    inputs: redactMeta(inputs),
    touches,
    status: 'in_progress',
    durationMs: 0,
    ts: new Date().toISOString(),
  }

  return {
    traceId: tid,
    spanId,
    // Chandransh : Jab bhi koi I/O (storage, DOM, network, WebGL) touch ho toh yahin log karo.
    touch(kind, target, op = 'read', detail = null) {
      touches.push({ kind, target, op, detail: redactMeta(detail) })
    },
    end(status = 'ok', outputMeta = null) {
      span.durationMs = Math.round((performance.now() - startedAt) * 100) / 100
      span.status = status
      if (outputMeta != null) span.output = redactMeta(outputMeta)
      pushBounded(state.spans, span, MAX_SPANS)
      if (isTraceVerbose()) {
        const tag = status === 'error' ? '[TRACE:ERR]' : status === 'fallback' ? '[TRACE:FALLBACK]' : '[TRACE:OK]'
        console.debug(`${tag} ${tid} | ${file}:${line ?? '?'} (${fn}) -> ${step} [${span.durationMs}ms]`, {
          touches,
          output: span.output,
        })
      }
      if (status === 'error') sendToEndpoint('span_error', span)
      return span
    },
  }
}

// Chandransh : Synchronous ya async function ko trace span ke andar wrap karne ka shortcut.
export function traceStep(meta, work) {
  const sp = startSpan(meta)
  try {
    const result = work(sp)
    if (result && typeof result.then === 'function') {
      return result.then(
        (val) => {
          sp.end('ok')
          return val
        },
        (err) => {
          sp.end('error', { error: err?.message || String(err) })
          throw err
        },
      )
    }
    sp.end('ok')
    return result
  } catch (err) {
    sp.end('error', { error: err?.message || String(err) })
    throw err
  }
}

// Chandransh : User actions, section views, audio toggle aur CTFd events track karne ke liye.
export function trackEvent(name, props = {}, traceId = state.activeTraceId) {
  const entry = {
    name,
    traceId: traceId || newTrace(`event:${name}`),
    props: redactMeta(props),
    ts: new Date().toISOString(),
  }
  pushBounded(state.events, entry, MAX_EVENTS)
  if (isTraceVerbose()) {
    console.debug(`[ANALYTICS] ${entry.traceId} | ${name}`, entry.props)
  }
  sendToEndpoint('event', entry)
  return entry
}

// Chandransh : Kisi bhi runtime error, promise rejection ya ErrorBoundary crash ko centralize record karte hain.
export function reportError(error, context = {}) {
  const entry = {
    traceId: context.traceId || state.activeTraceId || newTrace('error'),
    message: error?.message || String(error),
    name: error?.name || 'Error',
    context: redactMeta(context),
    ts: new Date().toISOString(),
  }
  pushBounded(state.errors, entry, 100)
  console.warn('[Ashwamedha:Error]', entry)
  sendToEndpoint('error', entry)
  return entry
}

// Chandransh : Three.js ya canvas WebGL context loss/restore events ko track karne ke liye helper.
export function attachWebGLTracing(canvas, sceneName) {
  if (!canvas) return () => {}
  const onLost = (e) => {
    const sp = startSpan({ step: `webgl:${sceneName}:context_lost`, file: sceneName, fn: 'onWebGLContextLost' })
    sp.touch('webgl', sceneName, 'context_lost', { defaultPrevented: e.defaultPrevented })
    sp.end('fallback', { reason: 'webglcontextlost' })
    trackEvent('webgl_context_lost', { scene: sceneName }, sp.traceId)
  }
  const onRestored = () => {
    const sp = startSpan({ step: `webgl:${sceneName}:context_restored`, file: sceneName, fn: 'onWebGLContextRestored' })
    sp.touch('webgl', sceneName, 'context_restored')
    sp.end('ok')
    trackEvent('webgl_context_restored', { scene: sceneName }, sp.traceId)
  }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  return () => {
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
  }
}

// Chandransh : Core Web Vitals (LCP, CLS, INP, FCP) native PerformanceObserver se measure karte hain.
function observeWebVitals() {
  if (typeof PerformanceObserver === 'undefined') return
  const record = (metric, value) => {
    state.vitals[metric] = Math.round(value * 100) / 100
    trackEvent('web_vital', { metric, value: state.vitals[metric] })
  }

  try {
    new PerformanceObserver((list) => {
      const entries = list.getEntries()
      const last = entries[entries.length - 1]
      if (last) record('LCP', last.startTime)
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  } catch { /* Chandransh : Browser support nahi karta toh silently skip */ }

  try {
    let cls = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) cls += entry.value
      }
      record('CLS', cls)
    }).observe({ type: 'layout-shift', buffered: true })
  } catch { /* unsupported */ }

  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') record('FCP', entry.startTime)
      }
    }).observe({ type: 'paint', buffered: true })
  } catch { /* unsupported */ }

  try {
    new PerformanceObserver((list) => {
      let maxDuration = 0
      for (const entry of list.getEntries()) {
        if (entry.duration > maxDuration) maxDuration = entry.duration
      }
      if (maxDuration > 0) record('INP', maxDuration)
    }).observe({ type: 'event', durationThreshold: 40, buffered: true })
  } catch { /* unsupported */ }
}

// Chandransh : App boot par ek baar global listeners aur window.__ASHWAMEDHA_TRACE__ inspector attach karte hain.
export function initTelemetry() {
  if (state.initialized || typeof window === 'undefined') return
  state.initialized = true

  const bootTrace = newTrace('app:boot', { path: window.location.pathname })
  const sp = startSpan({ step: 'telemetry:init', file: 'src/utils/telemetry.js', fn: 'initTelemetry', line: 222, traceId: bootTrace })

  window.addEventListener('error', (event) => {
    const target = event.target
    if (target && target !== window && target.tagName) {
      reportError(new Error(`Asset load failed: <${target.tagName.toLowerCase()}>`), {
        src: target.src || target.href || 'unknown',
      })
      return
    }
    reportError(event.error || new Error(event.message || 'Window error'), {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    })
  }, true)

  window.addEventListener('unhandledrejection', (event) => {
    reportError(event.reason instanceof Error ? event.reason : new Error(String(event.reason || 'Unhandled rejection')), {
      kind: 'unhandledrejection',
    })
  })

  observeWebVitals()

  // Chandransh : Debugging easy banane ke liye dev/trace mode mein live trace snapshot window par expose karte hain.
  window.__ASHWAMEDHA_TRACE__ = {
    getSnapshot: () => ({
      sessionId: state.sessionId,
      activeTraceId: state.activeTraceId,
      vitals: { ...state.vitals },
      spans: [...state.spans],
      events: [...state.events],
      errors: [...state.errors],
    }),
    clear: () => {
      state.spans.length = 0
      state.events.length = 0
      state.errors.length = 0
    },
  }

  sp.touch('window', 'error+unhandledrejection+vitals', 'listen')
  sp.end('ok')
}
