<template>
  <ClientOnly>
    <PageOverlay />
    <Transition name="cookie">
      <CookieBanner v-if="banner" :mode="banner" @accept="accept" @reject="reject" @dismiss="dismiss" />
    </Transition>
  </ClientOnly>

  <NuxtLoadingIndicator color="#9e432c" :height="3" />
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<script setup>
const config = useRuntimeConfig()
const personId = `${config.public.siteUrl}/#person`
const websiteId = `${config.public.siteUrl}/#website`

// Site-wide identity: ties the website, the person and the social profiles together on every page.
useHead({
  script: [{
    key: 'ld-identity',
    type: 'application/ld+json',
    children: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': websiteId,
          name: 'Elio Wei',
          url: config.public.siteUrl,
          inLanguage: 'zh-Hant',
          publisher: { '@id': personId }
        },
        {
          '@type': 'Person',
          '@id': personId,
          name: 'Elio Wei',
          alternateName: 'Elio Lee',
          jobTitle: 'Frontend Engineer',
          url: config.public.siteUrl,
          mainEntityOfPage: { '@id': websiteId },
          description: 'Brand websites, landing pages and LINE Official Account integrations.',
          sameAs: [
            'https://portfolio.elioflowra.com/',
            'https://github.com/eliowei',
            'https://www.instagram.com/z220168722/',
            'https://www.threads.com/@eliolee0925'
          ]
        }
      ]
    })
  }]
})

useHead({
  link: [{ rel: 'preload', as: 'image', href: '/images/sketchbook/page-tear-edge.webp', media: '(prefers-reduced-motion: no-preference)' }],
})
const { banner, init, accept, reject, dismiss } = useConsent()

useSeoMeta({
  ogType: 'website',
  ogSiteName: 'Elio Wei',
  ogImage: `${config.public.siteUrl}/images/og-image-v2.jpg`,
  // Lets Meta render the image on the very first share, before it has fetched it.
  ogImageWidth: 1200,
  ogImageHeight: 630,

  twitterCard: 'summary_large_image',
  twitterImage: `${config.public.siteUrl}/images/og-image-v2.jpg`
})

onMounted(() => {
  const run = () => init()

  if ('requestIdleCallback' in window) {
    requestIdleCallback(run, {
      timeout: 3000
    })
  } else {
    setTimeout(run, 1000)
  }
})
</script>