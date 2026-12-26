<template>
  <div class="work-deck" @pointerenter="hovered = $event.pointerType === 'mouse'" @pointerleave="hovered = false" @focusin="focused = true" @focusout="focused = $event.currentTarget.contains($event.relatedTarget)">
    <!-- A pile of prints in one grid cell: the current one faces the visitor, its neighbours recede on both sides. -->
    <div id="project-carousel" ref="stage" class="work-stage" :class="{ 'is-dragging': dragging }" role="group" aria-label="精選作品輪播" @pointerdown="onPointerDown" @dragstart.prevent>
      <article v-for="{ item, index, offset } in cards" :key="item.slug" class="work-card" :class="{ 'is-current': index === active, 'is-returned': item.slug === returnedSlug }" :style="cardStyle(offset)" :aria-hidden="index === active ? undefined : 'true'" @click.capture="onWorkClick($event, item, index, offset)">
        <NuxtLink :to="item.path" class="block" :tabindex="index === active ? undefined : -1">
          <NuxtImg v-if="Math.abs(offset) <= 2 || opened.has(index)" :src="item.cover" :alt="item.card.title + '實作畫面'" width="1040" sizes="xs:75vw sm:75vw md:520px" loading="lazy" fetchpriority="low" />
          <span v-else class="work-blank"></span>
          <h3>{{ item.card.title }} ↗</h3>
          <p>{{ item.card.description }}</p>
        </NuxtLink>
      </article>
    </div>
    <div v-if="projects.length > 1" class="work-controls">
      <button type="button" aria-label="上一個作品" aria-controls="project-carousel" @click="choose(-1)">←</button>
      <span class="tabular-nums" :aria-live="autoplay ? 'off' : 'polite'">{{ active + 1 }} / {{ projects.length }}</span>
      <button type="button" aria-label="下一個作品" aria-controls="project-carousel" @click="choose(1)">→</button>
    </div>
  </div>
</template>

<script setup>
import { gsap } from 'gsap'
import { rememberWorkCover } from '~/utils/work-page-transition'

const props = defineProps({ projects: { type: Array, default: () => [] } })
const stage = ref(null)
const position = ref(0) // never wraps; fractional while the pile moves or is dragged
let target = 0 // where the position is heading
let motion
const opened = reactive(new Set()) // covers already downloaded stay rendered
const returnWork = useState('return-work-slug', () => null)
const returnedSlug = ref(null)
const playing = ref(false)
const hovered = ref(false)
const focused = ref(false)
const visible = ref(false)
const dragging = ref(false)
let timer
let observer
let held = null

const wrap = value => { const total = props.projects.length; return ((value % total) + total) % total }
const active = computed(() => wrap(Math.round(position.value)))
// How far each work is from the front, taking the shorter way round: 0 = in front, 1 = next, -1 = previous.
const cards = computed(() => {
  const half = props.projects.length / 2
  return props.projects.map((item, index) => ({ item, index, offset: wrap(index - position.value + half) - half }))
})
watch(active, () => cards.value.forEach(({ index, offset }) => { if (Math.abs(offset) <= 2) opened.add(index) }), { immediate: true })

// Everything is a function of the offset, so the pile can be held anywhere by a drag. Two prints changing places first
// slide apart a little (`aside`), so the one in front clears the other before it goes behind.
function cardStyle(offset) {
  const depth = Math.abs(offset)
  const side = Math.sign(offset)
  const near = Math.min(depth, 1)
  const aside = depth < 1 ? Math.sin(Math.PI * depth) * .35 : 0
  const shift = side * (depth <= 1 ? depth + aside : 1 + (depth - 1) * .48)
  return {
    transform: `perspective(1400px) translateX(calc(var(--work-spread) * ${shift.toFixed(3)})) scale(${(1 - near * .18 - Math.max(depth - 1, 0) * .13).toFixed(4)}) rotateY(${(-side * near * 16).toFixed(2)}deg) rotate(${(offset * 1.6 - (1 - near)).toFixed(2)}deg)`,
    opacity: Math.max(0, Math.min(1, 1 - (depth - 2) * 2)),
    zIndex: 10 - Math.round(depth),
    filter: `brightness(${(1 - Math.min(depth, 2) * .06).toFixed(3)}) saturate(${(1 - Math.min(depth, 2) * .15).toFixed(3)})`,
  }
}

function moveTo(value) {
  const interrupted = dragging.value || motion?.isActive()
  motion?.kill()
  target = value
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    position.value = value
    return
  }
  const steps = Math.abs(value - position.value)
  motion = gsap.to(position, { value, duration: Math.min(1.2, .45 + steps * .4), ease: interrupted ? 'power2.out' : 'sine.inOut' })
}

const autoplay = computed(() => playing.value && visible.value && !hovered.value && !focused.value && !dragging.value && props.projects.length > 1)
function schedule() {
  clearTimeout(timer)
  if (autoplay.value && !document.hidden) timer = setTimeout(() => moveTo(target + 1), 8000)
}
watch([autoplay, active], schedule)

// Once a visitor picks a work, it stays until they pick another one.
function choose(step) {
  playing.value = false
  moveTo(target + step)
}

// ── Drag: the pile follows the mouse or finger. Under six pixels it stays a click; vertical swipes scroll the page. ──
function onPointerDown(event) {
  if (!event.isPrimary || event.button !== 0 || props.projects.length < 2) return
  held = { id: event.pointerId, x: event.clientX, from: position.value, width: stage.value.firstElementChild.offsetWidth * .7, last: event.clientX, at: performance.now(), speed: 0 }
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

function onPointerMove(event) {
  if (event.pointerId !== held?.id) return
  const dx = event.clientX - held.x
  if (!dragging.value) {
    if (Math.abs(dx) < 6) return
    motion?.kill()
    held.from = position.value
    held.x = event.clientX
    dragging.value = true
    playing.value = false
    return
  }
  const now = performance.now()
  held.speed = held.speed * .4 + ((event.clientX - held.last) / Math.max(8, now - held.at)) * .6
  held.last = event.clientX
  held.at = now
  position.value = held.from - Math.max(-2, Math.min(2, dx / held.width))
}

const swallow = event => { event.preventDefault(); event.stopPropagation() }
function onPointerUp(event) {
  if (event.pointerId !== held?.id) return
  stopListening()
  const { from, speed, at } = held
  held = null
  if (!dragging.value) return
  // The click that follows a drag must not open the work under the pointer.
  window.addEventListener('click', swallow, { capture: true, once: true })
  setTimeout(() => window.removeEventListener('click', swallow, true))
  const flick = performance.now() - at < 90 && Math.abs(speed) > .35 ? -Math.sign(speed) * .5 : 0
  moveTo(Math.round(event.type === 'pointercancel' ? from : position.value + flick))
  dragging.value = false
}

function stopListening() {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
}

onMounted(() => {
  returnedSlug.value = returnWork.value
  returnWork.value = null
  position.value = target = Math.max(0, props.projects.findIndex(item => item.slug === returnedSlug.value))
  playing.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  observer = new IntersectionObserver(([entry]) => { visible.value = entry.isIntersecting }, { threshold: 0.35 })
  observer.observe(stage.value)
  document.addEventListener('visibilitychange', schedule)
})

onUnmounted(() => {
  observer?.disconnect()
  document.removeEventListener('visibilitychange', schedule)
  stopListening()
  motion?.kill()
  clearTimeout(timer)
})

const { trackProjectView } = useAnalytics()

function onWorkClick(event, item, index, offset) {
  if (index !== active.value) { // a print further back: bring it to the front instead of opening it
    swallow(event)
    choose(Math.round(position.value + offset) - target)
    return
  }
  trackProjectView({ id: item.slug, title: item.card.title })
  const cover = event.currentTarget.querySelector('img')
  if (cover) rememberWorkCover(event, item.slug, cover)
}
</script>
