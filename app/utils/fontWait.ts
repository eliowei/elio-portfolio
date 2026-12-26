// First-load cover that hides the web fonts swapping in. Inlined in <head> (see nuxt.config.ts).
// It never waits long: LIMIT_MS counts from the start of the navigation, so on a slow connection the page is shown
// straight away with system fonts, and the web fonts swap in when they arrive.
const LIMIT_MS = 1200

// The concept demos under /demo still use the Google-hosted families; the main site has its own subsets (css/fonts.css).
const demoFontsUrl = 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700;900&family=Noto+Serif+TC:wght@400;500;600;700;900&display=swap'

// Sketchbook cover: Elio flies along on his pencil and draws a red line as the fonts arrive (--font-wait, 0 to 1).
// (A background percentage is relative to the free space, hence the offsets.)
// ::before is the paper with Elio on it (his pencil tip sits at the end of the line); ::after is the line, revealed from the left by a mask.
export const fontWaitStyle = `
@property --font-wait{syntax:'<number>';inherits:true;initial-value:0}
html[data-font-wait]{transition:--font-wait .25s linear}
html[data-font-wait]::before,html[data-font-wait]::after{content:'';position:fixed;z-index:99999;transition:opacity .3s}
html[data-font-wait]::before{inset:0;background:url(/images/sketchbook/pose-fly-slow.webp) calc(50% - 85px + var(--font-wait) * 240px) calc(50% + 26px)/auto 112px no-repeat,#fbf2e4 url(/images/sketchbook/paper.webp)}
html[data-font-wait]::after{left:calc(50% - 120px);top:calc(50% + 64px);width:240px;height:16px;
background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 16' preserveAspectRatio='none'%3E%3Cpath d='M3 9C20 3 40 15 60 9S100 3 120 9 160 15 180 9 220 3 237 9' fill='none' stroke='%239e432c' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat;
mask:linear-gradient(90deg,#000 calc(var(--font-wait) * 100%),transparent 0)}
html[data-font-wait=done]::before,html[data-font-wait=done]::after{opacity:0;pointer-events:none}
@media (prefers-reduced-motion:reduce){html[data-font-wait]{transition:none}}
`

export const fontWaitScript = `(function(){
if(location.pathname.indexOf('/demo')===0){var link=document.createElement('link');link.rel='stylesheet';link.href='${demoFontsUrl}';document.head.appendChild(link);return}
var left=${LIMIT_MS}-performance.now();
if(!document.fonts||left<300)return;
var root=document.documentElement,over=false,best=0,timer;
root.setAttribute('data-font-wait','');
// The share of requested font files that have arrived. Never moves back.
function progress(v){if(v>best){best=v;root.style.setProperty('--font-wait',v.toFixed(3))}}
function count(){var got=0,all=0;document.fonts.forEach(function(f){if(f.status==='loading')all++;else if(f.status==='loaded'){got++;all++}});if(all)progress(.3+.7*got/all)}
function done(){if(over)return;over=true;clearInterval(timer);progress(1);root.setAttribute('data-font-wait','done');setTimeout(function(){root.removeAttribute('data-font-wait');root.style.removeProperty('--font-wait')},300)}
setTimeout(done,left);
document.addEventListener('DOMContentLoaded',function(){
document.body.offsetHeight;
progress(.3);if(!over)timer=setInterval(count,100);
document.fonts.ready.then(done)})
})()`
