// Chandransh : cruxipher-ctfd-2026 (CTFd v3.8.9) ke real endpoints, platform routes aur dynamic scoring rules yahan mapped hain.

export const ctfdConfig = {
  // Chandransh : Jab CTFd server deploy ho toh VITE_CTFD_URL env var set karo; null hone par site offline fallback chalati hai.
  baseUrl: import.meta.env.VITE_CTFD_URL || null,

  // Chandransh : CTFd v3.8.9 ke verified REST API v1 paths (CTFd/api/v1/).
  endpoints: {
    scoreboard: '/api/v1/scoreboard',
    scoreboardTop10: '/api/v1/scoreboard/top/10',
    challenges: '/api/v1/challenges',
    challengeStats: '/api/v1/statistics/challenges',
    userStats: '/api/v1/statistics/users',
    configs: '/api/v1/configs',
  },

  // Chandransh : CTFd web UI routes jo registration aur live competition ke liye link honge.
  routes: {
    register: '/register',
    login: '/login',
    challenges: '/challenges',
    scoreboard: '/scoreboard',
    teams: '/teams',
  },

  // Chandransh : CTFd dynamic_challenges plugin ke standard scoring model ka reference.
  scoringModel: {
    type: 'dynamic',
    decayFunction: 'logarithmic',
    userMode: 'teams',
  },
}

// Chandransh : Config ya external links ke liye safe URL scheme allowlist (javascript:/data: block karne ke liye).
export function safeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null
  const trimmed = rawUrl.trim()
  if (trimmed.startsWith('/')) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (['https:', 'http:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

// Chandransh : CTFd ka full URL safely build karne ke liye helper.
export function ctfdUrl(routePath) {
  if (!ctfdConfig.baseUrl) return null
  const base = ctfdConfig.baseUrl.replace(/\/+$/, '')
  return safeExternalUrl(`${base}${routePath}`)
}
