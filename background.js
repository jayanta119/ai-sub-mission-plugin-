// background.js — opens side panel when extension icon is clicked
// FIX v12: Groq model updated llama3-8b-8192 → llama-3.3-70b-versatile (llama3-8b decommissioned)

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setOptions({ enabled: true });
  console.log('AllBacklink AI Submitter v12 installed — Side Panel mode');
});

chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ tabId: tab.id });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'ping') {
    sendResponse({ ok: true });
    return false;
  }

  if (msg.type === 'GROQ_FETCH') {
    const { groqKey, systemPrompt, maxTokens } = msg;
    fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + groqKey
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: systemPrompt }],
        temperature: 0.3,
        // FIX v9: maxTokens now passed per-call (Smart Fill needs 800, content gen needs 400)
        max_tokens: maxTokens || 800
      })
    })
    .then(res => {
      if (!res.ok) {
        // FIX v9: return actual error body for better debugging
        return res.text().then(txt => {
          sendResponse({ ok: false, error: 'HTTP ' + res.status + ' — ' + txt.substring(0, 120) });
        });
      }
      return res.json().then(data => {
        const content = data.choices?.[0]?.message?.content?.trim() || '';
        sendResponse({ ok: true, content });
      });
    })
    .catch(err => {
      sendResponse({ ok: false, error: err.message });
    });
    return true;
  }
});
