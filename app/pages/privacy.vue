<template>
  <SketchbookFrame>
    <main id="main" class="sheet privacy-page">
      <p class="note-index"><span>Privacy</span></p>
      <h1>隱私權說明</h1>
      <p class="privacy-lead">
        這份說明列出本網站會蒐集哪些資料、用在哪裡，以及你可以怎麼控制。內容力求簡單，沒有看不懂的條文。
      </p>

      <section aria-labelledby="privacy-contact">
        <h2 id="privacy-contact">一、你主動提供的資料（合作洽詢表單）</h2>
        <p>
          你送出洽詢表單時，會提供姓名、電子郵件、專案類型、訊息內容，以及選填的預算區間。這些資料只用來回覆你的洽詢與討論合作，不會用於其他行銷或販售給第三方。
        </p>
        <p>表單內容透過郵件服務（EmailJS）寄給網站經營者 Elio Wei，因此會經過該服務傳送。</p>
      </section>

      <section aria-labelledby="privacy-analytics">
        <h2 id="privacy-analytics">二、分析工具與 Cookie</h2>
        <p>
          本網站使用 Google Tag Manager 載入 Google Analytics 4 與 Microsoft Clarity，了解大家怎麼瀏覽，作為改善內容的參考。本網站不投放廣告，也不把這些資料用於廣告或販售。Google Analytics 會設定以 <code>_ga</code> 開頭的 Cookie，資料由 Google 處理；Clarity 會設定 <code>_clck</code>、<code>_clsk</code> 等 Cookie，資料由 Microsoft 處理。記錄的內容包括：
        </p>
        <ul>
          <li>瀏覽的頁面、停留時間、流量來源、裝置與瀏覽器類型、大略的地區。</li>
          <li>查看了哪個作品，以及點擊作品的展示連結。</li>
          <li>點擊社群連結與聯絡按鈕（以及按鈕所在位置）。</li>
          <li>送出洽詢表單時選的專案類型與預算區間。Google Analytics 不會收到姓名、電子郵件或訊息內容。</li>
          <li>Microsoft Clarity 會記錄點擊、捲動、滑鼠移動與頁面畫面，用來產生熱點圖與瀏覽過程重播。詳見 <a href="https://privacy.microsoft.com/zh-tw/privacystatement" target="_blank" rel="noopener noreferrer">Microsoft 隱私權聲明</a>。</li>
        </ul>
        <p>載入方式依你所在的地區而不同（地區由網站主機 Vercel 依 IP 位址判斷）：</p>
        <ul>
          <li>歐盟、冰島、列支敦斯登、挪威、英國、瑞士，或無法判斷地區時：你按下「同意」之後才會載入；不同意或沒有回應時不會載入。</li>
          <li>其他地區：進入網站即載入，畫面會顯示提示。</li>
          <li>你在這個瀏覽器按過「不同意」的話，不論地區都不會載入。</li>
        </ul>
        <p>
          你的選擇（<code>cookie-consent</code>）與是否看過提示（<code>cookie-notice</code>）會記在你自己的瀏覽器裡（localStorage）。你也可以透過瀏覽器設定封鎖或刪除 Cookie，或安裝 <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">Google Analytics 停用外掛</a>。
        </p>
        <p v-if="canChoose">
          <button type="button" class="ink-button ink-outline" @click="reopen">重新選擇 Cookie 偏好</button>
        </p>
      </section>

      <section aria-labelledby="privacy-services">
        <h2 id="privacy-services">三、第三方服務</h2>
        <p>以下服務可能依各自的政策處理你的瀏覽資訊（例如 IP 位址與瀏覽器類型）：</p>
        <ul>
          <li>Vercel：網站主機。</li>
          <li>Google Tag Manager、Google Analytics 4：流量分析。</li>
          <li>Microsoft Clarity：熱點圖與瀏覽過程重播。</li>
          <li>EmailJS：寄送洽詢表單的內容。</li>
          <li>Google Fonts：只有作品的概念展示網站（網址以 <code>/demo</code> 開頭）會向 Google 的伺服器請求字型檔，其他頁面的字型由本網站提供。</li>
        </ul>
      </section>

      <section aria-labelledby="privacy-rights">
        <h2 id="privacy-rights">四、你的權利</h2>
        <p>
          你可以透過<NuxtLink to="/contact">合作洽詢表單</NuxtLink>，要求查詢、更正或刪除你曾經提供給我的資料。我會在確認是你本人之後處理。
        </p>
      </section>

      <section aria-labelledby="privacy-update">
        <h2 id="privacy-update">五、更新</h2>
        <p>若蒐集資料的方式有改變，我會更新這個頁面。最後更新：2026 年 12 月 25 日。</p>
      </section>
    </main>
  </SketchbookFrame>
</template>

<script setup>
definePageMeta({ layout: false })

const config = useRuntimeConfig()
const { canChoose, reopen } = useConsent()

useSeoMeta({
  title: '隱私權說明 | Elio Wei',
  description: 'Elio Wei 網站的隱私權說明：列出合作洽詢表單蒐集的姓名、電子郵件與訊息內容如何使用，Google Tag Manager、Google Analytics 4 與 Microsoft Clarity 分析工具及 Cookie 的載入方式，Vercel、EmailJS、Google Fonts 等第三方服務，以及你如何控制分析 Cookie，並要求查詢、更正或刪除資料。',
  ogTitle: '隱私權說明 | Elio Wei',
  ogUrl: `${config.public.siteUrl}/privacy`,
  ogType: 'website',
  ogImage: `${config.public.siteUrl}/images/og-image-v2.jpg`
})

useHead({
  link: [{ rel: 'canonical', href: `${config.public.siteUrl}/privacy` }]
})
</script>
