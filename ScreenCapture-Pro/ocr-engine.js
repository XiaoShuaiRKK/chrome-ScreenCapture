// ============================================================
// ocr-engine.js — 轻量级 OCR 引擎
// 使用 DOM 文字提取（快速、准确，适用于网页）
// ============================================================

class OCREngine {

  // ---- DOM 文字提取（精确匹配位置，避免重复） ----
  extractTextFromDOM(region) {
    const elements = this.getElementsInRegion(region);

    // 筛选出"文本叶子元素"：自身包含直接文本，且不包含其他文本子元素
    const leafElements = [];
    const ancestorSet = new Set();

    for (const el of elements) {
      if (ancestorSet.has(el)) continue; // 已被更内层的子元素取代
      if (!this.hasDirectTextContent(el)) continue;

      // 检查是否包含更内层的文本子元素
      const textChildren = this.getTextDescendants(el);
      if (textChildren.length > 0) {
        // 这个元素有文本子元素，标记自己为祖先，用子元素代替
        ancestorSet.add(el);
        for (const child of textChildren) {
          if (this.hasDirectTextContent(child)) {
            leafElements.push(child);
          }
        }
      } else {
        // 这个元素自身就是叶子
        leafElements.push(el);
      }
    }

    // 按从上到下、从左到右排序
    leafElements.sort((a, b) => {
      const aR = a.getBoundingClientRect();
      const bR = b.getBoundingClientRect();
      if (Math.abs(aR.top - bR.top) < 5) return aR.left - bR.left;
      return aR.top - bR.top;
    });

    // 提取文本，去重
    const seen = new Set();
    const lines = [];
    let lastTop = -1;

    for (const el of leafElements) {
      const rect = el.getBoundingClientRect();
      const txt = this.getVisibleText(el).trim();

      if (!txt || seen.has(txt)) continue;

      // 同一行的文本合并
      if (Math.abs(rect.top - lastTop) > 10) {
        if (lines.length > 0) lines.push('\n');
      }
      lines.push(txt);
      seen.add(txt);
      lastTop = rect.top;
    }

    return lines.join(' ').replace(/\s+/g, ' ').trim();
  }

  // 获取元素内直接的文本子元素（递归一层）
  getTextDescendants(el) {
    const result = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (this.isTextElement(child)) {
          result.push(child);
        } else {
          walk(child);
        }
      }
    };
    walk(el);
    return result;
  }

  // 检查元素自身是否包含直接的文本节点（非空）
  hasDirectTextContent(el) {
    for (const node of el.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        return true;
      }
    }
    return false;
  }

  getElementsInRegion(region) {
    const results = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_ELEMENT,
      null
    );

    let node;
    while (node = walker.nextNode()) {
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue; // 跳过不可见
      if (rect.left < region.x + region.width &&
          rect.right > region.x &&
          rect.top < region.y + region.height &&
          rect.bottom > region.y) {
        results.push(node);
      }
    }
    return results;
  }

  isTextElement(el) {
    const textTags = ['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SPAN', 'A',
      'LI', 'TD', 'TH', 'LABEL', 'BUTTON', 'STRONG', 'EM', 'B', 'I',
      'CAPTION', 'DT', 'DD', 'FIGCAPTION', 'SUMMARY', 'BLOCKQUOTE',
      'PRE', 'CODE', 'ARTICLE', 'DIV', 'SECTION', 'MAIN', 'HEADER',
      'FOOTER', 'NAV', 'ASIDE', 'FIGURE', 'DETAILS', 'SUMMARY', 'HGROUP'];
    return textTags.includes(el.tagName);
  }

  getVisibleText(el) {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return '';
    if (parseFloat(style.fontSize) < 6) return '';
    // 只取直接文本节点，不取子元素的文本（避免重复）
    let text = '';
    for (const node of el.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      }
    }
    return text.trim();
  }
}

// 导出全局实例
window.OCREngine = OCREngine;
