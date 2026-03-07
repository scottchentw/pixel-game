# Pixel Art Quiz Game 🎮

一個復古風格的像素畫問答遊戲。

## 🚀 快速開始

### 1. 安裝與執行

確保你已安裝 Node.js，然後在專案根目錄執行：

```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev
```

### 2. 環境變數設定

複製 `.env.example` 並重新命名為 `.env`：

```bash
cp .env.example .env
```

編輯 `.env` 並填入你的 Google Apps Script URL：

```env
VITE_GOOGLE_APP_SCRIPT_URL=你的_GAS_網頁應用程式網址
VITE_PASS_THRESHOLD=3
VITE_QUESTION_COUNT=5
```

---

## 📊 Google Sheets & Apps Script 設定

### 1. 建立 Google 試算表
建立一個新的 Google 試算表，並準備以下兩個工作表：

#### 工作表 A：`題目`
欄位設定（第一列為標題）：
| A (題號) | B (題目) | C (選項A) | D (選項B) | E (選項C) | F (選項D) | G (解答) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 題目描述... | 選項A內容 | 選項B內容 | 選項C內容 | 選項D內容 | A |

#### 工作表 B：`回答`
此工作表可留空，Apps Script 會在第一次有人遊玩後自動建立標題：
`ID`, `闖關次數`, `總分`, `最高分`, `第一次通關分數`, `花了幾次通關`, `最近遊玩時間`

---

### 2. 部署 Apps Script
1. 在試算表中點選 **擴充功能 > Apps Script**。
2. 將專案中 `apps_script/Code.gs` 的內容複製並貼上到 Apps Script 編輯器中。
3. 點選右上角的 **部署 > 新部署**。
4. 設定如下：
   - **選取類型**：網頁應用程式
   - **誰可以存取**：所有人 (Anyone)
5. 點選 **部署** 並授權權限。
6. 複製產生的 **網頁應用程式網址**，填入你的 `.env` 檔案中。

---

## 📝 測試題目：生成式 AI 基礎知識
你可以直接複製下表內容並貼上至 Google 試算表的「題目」分頁中。

| 題號 | 題目 | 選項A | 選項B | 選項C | 選項D | 解答 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 下列哪一項最符合「生成式 AI」(Generative AI) 的定義？ | 只能分析數據的 AI | 能創造出新內容(如文本、圖片)的 AI | 用於控制機器手臂的 AI | 純粹基於規則的系統 | B |
| 2 | LLM 全名為 Large Language Model，中文通常稱為？ | 巨型語文工具 | 邏輯語言模型 | 大型語言模型 | 線性語言模型 | C |
| 3 | 在生成式 AI 中，「Prompt」通常指的是什麼？ | AI 的內存記憶體 | 給予 AI 的指令或提示詞 | AI 的運算速度 | 一種特殊的程式語言 | B |
| 4 | 當 AI 產生看似正確但實際上錯誤或虛構的資訊時，這被稱為？ | 幻覺 (Hallucination) | 漏電 (Short circuit) | 遺忘 (Forgotten) | 緩衝 (Buffering) | A |
| 5 | 下列哪一個模型是由 OpenAI 所開發的？ | Gemini | Claude | GPT-4 | Llama | C |
| 6 | 「多模態」(Multimodal) AI 是指什麼？ | 只能處理文字的 AI | 能同時處理多種數據類型(如文本、圖像、音頻)的 AI | 運行在多台電腦上的 AI | 有多種語言介面的 AI | B |
| 7 | 在提示工程 (Prompt Engineering) 中，提供範例給 AI 參考的做法稱為？ | Zero-shot | Few-shot | Long-shot | No-shot | B |
| 8 | 下列哪一項不是生成式 AI 的常見應用？ | 自動寫作 | 圖像生成 | 純硬體維修 | 程式碼輔助編寫 | C |
| 9 | 哪家公司推出了名為 "Gemini" 的 AI 模型？ | Microsoft | Google | Meta | Apple | B |
| 10 | 什麼是「參數」(Parameters) 在大型語言模型中的意義？ | 使用者的數量 | 模型在訓練中學習到的變量，通常決定模型的複雜度 | 電腦硬體的 CPU 核數 | 每次對話的收費標準 | B |

---

## 🛠️ 開發技術

- **React + Vite** (Frontend)
- **Google Apps Script** (Backend/API)
- **Google Sheets** (Database)
- **DiceBear API** (Avatar generation)

## ✨ 功能特色

1. **首頁** - 玩家輸入名字開始遊戲
2. **問答遊戲** - 回答多道問題（題目數量可配置），每題有 A/B/C/D 四個選項
3. **結果頁面** - 顯示分數，判斷是否通過（需達到設定門檻）
4. **像素風格 UI** - 採用 2000 年代街機風格的視覺設計
5. **頭像系統** - 使用 DiceBear API 產生遊戲角色頭像
6. **Google Apps Script 整合** - 題目從 Google Sheet 透過 GAS API 獲取
