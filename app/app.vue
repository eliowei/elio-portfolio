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