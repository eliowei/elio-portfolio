export interface ConsentState {
  analytics: boolean
}

const STORAGE_KEY = 'cookie-consent'
const NOTICE_KEY = 'cookie-notice'

let isLoaded = false
// Events fired before we know whether analytics is allowed are queued, then sent or dropped.
let gate: 'pending' | 'on' | 'off' = 'pending'
let queue: object[] = []

export const sendAnalytics = (entry: object) => {
  if (!import.meta.client) return

  if (gate === 'on') window.dataLayer?.push(entry)
  else if (gate === 'pending') queue.push(entry)
}

const readStorage = (key: string) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null // storage blocked: treat as nothing saved
  }
}

const writeStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The choice still applies for this visit.
  }
}

// Removes the Google Analytics (_ga) and Clarity (_clck, _clsk) cookies already set (host and parent-domain variants).
const clearAnalyticsCookies = () => {
  const hosts = location.hostname.split('.').map((_, i, parts) => parts.slice(i).join('.'))
  const names = document.cookie.split(';').map(c => c.split('=')[0]!.trim()).filter(name => /^_(ga|clck|clsk)/.test(name))

  for (const name of names) {
    for (const domain of [undefined, ...hosts, ...hosts.map(host => `.${host}`)]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ''}`
    }
  }
}

/**
 * Cookie / analytics consent, by region (see utils/consentRegion.ts):
 * - Europe, or country unknown: nothing loads until the visitor accepts (accept / decline banner).
 * - Elsewhere: analytics loads straight away and a notice with a single button is shown once.
 * A saved choice wins over the region, so an earlier "decline" stays declined.
 */
export const useConsent = () => {
  const banner = useState<'choice' | 'notice' | null>('cookie-banner', () => null)
  // Visitors who have, or can make, a choice get the button on the privacy page.
  const canChoose = useState('cookie-can-choose', () => false)

  const getConsent = (): ConsentState | null => {
    try {
      const value = readStorage(STORAGE_KEY)
      return value ? JSON.parse(value) : null
    } catch {
      return null
    }
  }

  const loadGTM = () => {
    if (!import.meta.client || isLoaded) return

    if (document.getElementById('gtm-script')) {
      isLoaded = true
      return
    }

    const { public: { gtmId } } = useRuntimeConfig()

    window.dataLayer = window.dataLayer || []

    window.dataLayer.push({
      'gtm.start': Date.now(),
      event: 'gtm.js'
    })

    const script = document.createElement('script')

    script.id = 'gtm-script'
    script.async = true
    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`

    document.head.appendChild(script)

    isLoaded = true
  }

  const allow = () => {
    loadGTM()
    gate = 'on'
    queue.splice(0).forEach(entry => window.dataLayer?.push(entry))
  }

  const block = () => {
    gate = 'off'
    queue = []
  }

  // Called once from app.vue after mount.
  const init = async () => {
    const consent = getConsent()

    if (consent) {
      canChoose.value = true
      if (consent.analytics) return allow()
      block()
      clearAnalyticsCookies()
      return
    }

    let mustAsk = true

    try {
      const { country } = await $fetch<{ country: string }>('/api/geo', { timeout: 3000 })
      mustAsk = requiresConsent(country)
    } catch {
      // Unknown region: ask first.
    }

    if (mustAsk) {
      block()
      canChoose.value = true
      banner.value = 'choice'
      return
    }

    allow()
    if (!readStorage(NOTICE_KEY)) banner.value = 'notice'
  }

  const save = (analytics: boolean) => {
    writeStorage(STORAGE_KEY, JSON.stringify({ analytics }))
    canChoose.value = true
    banner.value = null
  }

  const accept = () => {
    save(true)
    allow()
  }

  const reject = () => {
    save(false)
    block()
    clearAnalyticsCookies()
    // A script that is already running can only be unloaded by loading the page again.
    if (isLoaded) location.reload()
  }

  const dismiss = () => {
    writeStorage(NOTICE_KEY, 'seen')
    banner.value = null
  }

  const reopen = () => {
    banner.value = 'choice'
  }

  return { banner, canChoose, init, accept, reject, dismiss, reopen }
}
