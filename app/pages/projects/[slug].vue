<template>
  <SketchbookFrame v-if="project">
    <SketchbookCase :key="project.slug" :project="project" />
  </SketchbookFrame>
</template>

<script setup>
definePageMeta({ layout: false })

const route = useRoute()
const config = useRuntimeConfig()

const { data: project } = await useAsyncData(
  route.params.slug,
  () =>
    queryCollection('projects')
      .path(`/projects/${route.params.slug}`)
      .first()
)

if (!project.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Project Not Found',
    fatal: true
  })
}

const seoDescription = project.value.seoDescription ?? project.value.description

useSeoMeta({
  title: () => `${project.value?.title ?? ''} | Elio Wei`,
  description: seoDescription,
  ogTitle: () => project.value?.title,
  ogDescription: seoDescription,
  ogUrl: () => `${config.public.siteUrl}/projects/${route.params.slug}`,
  ogType: 'article',
  ogSiteName: 'Elio Wei',
  ogImage: () => `${config.public.siteUrl}${project.value?.cover}`,
  // Covers vary in size: drop the site-wide 1200x630 from app.vue.
  ogImageWidth: null,
  ogImageHeight: null,
  twitterCard: 'summary_large_image',
  twitterTitle: () => project.value?.title,
  twitterDescription: seoDescription,
  twitterImage: () => `${config.public.siteUrl}${project.value?.cover}`
})
useHead({
  link: [
    {
      rel: 'canonical',
      href: `${config.public.siteUrl}/projects/${route.params.slug}`
    }
  ],
  script: [
    {
      type: 'application/ld+json',
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: project.value?.title,
        description: seoDescription,
        url: `${config.public.siteUrl}/projects/${route.params.slug}`,
        image: `${config.public.siteUrl}${project.value?.cover}`,
        author: {
          '@type': 'Person',
          name: 'Elio Wei'
        }
      })
    }
  ]
})
</script>