import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import JSZip from 'jszip';
import html2canvas from 'html2canvas';
import CardRenderer from '../cards/CardRenderer.jsx';

// 单例 React root，避免重复创建
let _exportRoot = null;

function getExportRoot() {
  const stage = document.getElementById('export-stage');
  if (!stage) throw new Error('未找到 #export-stage 元素');
  if (!_exportRoot) {
    _exportRoot = createRoot(stage);
  }
  return _exportRoot;
}

/**
 * 将卡片数组顺序导出为 PNG，≥6 张打包为 zip。
 * @param {Array}    cards     - CardData[]
 * @param {string}   theme     - 主题 id
 * @param {object}   options   - { source, watermark, onProgress }
 */
export async function exportCards(cards, theme, options = {}) {
  const { source = '', watermark = '', onProgress = () => {} } = options;
  // 确保主题已设置到 documentElement，html2canvas 读取 CSS 变量依赖此
  document.documentElement.setAttribute('data-theme', theme);

  // 等待字体加载完毕
  await document.fonts.ready;
  // 双 rAF 确保字体 metrics 已应用到布局
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );

  const blobs = [];
  const root = getExportRoot();

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];

    // 挂载单张卡片到离屏容器
    await new Promise((resolve) => {
      root.render(
        createElement(CardRenderer, {
          card,
          theme,
          totalCards: cards.length,
          source,
          watermark,
        })
      );
      // 等待 React 渲染 + 字体布局稳定
      setTimeout(resolve, 150);
    });

    const stage = document.getElementById('export-stage');
    const canvas = await html2canvas(stage, {
      scale: 2,          // 540×720 CSS → 1080×1440 PNG
      useCORS: false,    // 所有资源本地，无需 CORS
      backgroundColor: null,
      logging: false,
      width: 540,
      height: 720,
    });

    const blob = await canvasToBlob(canvas);
    blobs.push({ blob, filename: `card-${String(i + 1).padStart(2, '0')}.png` });

    onProgress(i + 1, cards.length);
  }

  // 清空离屏容器
  root.render(null);

  if (blobs.length >= 6) {
    await downloadAsZip(blobs);
  } else {
    for (const { blob, filename } of blobs) {
      downloadBlob(blob, filename);
      // 短暂间隔防止浏览器合并下载对话框
      await new Promise((r) => setTimeout(r, 100));
    }
  }
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('canvas.toBlob 失败'));
      },
      'image/png'
    );
  });
}

async function downloadAsZip(blobs) {
  const zip = new JSZip();
  const folder = zip.folder('rednote-cards');
  for (const { blob, filename } of blobs) {
    folder.file(filename, blob);
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(zipBlob, 'rednote-cards.zip');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
