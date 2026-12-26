// Single source for the services: home cards, service pages, pricing page and estimator, inquiry form.
// `id` is the ?service= query value and the project_type sent by the inquiry email; `slug` is the /services/ page.
// `price` is the public starting price in NT$ (null = quoted per project); `weeks` counts from confirmed quote and complete material.
export type Service = {
  id: string
  slug: string
  title: string
  description: string
  icon: string
  price: number | null
  weeks: [number, number] | null
  priceNote?: string
  levels?: { title: string, note: string, price: number | null, weeks: [number, number] }[]
  lead: string
  seoDescription: string
  fits: string[]
  includes: string[]
  modules?: string[]
  modulesNote?: string
  notIncluded: string
  cases: string[]
}

export const services: Service[] = [
  {
    id: 'corporate',
    slug: 'brand-website',
    title: '品牌形象網站',
    description: '品牌、服務與聯絡入口',
    icon: 'i-lucide-panels-top-left',
    price: 14000,
    weeks: [3, 4],
    priceNote: '含 3 頁。第一頁 8,000，之後每頁 3,000；5 頁是 20,000',
    lead: '把品牌介紹、服務、作品和聯絡方式整理在同一個網址，讓第一次認識你的人看得懂，也找得到你。',
    seoDescription: '品牌形象網站製作：適合工作室、小型企業與專業服務者。含 3 頁起的版面設計、手機版、聯絡表單、基礎 SEO 設定與上線交接。這一頁列出適合對象、包含內容、起價、大約工期與可參考的作品，先了解再決定要不要洽詢。',
    fits: ['工作室、小型企業或專業服務者，需要一個正式的官網', '目前只有社群帳號，服務和價目散在貼文裡', '已有舊網站，但手機不好看或內容過時'],
    includes: ['含 3 頁，例如首頁、服務、聯絡，可以再加頁', '依品牌設計版面，不套現成模板', '基本 SEO 設定：標題、描述與社群分享圖，並提交到 Google 和 Bing 搜尋', '完稿前可修改 2 次', '含基本動畫與 1 區簡單景深，進階動畫另計', '每頁最多約 5 個區塊', '手機、平板與桌機版面', '聯絡表單或 LINE、預訂頁連結', '功能檢查、部署上線與交接說明'],
    notIncluded: '文字和圖片請先備齊。Logo、攝影、完整文案、網域與主機費用不含在內，需要時可另外討論。',
    cases: ['mao-ri'],
  },
  {
    id: 'landing',
    slug: 'landing-page',
    title: '一頁式網站／活動頁',
    description: '介紹活動、商品或服務',
    icon: 'i-lucide-layers',
    price: 8000,
    weeks: [1, 2],
    lead: '把一項服務、一檔活動或一個人的作品集講清楚。訪客在同一頁看完重點，就能報名、預訂或提問。',
    seoDescription: '一頁式網站與活動頁製作：適合活動招生、新品上市、單一服務或個人作品集。含單頁內容規劃、版面設計、手機版、報名或預訂連結、基礎 SEO 與上線。這一頁列出適合對象、包含內容、起價、大約工期與可參考的作品。',
    fits: ['活動、課程或工作坊招生', '新品上市或單一服務介紹', '插畫家、攝影師等個人作品集'],
    includes: ['單頁內容順序規劃，最多約 5 個區塊', '依主題設計版面，不套現成模板', '基本 SEO 設定：標題、描述與社群分享圖，並提交到 Google 和 Bing 搜尋', '完稿前可修改 2 次', '含基本動畫與 1 區簡單景深，進階動畫另計', '手機、平板與桌機版面', '連接報名表、預訂頁或 LINE', '功能檢查、部署上線與交接說明'],
    notIncluded: '文字和圖片請先備齊。攝影、完整文案、線上金流、網域與主機費用不含在內，需要時可另外討論。',
    cases: ['morning-only', 'lane-market', 'a-jian'],
  },
  {
    id: 'line_oa_template',
    slug: 'line-oa',
    title: 'LINE OA／LINE Bot 整合',
    description: '後台、預約與會員功能',
    icon: 'i-lucide-message-circle',
    price: 28800,
    weeks: [2, 3],
    priceNote: '線上預約加 10,000，排班、回訪與同步可以先試算',
    lead: '讓店家自己在後台更新公告、服務與常見問題，內容同步到 LINE 官方帳號，不必每次都重新設定。',
    seoDescription: 'LINE 官方帳號與 LINE Bot 整合：適合常用 LINE 回覆客人、需要自己更新公告與價目的店家。含 LINE OA 串接、後台帳號、商家資料建置、操作教學與 30 天技術支援，也可以加上線上預約、會員登入與通知等擴充功能。這一頁列出適合對象、包含內容、起價、大約工期與可參考的作品。',
    fits: ['客人主要從 LINE 詢問的店家，例如美容、住宿或工作室', '公告、價目和常見問題經常要更新', '想把重複的問答交給選單或機器人', '已經有 LINE OA 或 LINE Bot，想加上預約、會員或資料同步'],
    includes: ['LINE OA 串接設定', '平台帳號開通', '商家資料與初始內容建置', '後台操作教學', '30 天技術支援'],
    modules: ['線上預約與預約通知推播', '員工排班與回訪提醒', 'LINE Login 會員登入', 'Google Calendar 與 Google Sheet 同步', '圖文選單與 Flex Message 客製', '自動回覆流程設計', '第三方 API 串接', 'AI 摘要、分類與回覆'],
    modulesNote: '已經有 LINE Bot 也可以加。我會先確認帳號權限、現有程式與串接方式，再告訴你能直接擴充，還是重做比較划算。',
    notIncluded: 'LINE 官方帳號月費、訊息加購與第三方服務費不含在內。',
    cases: ['line-oa-platform', 'link-vault'],
  },
  {
    id: 'system',
    slug: 'system-development',
    title: '系統開發',
    description: '後台、工具整合與自動化',
    icon: 'i-lucide-database',
    price: null,
    weeks: null,
    lead: '現成工具做不到、或要在好幾個地方重複輸入時，可以依你的流程開發專用的系統，或在現有網站加上一項功能。',
    seoDescription: '系統開發：會員登入、管理後台、預約與訂單管理、工具整合、AI 自動化與第三方 API 串接，依需求規劃範圍後報價。這一頁列出適合對象、四種規模的參考價格或報價方式、工期、包含內容和可參考的作品，讓你在洽詢前先抓預算。',
    fits: ['需要會員、預約或管理後台等系統', '還在用試算表或紙本管理訂單、客戶與進度', '同一份資料要在好幾個工具之間重複輸入', '已有網站，想增加一項功能'],
    levels: [
      { title: '加一項功能', note: '在現有網站加上一個流程，例如表單通知或串接一項服務', price: 10000, weeks: [1, 2] },
      { title: '工具整合與 AI 自動化', note: '例如把 LINE 詢問自動整理進試算表，或拍收據就自動記帳', price: 20000, weeks: [2, 4] },
      { title: '小型系統', note: '會員登入、管理後台，加上一個主要流程，例如預約或訂單管理', price: 40000, weeks: [4, 6] },
      { title: '多角色或即時系統', note: '三種以上的人各自登入，例如客人、員工和總部；或需要即時聊天、即時更新', price: null, weeks: [8, 12] },
    ],
    includes: ['需求訪談與功能範圍確認', '流程與畫面規劃', '前後端開發與第三方串接', '測試、部署與操作說明'],
    notIncluded: '第三方服務的月費、簡訊或 AI 用量費用不含在內，合作前會列明。',
    cases: ['game-together', 'link-vault'],
  },
]

// Add-ons for the estimator. `group` is the step they appear in; `per` marks the ones counted by quantity; `rate` charges a share of everything else instead of `price`;
// `weeks` is the extra time; `for` lists the services they apply to; `needs` is another add-on that has to be picked first; `prepare` is what the client gets ready.
export type Addon = { id: string, group: 'content' | 'manage', title: string, note: string, price: number, rate?: number, per?: string, max?: number, weeks?: number, for: string[], needs?: string, prepare?: string }

export const addons: Addon[] = [
  { id: 'page', group: 'content', title: '增加頁面', note: '超過 3 頁後，每頁', price: 3000, per: '頁', max: 17, for: ['corporate'] },
  { id: 'language', group: 'content', title: '增加語言版本', note: '譯文由你提供，每種語言', price: 3000, per: '種', max: 3, for: ['corporate', 'landing'], prepare: '各語言的譯文' },
  { id: 'motion', group: 'content', title: '進階動畫與互動', note: '每區，例如分層立體場景或前後對比拉桿；基本動畫已包含', price: 3000, per: '區', max: 5, for: ['corporate', 'landing'] },
  { id: 'copy', group: 'content', title: '文案整理', note: '依你提供的資料改寫，每頁', price: 1500, per: '頁', max: 10, for: ['corporate', 'landing'] },
  { id: 'ga4', group: 'content', title: '流量分析 GA4', note: '看客人從哪裡來、有沒有按聯絡；含 3 個按鈕追蹤與 Cookie 同意', price: 3000, for: ['corporate', 'landing'] },
  { id: 'cms', group: 'manage', title: '自己更新網站內容', note: '公告、作品或文章；不選由我代改，單次另計', price: 8000, weeks: 1, for: ['corporate', 'landing'] },
  { id: 'booking', group: 'manage', title: '線上預約或報名', note: '選時段、填資料並寄出通知', price: 10000, weeks: 1, for: ['corporate', 'landing', 'line_oa_template'], prepare: '服務項目、可預約時段與公休日' },
  { id: 'staff', group: 'manage', title: '員工排班', note: '設定班表與請假，客人可以指定人員', price: 6000, weeks: 1, for: ['line_oa_template'], needs: 'booking', prepare: '員工名單與班表' },
  { id: 'revisit', group: 'manage', title: '回訪提醒', note: '隔一段時間沒來，用 LINE 提醒客人', price: 6000, weeks: 1, for: ['line_oa_template'], needs: 'booking', prepare: '提醒的間隔與訊息內容' },
  { id: 'sheet', group: 'manage', title: '同步到 Google 試算表', note: '資料自動寫進你的試算表', price: 6000, weeks: 1, for: ['line_oa_template'], prepare: '要同步的 Google 試算表' },
  { id: 'calendar', group: 'manage', title: '同步到 Google 日曆', note: '核准的預約自動加進日曆', price: 10000, weeks: 1, for: ['line_oa_template'], needs: 'booking', prepare: '要同步的 Google 日曆' },
  { id: 'member', group: 'manage', title: 'LINE Login 會員登入', note: '客人用 LINE 登入，不用另外註冊', price: 10000, weeks: 1, for: ['line_oa_template'], prepare: '會員要填的資料與隱私權說明' },
  { id: 'menu', group: 'manage', title: '圖文選單或訊息卡片客製', note: '基本選單以外，每組', price: 3000, per: '組', max: 5, for: ['line_oa_template'] },
  { id: 'reply', group: 'manage', title: '自動回覆流程', note: '用按鈕一步步引導客人，每條流程', price: 6000, per: '條', max: 5, weeks: 1, for: ['line_oa_template'], prepare: '常見問答與回覆內容' },
  { id: 'ai', group: 'manage', title: 'AI 摘要、分類與回覆草稿', note: '起價；AI 用量費另計', price: 20000, weeks: 2, for: ['line_oa_template'], prepare: '20–30 則去除個資的真實對話' },
  { id: 'rush', group: 'manage', title: '急件', note: '先確認檔期，工期另外約定', price: 0, rate: .3, for: ['corporate', 'landing', 'line_oa_template'] },
]

// Already part of the LINE plan; the estimator lists them so nobody thinks they cost extra.
export const lineIncluded = [
  { title: '公告、服務價目與常見問題', note: '在後台自己新增和修改' },
  { title: '店家資訊與交通', note: '地址、營業時間與聯絡方式' },
  { title: '圖文選單與點擊紀錄', note: '1 組選單，看得到客人常點什麼' },
  { title: '店家帳號與權限', note: '分開設定誰可以操作' },
]

// Starting points in the estimator: each goal fills in a website, LINE and booking.
export const goals = [
  { id: 'brand', title: '介紹品牌', note: '讓客人認識你、找得到你', website: 'corporate', line: false, booking: false },
  { id: 'launch', title: '推活動或商品', note: '一頁講清楚，直接報名或購買', website: 'landing', line: false, booking: false },
  { id: 'booking', title: '接 LINE 預約', note: '網站介紹加上 LINE 預約，後台自己管理', website: 'landing', line: true, booking: true },
]

export const formatPrice = (value: number) => 'NT$ ' + new Intl.NumberFormat('zh-TW').format(value)
export const priceLabel = (service: Service) => service.price === null ? '依需求報價' : `${formatPrice(service.price)} 起`
export const weeksLabel = (service: Service) => service.weeks ? `約 ${service.weeks[0]}–${service.weeks[1]} 週` : '依範圍評估'
