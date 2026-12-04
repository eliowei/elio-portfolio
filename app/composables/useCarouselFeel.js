// The physical side of a native scroll carousel: a mouse can drag it, and the cards swing from their tape while it
// moves. Touch and trackpads keep the browser's own scrolling; this only watches it.
export function useCarouselFeel(track, { grab, release }) {
  const dragging = ref(false)
  let held = null
  let frame = 0
  let angle = 0
  let speed = 0
  let push = 0
  let seen = null
  let scrolledAt = 0
  let ticked = 0

  // ── Swing: a damped spring leaning against the direction of travel, settling with one small rebound. ──
  function step(now) {
    const dt = Math.min(now - ticked, 32) / 1000
    ticked = now
    if (now - scrolledAt > 70) push = 0
    speed += ((push - angle) * 170 - speed * 13) * dt
    angle += speed * dt
    const style = track.value?.style
    if (!style) return
    if (!push && Math.abs(angle) < .04 && Math.abs(speed) < .4) {
      angle = speed = frame = 0
      style.removeProperty('--sway')
      style.removeProperty('--sway-lift')
      return
    }
    style.setProperty('--sway', `${angle.toFixed(2)}deg`)
    style.setProperty('--sway-lift', `${(-Math.min(Math.abs(angle) * 1.8, 5)).toFixed(1)}px`)
    frame = requestAnimationFrame(step)
  }

  function sway() {
    const left = track.value.scrollLeft
    const now = performance.now()
    if (seen !== null && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const pixelsPerMs = (left - seen) / Math.max(16, Math.min(now - scrolledAt, 64))
      push = Math.max(-2.6, Math.min(2.6, -pixelsPerMs * 1.5))
      if (!frame && push) {
        ticked = now
        frame = requestAnimationFrame(step)
      }
    }
    seen = left
    scrolledAt = now
  }
  // The loop's invisible re-centring must not read as a violent flick.
  const jumped = left => { seen = left }

  // ── Mouse drag. Under six pixels it stays a click and the link works as before. ──
  function move(event) {
    const dx = event.clientX - held.x
    if (!held.moved) {
      if (Math.abs(event.clientX - held.start) < 6) return
      held.moved = true
      dragging.value = true
      // Applied at once: the scroller must stop smoothing and snapping before the first move below.
      track.value.classList.add('is-dragging')
      grab()
    }
    const now = performance.now()
    held.speed = held.speed * .4 + (-dx / Math.max(8, now - held.at)) * .6
    held.x = event.clientX
    held.at = now
    track.value.scrollLeft -= dx
  }
  const swallow = event => { event.preventDefault(); event.stopPropagation() }
  function drop() {
    stopListening()
    const { moved, speed: thrown, at } = held
    held = null
    if (!moved) return
    // The click that follows a drag must not open the project under the pointer.
    window.addEventListener('click', swallow, { capture: true, once: true })
    setTimeout(() => window.removeEventListener('click', swallow, true))
    const momentum = performance.now() - at > 90 ? 0 : thrown
    // A hard flick adds at most about one card, so the list never races past.
    const card = track.value.firstElementChild.offsetWidth
    release(track.value.scrollLeft + Math.max(-card * .8, Math.min(card * .8, momentum * 170)))
  }
  function stopListening() {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', drop)
    window.removeEventListener('pointercancel', drop)
  }
  function press(event) {
    const element = track.value
    if (event.pointerType !== 'mouse' || event.button !== 0 || element.scrollWidth <= element.clientWidth) return
    held = { x: event.clientX, start: event.clientX, at: performance.now(), speed: 0, moved: false }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', drop)
  }
  press.held = () => Boolean(held)

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    stopListening()
  })

  return { dragging, press, sway, jumped }
}
