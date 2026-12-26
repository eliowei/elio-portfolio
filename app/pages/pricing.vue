<template>
  <SketchbookFrame>
    <main id="main" class="sheet service-page">
      <section aria-labelledby="pricing-title">
        <p class="note-index"><span>Pricing</span></p>
        <h1 id="pricing-title">價格與工期</h1>
        <p class="service-lead">先看起價和大約工期，再試算你需要的內容。正式報價會在確認範圍後提供。</p>
        <div class="pricing-cards">
          <article v-for="item in services" :key="item.id" class="paper-note">
            <h2>{{ item.title }}</h2>
            <p class="pricing-price">{{ priceLabel(item) }}</p>
            <p v-if="item.priceNote">{{ item.priceNote }}</p>
            <p>工期：{{ weeksLabel(item) }}</p>
            <ul class="service-list"><li v-for="line in item.includes.slice(0, 5)" :key="line"><UIcon name="i-lucide-square-check-big" aria-hidden="true" />{{ line }}</li></ul>
            <NuxtLink :to="'/services/' + item.slug" class="text-link">看完整內容與案例</NuxtLink>
          </article>
        </div>
      </section>

      <section id="estimate" aria-labelledby="estimate-title">
        <h2 id="estimate-title">試算看看</h2>
        <div class="estimate">
          <form ref="formEl" class="estimate-form" @submit.prevent>
            <fieldset>
              <legend>1. 你想達成什麼？</legend>
              <label v-for="item in goals" :key="item.id" class="estimate-option" :class="{ 'is-on': goal === item.id }">
                <input type="radio" name="goal" :value="item.id" :checked="goal === item.id" @change="applyGoal(item)">
                <span>{{ item.title }}<small>{{ item.note }}</small></span>
              </label>
              <p class="estimate-extra">想做會員、訂單或內部管理系統？<a href="#system" class="text-link">看系統開發的參考價格</a></p>
            </fieldset>
            <fieldset>
              <legend>2. 要做哪些？</legend>
              <label v-for="item in websites" :key="item.id" class="estimate-option" :class="{ 'is-on': website === item.id }">
                <input v-model="website" type="radio" name="website" :value="item.id">
                <span>{{ item.title }}</span><b>{{ priceLabel(item) }}</b>
              </label>
              <label class="estimate-option" :class="{ 'is-on': !website }">
                <input v-model="website" type="radio" name="website" value="" @change="line = true">
                <span>不需要網站</span>
              </label>
              <label class="estimate-option" :class="{ 'is-on': line }">
                <input v-model="line" type="checkbox" name="line" :disabled="!website">
                <span>{{ lineService.title }}<small>可以和網站一起做</small></span><b>{{ priceLabel(lineService) }}</b>
              </label>
            </fieldset>
            <TransitionGroup :css="false" @enter="unfold" @leave="fold">
              <fieldset v-for="step in steps" :key="step.title">
                <legend>{{ step.title }}</legend>
                <TransitionGroup :css="false" @enter="unfold" @leave="fold">
                  <div v-for="item in step.included" :key="item.title" class="estimate-option is-included">
                    <i class="estimate-tick" aria-hidden="true" />
                    <span>{{ item.title }}<small>{{ item.note }}</small></span><b>已包含</b>
                  </div>
                  <label v-for="item in step.items" :key="item.id" class="estimate-option" :class="{ 'is-on': chosen.includes(item) }">
                    <select v-if="item.per" v-model.number="amounts[item.id]" :aria-label="item.title + '數量'">
                      <option v-for="count in item.max + 1" :key="count" :value="count - 1">{{ count - 1 }} {{ item.per }}</option>
                    </select>
                    <input v-else v-model="amounts[item.id]" type="checkbox" :name="item.id" :true-value="1" :false-value="0" :disabled="!ready(item)">
                    <span>{{ item.title }}<small>{{ item.note }}{{ ready(item) ? '' : '（要先選線上預約）' }}</small></span><b>+{{ item.rate ? item.rate * 100 + '%' : formatPrice(item.price) }}</b>
                  </label>
                </TransitionGroup>
              </fieldset>
            </TransitionGroup>
            <p class="estimate-extra">需要串接其他系統，請先告訴我名稱，確認可行後再報價。</p>
          </form>
          <aside id="estimate-result" class="paper-note estimate-result">
            <h3 class="tape-label">估價單</h3>
            <p ref="priceEl" class="pricing-price" aria-hidden="true">{{ rangeText(shown) }}<span :key="total" class="estimate-underline" /></p>
            <div aria-live="polite">
              <p class="sr-only">{{ range }}</p>
              <p>{{ duration }}</p>
            </div>
            <TransitionGroup tag="ul" class="estimate-lines" :css="false" @enter="unfold" @leave="fold">
              <li v-for="item in picked" :key="item.id"><span>{{ item.title }}</span><span>{{ formatPrice(item.price) }}</span></li>
              <li v-for="item in chosen" :key="item.id"><span>{{ item.title }}<template v-if="item.per"> × {{ amounts[item.id] }} {{ item.per }}</template></span><span>{{ formatPrice(cost(item)) }}</span></li>
            </TransitionGroup>
            <p>上限多留兩成，給討論後才會確定的細節。這是參考金額，不是正式報價。</p>
            <h4>另外付給平台的費用</h4>
            <TransitionGroup tag="ul" class="estimate-notes" :css="false" @enter="unfold" @leave="fold"><li v-for="item in platformFees" :key="item">{{ item }}</li></TransitionGroup>
            <h4>你要準備</h4>
            <TransitionGroup tag="ul" class="estimate-notes" :css="false" @enter="unfold" @leave="fold"><li v-for="item in prepare" :key="item">{{ item }}</li></TransitionGroup>
            <NuxtLink :to="{ path: '/contact', query: { service: picked.at(-1).id } }" class="ink-button" @click="draft = summary">帶著這份試算洽詢 ↗</NuxtLink>
          </aside>
        </div>
        <Transition name="estimate-strip">
          <a v-if="showStrip" href="#estimate-result" class="estimate-strip"><span>目前估價</span><b>{{ rangeText(shown) }}</b><UIcon name="i-lucide-arrow-up" :class="{ 'is-down': !stripUp }" aria-hidden="true" /></a>
        </Transition>
      </section>

      <section id="system" aria-labelledby="pricing-system">
        <h2 id="pricing-system">系統開發參考價</h2>
        <p>系統的範圍差異大，先用這四種規模抓方向，聊過需求後再給正式報價。</p>
        <ServiceLevels :levels="system.levels" />
        <p class="estimate-extra">不開發 POS 收銀系統。店裡現有的 POS 如果提供資料串接，可以先評估再報價。</p>
        <NuxtLink :to="'/services/' + system.slug" class="text-link">看系統開發的內容與案例</NuxtLink>
      </section>

      <section aria-labelledby="pricing-how">
        <h2 id="pricing-how">價格怎麼算</h2>
        <dl class="pricing-how">
          <div><dt>固定起價，不按時計費</dt><dd>網站第一頁 NT$8,000，之後每頁 NT$3,000。起價對應列明的內容，確認範圍後再給正式報價。</dd></div>
          <div><dt>超出的部分逐項加</dt><dd>多的頁面、後台、預約或語言版本分開列，要不要做由你決定。</dd></div>
          <div><dt>修改 2 次</dt><dd>一頁式和品牌網站完稿前可修改 2 次，之後每次 NT$500。更換方向或增加內容會另外估價。</dd></div>
          <div><dt>動畫怎麼算</dt><dd>捲動淡入、滑過效果和 1 區簡單景深已包含。分層立體場景、固定畫面捲動、前後對比拉桿等進階動畫，每區加 NT$3,000。3D、小遊戲和角色動畫另外報價，NT$10,000 起。</dd></div>
          <div><dt>付款方式</dt><dd>確認報價後先付 50% 訂金，網站上線前付清尾款。</dd></div>
          <div><dt>急件</dt><dd>總價加 30%，接案前會先確認檔期和完成日期。</dd></div>
          <div><dt>工期看素材</dt><dd>工期從確認報價、文案和照片齊全後開始算，素材晚到就會順延。</dd></div>
          <div><dt>不含在內的費用</dt><dd>網域、主機、LINE 官方帳號月費與第三方服務費不含在報價裡，合作前會列明。</dd></div>
        </dl>
      </section>

      <ServiceInvitation />
    </main>
  </SketchbookFrame>
</template>

<script setup>
import { addons, formatPrice, goals, lineIncluded, priceLabel, services, weeksLabel } from '~/data/services'

definePageMeta({ layout: false })

const config = useRuntimeConfig()
const draft = useState('inquiry-draft', () => '')

const system = services.find(item => item.levels)
const priced = services.filter(item => item.price !== null)
const websites = priced.filter(item => item.id !== 'line_oa_template')
const lineService = priced.find(item => item.id === 'line_oa_template')
const website = ref('corporate') // '' = no website, then LINE is always on
const line = ref(false)
const amounts = reactive(Object.fromEntries(addons.map(item => [item.id, 0])))

const goal = computed(() => goals.find(item => item.website === website.value && item.line === line.value && item.booking === !!amounts.booking)?.id)
function applyGoal(item) {
  website.value = item.website
  line.value = item.line
  amounts.booking = Number(item.booking)
}
// The page is prerendered without a query, and on a direct visit the router only restores ?service= after mount, so watch for it too.
const route = useRoute()
function applyService() {
  const wanted = route.query.service
  if (route.path !== '/pricing' || !wanted) return
  if (websites.some(item => item.id === wanted)) website.value = wanted
  if (wanted === lineService.id) {
    website.value = ''
    line.value = true
  }
}
onMounted(applyService)
watch(() => route.query.service, applyService)

const picked = computed(() => [...websites.filter(item => item.id === website.value), ...(line.value ? [lineService] : [])])
const options = computed(() => addons.filter(item => picked.value.some(service => item.for.includes(service.id))))
const steps = computed(() => [
  { title: '3. 網站需要哪些內容？', items: options.value.filter(item => item.group === 'content') },
  { title: '4. 你要自己管理什麼？', included: line.value ? lineIncluded : [], items: options.value.filter(item => item.group === 'manage' && !item.rate) },
  { title: '時間', items: options.value.filter(item => item.rate) }
].filter(step => step.items.length))
const ready = item => !item.needs || amounts[item.needs] > 0
const chosen = computed(() => options.value.filter(item => amounts[item.id] > 0 && ready(item)))
const base = computed(() => picked.value.reduce((sum, item) => sum + item.price, 0))
const subtotal = computed(() => chosen.value.reduce((sum, item) => sum + item.price * amounts[item.id], base.value))
const cost = item => item.rate ? Math.round(subtotal.value * item.rate) : item.price * amounts[item.id]
const total = computed(() => chosen.value.reduce((sum, item) => sum + cost(item), base.value))
const rangeText = value => `${formatPrice(value)} – ${new Intl.NumberFormat('zh-TW').format(Math.ceil(value * 1.2 / 100) * 100)}`
const range = computed(() => rangeText(total.value))

// Motion: the price counts to its new value, and rows open and close in height so nothing below them jumps.
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const shown = ref(total.value)
let frame = 0
watch(total, (to) => {
  cancelAnimationFrame(frame)
  if (reducedMotion()) {
    shown.value = to
    return
  }
  const from = shown.value
  const start = performance.now()
  const step = (now) => {
    const progress = Math.min(1, Math.max(0, now - start) / 400)
    shown.value = progress < 1 ? Math.round((from + (to - from) * (1 - (1 - progress) ** 3)) / 100) * 100 : to
    if (progress < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
})
function resize(el, done, opening) {
  if (reducedMotion()) return done()
  const style = getComputedStyle(el)
  const gap = parseFloat(getComputedStyle(el.parentElement).rowGap) || 0
  const closed = { height: '0px', minHeight: '0px', paddingBlock: '0px', marginBottom: `${-gap}px`, opacity: 0, overflow: 'hidden' }
  const open = { height: `${el.offsetHeight}px`, minHeight: '0px', paddingBlock: style.paddingBlock, marginBottom: style.marginBottom, opacity: 1, overflow: 'hidden' }
  const animation = el.animate(opening ? [closed, open] : [open, closed], { duration: opening ? 280 : 200, easing: 'ease-out', fill: opening ? 'none' : 'forwards' })
  animation.onfinish = animation.oncancel = done
}
const unfold = (el, done) => resize(el, done, true)
const fold = (el, done) => resize(el, done, false)

// The paper strip shows the price while the form is on screen and the estimate itself is not.
const formEl = ref(null)
const priceEl = ref(null)
const formSeen = ref(false)
const priceSeen = ref(true)
const stripUp = ref(false)
const showStrip = computed(() => formSeen.value && !priceSeen.value)
let observer
onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === formEl.value) formSeen.value = entry.isIntersecting
      else {
        priceSeen.value = entry.isIntersecting
        stripUp.value = entry.boundingClientRect.top < 0
      }
    }
  }, { rootMargin: '0px 0px -15% 0px' })
  observer.observe(formEl.value)
  observer.observe(priceEl.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
const weeks = computed(() => {
  const extra = chosen.value.reduce((sum, item) => sum + (item.weeks ?? 0) * (item.per ? amounts[item.id] : 1), 0)
  return [0, 1].map(end => picked.value.reduce((sum, item) => sum + item.weeks[end], extra))
})
const duration = computed(() => amounts.rush ? '急件工期另外約定' : `大約 ${weeks.value[0]}–${weeks.value[1]} 週`)
// LINE plans: https://tw.linebiz.com/column/LINEOA-2026-Price-Plan/ (since 2026-11-01, before tax)
const platformFees = computed(() => [
  ...(website.value ? ['網域：每年付一次，依網址而定', '主機：依方案與流量，選定後先告訴你'] : []),
  ...(line.value ? ['LINE 官方帳號：每月 200 則內 0 元，3,000 則內 NT$1,000（未稅）'] : [])
])
const prepare = computed(() => [
  ...(website.value ? ['Logo、照片與文字', 'Google 帳號，用來管理搜尋與流量資料', '網域的管理權限，沒有可以協助申請'] : []),
  ...(line.value ? ['LINE 官方帳號的管理員權限', '價目、公告與常見問題'] : []),
  ...chosen.value.flatMap(item => item.prepare ?? [])
])
const summary = computed(() => [
  `我在價格頁試算了「${picked.value.map(item => item.title).join('＋')}」：`,
  ...chosen.value.map(item => `・${item.title}${item.per ? ` × ${amounts[item.id]} ${item.per}` : ''}`),
  `估價 ${range.value}，${duration.value}。`,
  '',
  '補充說明：'
].join('\n'))

const url = `${config.public.siteUrl}/pricing`
const title = '網站製作價格與工期試算 | Elio Wei'
const description = `網站製作要多少錢、要做多久？${priced.map(item => `${item.title} ${priceLabel(item)}、${weeksLabel(item)}`).join('；')}。其他擴充功能與系統開發依需求報價。可以在頁面上選網站加 LINE 預約、頁數、後台與排班，先試算大概的費用，再決定要不要洽詢。`

useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogUrl: url, twitterTitle: title, twitterDescription: description })
useHead({ link: [{ rel: 'canonical', href: url }] })
</script>

<style src="~/assets/css/sketchbook-service.css"></style>
