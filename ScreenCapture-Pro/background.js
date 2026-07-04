// ============================================================
// background.js — Screen Capture Pro Service Worker
// 处理来自 popup 和 content script 的消息
// ============================================================

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureTab') {
    // 截取指定标签页的可见区域
    chrome.tabs.captureVisibleTab(null, { format: request.format || 'png' }, (dataUrl) => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, dataUrl });
      }
    });
    return true; // async response
  }

  if (request.action === 'downloadImage') {
    // 下载图片到本地
    chrome.downloads.download({
      url: request.dataUrl,
      filename: request.filename || `screenshot-${Date.now()}.png`,
      saveAs: request.saveAs !== undefined ? request.saveAs : true
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, downloadId });
      }
    });
    return true;
  }

  if (request.action === 'getSettings') {
    chrome.storage.sync.get({
      format: 'png',
      quality: 1.0,
      ocrLang: 'eng',
      annotateColor: '#ef4444',
      lineWidth: 3
    }, sendResponse);
    return true;
  }
});

// 安装时
chrome.runtime.onInstalled.addListener(() => {
  console.log('Screen Capture Pro installed');
});
