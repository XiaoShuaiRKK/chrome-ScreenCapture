// ============================================================
// offscreen.js — Offscreen Document 中的 OCR 处理
// ============================================================

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'performOCR') {
    performOCR(request).then(sendResponse).catch(err => {
      sendResponse({ success: false, error: err.message });
    });
    return true;
  }
});

async function performOCR(request) {
  const { data, lang, type } = request;

  // 将二进制数据转为图片
  const blob = new Blob([new Uint8Array(data)], { type: type || 'image/png' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = document.getElementById('ocr-img');
    img.onload = () => {
      const canvas = document.getElementById('ocr-canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      // 使用 Tesseract.js 进行 OCR
      if (typeof Tesseract === 'undefined') {
        reject(new Error('Tesseract.js 未加载'));
        return;
      }

      Tesseract.recognize(canvas, lang || 'eng', {
        logger: m => {
          if (m.status === 'recognizing text') {
            // 可以在这里发送进度更新
          }
        }
      }).then(({ data: { text } }) => {
        resolve({ success: true, text: text.trim() });
      }).catch(err => {
        reject(new Error('OCR 识别失败: ' + err.message));
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('无法加载图片'));
    };
    img.src = url;
  });
}
