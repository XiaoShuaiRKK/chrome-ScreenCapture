// ============================================================
// content.js — Screen Capture Pro 内容脚本
// 注入到页面中处理截图、标注、OCR
// ============================================================

(function() {
  'use strict';

  // 防止重复注入
  if (window.__screenCaptureProInjected) return;
  window.__screenCaptureProInjected = true;

  // ---- Content Script i18n ----
  const I18N_TEXTS = {
    en: {
      toolRect: 'Rectangle', toolArrow: 'Arrow', toolPen: 'Pen',
      toolMosaic: 'Mosaic', toolText: 'Text', toolUndo: 'Undo', toolClear: 'Clear',
      btnSave: 'Save', btnDownload: 'Download', btnCopy: 'Copy', btnClose: 'Close',
      textPrompt: 'Type text, press Enter to confirm',
      copiedToast: 'Copied to clipboard', savedToast: 'Image saved',
      panelTitle: 'OCR Result', panelCopy: 'Copy', panelCopied: 'Copied!', panelClose: 'Close',
      noText: '(No text content found)', areaTooSmall: 'Selection too small', cancelled: 'Cancelled'
    },
    zh_CN: {
      toolRect: '矩形', toolArrow: '箭头', toolPen: '画笔',
      toolMosaic: '马赛克', toolText: '文字', toolUndo: '撤销', toolClear: '清除',
      btnSave: '保存图片', btnDownload: '下载', btnCopy: '复制', btnClose: '关闭',
      textPrompt: '输入文字，按回车确认',
      copiedToast: '已复制到剪贴板', savedToast: '图片已保存',
      panelTitle: 'OCR 结果', panelCopy: '复制', panelCopied: '已复制!', panelClose: '关闭',
      noText: '（未识别到文字内容）', areaTooSmall: '选区太小', cancelled: '已取消'
    },
    zh_TW: {
      toolRect: '矩形', toolArrow: '箭頭', toolPen: '畫筆',
      toolMosaic: '馬賽克', toolText: '文字', toolUndo: '撤銷', toolClear: '清除',
      btnSave: '儲存圖片', btnDownload: '下載', btnCopy: '複製', btnClose: '關閉',
      textPrompt: '輸入文字，按 Enter 確認',
      copiedToast: '已複製到剪貼簿', savedToast: '圖片已儲存',
      panelTitle: 'OCR 結果', panelCopy: '複製', panelCopied: '已複製!', panelClose: '關閉',
      noText: '（未辨識到文字內容）', areaTooSmall: '選區太小', cancelled: '已取消'
    },
    ja: {
      toolRect: '四角形', toolArrow: '矢印', toolPen: 'ペン',
      toolMosaic: 'モザイク', toolText: 'テキスト', toolUndo: '元に戻す', toolClear: 'クリア',
      btnSave: '保存', btnDownload: 'ダウンロード', btnCopy: 'コピー', btnClose: '閉じる',
      textPrompt: 'テキストを入力し、Enterで確定',
      copiedToast: 'クリップボードにコピーしました', savedToast: '画像を保存しました',
      panelTitle: 'OCR 結果', panelCopy: 'コピー', panelCopied: 'コピー済!', panelClose: '閉じる',
      noText: '（テキストが見つかりません）', areaTooSmall: '選択範囲が小さすぎます', cancelled: 'キャンセル'
    },
    ko: {
      toolRect: '사각형', toolArrow: '화살표', toolPen: '펜',
      toolMosaic: '모자이크', toolText: '텍스트', toolUndo: '실행 취소', toolClear: '지우기',
      btnSave: '저장', btnDownload: '다운로드', btnCopy: '복사', btnClose: '닫기',
      textPrompt: '텍스트를 입력하고 Enter를 누르세요',
      copiedToast: '클립보드에 복사됨', savedToast: '이미지 저장됨',
      panelTitle: 'OCR 결과', panelCopy: '복사', panelCopied: '복사됨!', panelClose: '닫기',
      noText: '(텍스트를 찾을 수 없습니다)', areaTooSmall: '선택 영역이 너무 작습니다', cancelled: '취소됨'
    },
    es: {
      toolRect: 'Rectángulo', toolArrow: 'Flecha', toolPen: 'Lápiz',
      toolMosaic: 'Mosaico', toolText: 'Texto', toolUndo: 'Deshacer', toolClear: 'Limpiar',
      btnSave: 'Guardar', btnDownload: 'Descargar', btnCopy: 'Copiar', btnClose: 'Cerrar',
      textPrompt: 'Escriba texto y pulse Enter',
      copiedToast: 'Copiado al portapapeles', savedToast: 'Imagen guardada',
      panelTitle: 'Resultado OCR', panelCopy: 'Copiar', panelCopied: '¡Copiado!', panelClose: 'Cerrar',
      noText: '(Sin contenido de texto)', areaTooSmall: 'Selección demasiado pequeña', cancelled: 'Cancelado'
    },
    fr: {
      toolRect: 'Rectangle', toolArrow: 'Flèche', toolPen: 'Stylo',
      toolMosaic: 'Mosaïque', toolText: 'Texte', toolUndo: 'Annuler', toolClear: 'Effacer',
      btnSave: 'Enregistrer', btnDownload: 'Télécharger', btnCopy: 'Copier', btnClose: 'Fermer',
      textPrompt: 'Tapez du texte, appuyez sur Entrée',
      copiedToast: 'Copié dans le presse-papiers', savedToast: 'Image enregistrée',
      panelTitle: 'Résultat OCR', panelCopy: 'Copier', panelCopied: 'Copié !', panelClose: 'Fermer',
      noText: '(Aucun texte trouvé)', areaTooSmall: 'Sélection trop petite', cancelled: 'Annulé'
    },
    de: {
      toolRect: 'Rechteck', toolArrow: 'Pfeil', toolPen: 'Stift',
      toolMosaic: 'Mosaik', toolText: 'Text', toolUndo: 'Rückgängig', toolClear: 'Löschen',
      btnSave: 'Speichern', btnDownload: 'Herunterladen', btnCopy: 'Kopieren', btnClose: 'Schließen',
      textPrompt: 'Text eingeben, Enter zum Bestätigen',
      copiedToast: 'In Zwischenablage kopiert', savedToast: 'Bild gespeichert',
      panelTitle: 'OCR-Ergebnis', panelCopy: 'Kopieren', panelCopied: 'Kopiert!', panelClose: 'Schließen',
      noText: '(Kein Textinhalt gefunden)', areaTooSmall: 'Auswahl zu klein', cancelled: 'Abgebrochen'
    }
  };

  let _contentLocale = 'en';

  function ct(key) {
    const texts = I18N_TEXTS[_contentLocale] || I18N_TEXTS['en'];
    return texts[key] || I18N_TEXTS['en'][key] || key;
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

  // ---- 获取当前页面截图 dataUrl ----
  function captureVisible() {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action: 'captureTab', format: 'png' }, (response) => {
        if (response && response.success) {
          resolve(response.dataUrl);
        } else {
          reject(new Error(response?.error || 'Screenshot failed'));
        }
      });
    });
  }

  // ---- 下载图片 ----
  function downloadDataUrl(dataUrl, filename, saveAs) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ action: 'downloadImage', dataUrl, filename, saveAs }, resolve);
    });
  }

  // ---- 截取可见区域 ----
  async function doCaptureVisible() {
    try {
      const dataUrl = await captureVisible();
      openEditorWithImage(dataUrl);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  // ---- 全页截图 ----
  async function doCaptureFullPage() {
    try {
      const settings = await getSettings();
      const scrollHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;
      const totalScrolls = Math.ceil(scrollHeight / viewportHeight);

      if (totalScrolls <= 1) {
        const dataUrl = await captureVisible();
        openEditorWithImage(dataUrl);
        return { success: true };
      }

      const originalScroll = window.scrollY;
      const screenshots = [];

      for (let i = 0; i < totalScrolls; i++) {
        window.scrollTo(0, i * viewportHeight);
        await new Promise(r => setTimeout(r, 1200));
        const dataUrl = await captureVisible();
        screenshots.push(dataUrl);
      }

      window.scrollTo(0, originalScroll);

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const images = [];

      for (const src of screenshots) {
        const img = await loadImage(src);
        images.push(img);
      }

      canvas.width = viewportWidth;
      canvas.height = scrollHeight;

      let yOffset = 0;
      for (const img of images) {
        ctx.drawImage(img, 0, yOffset);
        yOffset += viewportHeight;
      }

      const finalDataUrl = canvas.toDataURL(`image/${settings.format}`, settings.quality);
      openEditorWithImage(finalDataUrl);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  // ---- 元素截图 ----
  function doCaptureElement() {
    return new Promise((resolve) => {
      const overlay = createOverlay();
      overlay.style.cursor = 'crosshair';

      let highlightEl = null;
      const highlight = document.createElement('div');
      highlight.style.cssText = `
        position: fixed; pointer-events: none; z-index: 2147483646;
        border: 2px solid #4F46E5; background: rgba(79,70,229,0.1);
        transition: all 0.1s ease;
      `;
      document.body.appendChild(highlight);

      function onMove(e) {
        const el = document.elementFromPoint(e.clientX, e.clientY);
        if (el && el !== highlight && !overlay.contains(el)) {
          const rect = el.getBoundingClientRect();
          highlight.style.left = rect.left + 'px';
          highlight.style.top = rect.top + 'px';
          highlight.style.width = rect.width + 'px';
          highlight.style.height = rect.height + 'px';
          highlightEl = el;
        }
      }

      function onClick(e) {
        e.preventDefault();
        e.stopPropagation();
        cleanup();
        if (highlightEl) {
          captureElement(highlightEl).then(resolve);
        } else {
          resolve({ success: false, error: ct('cancelled') });
        }
      }

      function onKey(e) {
        if (e.key === 'Escape') {
          cleanup();
          resolve({ success: false, error: ct('cancelled') });
        }
      }

      function cleanup() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKey);
        document.body.removeChild(highlight);
        document.body.removeChild(overlay);
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('click', onClick, true);
      document.addEventListener('keydown', onKey);
    });
  }

  async function captureElement(element) {
    try {
      const rect = element.getBoundingClientRect();
      const dataUrl = await captureVisible();
      const img = await loadImage(dataUrl);

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const scale = img.naturalWidth / window.innerWidth;
      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;
      ctx.drawImage(img,
        rect.left * scale, rect.top * scale,
        rect.width * scale, rect.height * scale,
        0, 0, canvas.width, canvas.height
      );

      const croppedDataUrl = canvas.toDataURL('image/png');
      openEditorWithImage(croppedDataUrl);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  // ---- 区域截图 ----
  function doCaptureRegion() {
    return new Promise((resolve) => {
      const overlay = createOverlay();

      const selectionBox = document.createElement('div');
      selectionBox.style.cssText = `
        position: fixed; border: 2px dashed #4F46E5; background: rgba(79,70,229,0.15);
        z-index: 2147483647; pointer-events: none; display: none;
        border-radius: 2px;
      `;
      document.body.appendChild(selectionBox);

      const sizeLabel = document.createElement('div');
      sizeLabel.style.cssText = `
        position: fixed; z-index: 2147483647; pointer-events: none;
        background: rgba(79,70,229,0.9); color: white; font-size: 11px;
        padding: 2px 6px; border-radius: 3px; display: none;
        font-family: monospace;
      `;
      document.body.appendChild(sizeLabel);

      let startX, startY, dragging = false;

      function onMouseDown(e) {
        startX = e.clientX;
        startY = e.clientY;
        dragging = true;
        selectionBox.style.display = 'block';
        selectionBox.style.left = startX + 'px';
        selectionBox.style.top = startY + 'px';
        selectionBox.style.width = '0';
        selectionBox.style.height = '0';
        sizeLabel.style.display = 'block';
      }

      function onMouseMove(e) {
        if (!dragging) return;
        const x = Math.min(startX, e.clientX);
        const y = Math.min(startY, e.clientY);
        const w = Math.abs(e.clientX - startX);
        const h = Math.abs(e.clientY - startY);
        selectionBox.style.left = x + 'px';
        selectionBox.style.top = y + 'px';
        selectionBox.style.width = w + 'px';
        selectionBox.style.height = h + 'px';
        sizeLabel.style.left = (x + w + 5) + 'px';
        sizeLabel.style.top = (y + h + 5) + 'px';
        sizeLabel.textContent = `${Math.round(w)} × ${Math.round(h)}`;
      }

      async function onMouseUp(e) {
        if (!dragging) return;
        dragging = false;
        cleanup();

        const x = Math.min(startX, e.clientX);
        const y = Math.min(startY, e.clientY);
        const w = Math.abs(e.clientX - startX);
        const h = Math.abs(e.clientY - startY);

        if (w < 10 || h < 10) {
          resolve({ success: false, error: ct('areaTooSmall') });
          return;
        }

        try {
          const dataUrl = await captureVisible();
          const img = await loadImage(dataUrl);

          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const scale = img.naturalWidth / window.innerWidth;
          canvas.width = w * scale;
          canvas.height = h * scale;
          ctx.drawImage(img,
            x * scale, y * scale,
            w * scale, h * scale,
            0, 0, canvas.width, canvas.height
          );

          const croppedDataUrl = canvas.toDataURL('image/png');
          openEditorWithImage(croppedDataUrl);
          resolve({ success: true });
        } catch (err) {
          resolve({ success: false, error: err.message });
        }
      }

      function onKey(e) {
        if (e.key === 'Escape') {
          cleanup();
          resolve({ success: false, error: ct('cancelled') });
        }
      }

      function cleanup() {
        document.removeEventListener('mousedown', onMouseDown);
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.removeEventListener('keydown', onKey);
        if (selectionBox.parentNode) selectionBox.parentNode.removeChild(selectionBox);
        if (sizeLabel.parentNode) sizeLabel.parentNode.removeChild(sizeLabel);
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }

      document.addEventListener('mousedown', onMouseDown);
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      document.addEventListener('keydown', onKey);
    });
  }

  // ---- 创建遮罩 ----
  function createOverlay() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      z-index: 2147483600; cursor: crosshair;
    `;
    document.body.appendChild(overlay);
    return overlay;
  }

  // ---- OCR 当前可见区域 ----
  async function doOCRVisible() {
    try {
      const s = await getSettings();
      if (s.locale) _contentLocale = s.locale;

      const engine = new OCREngine();
      const region = {
        x: 0, y: 0,
        width: window.innerWidth,
        height: window.innerHeight
      };
      const text = engine.extractTextFromDOM(region);
      return { success: true, text: text || ct('noText') };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  // ---- OCR 选区 ----
  function doOCRRegion() {
    return new Promise((resolve) => {
      const overlay = createOverlay();

      const selectionBox = document.createElement('div');
      selectionBox.style.cssText = `
        position: fixed; border: 2px solid #10b981; background: rgba(16,185,129,0.15);
        z-index: 2147483647; pointer-events: none; display: none; border-radius: 2px;
      `;
      document.body.appendChild(selectionBox);

      let startX, startY, dragging = false;

      function onMouseDown(e) {
        startX = e.clientX;
        startY = e.clientY;
        dragging = true;
        selectionBox.style.display = 'block';
        selectionBox.style.left = startX + 'px';
        selectionBox.style.top = startY + 'px';
      }

      function onMouseMove(e) {
        if (!dragging) return;
        const x = Math.min(startX, e.clientX);
        const y = Math.min(startY, e.clientY);
        const w = Math.abs(e.clientX - startX);
        const h = Math.abs(e.clientY - startY);
        selectionBox.style.left = x + 'px';
        selectionBox.style.top = y + 'px';
        selectionBox.style.width = w + 'px';
        selectionBox.style.height = h + 'px';
      }

      async function onMouseUp(e) {
        if (!dragging) return;
        dragging = false;
        cleanup();

        const x = Math.min(startX, e.clientX);
        const y = Math.min(startY, e.clientY);
        const w = Math.abs(e.clientX - startX);
        const h = Math.abs(e.clientY - startY);

        if (w < 10 || h < 10) {
          resolve({ success: false, error: ct('areaTooSmall') });
          return;
        }

        try {
          const engine = new OCREngine();
          const text = engine.extractTextFromDOM({
            x: x, y: y, width: w, height: h
          });
          resolve({ success: true, text: text || ct('noText') });
        } catch (err) {
          resolve({ success: false, error: err.message });
        }
      }

      function onKey(e) {
        if (e.key === 'Escape') {
          cleanup();
          resolve({ success: false, error: ct('cancelled') });
        }
      }

      function cleanup() {
        document.removeEventListener('mousedown', onMouseDown);
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.removeEventListener('keydown', onKey);
        if (selectionBox.parentNode) selectionBox.parentNode.removeChild(selectionBox);
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }

      document.addEventListener('mousedown', onMouseDown);
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      document.addEventListener('keydown', onKey);
    });
  }

  // ============================================================
  // 标注编辑器
  // ============================================================

  let editorInstance = null;

  function openEditorWithImage(dataUrl) {
    if (editorInstance) {
      editorInstance.close();
    }
    editorInstance = new AnnotationEditor(dataUrl);
    editorInstance.open();
  }

  class AnnotationEditor {
    constructor(imageDataUrl) {
      this.imageDataUrl = imageDataUrl;
      this.annotations = [];
      this.currentTool = 'rect';
      this.color = '#ef4444';
      this.lineWidth = 3;
      this.isDrawing = false;
      this.startX = 0;
      this.startY = 0;
      this.penPoints = [];
      this.imageWidth = 0;
      this.imageHeight = 0;

      this.container = document.createElement('div');
      this.container.className = 'scp-editor-container';
    }

    async open() {
      const settings = await getSettings();
      this.color = settings.annotateColor;
      this.lineWidth = settings.lineWidth;
      // ★ 关键：从 storage 读取最新语言设置
      if (settings.locale) {
        _contentLocale = settings.locale;
      }

      const img = await loadImage(this.imageDataUrl);
      this.imageWidth = img.naturalWidth;
      this.imageHeight = img.naturalHeight;

      this.render();
      document.body.appendChild(this.container);
      document.body.style.overflow = 'hidden';
    }

    render() {
      this.container.innerHTML = '';
      this.container.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        z-index: 2147483640; background: rgba(0,0,0,0.6);
        display: flex; flex-direction: column; align-items: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      `;

      const toolbar = this.createToolbar();
      this.container.appendChild(toolbar);

      const canvasWrap = document.createElement('div');
      canvasWrap.style.cssText = `
        flex: 1; display: flex; align-items: center; justify-content: center;
        overflow: auto; position: relative;
      `;

      this.canvas = document.createElement('canvas');
      this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });

      const maxW = window.innerWidth * 0.9;
      const maxH = (window.innerHeight - 100) * 0.9;
      const scaleW = maxW / this.imageWidth;
      const scaleH = maxH / this.imageHeight;
      this.displayScale = Math.min(scaleW, scaleH, 1);

      this.canvas.width = this.imageWidth;
      this.canvas.height = this.imageHeight;
      this.canvas.style.cssText = `
        max-width: 100%; max-height: 100%;
        cursor: crosshair; box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      `;

      const bgImg = new Image();
      bgImg.src = this.imageDataUrl;
      bgImg.onload = () => {
        this.ctx.drawImage(bgImg, 0, 0);
        this.redrawAnnotations();
      };

      this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
      this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
      this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));

      canvasWrap.appendChild(this.canvas);
      this.container.appendChild(canvasWrap);
    }

    createToolbar() {
      const bar = document.createElement('div');
      bar.style.cssText = `
        width: 100%; padding: 10px 16px;
        background: #1f2937; display: flex; align-items: center;
        gap: 6px; flex-wrap: wrap;
      `;

      const tools = [
        { id: 'rect', label: ct('toolRect'), icon: '▢' },
        { id: 'arrow', label: ct('toolArrow'), icon: '→' },
        { id: 'pen', label: ct('toolPen'), icon: '✎' },
        { id: 'mosaic', label: ct('toolMosaic'), icon: '▦' },
        { id: 'text', label: ct('toolText'), icon: 'T' },
        { id: 'undo', label: ct('toolUndo'), icon: '↩' },
        { id: 'clear', label: ct('toolClear'), icon: '✕' },
      ];

      tools.forEach(tool => {
        const btn = document.createElement('button');
        btn.textContent = tool.icon;
        btn.title = tool.label;
        btn.style.cssText = `
          width: 36px; height: 36px; border: 2px solid ${this.currentTool === tool.id ? '#4F46E5' : '#4b5563'};
          background: ${this.currentTool === tool.id ? '#4F46E5' : '#374151'};
          color: white; border-radius: 6px; font-size: 16px;
          cursor: pointer; display: flex; align-items: center;
          justify-content: center; transition: all 0.15s;
        `;
        btn.addEventListener('click', () => {
          if (tool.id === 'undo') this.undo();
          else if (tool.id === 'clear') this.clearAll();
          else {
            this.currentTool = tool.id;
            this.render();
          }
        });
        bar.appendChild(btn);
      });

      const sep = document.createElement('div');
      sep.style.cssText = 'width:1px; height:24px; background:#4b5563; margin:0 6px;';
      bar.appendChild(sep);

      const colors = ['#ef4444', '#4F46E5', '#10b981', '#f59e0b', '#1f2937', '#ffffff'];
      colors.forEach(c => {
        const btn = document.createElement('button');
        btn.style.cssText = `
          width: 24px; height: 24px; border-radius: 50%;
          background: ${c}; border: 2px solid ${c === this.color ? '#fff' : '#4b5563'};
          cursor: pointer; transition: all 0.15s;
        `;
        btn.addEventListener('click', () => { this.color = c; this.render(); });
        bar.appendChild(btn);
      });

      const sep2 = document.createElement('div');
      sep2.style.cssText = 'width:1px; height:24px; background:#4b5563; margin:0 6px;';
      bar.appendChild(sep2);

      [2, 3, 5, 8].forEach(w => {
        const btn = document.createElement('button');
        btn.style.cssText = `
          width: 32px; height: 32px; border: 2px solid ${this.lineWidth === w ? '#4F46E5' : '#4b5563'};
          background: #374151; color: white; border-radius: 6px;
          font-size: 11px; cursor: pointer;
        `;
        btn.textContent = w + 'px';
        btn.addEventListener('click', () => { this.lineWidth = w; this.render(); });
        bar.appendChild(btn);
      });

      const sep3 = document.createElement('div');
      sep3.style.cssText = 'width:1px; height:24px; background:#4b5563; margin:0 6px;';
      bar.appendChild(sep3);

      const actions = [
        { label: ct('btnSave'), id: 'save', cls: 'primary' },
        { label: ct('btnDownload'), id: 'download', cls: 'secondary' },
        { label: ct('btnCopy'), id: 'copy', cls: 'secondary' },
        { label: ct('btnClose'), id: 'close', cls: 'danger' },
      ];

      actions.forEach(a => {
        const btn = document.createElement('button');
        btn.textContent = a.label;
        const bgMap = { primary: '#4F46E5', secondary: '#374151', danger: '#dc2626' };
        btn.style.cssText = `
          padding: 6px 14px; border: none; border-radius: 6px;
          background: ${bgMap[a.cls]}; color: white; font-size: 12px;
          font-weight: 600; cursor: pointer; transition: all 0.15s;
        `;
        btn.addEventListener('click', () => {
          if (a.id === 'save') this.save();
          else if (a.id === 'download') this.download();
          else if (a.id === 'copy') this.copy();
          else if (a.id === 'close') this.close();
        });
        bar.appendChild(btn);
      });

      return bar;
    }

    getCanvasCoords(e) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.imageWidth / rect.width;
      const scaleY = this.imageHeight / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    }

    onMouseDown(e) {
      const coords = this.getCanvasCoords(e);
      this.isDrawing = true;
      this.startX = coords.x;
      this.startY = coords.y;

      if (this.currentTool === 'pen' || this.currentTool === 'mosaic') {
        this.penPoints = [{ x: coords.x, y: coords.y }];
      }

      if (this.currentTool === 'text') {
        this.isDrawing = false;
        this.promptText(coords.x, coords.y);
      }
    }

    onMouseMove(e) {
      if (!this.isDrawing) return;
      const coords = this.getCanvasCoords(e);
      this.redrawAnnotations();
      this.drawPreview(coords.x, coords.y);
    }

    onMouseUp(e) {
      if (!this.isDrawing) return;
      this.isDrawing = false;
      const coords = this.getCanvasCoords(e);

      const annotation = {
        tool: this.currentTool,
        color: this.color,
        lineWidth: this.lineWidth,
        startX: this.startX,
        startY: this.startY,
        endX: coords.x,
        endY: coords.y,
      };

      if (this.currentTool === 'pen' || this.currentTool === 'mosaic') {
        annotation.points = [...this.penPoints, { x: coords.x, y: coords.y }];
      }

      this.annotations.push(annotation);
      this.redrawAnnotations();
    }

    drawPreview(endX, endY) {
      const ctx = this.ctx;
      ctx.save();

      switch (this.currentTool) {
        case 'rect':
          ctx.strokeStyle = this.color;
          ctx.lineWidth = this.lineWidth;
          ctx.setLineDash([]);
          ctx.strokeRect(this.startX, this.startY, endX - this.startX, endY - this.startY);
          break;
        case 'arrow':
          this.drawArrow(ctx, this.startX, this.startY, endX, endY, this.color, this.lineWidth);
          break;
        case 'pen':
          if (this.penPoints.length > 0) {
            ctx.strokeStyle = this.color;
            ctx.lineWidth = this.lineWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(this.penPoints[0].x, this.penPoints[0].y);
            for (const p of this.penPoints) ctx.lineTo(p.x, p.y);
            ctx.lineTo(endX, endY);
            ctx.stroke();
          }
          break;
        case 'mosaic':
          if (this.penPoints.length > 0) {
            this.drawMosaic(ctx, [...this.penPoints, { x: endX, y: endY }]);
          }
          break;
      }

      ctx.restore();
    }

    drawArrow(ctx, x1, y1, x2, y2, color, lineWidth) {
      const headLen = Math.max(15, lineWidth * 4);
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    }

    drawMosaic(ctx, points) {
      if (points.length < 2) return;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      points.forEach(p => {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
      });
      const pad = 15;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      maxX = Math.min(this.imageWidth, maxX + pad);
      maxY = Math.min(this.imageHeight, maxY + pad);
      const blockSize = 12;

      try {
        for (let bx = minX; bx < maxX; bx += blockSize) {
          for (let by = minY; by < maxY; by += blockSize) {
            const cx = bx + blockSize / 2;
            const cy = by + blockSize / 2;
            let near = false;
            for (const p of points) {
              if (Math.sqrt((p.x - cx) ** 2 + (p.y - cy) ** 2) < pad + blockSize) {
                near = true;
                break;
              }
            }
            if (near) {
              const bw = Math.min(blockSize, Math.floor(maxX - bx));
              const bh = Math.min(blockSize, Math.floor(maxY - by));
              if (bw <= 0 || bh <= 0) continue;
              const imgData = ctx.getImageData(Math.floor(bx), Math.floor(by), bw, bh);
              const len = imgData.data.length / 4;
              let avgR = 0, avgG = 0, avgB = 0;
              for (let i = 0; i < imgData.data.length; i += 4) {
                avgR += imgData.data[i];
                avgG += imgData.data[i + 1];
                avgB += imgData.data[i + 2];
              }
              ctx.fillStyle = `rgb(${Math.round(avgR / len)},${Math.round(avgG / len)},${Math.round(avgB / len)})`;
              ctx.fillRect(Math.floor(bx), Math.floor(by), blockSize, blockSize);
            }
          }
        }
      } catch (e) {
        ctx.fillStyle = 'rgba(128,128,128,0.8)';
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (const p of points) ctx.lineTo(p.x, p.y);
        ctx.lineWidth = 20;
        ctx.stroke();
      }
    }

    redrawAnnotations() {
      const bgImg = new Image();
      bgImg.src = this.imageDataUrl;
      this.ctx.drawImage(bgImg, 0, 0, this.imageWidth, this.imageHeight);

      for (const ann of this.annotations) {
        this.ctx.save();
        switch (ann.tool) {
          case 'rect':
            this.ctx.strokeStyle = ann.color;
            this.ctx.lineWidth = ann.lineWidth;
            this.ctx.strokeRect(ann.startX, ann.startY, ann.endX - ann.startX, ann.endY - ann.startY);
            break;
          case 'arrow':
            this.drawArrow(this.ctx, ann.startX, ann.startY, ann.endX, ann.endY, ann.color, ann.lineWidth);
            break;
          case 'pen':
            if (ann.points && ann.points.length > 1) {
              this.ctx.strokeStyle = ann.color;
              this.ctx.lineWidth = ann.lineWidth;
              this.ctx.lineCap = 'round';
              this.ctx.lineJoin = 'round';
              this.ctx.beginPath();
              this.ctx.moveTo(ann.points[0].x, ann.points[0].y);
              for (const p of ann.points) this.ctx.lineTo(p.x, p.y);
              this.ctx.stroke();
            }
            break;
          case 'mosaic':
            if (ann.points) this.drawMosaic(this.ctx, ann.points);
            break;
          case 'text':
            this.ctx.fillStyle = ann.color;
            this.ctx.font = `bold ${Math.max(16, ann.lineWidth * 6)}px -apple-system, sans-serif`;
            const metrics = this.ctx.measureText(ann.text);
            const padding = 4;
            this.ctx.fillStyle = 'rgba(255,255,255,0.8)';
            this.ctx.fillRect(
              ann.startX - padding,
              ann.startY - ann.lineWidth * 6 - padding,
              metrics.width + padding * 2,
              ann.lineWidth * 6 + padding * 2
            );
            this.ctx.fillStyle = ann.color;
            this.ctx.fillText(ann.text, ann.startX, ann.startY);
            break;
        }
        this.ctx.restore();
      }
    }

    promptText(x, y) {
      // 防止重复弹出输入框
      if (this._textInputActive) return;
      this._textInputActive = true;

      const overlay2 = document.createElement('div');
      overlay2.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        z-index: 2147483649; background: rgba(0,0,0,0.3);
      `;
      document.body.appendChild(overlay2);

      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = ct('textPrompt');
      input.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        padding: 12px 20px; font-size: 14px; border: 2px solid #4F46E5;
        border-radius: 8px; outline: none; z-index: 2147483650;
        min-width: 300px; box-shadow: 0 8px 30px rgba(0,0,0,0.3);
      `;
      document.body.appendChild(input);

      // 延迟 focus，确保 DOM 完全就绪
      setTimeout(() => input.focus(), 50);

      const cleanup = (doConfirm) => {
        this._textInputActive = false;
        if (doConfirm) {
          const text = input.value.trim();
          if (text) {
            this.annotations.push({
              tool: 'text',
              color: this.color,
              lineWidth: this.lineWidth,
              startX: x,
              startY: y,
              text
            });
            this.redrawAnnotations();
          }
        }
        if (input.parentNode) input.parentNode.removeChild(input);
        if (overlay2.parentNode) overlay2.parentNode.removeChild(overlay2);
      };

      input.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') cleanup(true);
        if (e.key === 'Escape') cleanup(false);
      });

      // 点击半透明遮罩取消
      overlay2.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        cleanup(false);
      });
    }

    undo() {
      if (this.annotations.length > 0) {
        this.annotations.pop();
        this.redrawAnnotations();
      }
    }

    clearAll() {
      this.annotations = [];
      this.redrawAnnotations();
    }

    getFinalDataUrl() {
      return this.canvas.toDataURL('image/png');
    }

    async save() {
      const dataUrl = this.getFinalDataUrl();
      await downloadDataUrl(dataUrl, `screenshot-${Date.now()}.png`, false);
      this.showToast(ct('savedToast'));
    }

    async download() {
      const dataUrl = this.getFinalDataUrl();
      await downloadDataUrl(dataUrl, `screenshot-${Date.now()}.png`, true);
    }

    async copy() {
      try {
        const dataUrl = this.getFinalDataUrl();
        const response = await fetch(dataUrl);
        const blob = await response.blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        this.showToast(ct('copiedToast'));
      } catch (e) {
        this.showToast('Copy failed: ' + e.message);
      }
    }

    showToast(msg) {
      const toast = document.createElement('div');
      toast.textContent = msg;
      toast.style.cssText = `
        position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
        background: #1f2937; color: white; padding: 10px 24px;
        border-radius: 8px; font-size: 13px; z-index: 2147483650;
      `;
      document.body.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
      }, 2000);
    }

    close() {
      if (this.container && this.container.parentNode) {
        this.container.parentNode.removeChild(this.container);
      }
      document.body.style.overflow = '';
      editorInstance = null;
    }
  }

  // ============================================================
  // 浮动结果面板
  // ============================================================

  async function showFloatingResult(text, title) {
    // ★ 从 storage 读取最新语言
    const s = await getSettings();
    if (s.locale) _contentLocale = s.locale;

    const existing = document.getElementById('scp-floating-result');
    if (existing) existing.remove();

    const panel = document.createElement('div');
    panel.id = 'scp-floating-result';
    panel.style.cssText = `
      position: fixed; top: 20px; right: 20px; width: 380px; max-height: 500px;
      background: white; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.2);
      z-index: 2147483645; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      display: flex; flex-direction: column; overflow: hidden;
    `;

    const header = document.createElement('div');
    header.style.cssText = `
      padding: 12px 16px; background: linear-gradient(135deg, #4F46E5, #7C3AED);
      color: white; font-size: 14px; font-weight: 700;
      display: flex; align-items: center; justify-content: space-between;
    `;
    header.innerHTML = `
      <span>${ct('panelTitle')}</span>
      <button style="background:rgba(255,255,255,0.2); border:none; color:white; width:28px; height:28px;
        border-radius:6px; cursor:pointer; font-size:16px; display:flex; align-items:center;
        justify-content:center;">✕</button>
    `;
    header.querySelector('button').addEventListener('click', () => panel.remove());
    panel.appendChild(header);

    const content = document.createElement('div');
    content.style.cssText = 'padding: 14px; overflow-y: auto; flex: 1; max-height: 380px;';

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.readOnly = true;
    textarea.style.cssText = `
      width: 100%; min-height: 120px; max-height: 280px; border: 1px solid #e5e7eb;
      border-radius: 8px; padding: 10px; font-size: 12px; font-family: inherit;
      resize: vertical; color: #374151; outline: none; background: #f9fafb;
    `;
    content.appendChild(textarea);

    const actions = document.createElement('div');
    actions.style.cssText = 'display: flex; gap: 8px; margin-top: 10px;';

    const copyBtn = document.createElement('button');
    copyBtn.textContent = ct('panelCopy');
    copyBtn.style.cssText = `
      flex: 1; padding: 8px; border: 1px solid #e5e7eb; border-radius: 8px;
      background: white; color: #374151; font-size: 12px; font-weight: 600; cursor: pointer;
    `;
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(text);
      copyBtn.textContent = ct('panelCopied');
      setTimeout(() => copyBtn.textContent = ct('panelCopy'), 1500);
    });

    const closeBtn = document.createElement('button');
    closeBtn.textContent = ct('panelClose');
    closeBtn.style.cssText = `
      flex: 1; padding: 8px; border: none; border-radius: 8px;
      background: #4F46E5; color: white; font-size: 12px; font-weight: 600; cursor: pointer;
    `;
    closeBtn.addEventListener('click', () => panel.remove());

    actions.appendChild(copyBtn);
    actions.appendChild(closeBtn);
    content.appendChild(actions);
    panel.appendChild(content);

    document.body.appendChild(panel);
  }

  // ---- 提取页面所有链接的文字 ----
  async function doOCRLinks() {
    try {
      const links = document.querySelectorAll('a[href]');
      const results = [];
      links.forEach(link => {
        const text = (link.textContent || '').trim();
        const href = link.href || link.getAttribute('href') || '';
        const title = link.title || link.getAttribute('title') || '';
        if (text && text.length > 0) {
          let entry = `[${text}](${href})`;
          if (title) entry += ` — ${title}`;
          results.push(entry);
        }
      });
      return { success: true, text: results.join('\n'), count: results.length };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  // ---- 提取页面所有图片的 Alt 文字 ----
  async function doOCRImages() {
    try {
      const images = document.querySelectorAll('img');
      const results = [];
      images.forEach(img => {
        const alt = img.alt || img.getAttribute('alt') || '';
        const title = img.title || img.getAttribute('title') || '';
        const src = img.src || '';
        if (alt || title) {
          let entry = `[Image] ${src.substring(0, 60)}`;
          if (alt) entry += `\n  Alt: ${alt}`;
          if (title) entry += `\n  Title: ${title}`;
          results.push(entry);
        }
      });
      return { success: true, text: results.join('\n\n'), count: results.length };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  // ============================================================
  // 消息监听
  // ============================================================

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
      case 'captureVisible':
        doCaptureVisible().then(sendResponse);
        return true;

      case 'captureFullPage':
        doCaptureFullPage().then(sendResponse);
        return true;

      case 'captureElement':
        doCaptureElement().then(sendResponse);
        return true;

      case 'captureRegion':
        doCaptureRegion().then(sendResponse);
        return true;

      case 'openEditor':
        captureVisible().then(dataUrl => {
          openEditorWithImage(dataUrl);
          sendResponse({ success: true });
        }).catch(e => sendResponse({ success: false, error: e.message }));
        return true;

      case 'captureAndAnnotate':
        doCaptureVisible().then(sendResponse);
        return true;

      case 'ocrVisible':
        doOCRVisible().then(sendResponse);
        return true;

      case 'ocrRegion':
        doOCRRegion().then(result => {
          sendResponse(result);
          if (result && result.success && result.text) {
            showFloatingResult(result.text, 'OCR');
          }
        });
        return true;

      case 'ocrLinks':
        doOCRLinks().then(sendResponse);
        return true;

      case 'ocrImages':
        doOCRImages().then(sendResponse);
        return true;
    }
  });

})();
