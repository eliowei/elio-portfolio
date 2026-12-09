<template>
  <!-- Sits exactly over the hero illustration. Every coordinate below is a pixel of desk.webp (1440 x 810). -->
  <div ref="scene" class="hd-scene" :style="box">
    <svg viewBox="0 0 1440 810" aria-hidden="true">
      <defs>
        <clipPath id="hd-holes" clipPathUnits="objectBoundingBox">
          <path :d="holes" clip-rule="evenodd" transform="scale(0.00069444 0.00123457)" />
        </clipPath>
        <clipPath id="hd-lamp"><path :d="CUT.lamp + (lampOn ? CUT.rays : '')" /></clipPath>
        <clipPath id="hd-plant"><path :d="CUT.plant" /></clipPath>
        <linearGradient id="hd-glow" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="650">
          <stop offset="0" stop-color="#ffd36e" stop-opacity=".6" />
          <stop offset=".55" stop-color="#ffd98a" stop-opacity=".28" />
          <stop offset="1" stop-color="#ffe0a0" stop-opacity="0" />
        </linearGradient>
        <filter id="hd-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="20" /></filter>
      </defs>

      <image v-if="away" :href="ELIO.src" v-bind="ELIO.box" />
      <template v-if="src">
        <g :transform="`rotate(${shown.plant} 195 477)`"><image :href="src" width="1440" height="810" clip-path="url(#hd-plant)" /></g>
        <g :transform="`rotate(${shown.lamp} 342 0)`">
          <image :href="src" width="1440" height="810" clip-path="url(#hd-lamp)" />
          <path v-if="!lampOn" class="hd-bulb-off" d="M227 251Q250 224 342 222Q430 226 452 244Q440 266 342 270Q240 271 227 251Z" />
        </g>
        <!-- The shade only lets light fall downward, and the cone swings with it. -->
        <path v-if="lampOn" class="hd-glow" :transform="`rotate(${shown.lamp} 342 0)`" d="M236 250H448L590 650H94Z" fill="url(#hd-glow)" filter="url(#hd-soft)" />
      </template>

      <g v-if="playing.blink && !away">
        <ellipse v-for="eye in EYES" :key="eye.cx" :cx="eye.cx" :cy="eye.cy" rx="13" ry="18" fill="#f9d9b6" />
        <path v-for="eye in EYES" :key="eye.cy" class="hd-lid" :d="`M${eye.cx - 12} ${eye.cy}q12 9 24 -1`" />
      </g>
    </svg>
    <canvas ref="steam" class="hd-steam" :width="STEAM.w" :height="STEAM.h" :style="percent([STEAM.x, STEAM.y, STEAM.x + STEAM.w, STEAM.y + STEAM.h])" aria-hidden="true"></canvas>

    <button type="button" class="hd-hit" :style="percent([215, 75, 465, 280])" :aria-pressed="lampOn" :aria-label="lampOn ? '關掉檯燈' : '打開檯燈'" @pointerdown="press" @pointerenter="press" @pointermove="drag('lamp', $event)" @click="switchLamp"></button>
    <button v-if="moving" type="button" class="hd-hit" :style="percent([80, 295, 318, 478])" aria-label="撥一下枝葉" @pointerdown="press" @pointerenter="press" @pointermove="drag('plant', $event)" @click="tap('plant', $event)"></button>
    <button v-if="moving" type="button" class="hd-hit" :style="percent([318, 478, 482, 745])" aria-label="讓咖啡冒熱氣" @click="waft" @pointerenter="$event.pointerType === 'mouse' && waft()"></button>
    <button v-if="moving && !away" type="button" class="hd-hit" :style="percent([590, 205, 840, 385])" aria-label="和 Elio 打招呼" @click="play('blink')" @pointerenter="$event.pointerType === 'mouse' && play('blink')"></button>

    <Teleport to="body">
      <img v-if="flyer" class="hd-flyer" :src="`/images/sketchbook/pose-${flyer.pose}.webp`" alt="" :style="flyer.style">
    </Teleport>
  </div>
</template>

<script setup>
// The picture is drawn with the lamp lit, so that is the resting state.
const lampOn = ref(true)
// Under reduced motion only the lamp switch does anything, so the other targets are not offered.
const moving = ref(false)

// Parts of the original picture that get cut away because a layer redraws or replaces them.
const CUT = {
  none: 'M0 0H1440V810H0Z',
  lamp: 'M318 0H366V108H395L425 135L442 165L452 190L459 212L464 232V252L452 266L400 279H262L225 268L212 245V225L225 190L250 155L287 121L305 105L318 99Z',
  rays: 'M272 280H308V323H272ZM341 290H362V342H341ZM386 280H426V324H386Z',
  // The lowest leaf hangs below the jar's rim, so the bottom edge steps down left of the jar.
  plant: 'M75 290H270V325H340V458L318 465V477H156V486H75Z',
  steam: 'M319 458H388V589H344L338 560L319 556Z',
}
// The empty chair made by scripts/hand-drawn-assets.py.
const ELIO = {
  src: '/images/sketchbook/elio-away.webp',
  box: { x: 389, y: 55, width: 525, height: 619 },
  cut: 'M395 55H912V672H389V282H400V279L452 266L464 252V232L459 212L452 190L442 165L425 135L395 108Z',
}
const EYES = [{ cx: 668, cy: 297 }, { cx: 762.5, cy: 283 }]
// Canvas area around the steam, with room on both sides for it to sway.
const STEAM = { x: 300, y: 456, w: 106, h: 135 }
const DURATION = { coffee: 4200, blink: 170 }

const away = ref(false)
// The empty-chair picture, decoded: until then the hole it fills must not be cut, or the desk shows paper.
const awayReady = ref(false)
const src = ref('')
const playing = reactive({})
const holes = computed(() => [
  CUT.none,
  src.value ? CUT.lamp + CUT.rays + CUT.plant : '',
  src.value && playing.coffee ? CUT.steam : '',
  away.value && awayReady.value ? ELIO.cut : '',
].join(''))

const percent = ([x0, y0, x1, y1]) => ({ left: `${x0 / 14.4}%`, top: `${y0 / 8.1}%`, width: `${(x1 - x0) / 14.4}%`, height: `${(y1 - y0) / 8.1}%` })
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const timers = {}
// Every response is one shot and returns to the still drawing; a running one is not restarted.
function play(key) {
  if (playing[key] || reduced()) return
  playing[key] = true
  timers[key] = setTimeout(() => { playing[key] = false }, DURATION[key])
}

// ── Steam: the drawn strokes themselves, redrawn row by row with a wave that travels upward. It stays fixed at the
// cup, sways more the higher it gets, and eases in and out so the first and last frames equal the original drawing.
const steam = ref(null)
let drawnSteam
let wafting = 0
function steamSource() {
  const canvas = Object.assign(document.createElement('canvas'), { width: STEAM.w, height: STEAM.h })
  const context = canvas.getContext('2d')
  context.translate(-STEAM.x, -STEAM.y)
  context.clip(new Path2D(CUT.steam))
  context.drawImage(art, 0, 0, 1440, 810)
  return canvas
}
function drawSteam(seconds) {
  const context = steam.value.getContext('2d')
  const total = DURATION.coffee / 1000
  const ease = Math.max(0, Math.min(1, seconds / .9, (total - seconds) / 1.4))
  context.clearRect(0, 0, STEAM.w, STEAM.h)
  for (let y = 0; y < STEAM.h; y++) {
    const up = 1 - y / STEAM.h
    const sway = ease * 9 * up * Math.sin(Math.PI * 2 * (y / 78 + seconds * .75))
    // A thinner patch rising through the strokes reads as the steam moving up.
    context.globalAlpha = 1 - ease * up * .6 * (.5 + .5 * Math.sin(Math.PI * 2 * (y / 105 + seconds * .6)))
    context.drawImage(drawnSteam, 0, y, STEAM.w, 1, sway, y, STEAM.w, 1)
  }
}
function waft() {
  if (playing.coffee || reduced() || !src.value || !art.complete) return
  drawnSteam = steamSource()
  const began = performance.now()
  drawSteam(0)
  play('coffee')
  const step = now => {
    const seconds = (now - began) / 1000
    if (seconds * 1000 >= DURATION.coffee) {
      steam.value.getContext('2d').clearRect(0, 0, STEAM.w, STEAM.h)
      return
    }
    drawSteam(Math.max(0, seconds))
    wafting = requestAnimationFrame(step)
  }
  wafting = requestAnimationFrame(step)
}

// ── Pushable things are damped springs. w: swing speed, z: damping, gain: pixels of push to degrees per second.
// sign: a push to the right turns a hanging lamp one way and a standing branch the other.
const BODIES = {
  lamp: { w: 5.2, z: .07, max: 10, gain: .2, sign: -1 },
  plant: { w: 12, z: .11, max: 7, gain: .9, sign: 1 },
}
const state = { lamp: { angle: 0, speed: 0 }, plant: { angle: 0, speed: 0 } }
const shown = reactive({ lamp: 0, plant: 0 })
let swingFrame = 0
let swungAt = 0
let drawnAt = 0
let lastX = null
let travelled = 0

function push(key, pixels) {
  if (reduced()) return
  const body = BODIES[key]
  const limit = body.max * body.w
  state[key].speed = Math.max(-limit, Math.min(limit, state[key].speed + body.sign * pixels * body.gain))
  if (!swingFrame) {
    swungAt = performance.now()
    swingFrame = requestAnimationFrame(swing)
  }
}
function swing(now) {
  const dt = Math.max(0, Math.min(now - swungAt, 33)) / 1000
  swungAt = now
  // Physics runs every frame, the drawing only twelve times a second: hand-drawn time.
  const draw = now - drawnAt >= 80
  if (draw) drawnAt = now
  let moving = false
  for (const [key, body] of Object.entries(BODIES)) {
    const s = state[key]
    s.speed += (-body.w * body.w * s.angle - 2 * body.z * body.w * s.speed) * dt
    s.angle = Math.max(-body.max, Math.min(body.max, s.angle + s.speed * dt))
    if (Math.abs(s.angle) < .08 && Math.abs(s.speed) < .8) s.angle = s.speed = 0
    else moving = true
    if (draw || (!s.angle && !s.speed)) shown[key] = Number(s.angle.toFixed(2))
  }
  swingFrame = moving ? requestAnimationFrame(swing) : 0
}
function press(event) {
  lastX = event.clientX
  travelled = 0
}
// The direction and speed of the pointer crossing the object decide where it swings.
function drag(key, event) {
  const dx = lastX === null ? 0 : event.clientX - lastX
  lastX = event.clientX
  travelled += Math.abs(dx)
  if (dx) push(key, dx)
}
// A tap or key press has no direction of travel: push away from the side that was touched.
function tap(key, event) {
  if (event.detail && travelled > 8) return
  const r = event.currentTarget.getBoundingClientRect()
  push(key, !event.detail || event.clientX < r.left + r.width / 2 ? 70 : -70)
}
function switchLamp(event) {
  // A swipe that pushed the lamp must not also flip the switch.
  if (event.pointerType === 'touch' && travelled > 8) return
  lampOn.value = !lampOn.value
}

// ── Elio hops out of the picture when the little traveller appears, and back in at the top.
const flyer = ref(null)
const scene = ref(null)
const box = ref({})
let art, observer, blinkTimer, notebook, traveler, travelerWatch
let flight = 0
let outward = false
let lastSeen = null

const deskSpot = () => {
  const r = art.getBoundingClientRect()
  return { x: r.left + r.width * 650 / 1440, y: r.top + r.height * 640 / 810, h: r.height * 520 / 810 }
}
// Where the traveller is, remembered in page coordinates because he is hidden again by the time of the way back.
function travelerSpot() {
  const img = traveler.classList.contains('is-ready') && traveler.querySelector(`[data-frame="${traveler.dataset.pose}"]`)
  if (img) {
    const r = img.getBoundingClientRect()
    if (r.height) lastSeen = { x: r.left + r.width / 2 + window.scrollX, y: r.bottom + window.scrollY, h: r.height }
  }
  if (!lastSeen) return deskSpot()
  return { x: lastSeen.x - window.scrollX, y: lastSeen.y - window.scrollY, h: lastSeen.h }
}
// The journey layer sits behind the page content, so a spot inside the illustration is out of sight.
function behindArt({ x, y, h }) {
  const r = art.getBoundingClientRect()
  return x > r.left && x < r.right && y - h / 2 > r.top && y - h / 2 < r.bottom
}
function land() {
  cancelAnimationFrame(flight)
  flyer.value = null
  notebook?.classList.remove('hd-jumping')
}
function hop(from, to, done) {
  cancelAnimationFrame(flight)
  // Reversing mid-air starts from wherever he is now.
  const begin = flyer.value ? { ...flyer.value.at } : null
  const started = performance.now()
  notebook.classList.add('hd-jumping')
  const step = now => {
    const linear = Math.max(0, Math.min(1, (now - started) / 720))
    const t = Math.floor(linear * 10) / 10
    const a = begin ?? from()
    const b = to()
    const at = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * 110, h: a.h + (b.h - a.h) * t }
    // Landing behind a card, or behind the desk (where the phone route starts), he slips away; elsewhere he crouches.
    const hidden = to === travelerSpot && (Boolean(traveler.dataset.cardStage) || behindArt(b))
    flyer.value = {
      at,
      pose: t < .8 || hidden ? 'drop' : 'crouch',
      style: { left: `${at.x}px`, top: `${at.y - at.h}px`, height: `${at.h}px`, opacity: hidden ? Math.min(1, (1 - t) * 3) : 1, transform: `translateX(-50%) scaleX(${b.x < a.x ? -1 : 1})` },
    }
    if (linear < 1) {
      flight = requestAnimationFrame(step)
      return
    }
    land()
    done?.()
  }
  step(started)
}
// SketchbookJourney owns the traveller; its "is-ready" class says whether he is out on the page.
function followTraveler() {
  const out = traveler.classList.contains('is-ready')
  if (out) travelerSpot()
  if (out && !outward) {
    outward = true
    away.value = true
    // Scrolled far past in one go: a leap to somewhere off screen would only be a streak.
    const spot = travelerSpot()
    if (spot.y > 0 && spot.y - spot.h < window.innerHeight) hop(deskSpot, travelerSpot)
  } else if (!out && outward && window.scrollY < 600) {
    outward = false
    hop(travelerSpot, deskSpot, () => { away.value = false })
  }
}
// No animation: used on load.
function settle() {
  outward = away.value = traveler.classList.contains('is-ready')
}

function follow() {
  box.value = { left: `${art.offsetLeft}px`, top: `${art.offsetTop}px`, width: `${art.offsetWidth}px`, height: `${art.offsetHeight}px` }
  // Reuse whichever size the browser already downloaded for the illustration.
  if (art.complete) src.value = art.currentSrc || art.src
}

// Same path, each number nudged by up to ±amount: three "redrawn" frames of one pencil stroke.
const redraw = (d, amount) => d.replace(/-?\d+(\.\d+)?/g, n => (Number(n) + (Math.random() - .5) * 2 * amount).toFixed(1))
// Lines are redrawn for a few seconds when they first come into view, then rest.
// Staying under five seconds means no pause control is needed (WCAG 2.2.2).
const boils = []
function boil(element, draw) {
  let timer
  let count = 0
  const next = () => {
    const done = ++count * 140 >= 4000
    draw(done ? 0 : count % 3)
    if (!done) timer = setTimeout(next, 140)
  }
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    seen.disconnect()
    next()
  }, { rootMargin: '0px 0px -20% 0px' })
  seen.observe(element)
  boils.push(() => { seen.disconnect(); clearTimeout(timer); draw(0) })
}
function boilLines() {
  const hero = art.parentElement
  boil(hero, step => { hero.dataset.boil = step })
  // The rays belong to the section just below the hero; the hero's own rays are painted into the illustration.
  const ray = hero.parentElement.querySelector('.rays-services path')
  if (!ray) return
  const original = ray.getAttribute('d')
  const frames = [original, redraw(original, .6), redraw(original, .6)]
  boil(ray.ownerSVGElement, step => ray.setAttribute('d', frames[step]))
}

// An occasional blink on its own, so there is a reason to suspect the picture is alive.
function idleBlink() {
  blinkTimer = setTimeout(() => {
    if (!away.value && !document.hidden) play('blink')
    idleBlink()
  }, 3500 + Math.random() * 3500)
}

onMounted(() => {
  art = scene.value.parentElement.querySelector('#hero-illustration')
  observer = new ResizeObserver(follow)
  observer.observe(art)
  observer.observe(art.parentElement)
  art.addEventListener('load', follow)
  follow()
  // No clip-path until the layers that redraw the cut parts have their picture.
  watchEffect(() => { art.style.clipPath = holes.value === CUT.none ? '' : 'url(#hd-holes)' })
  moving.value = !reduced()
  if (moving.value) {
    idleBlink()
    boilLines()
    const chair = new Image()
    chair.src = ELIO.src
    chair.decode().then(() => { awayReady.value = true }, () => {})
    // One wisp once the page has settled, so the cup reads as warm.
    timers.welcome = setTimeout(waft, 1400)
  }

  // Under reduced motion the journey never starts, so Elio simply stays in his chair.
  notebook = art.closest('main')
  traveler = notebook.querySelector('.journey-traveler')
  if (!traveler) return
  travelerWatch = new MutationObserver(followTraveler)
  travelerWatch.observe(traveler, { attributes: true, attributeFilter: ['class', 'style'] })
  settle()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  travelerWatch?.disconnect()
  art?.removeEventListener('load', follow)
  art?.style.removeProperty('clip-path')
  cancelAnimationFrame(swingFrame)
  cancelAnimationFrame(wafting)
  boils.forEach(stop => stop())
  land()
  clearTimeout(blinkTimer)
  Object.values(timers).forEach(clearTimeout)
})
</script>

<style>
.hd-scene { position: absolute; pointer-events: none; }
.hd-scene > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.hd-scene path.hd-bulb-off { fill: #6d5c50; mix-blend-mode: multiply; opacity: .72; }
.hd-scene path.hd-lid { fill: none; stroke: #2b1f18; stroke-width: 5; stroke-linecap: round; }
/* pan-y: vertical swipes still scroll the page, horizontal ones push the object. */
.hd-hit { position: absolute; min-width: 44px; min-height: 44px; pointer-events: auto; touch-action: pan-y; cursor: pointer; border-radius: 40% 45% 42% 48%; }
.hd-hit:focus-visible { outline: 2px dashed #9e432c; outline-offset: 2px; }
.hd-jumping .journey-traveler { opacity: 0; }
.hd-flyer { position: fixed; z-index: 20; width: auto; max-width: none; pointer-events: none; transform-origin: center bottom; }

.hd-steam { position: absolute; }

/* Lamplight tints whatever it falls on. Switching it on is a two-frame flicker, not a fade. */
.hd-scene path.hd-glow { mix-blend-mode: multiply; }
@media (prefers-reduced-motion: no-preference) {
  .hd-glow { animation: hd-flicker .9s steps(1) .5s both; }
  @keyframes hd-flicker { 0% { opacity: .2; } 18% { opacity: 1; } 34% { opacity: .35; } 52%, 100% { opacity: 1; } }
}

.note-hero[data-boil="1"] h1 span::after { border-radius: 46% 54% 50% 50% / 62% 40% 50% 50%; translate: .4px -.3px; }
.note-hero[data-boil="2"] h1 span::after { border-radius: 55% 45% 50% 50% / 42% 58% 50% 50%; translate: -.3px .4px; }
</style>
