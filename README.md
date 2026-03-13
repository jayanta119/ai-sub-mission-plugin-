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

## 🔑 How to Get a Free Groq API Key

Groq gives smarter AI form detection. Without it the plugin still works using rule-based filling, but with a key it's more accurate.

### Step-by-Step:

1. Go to **https://console.groq.com/keys**

2. Click **"Sign Up"** or **"Log In"** (free account)

3. After logging in, click **"Create API Key"**

4. Give it a name (e.g. `allbacklink-plugin`)

5. Copy the key — it starts with **`gsk_...`**

   > ⚠️ Save it immediately — Groq only shows the full key once!

6. Open the plugin → go to **⚙️ Settings tab**

7. Paste the key into the **"🔑 Groq API Key"** field

8. Click **"💾 Save Settings"**

   ```
   ✅ Settings saved!
   ```

That's it — the plugin will now use **Groq llama-3.3-70b** for intelligent form field detection.

---

## ✏️ How to Change the Default Submission Values

All default values (your business name, URL, email, descriptions, etc.) are set in the **📋 Details tab** of the plugin.

### Step-by-Step:

1. Open the plugin → click **"📋 Details"** tab

2. Fill in / update your business info:

   | Field | Example | What It Fills |
   |-------|---------|---------------|
   | 🌐 Website URL | `https://www.yoursite.com` | Website/URL fields |
   | 🏢 Business Name | `Your Business Name` | Name/Title fields |
   | 📧 Email | `contact@yourbusiness.com` | Email fields |
   | 📞 Phone | `+91 XXXXXXXXXX` | Phone/Mobile fields |
   | 📍 Address | `City, State, Country` | Address/City fields |
   | 🔗 Reciprocal Link | `https://yoursite.com/links.html` | Reciprocal URL fields |
   | Short Description | `50–230 chars summary of your business` | Meta description fields |
   | Long Description | `200–500 chars full business description` | Main description fields |
   | 🏷️ Keywords | `your service, your city, your niche` | Keywords/Tags fields |

3. Click **"💾 Save"** button (top right of Details tab)

   ```
   ✓ Saved!
   ```

4. All future form fills will use your new values ✅

### 📝 Description Tips:

- **Short Description** — keep between **50–230 characters** (live counter shown)
  - Too short (< 50): shown in 🔴 red — add more text
  - Too long (> 230): shown in 🔴 red — trim it down
  - Good range: shown in 🟢 green

- **Long Description** — aim for **200–500 characters** for best coverage
  - The plugin auto-pads if a site requires a minimum length

### 🧠 Optional: AI Prompt Override

At the bottom of the Details tab there's an **"AI Prompt"** field.

- Leave blank for smart auto-detection
- Or add custom instructions to control exactly how the AI fills forms

#### 💡 Example Prompts:

**Set a specific category:**
```
Always select 'Home Services' as category.
```

**Set city and country:**
```
For city always use 'Mumbai'. For country use 'India'.
```

**Control description length:**
```
Keep short description under 100 characters. Keep long description between 200 and 400 characters.
```

**Force specific keywords:**
```
Always use these keywords: plumber, plumbing service, pipe repair, bathroom fitting.
```

**Set subcategory:**
```
For subcategory always pick 'Repair & Maintenance'. For topic select 'Trade Services'.
```

**Handle registration forms:**
```
For username field use 'mybusiness2024'. For country dropdown select 'India'.
```

**Multiple instructions together:**
```
Always select 'Home Services' as category. For city use 'Delhi'. Keep description under 300 chars. Use keywords: electrician Delhi, home electrical repair.
```

**Skip certain fields:**
```
Do not fill the fax field. Leave the website 2 field empty.
```

> 💡 **Tip:** Be specific and direct. The AI reads your prompt before filling each page, so the clearer your instructions, the more accurate the fill.

### 🔓 Registration Auto-Fill (optional)

If a directory site requires you to register first:
1. Go to **📋 Details tab** → scroll down to the **yellow "Registration Auto-Fill"** section
2. Enter a **Username** and **Password** to use on signup forms
3. Go to **⚙️ Settings tab** → toggle ON **"Fill Registration Forms"**
4. The plugin will now auto-fill login/signup pages too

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
