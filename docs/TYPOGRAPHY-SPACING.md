# 字重、間距與字級規範

狀態：主站已套用（2026-12-07）。範圍：`sketchbook.css`、`sketchbook-case.css`、`CookieBanner.vue`。

## 執行結果

- 用 `scripts/snap-scale.py` 一次對齊 293 處：間距 209、字級 47、圓角 15、小尺寸（寬高 64px 以下）22；字重 500／650／750／800 已改為 400／700。
- 主站的字級從 43 種降到 22 種，間距從 77 種降到 37 種；字級與間距沒有奇數 px。
- 版面位移：各區塊高度差約 3–13px，首頁總高 3070 → 3062px（1440px）；沒有橫向溢出。
- 服務卡標題加上 `text-wrap: balance`，避免 375px 寬時出現單字孤行。
- 例外保留：Hero 與案例頁標題的 `clamp()`（最大值改為 48px）、1–2px 的邊框與陰影、定位用的數值、`line-height`、`letter-spacing`。
- 未處理：舊範本（`project/`、`product/`、`sections/` 下的舊元件）與 `layouts/default.vue`；主站四個頁面都不使用它們。
- 寬高（2026-12-07 補）：奇數的 124／136／116／116／64px 已改為偶數（服務卡高、手機選單寬、手機山寬、表單文字框高、案例標籤圖示寬）。
- 刻意保留：`top/left/right/bottom/inset` 的小數與負值（約 50 處，是裝飾插圖貼在紙張邊緣的定位微調，依規範屬例外，改了插圖會位移）；`min-width: 681px` 斷點（和 `max-width: 680px` 成對）。
- 未處理：`ThemeToggle.vue` 的 5px 圓角與 15px 圖示，它只被舊版 `AppHeader` 使用，主站不經過。
- 舊範本尚未刪除：`sections/` 的 `HeroSection`、`AboutSection`、`ContactSection`、`ServiceDetails`，`project/` 與 `product/` 的各 Template 及其子元件，`layouts/default.vue`、`AppHeader`、`AppFooter`、`ThemeToggle`，目前沒有任何頁面引用（`/demo/mao-ri` 用 `maori` 版型，其餘頁面都 `layout: false`）。刪除前需要你確認。

腳本可重複執行：`python scripts/snap-scale.py`（乾跑）、加 `--write` 才會寫入。

---

以下是原始提案：


## 現況

掃描 `app/` 下 87 個 `.vue` / `.css` 檔（含 demo 頁與當時尚未 commit 的檔案）：

- 間距：818 個 px / rem 值中，約 373 個（46%）換算後不是偶數 px，例如 `.6rem` = 9.6px、`.8rem` = 12.8px。
- 字級：手寫 CSS 有 62 種。
- 字重：手寫 CSS 有 400、500、600、650、700、750、800、900 共 8 種。依當時的 `.output` 建置結果，網頁字型只載入 400、500、600、700，所以 650 以上實際顯示為 700。
- `letter-spacing` 16 種、`line-height` 20 種（本次不處理）。

## 規範

### 字重：只用 400、700

| 用途 | 字重 |
|---|---|
| 內文、導覽列、說明文字 | 400 |
| 標題、按鈕、需要強調的文字 | 700 |

- 原本的 500、600 依用途判斷，不一律升成 700。
- 650、750、800、900 改為 700。
- 不用 800：目前沒有載入，且中文小字筆畫容易糊在一起。

### 間距：2、4、6、8、12、16、20、24、32、40、48、64（px）

- 適用 `margin`、`padding`、`gap`，就近取值（9.6 → 8、12.8 → 12、14.4 → 16）。
- 手寫 CSS 沿用 rem：`.125 .25 .375 .5 .75 1 1.25 1.5 2 2.5 3 4`。
- 超過 64px 的區塊留白取 8 的倍數。
- 例外：1–2px 的邊框與陰影、百分比、`clamp()` 中的 `vw`、對齊插圖用的定位值。

### 字級：12、14、16、18、20、24、32、40、48（px）

- 內文 16、次要文字 14、小標註 12。
- 低於 12 的一律改為 12。
- `clamp()` 大標題保留流動縮放，上下限取表內的值。
- 例外：Hero 標題、404 大數字等超過 48px 的展示字。

## 範圍

只改主站。`pages/demo/**`、`components/maori/**`、`layouts/maori.vue`、`components/half-open/**` 是各自獨立的概念網站，先不動。

## 執行順序

1. **字重**（畫面變化小）
   - `assets/css/sketchbook.css`：第 41、75、78、482、602、917 行
   - `assets/css/sketchbook-case.css`：第 45、52、60、77 行
   - `components/ui/ThemeToggle.vue`：第 83 行
   - `components/layout/AppHeader.vue`：第 32 行、`AppFooter.vue`：第 7 行（`font-semibold`）
2. **間距與字級**：先 `sketchbook.css`、`sketchbook-case.css`，再主站元件。
3. **舊元件**：`sections/` 下的 `AboutSection`、`ContactSection`、`HeroSection`、`ServiceDetails` 用名稱搜尋找不到引用。確認沒在用就刪除，不必改樣式。
4. **字型載入（選做）**：在 `nuxt.config.ts` 把 `@nuxt/fonts` 的字重限為 400、700。這是全站設定，demo 頁仍用 500、600，要先確認它們能接受。

行號以 2026-12-04 的工作目錄為準。

## 驗收

- 桌機（1440px）與手機（375px）各看首頁、案例頁、聯絡頁、404。
- 沒有新增的換行、溢出或插圖位移。
- 可點擊元素的 `min-height: 44px` 維持不變。
