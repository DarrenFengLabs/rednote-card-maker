import { generateCards } from '../utils/aiClient.js';
import { parseAIResponse } from '../utils/cardBuilder.js';
import {
  getModel,
  getCardCount,
  getAllSettings,
  setApiKey,
  setModel,
  setTheme,
  setWatermark,
  setCardCount,
} from '../utils/storage.js';

/**
 * 注入到目标页面的文章正文提取函数。
 *
 * 算法（Readability 风格的多策略评分）：
 *   1. 优先尝试 <article> / [role=main] / 常见正文 class/id 选择器
 *   2. 失败则启用打分算法：遍历候选容器，按以下维度评分
 *      - 直接子段落 <p> 数量（强正向）
 *      - 文本密度（文本/链接长度比）
 *      - 标签语义（article > section > div）
 *      - 类名/ID 黑名单扣分（comment/sidebar/related/recommend/ad...）
 *      - 段落平均长度（短段落多扣分，避免菜单/标签云）
 *   3. 选定容器后剔除内部噪音子节点（评论区、相关阅读、社交分享、推广位...）
 *   4. 用 innerText 提取纯文本，确保按渲染顺序换行
 *
 * 必须自包含（无闭包/模块依赖），Chrome 通过 func.toString() 序列化注入。
 */
function pageArticleExtractor() {
  if (window.__rednoteExtractorResult) return window.__rednoteExtractorResult;

  const MAX_CHARS = 8000;
  const MIN_WORDS = 100;

  // ---- 黑名单：类名/ID 中出现以下关键词的元素将被剔除 ----
  const NOISE_PATTERN = /(^|[\s_-])(ad|ads|advert|sponsor|promo|banner|popup|modal|overlay|comment|comments|reply|disqus|sidebar|aside|widget|share|social|toolbar|breadcrumb|nav(?!igation-content)|menu|footer|header(?!-content)|copyright|related|recommend|recommendation|hot[\s_-]?list|more[\s_-]?article|read[\s_-]?next|read[\s_-]?more|prev[\s_-]?next|pagination|tag[\s_-]?cloud|author[\s_-]?info|byline|meta|subscribe|newsletter|signup|login|register|cookie|gdpr|consent|tracker|hidden|invisible|sr-only|visually-hidden)([\s_-]|$)/i;

  const POSITIVE_PATTERN = /(article|post|story|content|entry|body|main|text|rich[\s_-]?text)/i;

  // 这些标签整体丢弃
  const BLOCK_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED',
    'NAV', 'HEADER', 'FOOTER', 'ASIDE', 'FORM', 'BUTTON', 'INPUT',
    'SELECT', 'TEXTAREA', 'CANVAS', 'SVG', 'AUDIO', 'VIDEO',
  ]);

  try {
    // ===== Step 1: 优先尝试已知选择器 =====
    const PRIMARY_SELECTORS = [
      'article[itemprop="articleBody"]',
      '[itemprop="articleBody"]',
      'article .article-content',
      'article .post-content',
      'article',
      '[role="main"] article',
      'main article',
      '[role="main"]',
      'main',
      '.article-body', '.post-body', '.entry-content', '.post-content',
      '.article-content', '.content-body', '.rich-text', '.rich_media_content',
      '#article-content', '#main-content', '#content',
    ];

    let articleEl = null;
    for (const sel of PRIMARY_SELECTORS) {
      const candidates = document.querySelectorAll(sel);
      // 选择文本最多的那个（针对页面有多个 article 的情况，如列表页）
      let best = null;
      let bestLen = 0;
      candidates.forEach((el) => {
        const len = (el.innerText || el.textContent || '').trim().length;
        if (len > bestLen && len > 200) { bestLen = len; best = el; }
      });
      if (best) { articleEl = best; break; }
    }

    // ===== Step 2: 打分算法 fallback =====
    if (!articleEl) {
      articleEl = scoreContainers();
    }

    if (!articleEl) return { error: 'CONTENT_NOT_FOUND: 未找到文章内容区域' };

    // ===== Step 3: 克隆并清理噪音子节点 =====
    const cleaned = articleEl.cloneNode(true);
    pruneNoise(cleaned);

    // ===== Step 4: 提取纯文本 =====
    // 注意：cloneNode 后的元素不在渲染树中，innerText 不可用，必须自行按块级元素拼接
    const text = extractTextFromCleaned(cleaned);

    const cjkCount = (text.match(/[一-鿿぀-ヿ]/g) || []).length;
    const latinCount = text.split(/\s+/).filter((w) => /[a-zA-Z]{2,}/.test(w)).length;
    if (cjkCount + latinCount < MIN_WORDS) {
      return { error: 'CONTENT_TOO_SHORT: 文章内容过短，无法生成卡片' };
    }

    const title = extractTitle();
    const result = { title, text: text.slice(0, MAX_CHARS), url: location.href };
    window.__rednoteExtractorResult = result;
    return result;
  } catch (err) {
    return { error: 'EXTRACT_ERROR: ' + err.message };
  }

  /* ---------- 打分算法 ---------- */
  function scoreContainers() {
    // 候选：包含足够多 <p> 的容器（div/section/article/main）
    const containers = document.querySelectorAll('div, section, article, main');
    let best = null;
    let bestScore = -Infinity;

    containers.forEach((el) => {
      if (BLOCK_TAGS.has(el.tagName)) return;
      const idClass = ((el.className || '') + ' ' + (el.id || ''));

      // 直接子段落
      const ps = el.querySelectorAll(':scope > p, :scope > div > p');
      if (ps.length < 2) return; // 段落太少跳过

      const textLen = (el.textContent || '').trim().length;
      if (textLen < 200) return;

      // 链接文本占比（过高一般是导航/聚合页）
      let linkTextLen = 0;
      el.querySelectorAll('a').forEach((a) => {
        linkTextLen += (a.textContent || '').trim().length;
      });
      const linkDensity = linkTextLen / Math.max(textLen, 1);
      if (linkDensity > 0.5) return; // 链接占比超过 50% 视为非正文

      let score = 0;

      // 1. 段落数（关键指标）
      score += ps.length * 8;

      // 2. 文本总长度（开方避免长聚合页占便宜）
      score += Math.sqrt(textLen);

      // 3. 段落平均长度（短段落多扣分，长段落正向）
      const avgPLen = textLen / ps.length;
      if (avgPLen < 40) score -= 20;
      else if (avgPLen > 80) score += 10;

      // 4. 标签语义加分
      const tag = el.tagName;
      if (tag === 'ARTICLE') score += 30;
      else if (tag === 'MAIN') score += 20;
      else if (tag === 'SECTION') score += 10;

      // 5. 类名/ID 正向关键词
      if (POSITIVE_PATTERN.test(idClass)) score += 25;

      // 6. 噪音类名扣分
      if (NOISE_PATTERN.test(idClass)) score -= 50;

      // 7. 链接密度反向加权
      score -= linkDensity * 100;

      // 8. 列表/菜单嵌套扣分（<ul>/<ol> 多说明可能是导航）
      const lists = el.querySelectorAll(':scope > ul, :scope > ol');
      if (lists.length > 3) score -= 15;

      if (score > bestScore) { bestScore = score; best = el; }
    });

    return best;
  }

  /* ---------- 清理噪音子节点 ---------- */
  function pruneNoise(root) {
    // 移除整体丢弃的标签
    BLOCK_TAGS.forEach((tag) => {
      root.querySelectorAll(tag).forEach((el) => el.remove());
    });

    // 移除符合噪音黑名单的子节点
    const allElements = root.querySelectorAll('*');
    const toRemove = [];
    allElements.forEach((el) => {
      const idClass = (el.className || '') + ' ' + (el.id || '');
      if (typeof idClass !== 'string') return;
      if (NOISE_PATTERN.test(idClass)) {
        // 但保留主体足够大的元素（避免误伤）
        const len = (el.textContent || '').length;
        const rootLen = (root.textContent || '').length;
        // 如果该噪音节点占整体超过 60%，可能是误判，保留
        if (len / Math.max(rootLen, 1) < 0.6) {
          toRemove.push(el);
        }
      }
    });
    toRemove.forEach((el) => {
      if (el.parentNode) el.parentNode.removeChild(el);
    });

    // 移除链接密度过高的子块（推荐/相关阅读列表）
    root.querySelectorAll('div, section, ul, ol').forEach((el) => {
      const textLen = (el.textContent || '').trim().length;
      if (textLen < 50) return;
      let linkTextLen = 0;
      el.querySelectorAll('a').forEach((a) => {
        linkTextLen += (a.textContent || '').trim().length;
      });
      if (linkTextLen / Math.max(textLen, 1) > 0.7 && textLen > 100) {
        // 链接占比超过 70% 且文本量较大 → 视为推荐位/导航
        if (el.parentNode) el.parentNode.removeChild(el);
      }
    });
  }

  /* ---------- 从清理后的元素提取纯文本 ---------- */
  function extractTextFromCleaned(root) {
    // 直接遍历块级元素拼接，模拟 innerText 的换行行为
    const BLOCK_LEVEL = new Set([
      'P', 'DIV', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'PRE',
      'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI',
      'TR', 'TD', 'TH', 'FIGURE', 'FIGCAPTION', 'BR',
    ]);

    const parts = [];
    walk(root);

    function walk(node) {
      if (node.nodeType === 3) {
        const t = node.textContent;
        if (t && t.trim()) parts.push(t);
        return;
      }
      if (node.nodeType !== 1) return;

      const isBlock = BLOCK_LEVEL.has(node.tagName);
      if (isBlock && parts.length > 0 && !parts[parts.length - 1].endsWith('\n')) {
        parts.push('\n');
      }
      for (const child of node.childNodes) walk(child);
      if (isBlock && parts.length > 0 && !parts[parts.length - 1].endsWith('\n')) {
        parts.push('\n');
      }
    }

    return parts
      .join('')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n[ \t]+/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /* ---------- 标题提取 ---------- */
  function extractTitle() {
    // 优先级：og:title > twitter:title > article h1 > h1 > document.title
    const og = document.querySelector('meta[property="og:title"]');
    if (og && og.getAttribute('content')) return og.getAttribute('content').trim();

    const tw = document.querySelector('meta[name="twitter:title"]');
    if (tw && tw.getAttribute('content')) return tw.getAttribute('content').trim();

    const articleH1 = document.querySelector('article h1, [role="main"] h1, main h1');
    if (articleH1) return (articleH1.innerText || articleH1.textContent || '').trim();

    const h1 = document.querySelector('h1');
    if (h1) return (h1.innerText || h1.textContent || '').trim();

    return (document.title || '').trim();
  }
}

/* =============================================
   消息分发
   ============================================= */
const HANDLERS = {
  EXTRACT_AND_GENERATE: handleExtractAndGenerate,
  SAVE_SETTINGS: handleSaveSettings,
  GET_SETTINGS: handleGetSettings,
};

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const handler = HANDLERS[message.type];
  if (!handler) return false;
  handler(message, sendResponse);
  return true; // 保持消息通道开放，等待异步响应
});

/* =============================================
   提取 + 生成主流程
   ============================================= */
/**
 * 消息接收 popup 实时下发的 model / cardCount / watermark；
 * 缺失时回退到 storage。apiKey 仍走 storage 不经消息总线。
 */
async function handleExtractAndGenerate(message, sendResponse) {
  const { tabId, model: msgModel, cardCount: msgCount } = message;

  // 1. 注入文章提取脚本
  let extractResult;
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: pageArticleExtractor,
    });
    extractResult = results?.[0]?.result;
  } catch (err) {
    return sendResponse({ error: `INJECT_ERROR: 无法注入提取脚本 - ${err.message}` });
  }

  if (!extractResult) {
    return sendResponse({ error: 'EXTRACT_ERROR: 未获取到提取结果' });
  }
  if (extractResult.error) {
    return sendResponse({ error: extractResult.error });
  }

  // 2. 调用 AI 生成卡片 — 优先使用消息中的实时值
  let rawAIResponse;
  let useCount;
  try {
    const useModel = msgModel || await getModel();
    useCount = Number.isFinite(msgCount) ? msgCount : await getCardCount();
    rawAIResponse = await generateCards(extractResult.text, useModel, useCount);
  } catch (err) {
    return sendResponse({ error: err.message });
  }

  // 3. 解析并校验
  let parsed;
  try {
    parsed = parseAIResponse(rawAIResponse, useCount);
  } catch (err) {
    return sendResponse({ error: err.message });
  }

  sendResponse({ cards: parsed.cards, source: parsed.source });
}

async function handleSaveSettings(message, sendResponse) {
  try {
    const { apiKey, model, theme, watermark, cardCount } = message;
    if (apiKey !== undefined)    await setApiKey(apiKey);
    if (model !== undefined)     await setModel(model);
    if (theme !== undefined)     await setTheme(theme);
    if (watermark !== undefined) await setWatermark(watermark);
    if (cardCount !== undefined) await setCardCount(cardCount);
    sendResponse({ ok: true });
  } catch (err) {
    sendResponse({ error: err.message });
  }
}

async function handleGetSettings(_message, sendResponse) {
  try {
    const settings = await getAllSettings();
    sendResponse({ settings });
  } catch (err) {
    sendResponse({ error: err.message });
  }
}
