// ============================================================
// popup.js — Screen Capture Pro 主界面逻辑
// 修复：交互式操作（框选/元素选择）发消息后立即关闭popup
// 支持：Chrome i18n 多语言 + 用户手动语言覆盖
// ============================================================

(function() {
  'use strict';

  // ---- 预注入 content script ----
  // popup 打开时立即确保当前页面的 content script 已就绪
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        files: ['ocr-engine.js', 'content.js']
      });
    }
  });

  // ---- i18n 系统 ----
  // Chrome 原生 i18n 通过 _locales 目录自动匹配浏览器语言
  // 用户也可以在设置中手动覆盖
  let userLocale = null;

  function t(key) {
    // 优先使用用户手动选择的语言
    if (userLocale) {
      try {
        const msg = LOCALES[userLocale] && LOCALES[userLocale][key];
        if (msg) return msg;
      } catch(e) {}
    }
    // 回退到 Chrome 原生 i18n（基于浏览器语言）
    const chromeMsg = chrome.i18n.getMessage(key);
    if (chromeMsg) return chromeMsg;
    // 最终回退到英文
    const enMsg = LOCALES.en && LOCALES.en[key];
    return enMsg || key;
  }

  // 页面内嵌语言包（用于用户手动切换时使用）
  const LOCALES = {};
  function loadLocale(lang) {
    return new Promise((resolve) => {
      if (LOCALES[lang]) { resolve(); return; }
      const url = chrome.runtime.getURL(`_locales/${lang}/messages.json`);
      fetch(url).then(r => r.json()).then(data => {
        const map = {};
        for (const [k, v] of Object.entries(data)) {
          map[k] = v.message;
        }
        LOCALES[lang] = map;
        resolve();
      }).catch(() => resolve());
    });
  }

  // 应用 i18n 翻译到所有标记了 data-i18n 的元素
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const text = t(key);
      if (text) el.textContent = text;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const text = t(key);
      if (text) el.placeholder = text;
    });
  }

  async function switchLanguage(lang) {
    await loadLocale(lang);
    userLocale = lang;
    applyI18n();
  }

  // 初始化：加载浏览器语言并应用翻译
  async function initI18n() {
    // 加载当前语言包
    const browserLang = chrome.i18n.getUILanguage();
    await loadLocale(browserLang);
    await loadLocale('en');

    // 检查用户是否有语言偏好
    const settings = await getSettings();
    if (settings.locale) {
      await loadLocale(settings.locale);
      userLocale = settings.locale;
    }

    applyI18n();
    document.getElementById('setting-language').value = userLocale || browserLang || 'en';
  }
  initI18n();

  // ---- Tab 切换 ----
  const tabs = document.querySelectorAll('.tab');
  const tabContents = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // ---- Toast ----
  function showToast(msg, duration = 2000) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
  }

  // ---- 状态栏 ----
  function setStatus(id, type, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = 'flex';
    el.className = `status-bar ${type}`;
    if (type === 'loading') {
      el.innerHTML = `<div class="spinner"></div><span>${msg}</span>`;
    } else {
      el.innerHTML = `<span>${msg}</span>`;
    }
    if (type === 'success' || type === 'error') {
      setTimeout(() => { el.style.display = 'none'; }, 4000);
    }
  }

  // ---- 获取设置 ----
  function getSettings() {
    return new Promise(resolve => {
      chrome.storage.sync.get({
        format: 'png',
        quality: 1.0,
        ocrLang: 'eng',
        annotateColor: '#ef4444',
        lineWidth: 3,
        locale: ''
      }, resolve);
    });
  }

  // ---- 加载设置 ----
  async function loadSettings() {
    const s = await getSettings();
    document.getElementById('setting-format').value = s.format;
    document.getElementById('setting-quality').value = String(s.quality);
    document.getElementById('setting-ocr-lang').value = s.ocrLang;
    document.getElementById('setting-color').value = s.annotateColor;
    document.getElementById('setting-linewidth').value = String(s.lineWidth);
  }
  loadSettings();

  // ---- 保存设置 ----
  document.getElementById('save-settings').addEventListener('click', () => {
    const locale = document.getElementById('setting-language').value;
    chrome.storage.sync.set({
      format: document.getElementById('setting-format').value,
      quality: parseFloat(document.getElementById('setting-quality').value),
      ocrLang: document.getElementById('setting-ocr-lang').value,
      annotateColor: document.getElementById('setting-color').value,
      lineWidth: parseInt(document.getElementById('setting-linewidth').value),
      locale: locale
    });
    showToast(t('settingsSaved'));
  });

  // 语言切换（即时预览 + 立即保存）
  document.getElementById('setting-language').addEventListener('change', async (e) => {
    await switchLanguage(e.target.value);
    // 立即保存语言偏好，下次打开自动恢复
    chrome.storage.sync.set({ locale: e.target.value });
  });

  // ---- 发消息到 content script ----
  // 发送消息并立即关闭 popup（用于需要用户在页面上交互的操作）
  function sendAndClose(msg) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]) { window.close(); return; }
      // content script 已在 popup 打开时预注入，直接发消息然后关闭
      chrome.tabs.sendMessage(tabs[0].id, msg, () => {
        void chrome.runtime.lastError;
        window.close();
      });
    });
  }

  // 发送消息并等待响应（popup 不关闭）
  function sendToContent(msg) {
    return new Promise((resolve, reject) => {
      chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        if (!tabs[0]) { reject(new Error(t('noActiveTab'))); return; }
        try {
          const response = await chrome.tabs.sendMessage(tabs[0].id, msg);
          resolve(response);
        } catch (e) {
          try {
            await chrome.scripting.executeScript({
              target: { tabId: tabs[0].id },
              files: ['ocr-engine.js', 'content.js']
            });
            const response2 = await chrome.tabs.sendMessage(tabs[0].id, msg);
            resolve(response2);
          } catch (e2) {
            reject(new Error(t('cannotConnect')));
          }
        }
      });
    });
  }

  // ============================================================
  // 截图功能
  // ============================================================

  // 可见区域截图（同步，不需要页面交互）
  document.getElementById('capture-visible').addEventListener('click', async () => {
    try {
      setStatus('capture-status', 'loading', t('statusCapturing'));
      const response = await sendToContent({ action: 'captureVisible' });
      if (response && response.success) {
        setStatus('capture-status', 'success', t('statusCaptureDone'));
        showToast(t('captureComplete'));
      } else {
        setStatus('capture-status', 'error', `${t('captureFailed')}: ${response?.error || ''}`);
      }
    } catch (e) {
      setStatus('capture-status', 'error', e.message);
    }
  });

  // 全页截图（同步）
  document.getElementById('capture-fullpage').addEventListener('click', async () => {
    try {
      setStatus('capture-status', 'loading', t('statusFullPage'));
      const response = await sendToContent({ action: 'captureFullPage' });
      if (response && response.success) {
        setStatus('capture-status', 'success', t('fullPageComplete'));
        showToast(t('fullPageComplete'));
      } else {
        setStatus('capture-status', 'error', `${t('captureFailed')}: ${response?.error || ''}`);
      }
    } catch (e) {
      setStatus('capture-status', 'error', e.message);
    }
  });

  // 元素截图（暂时禁用）
  // document.getElementById('capture-element').addEventListener('click', () => {
  //   sendAndClose({ action: 'captureElement' });
  // });

  // 区域截图（需要页面交互 → 发消息后关闭popup）
  document.getElementById('capture-region').addEventListener('click', () => {
    sendAndClose({ action: 'captureRegion' });
  });

  // 打开编辑器（需要页面交互）
  document.getElementById('open-editor').addEventListener('click', () => {
    sendAndClose({ action: 'openEditor' });
  });

  // 截图并标注（需要页面交互）
  document.getElementById('open-editor-from-annotate').addEventListener('click', () => {
    sendAndClose({ action: 'captureAndAnnotate' });
  });

  // ============================================================
  // OCR 功能
  // ============================================================

  // 提取整页文字（同步，不需要页面交互）
  document.getElementById('ocr-visible').addEventListener('click', async () => {
    try {
      setStatus('ocr-status', 'loading', t('statusExtracting'));
      const response = await sendToContent({ action: 'ocrVisible' });
      if (response && response.success) {
        document.getElementById('ocr-text').value = response.text;
        document.getElementById('ocr-result').classList.add('show');
        setStatus('ocr-status', 'success', `${t('extractDone')} ${response.text.length} ${t('extractChars')}`);
      } else {
        setStatus('ocr-status', 'error', `${t('extractFailed')}: ${response?.error || ''}`);
      }
    } catch (e) {
      setStatus('ocr-status', 'error', e.message);
    }
  });

  // 框选提取（需要页面交互 → 发消息后关闭popup，结果由content script在页面内展示）
  document.getElementById('ocr-region').addEventListener('click', () => {
    sendAndClose({ action: 'ocrRegion' });
  });

  // 提取链接（同步）
  document.getElementById('ocr-links').addEventListener('click', async () => {
    try {
      setStatus('ocr-status', 'loading', t('extracting'));
      const response = await sendToContent({ action: 'ocrLinks' });
      if (response && response.success) {
        document.getElementById('ocr-text').value = response.text;
        document.getElementById('ocr-result').classList.add('show');
        setStatus('ocr-status', 'success', `${response.count} ${t('extractedLinks')}`);
      } else {
        setStatus('ocr-status', 'error', `${t('extractFailed')}: ${response?.error || ''}`);
      }
    } catch (e) {
      setStatus('ocr-status', 'error', e.message);
    }
  });

  // 提取图片描述（同步）
  document.getElementById('ocr-images').addEventListener('click', async () => {
    try {
      setStatus('ocr-status', 'loading', t('extractingImages'));
      const response = await sendToContent({ action: 'ocrImages' });
      if (response && response.success) {
        document.getElementById('ocr-text').value = response.text;
        document.getElementById('ocr-result').classList.add('show');
        setStatus('ocr-status', 'success', `${response.count} ${t('extractedImages')}`);
      } else {
        setStatus('ocr-status', 'error', `${t('extractFailed')}: ${response?.error || ''}`);
      }
    } catch (e) {
      setStatus('ocr-status', 'error', e.message);
    }
  });

  // 复制OCR结果
  document.getElementById('ocr-copy').addEventListener('click', () => {
    const text = document.getElementById('ocr-text').value;
    if (!text) { showToast(t('noCopyContent')); return; }
    navigator.clipboard.writeText(text);
    showToast(t('copiedToClipboard'));
  });

  // 下载OCR结果
  document.getElementById('ocr-download').addEventListener('click', () => {
    const text = document.getElementById('ocr-text').value;
    if (!text) { showToast(t('noDownloadContent')); return; }
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ocr-result-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t('textDownloaded'));
  });

})();
