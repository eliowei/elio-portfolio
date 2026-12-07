// Graphite Reveal: the portrait is drawn twice by hand, first as a grey pencil sketch and then in colour on top.
// Canvas 2D on purpose: the image is small, so a shader or a mask texture would be more machinery than the effect needs.
// The finished frame is never the canvas: the original <img> is shown again, so colour and sharpness are untouched.
export async function graphiteReveal(img, duration = 2400) {
  img.style.visibility = 'hidden'
  await img.decode().catch(() => {})
  const w = img.clientWidth
  const h = img.clientHeight
  if (!w || !h || !img.naturalWidth) { img.style.visibility = ''; return }

  const dpr = Math.min(devicePixelRatio || 1, 2)
  const canvas = () => {
    const c = document.createElement('canvas')
    c.width = w * dpr
    c.height = h * dpr
    c.style.cssText = `position:absolute;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${w}px;height:${h}px;pointer-events:none`
    const ctx = c.getContext('2d')
    ctx.scale(dpr, dpr)
    ctx.lineCap = 'round'
    return [c, ctx]
  }
  const [greyEl, grey] = canvas()
  const [colourEl, colour] = canvas()
  const [, greyMask] = canvas()
  const [, colourMask] = canvas()
  const [sketch, sketchCtx] = canvas()
  img.after(greyEl, colourEl)

  // Same crop the CSS applies (object-fit cover, object-position centre 22%), expressed as a destination rect:
  // a source rect would be in raw bitmap pixels, which is wrong for a 2x srcset image.
  const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const [dw, dh] = [img.naturalWidth * fit, img.naturalHeight * fit]
  const [dx, dy] = [(w - dw) * .5, (h - dh) * .22]
  sketchCtx.drawImage(img, dx, dy, dw, dh)
  sketchCtx.globalCompositeOperation = 'saturation' // grey copy of the portrait: the pencil sketch
  sketchCtx.fillStyle = '#808080'
  sketchCtx.fillRect(0, 0, w, h)

  // Hatching like a hand colouring in: back and forth, every stroke a little off in length, angle and pressure.
  const reach = Math.hypot(w, h)
  const strokes = []
  const hatch = (angle, step, from, to, layer, width) => {
    const d = [Math.cos(angle), Math.sin(angle)]
    const n = [-d[1], d[0]]
    const count = Math.ceil(reach / step)
    const each = (to - from) / count
    for (let i = 0; i < count; i++) {
      const offset = (i / count - .5) * reach
      const jitter = () => (Math.random() - .5) * 5
      const a = reach / 2 + (Math.random() - .3) * 12
      const b = reach / 2 + (Math.random() - .3) * 12
      const [from2, to2] = i % 2 ? [b, -a] : [-a, b]
      const point = (along, side) => [w / 2 + n[0] * (offset + side) + d[0] * along, h / 2 + n[1] * (offset + side) + d[1] * along]
      strokes.push({
        a: point(from2, jitter()), b: point(to2, jitter()), layer, width: width * (.85 + Math.random() * .3),
        t0: from + i * each, t1: from + i * each + each * 1.6, seed: Math.random() * 6.28, last: 0,
      })
    }
  }
  hatch(-.65, 8, 0, .6, 'grey', 7)
  hatch(-.65, 7, .25, .85, 'colour', 10)
  hatch(.7, 9, .6, 1, 'colour', 9) // crosses the first pass and closes what it left open

  const at = (s, p) => {
    const bend = Math.sin(p * 9 + s.seed) * 1.4 // the hand drifts off a ruler line
    return [s.a[0] + (s.b[0] - s.a[0]) * p - (s.b[1] - s.a[1]) / reach * bend, s.a[1] + (s.b[1] - s.a[1]) * p + (s.b[0] - s.a[0]) / reach * bend]
  }
  const ease = p => p * p * (3 - 2 * p)

  await new Promise(resolve => {
    const start = performance.now()
    const frame = now => {
      const t = Math.min(1, (now - start) / duration)
      for (const s of strokes) {
        const p = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))))
        if (p === s.last) continue
        const ctx = s.layer === 'grey' ? greyMask : colourMask
        ctx.strokeStyle = '#000'
        for (let q = s.last; q < p;) {
          const next = Math.min(p, q + .05)
          ctx.lineWidth = s.width * (.45 + .55 * Math.sin(Math.PI * (q + next) / 2)) // light pressure at both ends
          ctx.beginPath()
          ctx.moveTo(...at(s, q))
          ctx.lineTo(...at(s, next))
          ctx.stroke()
          q = next
        }
        s.last = p
      }
      for (const [ctx, mask, alpha, source, rect] of [[grey, greyMask, .6, sketch, [0, 0, w, h]], [colour, colourMask, 1, img, [dx, dy, dw, dh]]]) {
        ctx.clearRect(0, 0, w, h)
        ctx.globalCompositeOperation = 'source-over'
        ctx.drawImage(mask.canvas, 0, 0, w, h)
        ctx.globalCompositeOperation = 'source-in'
        ctx.globalAlpha = alpha
        ctx.drawImage(source, ...rect)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
      }
      if (t < 1) requestAnimationFrame(frame)
      else resolve()
    }
    requestAnimationFrame(frame)
  })

  // Hand over to the real image, then fade the strokes out so the last gaps do not pop in.
  img.style.visibility = ''
  for (const el of [greyEl, colourEl]) {
    el.style.transition = 'opacity 280ms ease-out'
    el.style.opacity = '0'
  }
  setTimeout(() => { greyEl.remove(); colourEl.remove() }, 320)
}
