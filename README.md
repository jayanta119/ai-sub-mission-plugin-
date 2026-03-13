# 🤖 AllBacklink AI Submitter — Chrome Extension

> AI-powered bulk directory submission tool. Opens as a Chrome Side Panel for easy use while browsing.

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?logo=googlechrome)](https://github.com/jayanta119/ai-sub-mission-plugin-)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)](https://developer.chrome.com/docs/extensions/mv3/)
[![Version](https://img.shields.io/badge/Version-2.0.0-orange)]()

---

## 📥 How to Install in Chrome

> ⚠️ This extension is not on the Chrome Web Store. Follow the steps below to install it manually.

### Step 1 — Download the Plugin

**Option A: Download ZIP from GitHub**

1. Go to: **https://github.com/jayanta119/ai-sub-mission-plugin-**
2. Click the green **`<> Code`** button
3. Click **"Download ZIP"**
4. Extract/unzip the downloaded file to a folder on your computer

**Option B: Clone with Git**
```bash
git clone https://github.com/jayanta119/ai-sub-mission-plugin-.git
```

---

### Step 2 — Enable Developer Mode in Chrome

1. Open **Google Chrome**
2. In the address bar, type:
   ```
   chrome://extensions/
   ```
3. Toggle **ON** the **"Developer mode"** switch in the **top-right corner**

   > After toggling, you'll see: `[ Load unpacked ]  [ Pack extension ]  [ Update ]`

---

### Step 3 — Load the Extension

1. Click **"Load unpacked"**
2. A file browser will open — navigate to the folder where you extracted the ZIP
3. Select the folder that contains **`manifest.json`**
4. Click **"Select Folder"**

---

### Step 4 — Verify & Pin

✅ The extension card will appear on `chrome://extensions/`  
✅ To see the icon in toolbar: click the 🧩 puzzle piece → find **AllBacklink AI Submitter** → click 📌 **Pin**

The 🤖 icon will now appear in your Chrome toolbar!

---

### 🖼️ Visual Guide

| Step | Action |
|------|--------|
| 1 | Go to `chrome://extensions/` |
| 2 | Toggle **Developer mode** ON (top-right) |
| 3 | Click **Load unpacked** (top-left) |
| 4 | Select the plugin folder containing `manifest.json` |
| 5 | Pin the 🤖 icon to your toolbar |

📺 **Video Reference:** [How to load an unpacked Chrome extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)

---

## 🚀 How to Use

### Tab 1 — ⚡ Submit
- Paste your bulk URLs (any format — domain.com, pipe-separated, https://, etc.)
- Click **🚀 Start Auto-Submit**
- Extension opens each URL, waits for load, auto-fills the form
- Click **⏭ Next URL** to skip one manually
- Click **⚡ Fill This Page Now** to re-fill the current page

### Tab 2 — 📋 Details
- Fill in your business info (Website, Name, Email, Phone, Address, Descriptions, Keywords)
- Optional: add an **AI Prompt** for custom instructions
  - Example: `Always select 'Home Services' as category. For city use 'Kolkata'.`
- Click **💾 Save**

### Tab 3 — 📊 Queue
- See all URLs with status: Pending / Current / Done / Failed / Skipped
- Export completed URLs as .txt file

### Tab 4 — ⚙️ Settings
- Add your **Groq API Key** (free at https://console.groq.com/keys)
- Set delay between URLs (default: 3 seconds)
- Toggle auto-fill on/off

---

## ✨ Features

- ✅ Parses ANY URL format (domain.com, https://, pipe-separated, etc.)
- ✅ Opens URLs one by one in a new tab automatically
- ✅ Auto-fills directory submission forms using AI field detection
- ✅ Rule-based fill — works **without** any API key
- ✅ Groq AI smart fill — smarter fills **with** API key
- ✅ Custom AI prompt override per session
- ✅ Queue persists across browser sessions
- ✅ Export completed URL list as .txt
- ✅ Green highlight on auto-filled fields
- ✅ Banner notification on each page when filled
- ✅ Side panel — stays open while you browse

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---------|-----|
| "Manifest file is missing" | Select the folder that **directly contains** `manifest.json` |
| Extension not visible in toolbar | Click 🧩 puzzle piece → Pin the extension |
| Extension shows errors | Click "Errors" on the card → re-download ZIP and retry |
| "Could not load — Not allowed" | Make sure **Developer mode** is ON first |

---

## 🔄 Updating the Extension

1. Download the latest ZIP from GitHub
2. Replace old folder contents with new files
3. Go to `chrome://extensions/`
4. Click the **🔄 refresh icon** on the AllBacklink AI Submitter card

---

## 📦 Project Structure

```
ai-chrome-plugin/
├── manifest.json       # Extension config (Manifest V3)
├── background.js       # Service worker
├── content.js          # Page interaction script
├── popup.js            # Side panel logic
├── sidepanel.html      # Side panel UI
├── popup.html          # Popup UI
├── icons/              # Extension icons (16, 48, 128px)
└── README.md           # This file
```

---

## 📞 Support & Links

- 🐛 **Report Issues:** https://github.com/jayanta119/ai-sub-mission-plugin-/issues
- 👤 **GitHub Profile:** https://github.com/jayanta119
- 🔑 **Get Free Groq API Key:** https://console.groq.com/keys

---

*Last updated: 2026-03-13*
