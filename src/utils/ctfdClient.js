// Chandransh : CTFd v1 API se live scoreboard aur stats fetch karne wala traced client (real offline fallback ke saath).
import { ctfdConfig } from '../config/ctfdConfig'
import { startSpan, trackEvent } from './telemetry'

async function fetchCtfdJson(endpointKey, traceId) {
  const path = ctfdConfig.endpoints[endpointKey]
  const sp = startSpan({
    step: `ctfd:fetch:${endpointKey}`,
    file: 'src/utils/ctfdClient.js',
    fn: 'fetchCtfdJson',
    line: 5,
    traceId,
    inputs: { endpointKey, hasBaseUrl: Boolean(ctfdConfig.baseUrl) },
  })

  if (!ctfdConfig.baseUrl) {
    sp.touch('config', 'ctfdConfig.baseUrl', 'read', { configured: false })
    sp.end('fallback', { mode: 'offline', reason: 'ctfd_url_not_configured' })
    return { ok: false, mode: 'offline', reason: 'ctfd_url_not_configured', data: null }
  }

  const url = `${ctfdConfig.baseUrl.replace(/\/+$/, '')}${path}`
  sp.touch('http', url, 'read')

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) {
      sp.end('error', { status: res.status })
      trackEvent('ctfd_fetch_error', { endpointKey, status: res.status }, sp.traceId)
      return { ok: false, mode: 'offline', reason: `http_${res.status}`, data: null }
    }
    const json = await res.json()
    sp.end('ok', { success: json?.success ?? true })
    return { ok: true, mode: 'live', data: json?.data ?? json }
  } catch (err) {
    sp.end('fallback', { mode: 'offline', reason: err?.message || 'network_error' })
    trackEvent('ctfd_fetch_fallback', { endpointKey, reason: err?.name || 'Error' }, sp.traceId)
    return { ok: false, mode: 'offline', reason: err?.message || 'network_error', data: null }
  }
}

export const fetchCtfdScoreboard = (traceId) => fetchCtfdJson('scoreboardTop10', traceId)
export const fetchCtfdChallenges = (traceId) => fetchCtfdJson('challenges', traceId)
export const fetchCtfdUserStats = (traceId) => fetchCtfdJson('userStats', traceId)
