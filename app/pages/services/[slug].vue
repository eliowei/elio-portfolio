<template>
  <SketchbookFrame>
    <main id="main" class="sheet service-page">
      <section class="service-hero" aria-labelledby="service-title">
        <div>
          <NuxtLink to="/#services" class="service-back">← 全部服務</NuxtLink>
          <p class="note-index"><span>Service</span></p>
          <h1 id="service-title">{{ service.title }}</h1>
          <p class="service-lead">{{ service.lead }}</p>
        </div>
        <aside class="paper-note service-quote" aria-label="價格與工期">
          <dl>
            <div><dt>價格</dt><dd>{{ priceLabel(service) }}</dd></div>
            <div v-if="service.priceNote"><dt>價格說明</dt><dd class="quote-note">{{ service.priceNote }}</dd></div>
            <div><dt>大約工期</dt><dd>{{ weeksLabel(service) }}</dd></div>
          </dl>
          <p v-if="service.weeks">工期從確認報價、素材齊全後開始算。</p>
          <div class="note-actions">
            <NuxtLink :to="contactLink" class="ink-button">洽詢這項服務 ↗</NuxtLink>
            <NuxtLink v-if="service.price !== null" :to="{ path: '/pricing', query: { service: service.id }, hash: '#estimate' }" class="ink-button ink-outline">試算價格</NuxtLink>
          </div>
        </aside>
      </section>

      <div class="service-columns">
        <section aria-labelledby="service-fits">
          <h2 id="service-fits">適合誰</h2>
          <ul class="service-list"><li v-for="item in service.fits" :key="item"><UIcon name="i-lucide-square-check-big" aria-hidden="true" />{{ item }}</li></ul>
        </section>
        <section aria-labelledby="service-includes">
          <h2 id="service-includes">包含內容</h2>
          <ul class="service-list"><li v-for="item in service.includes" :key="item"><UIcon name="i-lucide-square-check-big" aria-hidden="true" />{{ item }}</li></ul>
          <p class="service-note">{{ service.notIncluded }}</p>
        </section>
      </div>

      <section v-if="service.modules" aria-labelledby="service-modules">
        <h2 id="service-modules">可以加上的擴充功能</h2>
        <p>需要哪個就加哪個，依選擇的項目另外報價。{{ service.modulesNote }}</p>
        <ul class="service-list service-modules"><li v-for="item in service.modules" :key="item"><UIcon name="i-lucide-square-plus" aria-hidden="true" />{{ item }}</li></ul>
      </section>

      <section v-if="service.levels" aria-labelledby="service-levels">
        <h2 id="service-levels">參考價格</h2>
        <p>實際價格依功能範圍調整，聊過需求後再給正式報價。</p>
        <ServiceLevels :levels="service.levels" />
      </section>

      <section aria-labelledby="service-cases">
        <h2 id="service-cases">可以參考的作品</h2>
        <div class="service-cases">
          <NuxtLink v-for="item in cases" :key="item.slug" :to="item.path" class="paper-note">
            <NuxtImg :src="item.cover" :alt="item.card.title + '實作畫面'" width="800" sizes="xs:90vw sm:90vw md:540px" loading="lazy" />
            <h3>{{ item.card.title }} ↗</h3>
            <p>{{ item.caseStudy?.label ?? item.card.description }}</p>
          </NuxtLink>
        </div>
      </section>

      <section aria-labelledby="service-others">
        <h2 id="service-others">其他服務</h2>
        <ul class="service-others">
          <li v-for="item in others" :key="item.id"><NuxtLink :to="'/services/' + item.slug" class="text-link">{{ item.title }}</NuxtLink><span>{{ priceLabel(item) }}</span></li>
        </ul>
      </section>

      <ServiceInvitation :to="contactLink" />
    </main>
  </SketchbookFrame>
</template>

<script setup>
import { priceLabel, services, weeksLabel } from '~/data/services'

definePageMeta({ layout: false })

const route = useRoute()
const config = useRuntimeConfig()
const service = services.find(item => item.slug === route.params.slug)
if (!service) throw createError({ statusCode: 404, statusMessage: 'Service Not Found', fatal: true })

const others = services.filter(item => item !== service)
const contactLink = { path: '/contact', query: { service: service.id } }

const { data } = await useAsyncData(`service-${service.slug}`, () =>
  queryCollection('projects').where('slug', 'IN', service.cases).select('slug', 'path', 'cover', 'card', 'caseStudy').all())
const cases = computed(() => service.cases.map(slug => data.value?.find(item => item.slug === slug)).filter(Boolean))

const url = `${config.public.siteUrl}/services/${service.slug}`
const title = `${service.title}｜內容、價格與工期 | Elio Wei`

useSeoMeta({
  title,
  description: service.seoDescription,
  ogTitle: title,
  ogDescription: service.seoDescription,
  ogUrl: url,
  twitterTitle: title,
  twitterDescription: service.seoDescription
})
useHead({
  link: [{ rel: 'canonical', href: url }],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title,
      description: service.seoDescription,
      url,
      areaServed: 'TW',
      provider: { '@id': `${config.public.siteUrl}/#person` },
      ...(service.price !== null && {
        offers: { '@type': 'Offer', url, priceSpecification: { '@type': 'PriceSpecification', minPrice: service.price, priceCurrency: 'TWD' } }
      })
    })
  }]
})
</script>

<style src="~/assets/css/sketchbook-service.css"></style>
