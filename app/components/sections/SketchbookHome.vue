<template>
  <SketchbookFrame class="sketchbook-home">
    <main id="main" ref="notebook" class="sheet notebook">
      <ClientOnly><SketchbookJourney /></ClientOnly>

      <section id="hero" class="note-hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <div class="tape-lift"><p class="tape-label">你好，我是 Elio。</p></div>
          <h1 id="hero-title">為小型品牌打造<br>好看、好用的<span>網站</span><br>也能串接 LINE OA</h1>
          <p>專注於網站設計與前端開發，<br>從需求討論、設計、開發到上線，<br>用清楚的流程，把想法變成落地的成果。</p>
          <div class="note-actions">
            <NuxtLink to="/contact" class="ink-button">開始討論專案 ↗</NuxtLink>
            <NuxtLink id="hero-work-link" to="#projects" class="ink-button ink-outline">查看作品 ▷</NuxtLink>
          </div>
        </div>
        <NuxtImg src="/images/sketchbook/desk.webp" alt="戴圓框眼鏡的 Elio 坐在桌前設計網站" id="hero-illustration" class="hero-art" width="1440" height="810" sizes="xs:100vw sm:100vw lg:740px" quality="70" fetchpriority="high" />
        <ClientOnly><LazyHandDrawnScene /></ClientOnly>
      </section>

      <section id="services" data-scroll-reveal class="note-services" aria-labelledby="services-title">
        <div class="services-intro">
          <p class="note-index"><span>01</span> Services</p>
          <h2 id="services-title">我能提供哪些服務？</h2>
          <p>從品牌網站到系統整合，依照你的需求，提供合適的網站解決方案。<NuxtLink to="/pricing" class="text-link">看價格與工期</NuxtLink></p>
        </div>
        <svg class="scenery pencil-rays rays-services" viewBox="0 0 36 34" fill="none" aria-hidden="true">
          <path d="M6 13Q5 8 3 5m12 10L17 2m5 18q5-6 12-9" />
        </svg>
        <div class="service-notes">
          <NuxtLink v-for="service in services" :key="service.id" :data-service-card="service.id" :to="'/services/' + service.slug" class="paper-note">
            <PencilIcon :name="service.icon" />
            <h3>{{ service.title }}</h3>
            <p>{{ service.description }}</p>
            <p class="service-price">{{ priceLabel(service) }}</p>
          </NuxtLink>
        </div>
      </section>

      <svg class="scenery scenery-grass grass-services" viewBox="0 0 76 40" fill="none" aria-hidden="true">
  <path d="M29 34C24 24 14 20 5 24c8 1 15 5 19 10M34 34C31 23 33 10 40 4c-1 10-5 16-4 29M41 34c4-12 14-20 24-20-7 5-14 12-18 20M26 36l-9 1m28-1 14 2" />
</svg>

      <section id="projects" data-scroll-reveal class="note-works" aria-labelledby="works-title">
        <svg class="scenery pencil-rays rays-works" viewBox="0 0 36 34" fill="none" aria-hidden="true">
          <path d="M6 13Q5 8 3 5m12 10L17 2m5 18q5-6 12-9" />
        </svg>
        <div class="work-intro">
          <p class="note-index"><span>02</span> Works</p>
          <h2 id="works-title">精選作品</h2>
          <p>從內容規劃、介面設計到開發，<br>看看網站與整合專案的實作成果。</p>
          <NuxtLink to="#project-carousel" class="ink-button ink-outline">瀏覽作品 ↗</NuxtLink>
        </div>
        <FeaturedProjects :projects="projects" />
      </section>

      <svg class="scenery scenery-grass grass-works" viewBox="0 0 76 40" fill="none" aria-hidden="true">
  <path d="M29 34C24 24 14 20 5 24c8 1 15 5 19 10M34 34C31 23 33 10 40 4c-1 10-5 16-4 29M41 34c4-12 14-20 24-20-7 5-14 12-18 20M26 36l-9 1m28-1 14 2" />
</svg>

      <section id="process" data-scroll-reveal class="note-process" aria-labelledby="process-title">
        <div>
          <p class="note-index"><span>03</span> Process</p>
          <h2 id="process-title">合作流程：從想法到上線</h2>
          <p>先對齊需求與分工，再一步步把網站做出來。</p>
        </div>
        <ol class="process-notes">
          <li v-for="(step, index) in steps" :key="step.title" class="paper-note" :style="{ '--arrow-order': index }">
            <UIcon :name="step.icon" aria-hidden="true" />
            <h3>{{ step.title }}</h3>
            <p>{{ step.description }}</p>
            <svg v-if="index < steps.length - 1" class="process-arrow" viewBox="0 0 24 16" fill="none" aria-hidden="true">
              <path d="M2 8 Q10 7 20 8 M15 3l6 5-6 5" />
              <path class="process-arrow-ink" pathLength="1" d="M2 8 Q10 7 20 8 M15 3l6 5-6 5" />
            </svg>
            <span v-else class="process-stamp" aria-hidden="true">LAUNCH</span>
          </li>
        </ol>
      </section>

      <section id="about" data-scroll-reveal class="note-about" aria-labelledby="about-title">
        <div class="about-copy">
          <p class="note-index"><span>04</span> About</p>
          <h2 id="about-title">關於我</h2>
          <p>我是 Elio，做網站設計與前端開發，也幫店家串接 LINE 和管理後台。</p>
          <p>從介紹品牌的網站、一頁式活動頁，到 LINE 預約、後台和自動化工具，我都能從規劃做到上線。不限產業，剛起步、還沒想清楚要做什麼，也可以先聊聊。</p>
          <p>我習慣先弄懂客人會問什麼、店家每天要處理什麼，再決定頁面怎麼排、功能要不要做。用不到的功能，我會直接說不需要。</p>
        </div>
        <svg class="scenery pencil-rays rays-about" viewBox="0 0 36 34" fill="none" aria-hidden="true">
          <path d="M6 13Q5 8 3 5m12 10L17 2m5 18q5-6 12-9" />
        </svg>
        <figure class="polaroid">
          <NuxtImg src="/images/sketchbook/portrait.webp" alt="Elio 的手繪品牌人物" width="286" height="392" loading="lazy" />
        </figure>
        <div class="paper-note about-note">
          <h3 class="tape-label">我的特點</h3>
          <ul>
            <li v-for="(point, index) in strengths" :key="point" :style="{ '--check-order': index }">
              <svg class="check-ink" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21 10.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.5" />
                <path class="check-mark" pathLength="1" d="m9 11 3 3L22 4" />
              </svg>{{ point }}
            </li>
          </ul>
        </div>
        <svg class="scenery pencil-sprig" viewBox="0 0 74 96" aria-hidden="true">
          <path d="M8 90Q33 59 60 10m-23 39Q17 48 14 27q21 2 23 22Zm9-14Q47 15 65 7q0 20-19 28ZM29 63q15-17 36-13-11 18-36 13Zm-8 10Q5 69 5 53q16 5 16 20Z" />
          <path class="pencil-sprig-veins" d="m33 45-13-12m30-3 11-17M34 60l23-7M18 68l-9-11" />
        </svg>
      </section>

      <section id="faq" data-scroll-reveal class="notebook-faq" aria-labelledby="notebook-faq-title">
        <h2 id="notebook-faq-title">常見問題</h2>
        <dl>
          <div v-for="item in questions" :key="item.q">
            <dt>{{ item.q }}</dt>
            <dd>{{ item.a }}</dd>
          </div>
        </dl>
      </section>

      <section id="contact" data-scroll-reveal class="note-contact" aria-labelledby="contact-title">
        <figure id="journey-destination" class="arrival-art">
          <img src="/images/sketchbook/pose-pencil.webp" alt="抱著鉛筆的 Elio 手繪人物" aria-hidden="true" width="172" height="320" loading="lazy" decoding="async">
        </figure>
        <div>
          <p class="note-index"><span>05</span> Let’s Create</p>
          <h2 id="contact-title">一起開始你的網站計畫吧！</h2>
          <p>無論是品牌網站、活動頁面，或系統開發，<br class="hidden sm:block">都歡迎和我聊聊，一起確認網站需要做到什麼。</p>
          <div class="note-actions">
            <NuxtLink to="/contact" class="ink-button"><UIcon name="i-lucide-mail" aria-hidden="true" /> 合作洽詢 ↗</NuxtLink>
            <a :href="threadsUrl" target="_blank" rel="noopener noreferrer" class="ink-button ink-outline">用脆私訊我 ↗</a>
          </div>
        </div>
        <svg class="scenery pencil-cloud" viewBox="0 0 78 32" fill="none" aria-hidden="true">
          <path d="M4 25q5-10 16-8 3-10 14-8 7-9 17-4 6 3 6 9 13-3 17 7-27 4-69 4" />
        </svg>
        <img src="/images/sketchbook/inquiry-mountain-right.webp" alt="手繪山景插圖" aria-hidden="true" width="560" height="212" loading="lazy" decoding="async" class="scenery scenery-mountain">
      </section>
    </main>
    <!-- Foreground: leaves close to the eye, out of focus, in the margins of wide screens only. -->
    <div class="foreground" aria-hidden="true">
      <svg v-for="side in 4" :key="side" class="foreground-leaf" viewBox="0 0 74 96">
        <path d="M8 90Q33 59 60 10m-23 39Q17 48 14 27q21 2 23 22Zm9-14Q47 15 65 7q0 20-19 28ZM29 63q15-17 36-13-11 18-36 13Zm-8 10Q5 69 5 53q16 5 16 20Z" />
      </svg>
    </div>

  </SketchbookFrame>
</template>

<script setup>
import { threadsUrl } from '~/data/contact'
import { formatPrice, priceLabel, services, weeksLabel } from '~/data/services'

defineProps({ projects: { type: Array, default: () => [] } })

const notebook = ref(null)
let revealObserver
let portraitObserver

onMounted(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // Start once the section's top is well inside the screen, not as it touches the bottom edge: 18% on desktop
  // (tall screens show a lot of the section at once), 10% on phones.
  const inset = window.innerWidth >= 1024 ? 18 : 10
  revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.remove('is-awaiting-reveal')
      entry.target.classList.add('is-revealing')
      revealObserver.unobserve(entry.target)
    }
  }, { rootMargin: `0px 0px -${inset}% 0px` })

  for (const section of notebook.value.querySelectorAll('[data-scroll-reveal]')) {
    if (section.getBoundingClientRect().top < window.innerHeight * (1 - inset / 100)) continue
    section.classList.add('is-awaiting-reveal')
    revealObserver.observe(section)
  }

  // Graphite Reveal on the About portrait. Hidden up front so it never flashes before the strokes start;
  // a portrait already on screen at load is left alone.
  const portrait = notebook.value.querySelector('.note-about .polaroid img')
  if (portrait && portrait.getBoundingClientRect().top >= window.innerHeight) {
    portrait.style.visibility = 'hidden'
    portraitObserver = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setTimeout(async () => {
        try { await graphiteReveal(portrait) }
        catch { portrait.style.visibility = '' } // whatever fails, the portrait must never stay hidden
      }, 500)
    }, { threshold: .6 })
    portraitObserver.observe(portrait)
  }
})

onBeforeUnmount(() => {
  revealObserver?.disconnect()
  portraitObserver?.disconnect()
})
const steps = [
  { title: '需求討論', description: '了解目標與需求', icon: 'i-lucide-messages-square' },
  { title: '規劃設計', description: '架構與視覺提案', icon: 'i-lucide-panels-top-left' },
  { title: '開發實作', description: '功能開發與整合', icon: 'i-lucide-code-xml' },
  { title: '測試上線', description: '測試與正式發布', icon: 'i-lucide-rocket' },
]
const strengths = ['設計和開發都由我做，畫面和成品不會有落差', '網站、LINE 和後台可以一起規劃，不用分開找人', '從討論到上線都直接找我，價格和工期先講清楚']
const costAnswer = services.filter(service => service.price !== null)
  .map(service => `${service.title} ${formatPrice(service.price)} 起、${weeksLabel(service)}`).join('；') + '。LINE Bot 擴充功能與系統開發依需求報價，價格頁可以先試算。'
const questions = [
  { q: '網站費用與製作時間怎麼估？', a: costAnswer },
  { q: '沒有完整文案或照片可以先討論嗎？', a: '可以。先提供現有資料與想介紹的服務，合作前再確認要補哪些素材。' },
  { q: '上線後可以自己更新內容嗎？', a: '可以依更新頻率和內容規劃管理方式，後台與交接範圍會在報價時確認。' },
  { q: '網站包含 SEO 或 LINE 整合嗎？', a: '網站包含基本 SEO 設定，並提交到 Google 和 Bing 搜尋，但不保證排名。持續 SEO 經營和 LINE 整合可另外討論。' },
]
</script>

