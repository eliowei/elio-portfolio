<template>
  <section class="service-invitation" aria-labelledby="service-invitation-title">
    <img src="/images/sketchbook/pose-wave.webp" alt="揮手的 Elio 手繪人物" aria-hidden="true" height="320" loading="lazy" decoding="async">
    <div>
      <h2 id="service-invitation-title">還不確定要做哪一種？</h2>
      <p>先說說你的想法就好，我會一起確認範圍，再給正式報價。</p>
      <div class="note-actions">
        <NuxtLink :to="to" class="ink-button"><UIcon name="i-lucide-mail" aria-hidden="true" /> 填表洽詢 ↗</NuxtLink>
        <a :href="threadsUrl" target="_blank" rel="noopener noreferrer" class="ink-button ink-outline">用脆私訊我 ↗</a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { threadsUrl } from '~/data/contact'

defineProps({ to: { type: [String, Object], default: '/contact' } })
</script>
