# 點亮極光｜我的履歷網站

**👉 https://chuweii.github.io** ｜ [English version](https://chuweii.github.io/en/)

![像素風的極光夜景，四個站點分別是 iOS、Android、Web 和 Backend](images/og.png)

一份可以玩的履歷。帶著像素小人走過 iOS、Android、Web、Backend 四個站點，每點亮一站，天空就多一道極光。

> **In English:** a playable résumé. Walk a pixel character past the iOS, Android, Web and Backend stops, and each one you reach adds a band of light to the aurora. Plain HTML, CSS and JavaScript, no framework.

趕時間的話，按右上角的「直接看履歷」，也可以存成兩頁的 A4 PDF。

## 怎麼玩

- 滑過天空：撥動極光
- 點天空：出現流星
- 點地面或站點，或按左右方向鍵：移動角色
- 點亮 iOS、Android、Web：亮起代表 Kotlin Multiplatform 的連線

## 技術做法

- **純 HTML、CSS、JavaScript**，不用框架，也不需要建置
- **極光是即時運算的**：在低解析度 Canvas 上逐像素計算四道光，再用 Bayer 抖色做出像素漸層
- **繪圖與互動分離**：`scene.js` 只負責算出畫面、不碰 DOM，可以單獨測試
- **內容優先**：履歷全部寫在 HTML，沒有 JavaScript 也能閱讀
- **無障礙**：支援鍵盤操作，並遵循系統的「減少動態效果」設定
- **同一頁輸出 PDF**：用列印樣式產生 A4 履歷，不必維護兩份

## 檔案

| 檔案 | 內容 |
|---|---|
| `index.html` | 中文履歷 |
| `en/index.html` | 英文履歷 |
| `style.css` | 版面與列印樣式 |
| `scene.js` | 像素場景繪製 |
| `main.js` | 互動與動畫 |

## 在本機執行

```sh
python3 -m http.server 4173
```

打開 http://localhost:4173

## 致謝

- 像素字型：[俐方體 11 號 Cubic 11](https://github.com/ACh-K/Cubic-11)，授權見 `fonts/OFL.txt`
- 由我決定方向與內容，並與 Claude Code 協作完成設計與程式
