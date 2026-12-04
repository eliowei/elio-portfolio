<template>
  <div ref="layer" class="paper-light" aria-hidden="true"></div>
</template>

<script setup>
// One light for every sketchbook page. The drawing never moves: a window from the upper left shades the sheet's
// gentle waves, and the pointer rakes light across it so the fibres printed in the background stand out.
const layer = ref(null)

const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAGMENT = `precision highp float;
uniform vec2 uRes,uCursor;
uniform float uScroll,uAmp;
uniform sampler2D uFiber;
float h(vec2 p){return texture2D(uFiber,p/256.).a;}
vec2 wave(vec2 p,vec2 k,float h,float o){return k*h*cos(dot(p,k)+o);}
void main(){
  vec2 s=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 p=s+vec2(0.,uScroll);
  vec2 slope=wave(p,vec2(.0052,.0021),3.2,0.)+wave(p,vec2(-.0033,.0087),1.8,1.7)+wave(p,vec2(.0141,.0123),.5,4.1);
  vec2 grain=vec2(h(p+vec2(1.,0.))-h(p-vec2(1.,0.)),h(p+vec2(0.,1.))-h(p-vec2(0.,1.)));
  vec2 window=vec2(-.6,-.8);
  vec2 d=uCursor-s;
  float near=uAmp*exp(-dot(d,d)/(2.*230.*230.));
  float lit=-dot(slope,window)*.9-dot(grain,window)*.06-dot(grain,d/(length(d)+90.))*near*1.15+near*.09;
  float a=min(abs(lit),.34);
  a=clamp(a+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.,0.,1.);
  gl_FragColor=vec4((lit>0.?vec3(1.,.99,.95):vec3(.45,.31,.19))*a,a);
}`

// Returns null whenever WebGL cannot be used; the page then simply keeps its printed paper.
function createPaper(host) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('[paper-light]', gl.getProgramInfoLog(program))
    return null
  }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u = Object.fromEntries(['uRes', 'uCursor', 'uScroll', 'uAmp'].map(name => [name, gl.getUniformLocation(program, name)]))
  const texture = gl.createTexture()
  canvas.addEventListener('webglcontextlost', () => canvas.remove())
  return {
    // The same tile as the CSS background, so the light lands exactly on the visible fibres.
    load(image) {
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      host.append(canvas)
    },
    // ponytail: one canvas pixel per CSS pixel and a full redraw while scrolling; lower the size if a GPU struggles.
    draw(cursor, amp) {
      const { clientWidth: width, clientHeight: height } = host
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform2f(u.uRes, width, height)
      gl.uniform2f(u.uCursor, cursor.x, cursor.y)
      gl.uniform1f(u.uScroll, window.scrollY)
      gl.uniform1f(u.uAmp, amp)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    },
  }
}

function start() {
  // Touch screens and reduced motion keep the still paper.
  if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
  const paper = createPaper(layer.value)
  if (!paper) return
  const cursor = { x: 0, y: 0 }
  const target = { x: 0, y: 0 }
  let amp = 0
  let targetAmp = 0
  let frame = 0
  let last = 0
  let ready = false
  const listeners = new AbortController()
  const listen = (element, type, handler) => element.addEventListener(type, handler, { passive: true, signal: listeners.signal })

  // Draws only while the light or the page is moving.
  function tick(now) {
    const k = 1 - Math.exp(-Math.max(0, Math.min(now - last, 50)) / 120)
    last = now
    cursor.x += (target.x - cursor.x) * k
    cursor.y += (target.y - cursor.y) * k
    amp += (targetAmp - amp) * k
    paper.draw(cursor, amp)
    const moving = Math.hypot(target.x - cursor.x, target.y - cursor.y) > .5 || Math.abs(targetAmp - amp) > .005
    frame = moving ? requestAnimationFrame(tick) : 0
  }
  function wake() {
    if (frame || !ready) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  const image = new Image()
  image.onload = () => {
    if (listeners.signal.aborted) return
    paper.load(image)
    ready = true
    wake()
  }
  image.src = '/images/sketchbook/paper-fibers.webp'

  listen(window, 'pointermove', event => {
    if (event.pointerType === 'touch') return
    target.x = event.clientX
    target.y = event.clientY
    if (!targetAmp && amp < .05) Object.assign(cursor, target)
    targetAmp = 1
    wake()
  })
  listen(document.documentElement, 'pointerleave', () => { targetAmp = 0; wake() })
  listen(window, 'scroll', wake)
  listen(window, 'resize', wake)

  return () => {
    listeners.abort()
    cancelAnimationFrame(frame)
    paper.destroy()
  }
}

let stop
onMounted(() => { stop = start() })
onBeforeUnmount(() => stop?.())
</script>

<style>
/* Above the page's paper (.sketchbook isolates itself), below the journey path and every piece of content. */
.paper-light { position: fixed; inset: 0; z-index: -2; pointer-events: none; }
.paper-light canvas { width: 100%; height: 100%; }
</style>
