// ═══════════════════════════════════════════════════════════════════════════
// AllBacklink AI Submitter — popup.js  v36
// FIX v36: ARTICLE field → maps to longDesc
// FIX v36: AGREERULES / agree_rules → auto-tick checkbox
// FIX v36: DESCRIPTION_limit → silently skipped (char-counter field, not fillable)
// FIX v36: smartSelectMatch — "home" weight boosted, "chemical" de-prioritised
// FIX v36: Phase 5 title pad runs only once (deduplicated by stamp check)
// FIX v35: Meta description enforced min 50 / max 230 chars on all meta desc fields
// FIX v34: parseUrls() strips trailing DA/PA/spam scores ("32 50 6%") — no more false Failed
// FIX v33: Phase 0 — Category tree click handler for bedirectory-style sites
// FIX v33: Detects "START OVER" button presence to identify tree-style category pages
// FIX v33: Clicks best matching category link (Shopping, Business etc.) automatically
// FIX v7: lastFocusedWindow — Side Panel window context fix
// FIX v7: isStamped() reads data-ai-filled correctly
// FIX v7: hasPrefilledCode() only blocks actual HTML
// FIX v8: Phase 2 JSON uses forceSetVal, runs last, full logging
// FIX v9: Groq Smart Fill fallback when 0 fields matched
// FIX v10: Groq Smart Fill prompt is now tiny — no HTTP 400 errors
// FIX v10: Page scan reads surrounding div text (div-layout sites)
// FIX v11: Phase 1 exact map now covers txt* / drp* prefixed field names
// FIX v11: txtLink, txtTitle, txtEmail, txtInfo, drpTopicID, drpCategoryID
// FIX v12: Groq model → llama-3.3-70b-versatile (llama3-8b-8192 decommissioned)
// FIX v13: forceSetVal auto-repairs malformed JSON selectors (nameXXX → [name=XXX])
// FIX v13: Registration/login page detector — warns user, skips fill (unless autoReg enabled)
// FIX v14: Auto-fill registration forms when 'Fill Registration Forms' toggle is ON
// FIX v14: New fields: d-reg-username, d-reg-password saved in Details; s-auto-reg in Settings
// FIX v15: Multi-profile JSON library (unlimited profiles, persist across restarts)
// FIX v16: Phase 5 — Minimum length enforcer: pads title/desc to meet site requirements
// FIX v16: Scans error messages for "minimum X characters" and auto-extends fields
// FIX v17: submitpro_* field names added to Phase 1 exact map
// FIX v17: Groq Smart Fill now uses INDEX-BASED response (prevents hallucinated selectors)
// FIX v18: Smart category/topic SELECT matching — tries multiple fallback terms for dropdowns
// FIX v19: Added missing NM fields: smalldesc, cname, subcat, recpr_text + UPPERCASE variants
// FIX v19: doFill wrapped in try/catch to surface hidden JS errors
// FIX v19: Groq scan SKIP relaxed — was accidentally filtering legit fields
// FIX v20: Removed try/catch from doFill body (broke function hoisting in strict mode)
// FIX v20: Fixed subcat → 'Home Services' (was wrongly mapped to d.name)
// FIX v20: Groq apply now uses smartSelectMatch for better category filling
// FIX v20: Groq category hint added to prompt so AI picks right category
// FIX v21: smartSelectMatch strips |___prefix from option text (fixes |___Arts sites)
// FIX v21: Phase 1 now logs each field result (ok/skip/miss) for debugging
// FIX v21: ADD_CATEGORY_ID[] bracket name handled — strip [] suffix
// FIX v22: Phase 1 full trace — logs every field: n, NM hit/miss, setVal result
// FIX v22: cname maps to d.name (not email username); Groq prompt fixed
// FIX v22: Phase 1 success entries now show in fill log
// FIX v23: add_category_id added to NM (ADD_CATEGORY_ID[] cleans to add_category_id)
// FIX v23: isStamped early-return now logs 'already filled' so we can see it
// FIX v23: IMAGE_SUBMIT / image field explicitly skipped (not logged as miss)
// FIX v24: Fill Now — auto-retry once after 2.5s if 0 fields matched (dynamic/JS forms)
// FIX v24: runNext — same auto-retry on 0 fields before moving to next URL
// FIX v25: triggerFill — smart tab finder (all windows scan, rejects chrome:// pages)
// FIX v25: isRegPage detection expanded — email+password combo now detected correctly
// FIX v25: manifest.json — 'windows' permission added for chrome.windows.getAll
// FIX v26: Settings auto-save on toggle change — no more 'forgot to click Save' bug
// FIX v26: 'Fill Registration Forms' toggle shows '✅ Saved!' feedback instantly
// FIX v27: Fill log cleared + timestamped separator on every new fill (no more mixed logs)
// FIX v27: isEmpty() = !isStamped() — browser-cached values no longer block re-fill after reload
// FIX v27: Groq scan includes all fields regardless of stamp state
// FIX v28: doFill strips ALL data-ai-filled attrs at start — Phase 1 never skips on re-fill
// FIX v28: okkkk.json — ADD_CATEGORY_ID[] selector added
// FIX v29: Mixed page detection — login+submit combined forms now fill BOTH sections
// FIX v29: NM map — user/pass/usr fields added for mixed page login fill
// FIX v29: SKIP regex — 'pass'/'login' removed so mixed page login fields not blocked
// FIX v30: Password fields masked as •••••••• in fill log (security)
// FIX v30: SELECT log cleaned — pipe prefix stripped from category option text
// FIX v32: Removed duplicate reactSet declaration (caused SyntaxError in strict mode)
// FIX v32: submitpro_tags now correctly mapped to keywords field
// ═══════════════════════════════════════════════════════════════════════════

let queue = [], running = false, currentIdx = -1, activeTabId = null;
let retryTimer = null;

const DEFAULTS = {
  url:        'https://www.sharkcool.in',
  name:       'AC Service Centers',
  email:      'zoyabeb248@gmail.com',
  phone:      '6291228492',
  address:    'Kolkata, West Bengal, India',
  reciprocal: 'https://www.sharkcool.in/allbacklink/re.html',
  shortDesc:  'AC Service Centers provides fast AC repair, cleaning and installation in Kolkata. Expert technicians, all brands, same-day service available.',
  longDesc:   'AC Service Centers offers fast and reliable AC repair service in Kolkata. Our trained technicians provide same-day AC repair, cleaning, and maintenance for all major brands. We service split AC, window AC, cassette AC units for homes and offices. Services include AC installation, uninstallation, deep cleaning, gas refilling, and annual maintenance contracts. Call us for quick AC service at your doorstep.',
  keywords:   'AC repair Kolkata, AC service, AC cleaning, AC installation, HVAC Kolkata',
  prompt:     '',
};

// ─── URL PARSER ──────────────────────────────────────────────────────────────
// FIX v34: Strips trailing DA/PA/spam scores (e.g. "32 50 6%") from URL lines
function parseUrls(raw) {
  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
  const urls = [], seen = new Set();
  lines.forEach(line => {
    // Case 1: full https:// URL — extract only up to first whitespace
    let m = line.match(/(https?:\/\/[^\s\t|,<>"']+)/i);
    if (m) { add(m[1]); return; }
    // Case 2: pipe-separated list
    if (line.includes('|')) {
      line.split('|').forEach(p => {
        p = p.trim().split(/\s/)[0];
        if (/^[a-z0-9][a-z0-9\-.]*\.[a-z]{2,}/i.test(p)) add('https://' + p);
      });
      return;
    }
    // Case 3: plain domain (may have trailing junk: "32 50 6%" DA/PA scores)
    // Strip leading index number (e.g. "4 www.site.com" or "4. www.site.com")
    let c = line.replace(/^\d+[\s.)\-]+/, '').trim();
    // Take only the FIRST token (domain+path), ignore anything after first space
    let domainPart = c.split(/\s+/)[0];
    if (/^[a-z0-9][a-z0-9\-.]*\.[a-z]{2,}/i.test(domainPart)) { add('https://' + domainPart); return; }
    // Fallback: original line first token
    let firstToken = line.split(/\s+/)[0];
    if (/^[a-z0-9][a-z0-9\-.]*\.[a-z]{2,}/i.test(firstToken)) add('https://' + firstToken);
  });
  function add(url) {
    url = url.replace(/[.,;:]+$/, '').trim();
    const k = url.toLowerCase().replace(/\/+$/, '');
    if (!seen.has(k)) { seen.add(k); urls.push(url); }
  }
  return urls;
}

// ─── STATUS BAR ──────────────────────────────────────────────────────────────
function setStatus(type, icon, text) {
  const bar = document.getElementById('status-bar');
  const txt = document.getElementById('status-text');
  const hdr = document.getElementById('header-status');
  if (!bar) return;
  bar.className = 'sbar ' + type;
  txt.textContent = icon + ' ' + text;
  if (hdr) hdr.textContent = type === 'running' ? '⚡ Running' : type === 'success' ? '✓ Done' : type === 'error' ? '✗ Error' : 'Ready';
}

// ─── FILL LOG ────────────────────────────────────────────────────────────────
function addLog(msg, cls) {
  const log = document.getElementById('fill-log');
  const wrap = document.getElementById('fill-log-wrap');
  if (!log) return;
  if (wrap) wrap.style.display = 'block';
  const d = document.createElement('div');
  d.className = 'log-item ' + (cls || '');
  d.textContent = msg;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}

function clearLog() {
  const log = document.getElementById('fill-log');
  if (log) log.innerHTML = '';
}

// ─── DATA LOAD/SAVE ──────────────────────────────────────────────────────────
function getData() {
  return new Promise(resolve => {
    chrome.storage.local.get(['details', 'settings', 'profiles', 'activeProfile'], res => {
      const d = Object.assign({}, DEFAULTS, res.details || {});
      const s = Object.assign({ autoFill: true, delay: 3, autoReg: false, groqKey: '' }, res.settings || {});
      const profiles = res.profiles || [];
      const activeProfile = res.activeProfile || null;
      resolve({ d, s, profiles, activeProfile });
    });
  });
}

function saveDetails(data) {
  return new Promise(resolve => chrome.storage.local.set({ details: data }, resolve));
}

function saveSettings(data) {
  return new Promise(resolve => chrome.storage.local.set({ settings: data }, resolve));
}

// ─── QUEUE RENDERING ─────────────────────────────────────────────────────────
function renderQueue() {
  const list = document.getElementById('queue-list');
  const countEl = document.getElementById('q-count');
  const doneEl = document.getElementById('q-done');
  const pendEl = document.getElementById('q-pending');
  const failEl = document.getElementById('q-failed');
  const skipEl = document.getElementById('q-skipped');
  if (!list) return;
  let done = 0, pend = 0, fail = 0, skip = 0;
  queue.forEach(q => {
    if (q.status === 'done') done++;
    else if (q.status === 'failed') fail++;
    else if (q.status === 'skipped') skip++;
    else pend++;
  });
  if (doneEl) doneEl.textContent = done;
  if (pendEl) pendEl.textContent = pend;
  if (failEl) failEl.textContent = fail;
  if (skipEl) skipEl.textContent = skip;
  if (countEl) countEl.textContent = queue.length + ' URLs';
  if (queue.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:30px 0;color:#9ca3af;font-size:12px">No URLs yet.</div>';
    return;
  }
  list.innerHTML = queue.map((q, i) => {
    let cls = '';
    if (i === currentIdx) cls = 'current';
    else if (q.status === 'done') cls = 'done';
    else if (q.status === 'failed') cls = 'failed';
    const badgeCls = i === currentIdx ? 'bc' : q.status === 'done' ? 'bd' : q.status === 'failed' ? 'bf' : q.status === 'skipped' ? 'bs' : 'bp';
    const badgeTxt = i === currentIdx ? 'FILLING' : q.status === 'done' ? 'Done' : q.status === 'failed' ? 'Failed' : q.status === 'skipped' ? 'Skip' : 'Pending';
    const displayUrl = q.url.replace(/^https?:\/\//, '').substring(0, 40);
    return '<div class="qi ' + cls + '"><span class="qinum">' + (i+1) + '</span><span class="qiurl" title="' + q.url + '">' + displayUrl + '</span><span class="qibadge ' + badgeCls + '">' + badgeTxt + '</span></div>';
  }).join('');
}

// ─── FIND ACTIVE FILL TAB ────────────────────────────────────────────────────
async function findFillTab() {
  return new Promise(resolve => {
    // First: try the active tab in the last focused window
    chrome.windows.getLastFocused({ populate: true }, win => {
      if (win && win.tabs) {
        // Prefer the active tab in this window
        const activeTab = win.tabs.find(t => t.active && t.url && t.url.startsWith('http'));
        if (activeTab) { resolve(activeTab); return; }
        // Fallback: any http tab in this window
        const anyTab = win.tabs.find(t => t.url && t.url.startsWith('http'));
        if (anyTab) { resolve(anyTab); return; }
      }
      // Last resort: scan all windows
      chrome.windows.getAll({ populate: true }, windows => {
        for (const w of windows) {
          for (const tab of (w.tabs || [])) {
            if (!tab.url) continue;
            if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('file://')) continue;
            if (tab.url.startsWith('http')) { resolve(tab); return; }
          }
        }
        resolve(null);
      });
    });
  });
}

// ─── TRIGGER FILL ────────────────────────────────────────────────────────────
async function triggerFill(tabId, data, isQueue) {
  const { d, s, profiles, activeProfile } = data;
  let jsonProfile = null;
  if (activeProfile) jsonProfile = profiles.find(p => p.name === activeProfile) || null;
  const fillData = {
    url: d.url || DEFAULTS.url, name: d.name || DEFAULTS.name,
    email: d.email || DEFAULTS.email, phone: d.phone || DEFAULTS.phone,
    address: d.address || DEFAULTS.address, reciprocal: d.reciprocal || DEFAULTS.reciprocal,
    shortDesc: d.shortDesc || DEFAULTS.shortDesc, longDesc: d.longDesc || DEFAULTS.longDesc,
    keywords: d.keywords || DEFAULTS.keywords,
    regUsername: d.regUsername || '', regPassword: d.regPassword || '',
    autoReg: s.autoReg || false, groqKey: s.groqKey || '',
    prompt: d.prompt || '', jsonProfile: jsonProfile,
  };
  let results;
  try {
    results = await chrome.scripting.executeScript({ target: { tabId }, func: doFill, args: [fillData] });
  } catch (e) {
    addLog('❌ Script error: ' + e.message, 'lsk');
    return { ok: false, count: 0 };
  }
  const res = results && results[0] && results[0].result;
  if (!res) return { ok: false, count: 0 };
  if (res.logs && res.logs.length) res.logs.forEach(l => addLog(l));
  if (res.needsGroq && fillData.groqKey) {
    addLog('🤖 Groq Smart Fill fallback...', 'lsk');
    await runGroqFill(tabId, fillData, res.fieldHints);
  }
  return { ok: true, count: res.filled || 0 };
}

// ─── GROQ SMART FILL ─────────────────────────────────────────────────────────
async function runGroqFill(tabId, d, fieldHints) {
  if (!d.groqKey || !fieldHints || !fieldHints.length) return;
  const prompt = 'Fill web form fields. Return ONLY JSON array like [{"i":0,"v":"value"}].\nBusiness: name="' + d.name + '", url="' + d.url + '", email="' + d.email + '", phone="' + d.phone + '", shortDesc="' + d.shortDesc.substring(0,80) + '", keywords="' + d.keywords + '", category="Home Services"\nFields:\n' + fieldHints.map((f,i) => i + ': ' + f.type + ' | ' + f.hint).join('\n') + '\nReturn only JSON.';
  let groqRes;
  try {
    groqRes = await new Promise(resolve => chrome.runtime.sendMessage({ type: 'GROQ_FETCH', groqKey: d.groqKey, systemPrompt: prompt, maxTokens: 800 }, resolve));
  } catch (e) { addLog('❌ Groq error: ' + e.message, 'lsk'); return; }
  if (!groqRes || !groqRes.ok) { addLog('❌ Groq: ' + (groqRes && groqRes.error || 'no response'), 'lsk'); return; }
  let mappings;
  try { mappings = JSON.parse(groqRes.content.replace(/```json|```/g, '').trim()); }
  catch (e) { addLog('❌ Groq parse error', 'lsk'); return; }
  try {
    await chrome.scripting.executeScript({ target: { tabId }, func: applyGroqMappings, args: [mappings, fieldHints, d] });
    addLog('✅ Groq applied ' + mappings.length + ' fields', 'lok');
  } catch (e) { addLog('❌ Groq apply error: ' + e.message, 'lsk'); }
}

// ─── APPLY GROQ MAPPINGS (injected) ──────────────────────────────────────────
function applyGroqMappings(mappings, fieldHints, d) {
  function rSet(el, val) {
    const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const ns = Object.getOwnPropertyDescriptor(proto, 'value');
    if (ns && ns.set) ns.set.call(el, val); else el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function smartSel(sel, value) {
    const terms = value.toLowerCase().split(/[\s,\/]+/).filter(Boolean);
    const opts = Array.from(sel.options).filter(o => o.value && o.value !== '0' && o.value !== '-1');
    let best = null, bestScore = -1;
    opts.forEach(o => { const txt = o.text.toLowerCase().replace(/[|_\-]+/g,' ').trim(); let s=0; terms.forEach(t => { if(txt.includes(t)) s+=t.length; }); if(s>bestScore){bestScore=s;best=o;} });
    if (!best && opts.length) best = opts[0];
    if (best) { sel.value = best.value; sel.dispatchEvent(new Event('change',{bubbles:true})); return true; }
    return false;
  }
  const allFields = Array.from(document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=image]):not([type=reset]):not([type=file]),textarea,select'));
  mappings.forEach(m => {
    const idx = parseInt(m.i), val = String(m.v||'');
    if (isNaN(idx)||idx<0||idx>=allFields.length||!val) return;
    const el = allFields[idx];
    if (!el) return;
    if (el.tagName==='SELECT') smartSel(el,val);
    else { rSet(el,val); el.setAttribute('data-ai-filled','1'); }
  });
}

// ─── MAIN doFill FUNCTION (injected into target page) ────────────────────────
function doFill(d) {
  const logs = [];
  let filled = 0;
  function log(msg) { logs.push(msg); }

  function reactSet(el, val) {
    const proto = el.tagName==='TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const ns = Object.getOwnPropertyDescriptor(proto, 'value');
    if (ns && ns.set) ns.set.call(el, val); else el.value = val;
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    el.dispatchEvent(new Event('blur',{bubbles:true}));
  }

  function isStamped(el) { return el.getAttribute('data-ai-filled')==='1'; }
  function hasCode(val) { return /<[a-z]/i.test(String(val||'')); }

  function setVal(el, val) {
    if (!el||val===null||val===undefined) return false;
    if (isStamped(el)) return false;
    if (el.tagName==='SELECT') return smartSelectMatch(el, String(val));
    if (el.type==='checkbox') {
      const shouldCheck = val===true || val==='true' || val==='1' || val===1;
      el.checked = shouldCheck;
      el.dispatchEvent(new Event('change',{bubbles:true}));
      el.setAttribute('data-ai-filled','1'); filled++; return true;
    }
    if (hasCode(val)&&el.tagName!=='TEXTAREA') return false;
    reactSet(el, String(val));
    el.setAttribute('data-ai-filled','1'); filled++; return true;
  }

  function forceSetVal(el, val) {
    if (!el) return false;
    el.removeAttribute('data-ai-filled');
    return setVal(el, val);
  }

  function smartSelectMatch(sel, value) {
    const terms = value.toLowerCase().split(/[\s,\/]+/).filter(t=>t.length>2);
    const fallbackTerms = ['home','service','repair','trade','business','shopping','general','economy'];
    // Words that indicate a wrong category for AC/home services — penalise these
    const PENALISE = /chemical|pharma|medical|legal|legal|finance|bank|food|agriculture|agri|education|animal/i;
    const opts = Array.from(sel.options).filter(o=>o.value&&o.value!=='0'&&o.value!==''&&o.value!=='-1'&&o.value!=='undefined');
    if (!opts.length) return false;
    let best=null, bestScore=-1;
    opts.forEach(o => {
      const txt=o.text.toLowerCase().replace(/[|_\-]+/g,' ').trim();
      // Penalise unrelated categories
      if (PENALISE.test(txt)) return;
      let s=0; terms.forEach(t => { if(txt.includes(t)) s+=t.length*2; });
      if(s>bestScore){bestScore=s;best=o;}
    });
    // Fallback: pick first non-penalised option matching generic terms
    if (!best||bestScore===0) {
      fallbackTerms.forEach(ft => opts.forEach(o => {
        if (PENALISE.test(o.text.toLowerCase())) return;
        if (o.text.toLowerCase().replace(/[|_\-]+/g,' ').includes(ft)&&bestScore<=0){best=o;bestScore=1;}
      }));
    }
    // Last resort: first non-penalised option
    if (!best) best = opts.find(o=>!PENALISE.test(o.text.toLowerCase())) || opts[0];
    sel.value=best.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
    sel.setAttribute('data-ai-filled','1'); filled++;
    log('✅ SELECT → "' + best.text.replace(/^[|_\- ]+/,'').trim() + '"');
    return true;
  }

  function cleanName(n) {
    if (!n) return '';
    n=n.replace(/\[\]$/,'').toLowerCase();
    n=n.replace(/^(txt|drp|submitpro_|inp|fld|frm)/,'');
    return n;
  }

  // ── Phase 0: Category Tree Click (v33 FIX — bedirectory-style sites) ──────
  const startOverBtn = Array.from(document.querySelectorAll('input[type=button],button,a'))
    .find(el => /start\s*over/i.test(el.textContent||el.value||''));
  if (startOverBtn) {
    log('🌳 Phase 0: Category tree detected');
    const catPriority = ['shopping','business','home','service','trade','repair','maintenance','economy','general','society'];
    const links = Array.from(document.querySelectorAll('a')).filter(a => {
      const href=a.getAttribute('href')||'', txt=(a.textContent||'').trim().toLowerCase();
      return txt.length>2&&txt.length<60&&!href.startsWith('http')&&href!=='javascript:void(0)';
    });
    if (links.length) {
      let bestLink=null, bestScore=-1;
      links.forEach(a => {
        const txt=a.textContent.toLowerCase().trim(); let score=0;
        catPriority.forEach((term,pri) => { if(txt.includes(term)) score+=(catPriority.length-pri); });
        if(score>bestScore){bestScore=score;bestLink=a;}
      });
      if (bestLink&&bestScore>0) {
        log('🌳 Category Tree Click → '+bestLink.textContent.trim()); bestLink.click(); filled++;
      } else if (links.length) {
        log('🌳 Category Tree Click (fallback) → '+links[0].textContent.trim()); links[0].click(); filled++;
      }
    }
  }

  // Strip all stamps for fresh fill
  document.querySelectorAll('[data-ai-filled]').forEach(el=>el.removeAttribute('data-ai-filled'));

  // Registration / Login detection
  const allInputs = Array.from(document.querySelectorAll('input,textarea,select'));
  const hasPassword = allInputs.some(el=>el.type==='password');
  const hasEmailFld = allInputs.some(el=>/email/i.test(el.name+el.id+el.placeholder));
  const isRegPage = hasPassword&&hasEmailFld;
  const isMixedPage = isRegPage&&allInputs.some(el=>/title|url|description/i.test(el.name+el.id));
  if (isRegPage&&!isMixedPage&&!d.autoReg) {
    log('⚠️ Registration page — enable "Fill Registration Forms" in Settings');
    return { logs, filled:0, needsGroq:false };
  }

  // ── NM: Name Map (Phase 1) ────────────────────────────────────────────────
  const NM = {
    'title':d.name,'name':d.name,'sitename':d.name,'site_name':d.name,
    'business':d.name,'businessname':d.name,'company':d.name,'companyname':d.name,
    'link':d.url,'url':d.url,'website':d.url,'siteurl':d.url,
    'site_url':d.url,'homepage':d.url,'web':d.url,'websiteurl':d.url,
    'description':d.longDesc,'desc':d.longDesc,'info':d.longDesc,'details':d.longDesc,
    'longdesc':d.longDesc,'long_description':d.longDesc,'fulldescription':d.longDesc,
    'full_description':d.longDesc,'longdescription':d.longDesc,
    'article':d.longDesc,'article_body':d.longDesc,'body':d.longDesc,'content':d.longDesc,
    'shortdesc':d.shortDesc,'short_description':d.shortDesc,'shortdescription':d.shortDesc,
    'brief':d.shortDesc,'summary':d.shortDesc,'excerpt':d.shortDesc,
    'metadescription':d.shortDesc,'meta_description':d.shortDesc,'smalldesc':d.shortDesc,'meta_desc':d.shortDesc,
    'keywords':d.keywords,'keyword':d.keywords,'tags':d.keywords,'tag':d.keywords,
    'metakeywords':d.keywords,'meta_keywords':d.keywords,
    'email':d.email,'mail':d.email,'e_mail':d.email,'emailaddress':d.email,
    'owneremail':d.email,'owner_email':d.email,'contactemail':d.email,
    'phone':d.phone,'tel':d.phone,'telephone':d.phone,'mobile':d.phone,'fax':d.phone,'phonenumber':d.phone,
    'address':d.address,'city':'Kolkata','state':'West Bengal','country':'India','location':d.address,
    'ownername':d.name,'owner_name':d.name,'owner':d.name,'contact':d.name,
    'contactname':d.name,'cname':d.name,'fname':d.name,'fullname':d.name,
    'firstname':d.name.split(' ')[0],'lastname':d.name.split(' ').slice(1).join(' ')||d.name,
    'category':'Home Services','categoryid':'Home Services','category_id':'Home Services',
    'topicid':'Home Services','topic_id':'Home Services','topic':'Home Services',
    'subcategory':'Home Services','subcat':'Home Services','sub_category':'Home Services',
    'add_category_id':'Home Services',
    'recprurl':d.reciprocal,'recpr_url':d.reciprocal,'reciprocalurl':d.reciprocal,
    'reciprocal_url':d.reciprocal,'reciprocal':d.reciprocal,'recpurl':d.reciprocal,
    'recpr_text':null,
    'agreerules':true,'agree_rules':true,'agreetoterms':true,'agree_terms':true,
    'termsagreed':true,'i_agree':true,'iagree':true,'acceptterms':true,'accept_terms':true,
    'user':d.regUsername||d.name,'username':d.regUsername||d.name,
    'usr':d.regUsername||d.name,'login':d.regUsername||d.name,
    'nickname':d.regUsername||(d.name.toLowerCase().replace(/\s+/g,'')),
    'pass':d.regPassword||null,'password':d.regPassword||null,
    'passwd':d.regPassword||null,'pwd':d.regPassword||null,
    'confirmpass':d.regPassword||null,'confirm_password':d.regPassword||null,
    'confirmpassword':d.regPassword||null,'pass2':d.regPassword||null,
  };

  const SKIP = /captcha|recaptcha|spam|csrf|token|nonce|honeypot|_wpnonce|antispam|verify|image_submit|submit_img|_limit$|_counter$|_count$/i;

  // ── Phase 1: Exact name/ID map ────────────────────────────────────────────
  const fields = Array.from(document.querySelectorAll(
    'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=image]):not([type=reset]):not([type=file]):not([type=checkbox]),textarea,select,input[type=checkbox]'
  ));

  fields.forEach(el => {
    const rawName=el.name||el.id||'';
    if (!rawName) return;
    if (SKIP.test(rawName)) { log('⏭ P1 SKIP:'+rawName+' — SKIP regex matched'); return; }
    let val=(rawName in NM)?NM[rawName]:NM[cleanName(rawName)];
    if (val===undefined) { log('⚪ ⚪ P1 miss:'+rawName+' — n="'+cleanName(rawName)+'" not in NM'); return; }
    if (val===null) { log('⚪ ⚪ P1 hasCode:'+rawName+' — skip (has HTML)'); return; }
    if (el.type==='password'&&!d.autoReg) { log('⏭ P1 SKIP:'+rawName+' — password (autoReg off)'); return; }
    const logVal=el.type==='password'?'••••••••':String(val).substring(0,40)+(String(val).length>40?'…':'');
    const ok=setVal(el,val);
    if (ok) log('✅ '+rawName+' = "'+logVal+'"');
    else log('⚪ P1 skip:'+rawName+' (already filled or blocked)');
  });

  // ── Phase 2: JSON Profile ─────────────────────────────────────────────────
  if (d.jsonProfile&&d.jsonProfile.fields&&d.jsonProfile.fields.length) {
    log('🗂 JSON: "'+d.jsonProfile.name+'" ('+d.jsonProfile.fields.length+' fields)');
    log('📦 Using: "'+d.name+'" | '+d.email);
    d.jsonProfile.fields.forEach(entry => {
      let selector=entry.key||'', value=entry.value||'';
      if (/^name[A-Z]/.test(selector)) {
        const fn=selector.replace(/^name/,'');
        log('✅ 🗂 name'+fn+' = "'+String(value).substring(0,40)+'"');
        selector='[name="'+fn+'"]';
      }
      let el; try { el=document.querySelector(selector); } catch(e){ el=null; }
      if (!el) return;
      if (hasCode(value)) { log('⚪ 🗂 skip '+selector+' (HTML)'); return; }
      if (SKIP.test(selector)) { log('⏭ 🗂 SKIP:'+selector); return; }
      const logVal=el.type==='password'?'••••••••':String(value).substring(0,40);
      const ok=forceSetVal(el,value);
      if (ok) log('✅ 🗂 '+selector.replace(/["\[\]]/g,'').replace('name=','name')+' = "'+logVal+'"');
    });
  }

  // ── Phase 3: Fuzzy Label Match ────────────────────────────────────────────
  const labelMap={
    'title':d.name,'name':d.name,'site':d.url,'url':d.url,'link':d.url,
    'description':d.longDesc,'desc':d.longDesc,'info':d.longDesc,
    'keyword':d.keywords,'tag':d.keywords,'email':d.email,'phone':d.phone,
    'contact':d.name,'address':d.address,'city':'Kolkata',
    'category':'Home Services','topic':'Home Services',
    'reciprocal':d.reciprocal,'recip':d.reciprocal,
    'short':d.shortDesc,'brief':d.shortDesc,'summary':d.shortDesc,
  };
  fields.forEach(el => {
    if (isStamped(el)) return;
    if (SKIP.test(el.name+el.id)) return;
    let hint='';
    const label=document.querySelector('label[for="'+el.id+'"]');
    if (label) hint=label.textContent.toLowerCase().trim();
    if (!hint) {
      let p=el.parentElement;
      for (let i=0;i<4&&p;i++,p=p.parentElement) {
        const txt=(p.textContent||'').replace(el.value||'','').trim().toLowerCase();
        if (txt.length>2&&txt.length<80){hint=txt;break;}
      }
    }
    if (!hint) return;
    for (const [term,val] of Object.entries(labelMap)) {
      if (hint.includes(term)&&val) {
        const ok=setVal(el,val);
        if (ok){log('✅ P3 label:"'+hint.substring(0,25)+'"'); break;}
      }
    }
  });

  // ── Phase 4: Rich Text Editors ────────────────────────────────────────────
  try {
    Array.from(document.querySelectorAll('iframe')).forEach(fr => {
      try {
        const doc=fr.contentDocument||fr.contentWindow.document;
        if (!doc) return;
        const body=doc.querySelector('[contenteditable=true]')||doc.body;
        if (body&&body.isContentEditable) {
          body.innerHTML=d.longDesc; body.dispatchEvent(new Event('input',{bubbles:true}));
          log('✅ P4 RichText iframe filled'); filled++;
        }
      } catch(e){}
    });
  } catch(e){}

  // Auto-tick Terms checkboxes
  if (d.autoReg) {
    Array.from(document.querySelectorAll('input[type=checkbox]')).forEach(cb => {
      const lbl=document.querySelector('label[for="'+cb.id+'"]');
      const txt=((lbl&&lbl.textContent)||cb.parentElement.textContent||'').toLowerCase();
      if (/terms|agree|policy|condition|accept/i.test(txt)) {
        cb.checked=true; cb.dispatchEvent(new Event('change',{bubbles:true}));
        log('✅ P4 Terms checkbox ticked'); filled++;
      }
    });
  }

  // ── Phase 5: Minimum Length Enforcer ─────────────────────────────────────
  const tailors=[
    ' | Professional AC service in Kolkata',' | AC repair and maintenance specialists',
    ' | Expert technicians, all brands covered',' | Same-day service available in Kolkata',
    ' | Trusted AC service providers',
  ];
  let minTitle=30, minDesc=200;
  Array.from(document.querySelectorAll('.error,.alert,.notice,[class*="error"],[class*="warn"]')).forEach(el => {
    const txt=el.textContent||'';
    const m=txt.match(/minimum\s+(\d+)\s+char/i)||txt.match(/at\s+least\s+(\d+)\s+char/i);
    if (m) {
      const n=parseInt(m[1]);
      if (n>0&&n<1000) {
        const nearby=Array.from(document.querySelectorAll('input[type=text],textarea'))
          .find(inp=>Math.abs(inp.getBoundingClientRect().top-el.getBoundingClientRect().top)<200);
        if (nearby&&nearby.tagName==='INPUT') minTitle=Math.max(minTitle,n);
        if (nearby&&nearby.tagName==='TEXTAREA') minDesc=Math.max(minDesc,n);
      }
    }
  });
  Array.from(document.querySelectorAll('input[type=text][data-ai-filled]')).forEach(el => {
    const nm=cleanName(el.name||el.id||'');
    if (!/(title|name|site)/.test(nm)) return;
    if (el.getAttribute('data-ai-pad')==='1') return; // already padded this fill
    if (el.value.length<minTitle) {
      let padded=el.value; let si=0;
      while(padded.length<minTitle&&si<tailors.length) padded+=tailors[si++];
      reactSet(el,padded.substring(0,150));
      el.setAttribute('data-ai-pad','1');
      log('✅ 📏 title → padded to '+padded.length+'ch (min '+minTitle+')');
    }
  });
  Array.from(document.querySelectorAll('textarea[data-ai-filled]')).forEach(el => {
    if (el.value.length<minDesc) {
      const extra=' We offer comprehensive air conditioning solutions including installation, repair, cleaning, gas refilling and annual maintenance contracts for residential and commercial clients across Kolkata. Our certified technicians handle all major brands with same-day service.';
      reactSet(el,(el.value+extra).substring(0,1000));
      log('✅ 📏 desc → padded to '+(el.value.length)+'ch');
    }
  });

  // ── Phase 5b: Meta Description — enforce min 50 / max 230 chars ──────────
  const META_DESC_MIN = 50;
  const META_DESC_MAX = 230;
  const META_DESC_NAMES = /^(meta[_-]?desc(ription)?|metadesc(ription)?|smalldesc|short[_-]?desc(ription)?|shortdescription|meta_desc|description_short)$/i;
  const metaDescExtra = ' Expert AC repair, cleaning and installation in Kolkata. All brands, same-day service by certified technicians.';
  Array.from(document.querySelectorAll('input[type=text][data-ai-filled],textarea[data-ai-filled]')).forEach(el => {
    const nm = cleanName(el.name || el.id || '');
    if (!META_DESC_NAMES.test(nm)) return;
    let val = el.value;
    // Enforce minimum 50 chars — pad if too short
    if (val.length < META_DESC_MIN) {
      val = val + metaDescExtra;
      if (val.length < META_DESC_MIN) val = val + ' Professional service in Kolkata.';
    }
    // Enforce maximum 230 chars — trim at word boundary
    if (val.length > META_DESC_MAX) {
      val = val.substring(0, META_DESC_MAX).replace(/\s+\S*$/, '').trim();
    }
    if (val !== el.value) {
      reactSet(el, val);
      log('✅ 📏 meta_desc → ' + val.length + ' chars (min ' + META_DESC_MIN + ', max ' + META_DESC_MAX + ')');
    }
  });

  // ── Groq hints ────────────────────────────────────────────────────────────
  const needsGroq=filled===0;
  const fieldHints=needsGroq?fields.slice(0,40).map(el=>{
    const lbl=document.querySelector('label[for="'+el.id+'"]');
    const lblTxt=lbl?lbl.textContent.trim():'';
    const parentTxt=(el.parentElement&&el.parentElement.textContent||'').trim().substring(0,40);
    const opts=el.tagName==='SELECT'?Array.from(el.options).map(o=>o.text.trim()).filter(t=>t).slice(0,10).join(','):'';
    return {
      type:el.tagName+(el.type?':'+el.type:''),
      hint:[el.name,el.id,el.placeholder,lblTxt,parentTxt,opts?'[opts:'+opts+']':''].filter(Boolean).join(' | ').substring(0,120),
    };
  }):[];

  return { logs, filled, needsGroq, fieldHints };
}

// ─── QUEUE RUNNER ─────────────────────────────────────────────────────────────
async function runQueue() {
  if (!running||currentIdx>=queue.length) {
    running=false;
    setStatus('success','✅','All done! '+queue.filter(q=>q.status==='done').length+'/'+queue.length+' submitted');
    renderQueue(); return;
  }
  const item=queue[currentIdx];
  item.status='running'; renderQueue();
  const curUrl=document.getElementById('current-url-text');
  const curBox=document.getElementById('current-url-box');
  if (curBox) curBox.style.display='block';
  if (curUrl) curUrl.textContent=item.url;
  setStatus('running','⏳','Opening '+item.url.replace(/^https?:\/\//,'').substring(0,30)+'...');
  let tab;
  try { tab=await chrome.tabs.create({url:item.url,active:false}); activeTabId=tab.id; }
  catch(e) { item.status='failed'; currentIdx++; renderQueue(); setTimeout(runQueue,1000); return; }
  const data=await getData();
  const delay=(parseFloat(data.s.delay)||3)*1000;
  await new Promise(resolve => {
    function onUpdate(tabId,info) {
      if (tabId===tab.id&&info.status==='complete') { chrome.tabs.onUpdated.removeListener(onUpdate); resolve(); }
    }
    chrome.tabs.onUpdated.addListener(onUpdate);
    setTimeout(resolve,15000);
  });
  await new Promise(r=>setTimeout(r,delay));
  if (!running) return;
  setStatus('running','⚡','Filling '+item.url.replace(/^https?:\/\//,'').substring(0,30)+'...');
  clearLog();
  addLog('⏱ '+new Date().toLocaleTimeString()+' — New Fill Started','lsk');
  const res=await triggerFill(tab.id,data,true);
  if (res.count===0) {
    addLog('🔄 0 fields matched — retrying in 2.5s...','lsk');
    await new Promise(r=>setTimeout(r,2500));
    const res2=await triggerFill(tab.id,data,true);
    item.status=res2.count>0?'done':'skipped';
    if (res2.count===0) addLog('⚠️ Still 0 fields — skipping','lsk');
  } else { item.status='done'; }
  currentIdx++; renderQueue();
  const prog=document.getElementById('prog-fill');
  const progLbl=document.getElementById('prog-label');
  const progPct=document.getElementById('prog-pct');
  const pct=Math.round((currentIdx/queue.length)*100);
  if (prog) prog.style.width=pct+'%';
  if (progLbl) progLbl.textContent=currentIdx+' / '+queue.length;
  if (progPct) progPct.textContent=pct+'%';
  await new Promise(r=>setTimeout(r,2000));
  runQueue();
}

function showProgress(show) {
  const wrap=document.getElementById('progress-wrap');
  if (wrap) wrap.style.display=show?'block':'none';
}

// ─── PROFILE LIBRARY ─────────────────────────────────────────────────────────
function renderProfiles(profiles, activeProfile) {
  const list=document.getElementById('prof-library-list');
  const badge=document.getElementById('prof-count-badge');
  if (!list) return;
  if (badge) badge.textContent=profiles.length?'('+profiles.length+')':'';
  if (!profiles.length) {
    list.innerHTML='<div style="font-size:11px;color:#9ca3af;text-align:center;padding:10px 0">No profiles saved yet. Import a JSON file.</div>';
    return;
  }
  list.innerHTML=profiles.map(p => {
    const isActive=p.name===activeProfile;
    return '<div class="prof-item '+(isActive?'active':'')+'" data-pname="'+p.name+'"><div class="prof-dot"></div><div class="prof-info"><div class="prof-name">'+p.name+'</div><div class="prof-meta">'+p.fields.length+' fields</div></div>'+(isActive?'<span class="prof-active-lbl">✓ Active</span>':'<button class="prof-btn prof-activate" data-activate="'+p.name+'">Use</button>')+'<button class="prof-btn prof-del" data-delete="'+p.name+'">✕</button></div>';
  }).join('');
  list.querySelectorAll('[data-activate]').forEach(btn => {
    btn.addEventListener('click', async e => {
      const name=e.target.dataset.activate;
      await chrome.storage.local.set({activeProfile:name});
      const {profiles:ps}=await getData(); renderProfiles(ps,name);
    });
  });
  list.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', async e => {
      const name=e.target.dataset.delete;
      let {profiles:ps,activeProfile:ap}=await getData();
      ps=ps.filter(p=>p.name!==name); if(ap===name) ap=null;
      await chrome.storage.local.set({profiles:ps,activeProfile:ap}); renderProfiles(ps,ap);
    });
  });
}

// ─── DETAIL FIELDS ────────────────────────────────────────────────────────────
function populateDetails(d) {
  const map=[['url','url'],['name','name'],['email','email'],['phone','phone'],['address','address'],
    ['reciprocal','reciprocal'],['short','shortDesc'],['long','longDesc'],['keywords','keywords'],['prompt','prompt']];
  map.forEach(([id,key])=>{ const el=document.getElementById('d-'+id); if(el) el.value=d[key]||''; });
  const ru=document.getElementById('d-reg-username'); if(ru) ru.value=d.regUsername||'';
  const rp=document.getElementById('d-reg-password'); if(rp) rp.value=d.regPassword||'';
}

function collectDetails() {
  const map=[['url','url'],['name','name'],['email','email'],['phone','phone'],['address','address'],
    ['reciprocal','reciprocal'],['short','shortDesc'],['long','longDesc'],['keywords','keywords'],['prompt','prompt']];
  const data={};
  map.forEach(([id,key])=>{ const el=document.getElementById('d-'+id); if(el) data[key]=el.value.trim(); });
  const ru=document.getElementById('d-reg-username'); data.regUsername=ru?ru.value.trim():'';
  const rp=document.getElementById('d-reg-password'); data.regPassword=rp?rp.value.trim():'';
  return data;
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  const {d,s,profiles,activeProfile}=await getData();
  populateDetails(d);
  updateShortCounter();
  renderProfiles(profiles,activeProfile);

  const groqKey=document.getElementById('s-groq-key');
  const autoFill=document.getElementById('s-auto-fill');
  const delay=document.getElementById('s-delay');
  const autoReg=document.getElementById('s-auto-reg');
  if (groqKey) groqKey.value=s.groqKey||'';
  if (autoFill) autoFill.checked=s.autoFill!==false;
  if (delay) delay.value=s.delay||3;
  if (autoReg) autoReg.checked=!!s.autoReg;

  // Auto-save toggles
  if (autoReg) autoReg.addEventListener('change', async () => {
    const cur=await getData(); cur.s.autoReg=autoReg.checked; await saveSettings(cur.s);
    const toast=document.getElementById('settings-saved');
    if (toast){toast.style.display='block';setTimeout(()=>toast.style.display='none',1500);}
  });
  if (autoFill) autoFill.addEventListener('change', async () => {
    const cur=await getData(); cur.s.autoFill=autoFill.checked; await saveSettings(cur.s);
  });

  // Tab switching
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const id=tab.dataset.tab;
      document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
      tab.classList.add('active');
      const panel=document.getElementById('tab-'+id);
      if (panel) panel.classList.add('active');
    });
  });

  // URL count
  const bulkUrls=document.getElementById('bulk-urls');
  const urlCount=document.getElementById('url-count');
  if (bulkUrls) bulkUrls.addEventListener('input',()=>{
    const urls=parseUrls(bulkUrls.value);
    if (urlCount) urlCount.textContent=urls.length+' URL'+(urls.length!==1?'s':'')+' detected';
  });

  // ── SHORT DESC LIVE COUNTER ───────────────────────────────────────────────
  const shortTa = document.getElementById('d-short');
  const shortCounter = document.getElementById('short-counter');
  const shortHint = document.getElementById('short-counter-hint');
  function updateShortCounter() {
    if (!shortTa || !shortCounter) return;
    const len = shortTa.value.length;
    shortCounter.textContent = len + ' / 230';
    if (len < 50) {
      shortCounter.style.color = 'var(--red)';
      if (shortHint) { shortHint.textContent = 'Need ' + (50 - len) + ' more chars (min 50)'; shortHint.style.color = 'var(--red)'; }
    } else if (len > 230) {
      shortCounter.style.color = 'var(--red)';
      if (shortHint) { shortHint.textContent = 'Too long by ' + (len - 230) + ' chars (max 230)'; shortHint.style.color = 'var(--red)'; }
    } else {
      shortCounter.style.color = 'var(--green)';
      if (shortHint) { shortHint.textContent = '✓ Good length (' + len + ' chars)'; shortHint.style.color = 'var(--green)'; }
    }
  }
  if (shortTa) { shortTa.addEventListener('input', updateShortCounter); updateShortCounter(); }

  // ── FILL THIS PAGE NOW ────────────────────────────────────────────────────
  document.getElementById('btn-fill-now').addEventListener('click', async () => {
    clearLog();
    addLog('⏱ '+new Date().toLocaleTimeString()+' — New Fill Started','lsk');
    setStatus('running','⚡','Filling current page...');
    let tab=await findFillTab();
    if (!tab) { setStatus('error','❌','No fillable tab found'); addLog('❌ No active web tab found','lsk'); return; }
    const data=await getData();
    const res=await triggerFill(tab.id,data,false);
    if (res.count===0) {
      addLog('🔄 0 fields matched — retrying in 2.5s...','lsk');
      await new Promise(r=>setTimeout(r,2500));
      const res2=await triggerFill(tab.id,data,false);
      setStatus(res2.count>0?'success':'error',res2.count>0?'✅':'⚠️',res2.count>0?'Filled '+res2.count+' fields':'No fields matched');
    } else { setStatus('success','✅','Filled '+res.count+' fields'); }
  });

  // ── START AUTO-SUBMIT ─────────────────────────────────────────────────────
  document.getElementById('btn-start').addEventListener('click', async () => {
    const raw=bulkUrls?bulkUrls.value:'';
    const urls=parseUrls(raw);
    if (!urls.length) { setStatus('error','❌','No URLs found — paste URLs above'); return; }
    queue=urls.map(url=>({url,status:'pending'}));
    currentIdx=0; running=true; showProgress(true); renderQueue(); runQueue();
  });

  // ── NEXT URL ──────────────────────────────────────────────────────────────
  document.getElementById('btn-next').addEventListener('click', async () => {
    if (!running&&queue.length) {
      running=true;
      currentIdx=queue.findIndex(q=>q.status==='pending');
      if (currentIdx===-1){setStatus('idle','💤','No pending URLs');return;}
      runQueue();
    } else if (running) {
      if (queue[currentIdx]) queue[currentIdx].status='skipped';
      currentIdx++; runQueue();
    }
  });

  // ── STOP ──────────────────────────────────────────────────────────────────
  document.getElementById('btn-stop').addEventListener('click', () => {
    running=false; clearTimeout(retryTimer);
    setStatus('idle','⏹','Stopped'); renderQueue();
  });

  // ── DEBUG: SHOW PAGE FIELDS ───────────────────────────────────────────────
  document.getElementById('btn-debug').addEventListener('click', async () => {
    clearLog(); addLog('🔎 Scanning page fields...','lsk');
    let tab=await findFillTab();
    if (!tab){addLog('❌ No tab found','lsk');return;}
    const results=await chrome.scripting.executeScript({
      target:{tabId:tab.id},
      func:()=>{
        const fields=Array.from(document.querySelectorAll('input:not([type=hidden]),textarea,select'));
        return fields.slice(0,50).map((el,i)=>{
          const lbl=document.querySelector('label[for="'+el.id+'"]');
          const lblTxt=lbl?lbl.textContent.trim():'';
          const prevTD=el.closest('td')&&el.closest('td').previousElementSibling?el.closest('td').previousElementSibling.textContent.trim():'';
          return '['+(i+1)+'] <'+el.tagName.toLowerCase()+' type="'+(el.type||el.tagName.toLowerCase())+'"> → '+(el.name?'name:'+el.name:'')+(el.id?' | id:'+el.id:'')+(lblTxt?' | label:'+lblTxt:'')+(prevTD?' | prevTD:'+prevTD:'');
        });
      }
    });
    const fieldList=results&&results[0]&&results[0].result;
    if (fieldList) fieldList.forEach(f=>addLog(f,'lsk'));
    else addLog('❌ Could not read fields','lsk');
  });

  // ── SAVE DETAILS ──────────────────────────────────────────────────────────
  document.getElementById('btn-save-details').addEventListener('click', async () => {
    const data=collectDetails(); await saveDetails(data);
    const btn=document.getElementById('btn-save-details');
    if (btn){btn.textContent='✓ Saved!';setTimeout(()=>btn.textContent='💾 Save',1500);}
  });

  // ── SAVE SETTINGS ─────────────────────────────────────────────────────────
  document.getElementById('btn-save-settings').addEventListener('click', async () => {
    const settings={
      groqKey:groqKey?groqKey.value.trim():'',
      autoFill:autoFill?autoFill.checked:true,
      delay:parseFloat(delay?delay.value:3)||3,
      autoReg:autoReg?autoReg.checked:false,
    };
    await saveSettings(settings);
    const toast=document.getElementById('settings-saved');
    if (toast){toast.style.display='block';setTimeout(()=>toast.style.display='none',1500);}
  });

  // ── IMPORT JSON PROFILE ───────────────────────────────────────────────────
  document.getElementById('btn-import-json').addEventListener('click',()=>{
    const input=document.getElementById('json-file-input'); if(input) input.click();
  });
  const jsonFileInput=document.getElementById('json-file-input');
  if (jsonFileInput) jsonFileInput.addEventListener('change', async e => {
    const file=e.target.files[0]; if(!file) return;
    const text=await file.text();
    let profile; try{profile=JSON.parse(text);}catch(err){addLog('❌ Invalid JSON file','lsk');return;}
    if (!profile.name||!Array.isArray(profile.fields)){addLog('❌ JSON must have "name" and "fields" array','lsk');return;}
    const {profiles:ps,activeProfile:ap}=await getData();
    const idx=ps.findIndex(p=>p.name===profile.name);
    if(idx>=0)ps[idx]=profile;else ps.push(profile);
    await chrome.storage.local.set({profiles:ps,activeProfile:profile.name});
    renderProfiles(ps,profile.name);
    addLog('✅ Profile "'+profile.name+'" imported ('+profile.fields.length+' fields)','lok');
    jsonFileInput.value='';
  });

  // ── CLEAR QUEUE ───────────────────────────────────────────────────────────
  const btnClear=document.getElementById('btn-clear-queue');
  if(btnClear) btnClear.addEventListener('click',()=>{
    if(running) return;
    queue=[]; currentIdx=-1; renderQueue(); showProgress(false);
    const curBox=document.getElementById('current-url-box');
    if(curBox) curBox.style.display='none';
  });

  // ── EXPORT DONE ───────────────────────────────────────────────────────────
  const btnExport=document.getElementById('btn-export-done');
  if(btnExport) btnExport.addEventListener('click',()=>{
    const done=queue.filter(q=>q.status==='done').map(q=>q.url).join('\n');
    if(!done){addLog('No completed URLs to export','lsk');return;}
    const blob=new Blob([done],{type:'text/plain'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='done-urls.txt'; a.click();
    URL.revokeObjectURL(url);
  });

  renderQueue();
});
