import { fontsUrl, fontWaitScript, fontWaitStyle } from './app/utils/fontWait'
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
      noscript: [{ innerHTML: `<link rel="stylesheet" href="${fontsUrl}">` }],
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
      {
        name: 'Inter',
        provider: 'google'
      },
      // Large CJK families load from Google without blocking the first paint (see app/utils/fontWait.ts).
      { name: 'Noto Sans TC', provider: 'none' },
      { name: 'Noto Serif TC', provider: 'none' },
      { name: 'Klee One', provider: 'none' }
    ]
  },
  routeRules: {
    '/**': {
      prerender: true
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
