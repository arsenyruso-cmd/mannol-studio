/* MANNOL Infographic Studio — Core Engine (js/core.js) */
(function (global) {
  'use strict';

  const LAST_PROD_KEY = 'mannol_last_product_id_v1';

  function getLastProductId() {
    try {
      return localStorage.getItem(LAST_PROD_KEY) || 'MN7202_1L';
    } catch {
      return 'MN7202_1L';
    }
  }

  function setLastProductId(id) {
    try {
      localStorage.setItem(LAST_PROD_KEY, id);
    } catch {}
  }

  function slideKey(prodId, slideName) {
    return `mannol_prod_${prodId}_${slideName}_v6`;
  }

  function loadSlideState(prodId, slideName, fallbackObj) {
    try {
      const raw = localStorage.getItem(slideKey(prodId, slideName));
      if (!raw) return JSON.parse(JSON.stringify(fallbackObj));
      return { ...JSON.parse(JSON.stringify(fallbackObj)), ...JSON.parse(raw) };
    } catch {
      return JSON.parse(JSON.stringify(fallbackObj));
    }
  }

  function saveSlideState(prodId, slideName, state) {
    try {
      localStorage.setItem(slideKey(prodId, slideName), JSON.stringify(state));
    } catch (e) {
      console.warn('Save failed:', e);
    }
  }

  function resetSlideState(prodId, slideName) {
    try {
      localStorage.removeItem(slideKey(prodId, slideName));
    } catch {}
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function exportCanvas(el, filename, format = 'png') {
    if (!el) throw new Error('Canvas element not found');
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const opts = {
      width: 1000,
      height: 1334,
      pixelRatio: 1,
      cacheBust: false,
      style: {
        transform: 'none',
        transformOrigin: 'top left',
        margin: '0'
      }
    };

    let dataUrl;
    if (global.htmlToImage) {
      if (format === 'jpg' || format === 'jpeg') {
        dataUrl = await global.htmlToImage.toJpeg(el, { ...opts, quality: 0.95, backgroundColor: '#090C12' });
      } else {
        dataUrl = await global.htmlToImage.toPng(el, opts);
      }
    } else {
      throw new Error('html-to-image library not loaded');
    }

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return dataUrl;
  }

  function exportAllJson() {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('mannol_')) {
        dump[k] = localStorage.getItem(k);
      }
    }
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MANNOL_Studio_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importAllJson(file, onDone) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        let count = 0;
        Object.keys(data).forEach(k => {
          if (k.startsWith('mannol_')) {
            localStorage.setItem(k, data[k]);
            count++;
          }
        });
        if (onDone) onDone(null, count);
      } catch (e) {
        if (onDone) onDone(e, 0);
      }
    };
    reader.readAsText(file);
  }

  global.MannolCore = {
    getLastProductId,
    setLastProductId,
    loadSlideState,
    saveSlideState,
    resetSlideState,
    escapeHtml,
    exportCanvas,
    exportAllJson,
    importAllJson
  };
})(window);
