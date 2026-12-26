import { readdirSync, readFileSync } from 'node:fs'
import { services } from './app/data/services'
import { fontWaitScript, fontWaitStyle } from './app/utils/fontWait'

// Dynamic routes are invisible to the prerenderer (it does not crawl links), so every case and service page is listed.
const prerenderedPages = [
  '/', '/contact', '/privacy', '/pricing',
  ...services.map(service => `/services/${service.slug}`),
  ...readdirSync('content/projects').map(file => `/projects/${file.replace(/\.md$/, '')}`)
]

// Security headers for every route. The CSP is Report-Only for now (violations show in the browser console, nothing is blocked); promote it to
// `Content-Security-Policy` once a pass over the pages shows no violations. 'unsafe-inline' is needed by the inline font-wait script and styles in app.head.
// Third parties: Google Fonts (demo pages only, see fontWait.ts), Google Tag Manager (its container also loads Microsoft Clarity), EmailJS (contact form).
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Content-Security-Policy-Report-Only': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.google-analytics.com https://www.clarity.ms https://scripts.clarity.ms",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://*.clarity.ms",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://api.emailjs.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.clarity.ms",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  colorMode: {
    preference: 'system',
    fallback: 'light'
  },
  modules: ['@nuxt/ui', '@nuxt/content', '@nuxt/fonts', '@nuxtjs/sitemap', '@nuxtjs/robots', '@nuxt/scripts', '@nuxt/image'],
  css: ['~/assets/css/main.css'],
  components: [
    {
      path: '~/components',
      pathPrefix: false
    }
  ],
  app: {
    pageTransition: { name: 'paper-page' },
    head: {
      htmlAttrs: {
        lang: 'zh-Hant'
      },
      style: [{ innerHTML: fontWaitStyle, tagPriority: 'critical' }],
      script: [{ innerHTML: fontWaitScript, tagPriority: 'critical' }],
      link: [
        {
          rel: 'icon',
          type: 'image/png',
          href: '/favicon-96x96.png',
          sizes: '96x96'
        },
        {
          rel: 'icon',
          type: 'image/svg+xml',
          href: '/favicon.svg'
        },
        {
          rel: 'shortcut icon',
          href: '/favicon.ico'
        },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/apple-touch-icon.png'
        }
      ]
    }
  },
  runtimeConfig: {
    public: {
      siteUrl: 'https://elioflowra.com',
      emailServiceId: '',
      emailTemplateId: '',
      emailPublicKey: '',
      gtmId: 'GTM-NXZZT98P'
    }
  },
  site: {
    url: 'https://elioflowra.com',
    name: 'Elio Wei',
  },
  sitemap: {
    sources: [
      '/api/__sitemap__/urls'
    ]
  },
  fonts: {
    families: [
      // Loaded from Google by the demo pages (see app/utils/fontWait.ts).
      { name: 'Noto Sans TC', provider: 'none' },
      { name: 'Noto Serif TC', provider: 'none' },
      // Self-hosted subsets (see scripts/subset-fonts.py).
      { name: 'Sketch Heading', provider: 'none' },
      { name: 'Sketch Body', provider: 'none' }
    ]
  },
  nitro: {
    prerender: { routes: prerenderedPages }
  },
  hooks: {
    // The main-site fonts only contain the characters in use: warn when the copy has outgrown them.
    'build:before': () => {
      const known = new Set(readFileSync('app/assets/fonts/chars.txt', 'utf8'))
      const files = ['app', 'content/projects']
        .flatMap(dir => readdirSync(dir, { recursive: true, encoding: 'utf8' }).map(file => `${dir}/${file}`))
        .filter(file => /\.(vue|ts|md)$/.test(file) && !/pages[\\/]demo|maori/.test(file))
      const missing = new Set(files.flatMap(file => [...readFileSync(file, 'utf8')]).filter(char => /\p{Script=Han}/u.test(char) && !known.has(char)))
      if (missing.size) console.warn(`\n[fonts] 字型缺字：${[...missing].join('')}，請執行 python scripts/subset-fonts.py\n`)
    }
  },
  routeRules: {
    '/**': {
      prerender: true,
      headers: securityHeaders
    },
    // Reads the visitor's country from the request: must run on every request.
    '/api/geo': { prerender: false },
    // Retired case pages may still be indexed or linked: send them to the work list.
    '/projects/personal-portfolio': { prerender: false, redirect: { to: '/#projects', statusCode: 301 } },
    '/projects/weather-bike-bot': { prerender: false, redirect: { to: '/#projects', statusCode: 301 } },
    // Concept demo pages are portfolio samples: keep them out of search results and the sitemap.
    '/demo/**': {
      robots: false
    }
  },
  features: {
    // The CJK @font-face rules are ~500KB. Inlined, they push the Open Graph tags that far down the HTML.
    inlineStyles: false
  },
  experimental: {
    // Vercel does not serve the extracted /_payload.json files (404 on every page change). Inline the data in the HTML instead.
    payloadExtraction: false
  }
})
