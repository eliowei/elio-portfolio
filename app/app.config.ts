// Toasts are portalled to <body>, outside .sketchbook: the paper style lives in sketchbook.css under .sketch-toast.
export default defineAppConfig({
  ui: {
    toast: { slots: { root: 'sketch-toast' } }
  }
})
