# Elio Wei 作品集與接案網站

Nuxt 4、Nuxt Content、Nuxt UI、Tailwind CSS。部署在 Vercel，正式網址 https://elioflowra.com。

## 本機開發

```bash
npm install
npm run dev      # 開發
npm run build    # 正式建置
npm run preview  # 預覽建置結果
```

表單寄信需要環境變數 `NUXT_PUBLIC_EMAIL_SERVICE_ID`、`NUXT_PUBLIC_EMAIL_TEMPLATE_ID`、`NUXT_PUBLIC_EMAIL_PUBLIC_KEY`（EmailJS）。

## 頁面

| 網址 | 檔案 |
| --- | --- |
| `/` | `app/components/sections/SketchbookHome.vue` |
| `/services/*` | `app/pages/services/[slug].vue` |
| `/pricing` | `app/pages/pricing.vue` |
| `/projects/*` | `app/components/project/SketchbookCase.vue`，內容在 `content/projects/*.md` |
| `/contact` | `app/components/contact/` |
| `/privacy` | `app/pages/privacy.vue` |
| `/demo/*` | 作品的概念展示網站，各自有獨立的樣式與字型 |

主站頁面共用 `app/components/layout/SketchbookFrame.vue`（頁首、頁尾、聯絡與社群點擊追蹤），樣式在 `app/assets/css/sketchbook*.css`。

## 常見修改

- **價格、工期、服務內容、加購項目**：只改 `app/data/services.ts`，首頁、服務頁、價格頁、試算和表單會一起更新。LINE OA 的方案價格另外寫在 `content/projects/line-oa-platform.md`，兩邊要一致。
- **作品**：新增 `content/projects/*.md` 就會自動預先產生頁面。首頁依 `order` 排列，最小的那件會先出現在輪播正面。
- **脆的帳號**：`app/data/contact.ts`（頁首結構化資料的社群連結在 `nuxt.config.ts`）。
- **文案有新字**：主站字型只包含用到的字。建置時若出現「字型缺字」，執行 `python scripts/subset-fonts.py`（需要 `pip install fonttools brotli`）再重新建置。

## 分析追蹤

GTM 載入 GA4 與 Microsoft Clarity。事件定義在 `app/composables/useAnalytics.ts`，同意規則在 `app/composables/useConsent.ts`。增減追蹤工具時，要同步更新隱私權頁。

## 文件

- `docs/TYPOGRAPHY-SPACING.md`：字級、字重與間距規範
- `docs/ANIMATION-PRICING.md`：動畫分級、報價與製作原則
- `docs/hand-drawn/`：手繪動畫
