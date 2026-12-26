<template>
  <section class="sheet inquiry-hero" aria-labelledby="inquiry-title">
    <div class="inquiry-hero-copy">
      <p class="note-index">— 聯繫</p>
      <h1 id="inquiry-title">合作<span>洽詢</span></h1>
      <p>想建立品牌網站，或需要 LINE OA 整合？<br class="hidden sm:block">請留下需求與聯絡方式，我會先確認內容，<br class="hidden sm:block">再和你討論服務範圍及下一步。</p>
      <div class="note-actions">
        <a href="#inquiry-form" class="ink-button">填寫表單 ↓</a>
        <a :href="threadsUrl" target="_blank" rel="noopener noreferrer" class="ink-button ink-outline">用脆私訊我 ↗</a>
      </div>
    </div>
    <NuxtImg src="/images/sketchbook/desk.webp" alt="Elio 坐在桌前準備討論網站需求" width="1440" height="810" sizes="xs:100vw sm:100vw lg:740px" quality="70" fetchpriority="high" class="inquiry-hero-art" />
  </section>
</template>

<script setup>
import { threadsUrl } from '~/data/contact'
</script>
