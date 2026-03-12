# 🤖 AllBacklink AI Submitter — Chrome Extension

## Install Steps

1. **Generate icons first** (one time only):
   ```
   python D:\Users\HP\OneDrive\cudememory\make_icons.py
   ```

2. **Open Chrome** → go to: `chrome://extensions/`

3. **Enable Developer Mode** (toggle top-right)

4. Click **"Load unpacked"**

5. Select this folder:
   ```
   D:\Users\HP\OneDrive\Documents\Unnamed Site 2\my-service-website\my-service-website\allbacklink\ai-chrome-plugin
   ```

6. The 🤖 icon will appear in your Chrome toolbar!

---

## How to Use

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

## Features
- ✅ Parses ANY URL format
- ✅ Opens URLs one by one in a new tab
- ✅ Auto-fills forms using AI field detection
- ✅ Rule-based fill (works without API key)
- ✅ Groq AI smart fill (with API key)
- ✅ Custom AI prompt override
- ✅ Queue persists across sessions
- ✅ Export completed list
- ✅ Green highlight on filled fields
- ✅ Banner notification on each page when filled
