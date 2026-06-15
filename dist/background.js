/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/cards/motifs.js"
/*!*****************************!*\
  !*** ./src/cards/motifs.js ***!
  \*****************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MOTIF_IDS: () => (/* binding */ MOTIF_IDS),
/* harmony export */   getDefaultMotif: () => (/* binding */ getDefaultMotif),
/* harmony export */   isValidMotif: () => (/* binding */ isValidMotif)
/* harmony export */ });
/**
 * 卡片插画 motif 枚举的单一来源。
 * 由 cardBuilder（service-worker 内）和 Illustration（popup 内）共同消费。
 * 此文件保持为纯 JS，不引入任何 React 依赖，确保可被 webworker bundle 安全引入。
 */

const MOTIF_IDS = ['growth',
// 增长 / 趋势 / 提升
'data',
// 数据 / 统计 / 量化
'balance',
// 平衡 / 对比 / 权衡
'network',
// 连接 / 协作 / 生态
'spark',
// 灵感 / 创意 / 突破
'path',
// 路径 / 流程 / 演进
'layers',
// 层级 / 结构 / 体系
'wave',
// 波动 / 节奏 / 周期
'time',
// 时间 / 演化 / 长期
'target',
// 目标 / 聚焦
'compass',
// 方向 / 决策
'bloom',
// 绽放 / 突破
'bridge',
// 跨越 / 衔接
'crystal',
// 价值 / 精炼
'pulse',
// 信号 / 心跳
'abstract' // 兜底通用
];
function isValidMotif(motif) {
  return MOTIF_IDS.includes(motif);
}
function getDefaultMotif(index) {
  // 当 AI 未指定时，按索引轮转一组高频 motif
  const fallback = ['spark', 'data', 'path'];
  return fallback[(index - 1) % fallback.length];
}

/***/ },

/***/ "./src/cards/themes.js"
/*!*****************************!*\
  !*** ./src/cards/themes.js ***!
  \*****************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DEFAULT_THEME: () => (/* binding */ DEFAULT_THEME),
/* harmony export */   THEMES: () => (/* binding */ THEMES),
/* harmony export */   isValidTheme: () => (/* binding */ isValidTheme)
/* harmony export */ });
/**
 * 主题元数据集中配置。
 * 每套风格包含：标识、显示名、描述、缩略图色、accent 色（用于 UI 选择器）。
 * 实际样式 CSS 变量由 card.css 的 [data-theme="..."] 块定义。
 */

const THEMES = [{
  id: 'obsidian',
  name: 'Obsidian',
  label: '深邃黑曜',
  description: '深色克制 · 电感紫',
  thumbBg: '#0F0F1A',
  thumbAccent: '#7C6FFF',
  thumbText: '#F0F0FA'
}, {
  id: 'ivory',
  name: 'Ivory',
  label: '象牙简报',
  description: '暖白权威 · 钴蓝',
  thumbBg: '#FAFAF7',
  thumbAccent: '#1A56E8',
  thumbText: '#111110'
}, {
  id: 'sakura',
  name: 'Sakura',
  label: '樱雪柔光',
  description: '少女文艺 · 樱粉',
  thumbBg: '#FFF5F7',
  thumbAccent: '#E84A7A',
  thumbText: '#3D2A30'
}, {
  id: 'forest',
  name: 'Forest',
  label: '雾林手记',
  description: '自然静谧 · 苔绿',
  thumbBg: '#F2F3EE',
  thumbAccent: '#3D6B4A',
  thumbText: '#1A2620'
}, {
  id: 'sunset',
  name: 'Sunset',
  label: '落日杂志',
  description: '复古杂志 · 暖橙',
  thumbBg: '#FAF0E4',
  thumbAccent: '#E8722C',
  thumbText: '#3A2616'
}];
const DEFAULT_THEME = 'obsidian';
function isValidTheme(id) {
  return THEMES.some(t => t.id === id);
}

/***/ },

/***/ "./src/utils/aiClient.js"
/*!*******************************!*\
  !*** ./src/utils/aiClient.js ***!
  \*******************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   generateCards: () => (/* binding */ generateCards)
/* harmony export */ });
/* harmony import */ var _storage_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./storage.js */ "./src/utils/storage.js");
/* harmony import */ var _cards_motifs_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../cards/motifs.js */ "./src/cards/motifs.js");


const API_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
function buildSystemPrompt(cardCount) {
  const motifList = _cards_motifs_js__WEBPACK_IMPORTED_MODULE_1__.MOTIF_IDS.map(m => `"${m}"`).join('、');
  return `你是一个专业的小红书内容策划，擅长将文章提炼为高转化率的爆款图文卡片。
请将文章内容提炼为【恰好 ${cardCount} 张】信息卡片，以严格的 JSON 格式输出。

每张卡片的字段要求：
1. badge：2-4 字精准分类标签，如「核心洞察」「关键数据」「行动指南」「深度解析」「方法论」「趋势观察」
2. title：8-16 字，有冲击力和悬念感的标题
3. titleHighlight：title 中最关键的 2-5 个字，必须是 title 的精确子串
4. bullets：3-4 条要点，每条 25-45 字，用具体数字/案例/对比增强说服力；icon 字段填 "·" 或 "→"
5. summary：30-50 字的一句话核心结论，作为卡片金句，要有传播力
6. motif：从下列固定枚举中选一个最契合卡片内容的插画意象：${motifList}
7. chart：仅当文章存在真实可量化数据时设为 { type: "bar"|"pie"|"donut", title, data: [{label, value}] }，否则严格 null

${cardCount} 张卡片应覆盖文章的不同视角（如：现象→原因→方法 / 是什么→为什么→怎么做 / 问题→洞察→行动 等）。

严格仅输出 JSON，禁止任何前后说明文字、markdown 包裹、注释：
{
  "cards": [
    {
      "badge": "核心洞察",
      "title": "标题文本",
      "titleHighlight": "关键词",
      "motif": "spark",
      "bullets": [
        { "icon": "·", "text": "要点1具体内容" },
        { "icon": "·", "text": "要点2具体内容" },
        { "icon": "·", "text": "要点3具体内容" }
      ],
      "summary": "一句话金句结论",
      "chart": null
    }
  ],
  "source": "文章来源或作者"
}`;
}

/**
 * 调用 OpenRouter API 生成卡片数据。
 * API Key 直接从 storage 读取，不经消息总线传递。
 *
 * @param {string} articleText - 提取后的文章正文
 * @param {string} model - 模型 ID
 * @param {number} cardCount - 期望生成的卡片数量
 */
async function generateCards(articleText, model, cardCount = 3) {
  const apiKey = await (0,_storage_js__WEBPACK_IMPORTED_MODULE_0__.getApiKey)();
  if (!apiKey) throw new Error('NO_API_KEY');
  const systemPrompt = buildSystemPrompt(cardCount);
  const userPrompt = `请将以下文章内容提炼为恰好 ${cardCount} 张小红书爆款信息卡片：\n\n${articleText}`;
  let response;
  try {
    response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://github.com/rednote-card-maker',
        'X-Title': 'RedNote Card Maker'
      },
      body: JSON.stringify({
        model,
        messages: [{
          role: 'system',
          content: systemPrompt
        }, {
          role: 'user',
          content: userPrompt
        }],
        temperature: 0.7,
        max_tokens: 4096
      })
    });
  } catch (err) {
    throw new Error(`API_ERROR: 网络请求失败 - ${err.message}`);
  }
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`API_ERROR: HTTP ${response.status} - ${body.slice(0, 200)}`);
  }
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('API_ERROR: 响应中未找到内容');
  return content;
}

/***/ },

/***/ "./src/utils/cardBuilder.js"
/*!**********************************!*\
  !*** ./src/utils/cardBuilder.js ***!
  \**********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   parseAIResponse: () => (/* binding */ parseAIResponse)
/* harmony export */ });
/* harmony import */ var _chartDecision_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./chartDecision.js */ "./src/utils/chartDecision.js");
/* harmony import */ var _cards_motifs_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../cards/motifs.js */ "./src/cards/motifs.js");


const MAX_BADGE_LEN = 10;
const MAX_TITLE_LEN = 30;
const MAX_BULLETS = 4;
const MIN_BULLETS = 1;

/**
 * 从 AI 返回的原始文本中解析并校验卡片数据。
 * 支持纯 JSON 字符串和 markdown code fence 包裹的 JSON。
 */
function parseAIResponse(rawText, maxCount = 3) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('PARSE_ERROR: AI 返回内容为空');
  }
  const jsonStr = extractJson(rawText);
  let parsed;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (e) {
    const preview = rawText.trim().slice(0, 300).replace(/\n/g, ' ');
    throw new Error(`PARSE_ERROR: JSON 解析失败 — ${e.message} | 原始内容：${preview}`);
  }
  if (!parsed.cards || !Array.isArray(parsed.cards)) {
    throw new Error('PARSE_ERROR: 缺少 cards 数组');
  }

  // 按用户设置截断，至少 1 张
  const limit = Math.max(1, Math.min(9, Number(maxCount) || 3));
  parsed.cards = parsed.cards.slice(0, limit);
  if (parsed.cards.length < 1) throw new Error('PARSE_ERROR: 未生成任何卡片');
  const normalizedCards = parsed.cards.map((card, i) => normalizeCard(card, i + 1));
  const cards = (0,_chartDecision_js__WEBPACK_IMPORTED_MODULE_0__.enforceChartBudget)(normalizedCards);
  const source = typeof parsed.source === 'string' ? parsed.source.trim() : '';
  return {
    cards,
    source
  };
}
function extractJson(text) {
  // 1. 剥离 markdown code fence（```json ... ``` 或 ``` ... ```）
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    const inner = fenceMatch[1].trim();
    if (inner.startsWith('{')) return inner;
  }

  // 2. 找最外层的 { ... }，支持前后有说明文字的情况
  const start = text.indexOf('{');
  if (start === -1) return text.trim();

  // 用括号计数法找匹配的 }，比 lastIndexOf 更精确
  let depth = 0;
  let end = -1;
  for (let i = start; i < text.length; i++) {
    if (text[i] === '{') depth++;else if (text[i] === '}') {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end !== -1) return text.slice(start, end + 1);

  // 3. 兜底：括号不匹配（如 AI 截断）时，尝试补全末尾 } 后解析
  const incomplete = text.slice(start);
  const openBraces = (incomplete.match(/\{/g) || []).length;
  const closeBraces = (incomplete.match(/\}/g) || []).length;
  const missing = openBraces - closeBraces;
  if (missing > 0) return incomplete + '}'.repeat(missing);
  return text.trim();
}
function normalizeCard(card, index) {
  const badge = truncate(String(card.badge || 'AI'), MAX_BADGE_LEN);
  const title = truncate(String(card.title || `要点 ${index}`), MAX_TITLE_LEN);

  // titleHighlight 必须是 title 的子串，否则置 null
  let titleHighlight = null;
  if (card.titleHighlight && typeof card.titleHighlight === 'string') {
    const h = card.titleHighlight.trim();
    if (h.length > 0 && title.includes(h)) {
      titleHighlight = h;
    }
  }

  // bullets 校验并裁剪
  let bullets = [];
  if (Array.isArray(card.bullets)) {
    bullets = card.bullets.filter(b => b && typeof b.text === 'string' && b.text.trim()).slice(0, MAX_BULLETS).map(b => ({
      icon: sanitizeIcon(b.icon),
      text: b.text.trim()
    }));
  }
  if (bullets.length < MIN_BULLETS) {
    bullets = [{
      icon: '→',
      text: title
    }];
  }

  // chart 校验
  let chart = null;
  if (card.chart && (0,_chartDecision_js__WEBPACK_IMPORTED_MODULE_0__.validateChartData)(card.chart)) {
    chart = {
      type: card.chart.type,
      title: String(card.chart.title || '').trim(),
      data: card.chart.data.slice(0, 6).map(d => ({
        label: String(d.label),
        value: Number(d.value)
      }))
    };
  }
  const summary = typeof card.summary === 'string' ? card.summary.trim().slice(0, 80) : '';

  // motif 校验：复用 Illustration.jsx 的枚举，避免重复维护
  const motif = (0,_cards_motifs_js__WEBPACK_IMPORTED_MODULE_1__.isValidMotif)(card.motif) ? card.motif : null;
  return {
    index,
    badge,
    title,
    titleHighlight,
    bullets,
    summary,
    motif,
    chart
  };
}

// 只允许简单 Unicode 符号或 2 字以内字符作为图标，拒绝 Emoji
function sanitizeIcon(icon) {
  if (typeof icon !== 'string') return '→';
  const cleaned = icon.trim().slice(0, 2);
  // 检测是否含 Emoji（代码点范围粗判）
  const hasEmoji = /\p{Emoji_Presentation}/u.test(cleaned);
  if (hasEmoji) return '→';
  return cleaned || '→';
}
function truncate(str, max) {
  return str.length > max ? str.slice(0, max) : str;
}

/***/ },

/***/ "./src/utils/chartDecision.js"
/*!************************************!*\
  !*** ./src/utils/chartDecision.js ***!
  \************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   enforceChartBudget: () => (/* binding */ enforceChartBudget),
/* harmony export */   validateChartData: () => (/* binding */ validateChartData)
/* harmony export */ });
const VALID_CHART_TYPES = ['bar', 'pie', 'donut'];

/**
 * 校验图表数据结构合法性。
 */
function validateChartData(chart) {
  if (!chart || typeof chart !== 'object') return false;
  if (!VALID_CHART_TYPES.includes(chart.type)) return false;
  if (!Array.isArray(chart.data) || chart.data.length === 0) return false;
  return chart.data.every(item => typeof item.label === 'string' && item.label.length > 0 && typeof item.value === 'number' && !isNaN(item.value));
}

/**
 * 对完整的 cards 数组应用图表预算限制，超出预算的卡片 chart 置 null。
 */
function enforceChartBudget(cards) {
  const budget = Math.floor(cards.length * 0.4);
  let chartCount = 0;
  return cards.map(card => {
    if (card.chart && validateChartData(card.chart)) {
      if (chartCount < budget) {
        chartCount++;
        return card;
      }
      return {
        ...card,
        chart: null
      };
    }
    return {
      ...card,
      chart: null
    };
  });
}

/***/ },

/***/ "./src/utils/storage.js"
/*!******************************!*\
  !*** ./src/utils/storage.js ***!
  \******************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CARD_COUNT_RANGE: () => (/* binding */ CARD_COUNT_RANGE),
/* harmony export */   clearSessionPayload: () => (/* binding */ clearSessionPayload),
/* harmony export */   getAllSettings: () => (/* binding */ getAllSettings),
/* harmony export */   getApiKey: () => (/* binding */ getApiKey),
/* harmony export */   getCardCount: () => (/* binding */ getCardCount),
/* harmony export */   getModel: () => (/* binding */ getModel),
/* harmony export */   getSessionPayload: () => (/* binding */ getSessionPayload),
/* harmony export */   getTheme: () => (/* binding */ getTheme),
/* harmony export */   getWatermark: () => (/* binding */ getWatermark),
/* harmony export */   setApiKey: () => (/* binding */ setApiKey),
/* harmony export */   setCardCount: () => (/* binding */ setCardCount),
/* harmony export */   setModel: () => (/* binding */ setModel),
/* harmony export */   setSessionPayload: () => (/* binding */ setSessionPayload),
/* harmony export */   setTheme: () => (/* binding */ setTheme),
/* harmony export */   setWatermark: () => (/* binding */ setWatermark)
/* harmony export */ });
/* harmony import */ var _cards_themes_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../cards/themes.js */ "./src/cards/themes.js");

const DEFAULT_MODEL = 'anthropic/claude-sonnet-4-5';
const DEFAULT_WATERMARK = '✦ AI Generated';
const DEFAULT_CARD_COUNT = 3;
const CARD_COUNT_RANGE = {
  min: 2,
  max: 9
};

/* ---------- 单字段读写 ---------- */
async function getApiKey() {
  const r = await chrome.storage.local.get('apiKey');
  return r.apiKey || null;
}
async function setApiKey(key) {
  await chrome.storage.local.set({
    apiKey: key
  });
}
async function getModel() {
  const r = await chrome.storage.local.get('model');
  return r.model || DEFAULT_MODEL;
}
async function setModel(model) {
  await chrome.storage.local.set({
    model
  });
}
async function getTheme() {
  const r = await chrome.storage.local.get('theme');
  return r.theme || _cards_themes_js__WEBPACK_IMPORTED_MODULE_0__.DEFAULT_THEME;
}
async function setTheme(theme) {
  await chrome.storage.local.set({
    theme
  });
}
async function getWatermark() {
  const r = await chrome.storage.local.get('watermark');
  return typeof r.watermark === 'string' ? r.watermark : DEFAULT_WATERMARK;
}
async function setWatermark(watermark) {
  await chrome.storage.local.set({
    watermark: String(watermark).slice(0, 24)
  });
}
async function getCardCount() {
  const r = await chrome.storage.local.get('cardCount');
  const n = Number(r.cardCount);
  if (!Number.isFinite(n)) return DEFAULT_CARD_COUNT;
  return Math.max(CARD_COUNT_RANGE.min, Math.min(CARD_COUNT_RANGE.max, n));
}
async function setCardCount(count) {
  const n = Math.max(CARD_COUNT_RANGE.min, Math.min(CARD_COUNT_RANGE.max, Number(count) || DEFAULT_CARD_COUNT));
  await chrome.storage.local.set({
    cardCount: n
  });
}

/* ---------- 一次性读取全部设置 ---------- */
async function getAllSettings() {
  const r = await chrome.storage.local.get(['apiKey', 'model', 'theme', 'watermark', 'cardCount']);
  const n = Number(r.cardCount);
  return {
    apiKey: r.apiKey || null,
    model: r.model || DEFAULT_MODEL,
    theme: r.theme || _cards_themes_js__WEBPACK_IMPORTED_MODULE_0__.DEFAULT_THEME,
    watermark: typeof r.watermark === 'string' ? r.watermark : DEFAULT_WATERMARK,
    cardCount: Number.isFinite(n) ? Math.max(CARD_COUNT_RANGE.min, Math.min(CARD_COUNT_RANGE.max, n)) : DEFAULT_CARD_COUNT
  };
}

/* ---------- Session 数据：popup → viewer 跨页传递 ---------- */
const SESSION_KEY = 'pendingViewerPayload';
async function setSessionPayload(payload) {
  // chrome.storage.session 是扩展运行时内存，关闭浏览器自动清空
  await chrome.storage.session.set({
    [SESSION_KEY]: payload
  });
}
async function getSessionPayload() {
  const r = await chrome.storage.session.get(SESSION_KEY);
  return r[SESSION_KEY] || null;
}
async function clearSessionPayload() {
  await chrome.storage.session.remove(SESSION_KEY);
}

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			var e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!******************************************!*\
  !*** ./src/background/service-worker.js ***!
  \******************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _utils_aiClient_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../utils/aiClient.js */ "./src/utils/aiClient.js");
/* harmony import */ var _utils_cardBuilder_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/cardBuilder.js */ "./src/utils/cardBuilder.js");
/* harmony import */ var _utils_storage_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../utils/storage.js */ "./src/utils/storage.js");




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
  const BLOCK_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'NAV', 'HEADER', 'FOOTER', 'ASIDE', 'FORM', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'CANVAS', 'SVG', 'AUDIO', 'VIDEO']);
  try {
    // ===== Step 1: 优先尝试已知选择器 =====
    const PRIMARY_SELECTORS = ['article[itemprop="articleBody"]', '[itemprop="articleBody"]', 'article .article-content', 'article .post-content', 'article', '[role="main"] article', 'main article', '[role="main"]', 'main', '.article-body', '.post-body', '.entry-content', '.post-content', '.article-content', '.content-body', '.rich-text', '.rich_media_content', '#article-content', '#main-content', '#content'];
    let articleEl = null;
    for (const sel of PRIMARY_SELECTORS) {
      const candidates = document.querySelectorAll(sel);
      // 选择文本最多的那个（针对页面有多个 article 的情况，如列表页）
      let best = null;
      let bestLen = 0;
      candidates.forEach(el => {
        const len = (el.innerText || el.textContent || '').trim().length;
        if (len > bestLen && len > 200) {
          bestLen = len;
          best = el;
        }
      });
      if (best) {
        articleEl = best;
        break;
      }
    }

    // ===== Step 2: 打分算法 fallback =====
    if (!articleEl) {
      articleEl = scoreContainers();
    }
    if (!articleEl) return {
      error: 'CONTENT_NOT_FOUND: 未找到文章内容区域'
    };

    // ===== Step 3: 克隆并清理噪音子节点 =====
    const cleaned = articleEl.cloneNode(true);
    pruneNoise(cleaned);

    // ===== Step 4: 提取纯文本 =====
    // 注意：cloneNode 后的元素不在渲染树中，innerText 不可用，必须自行按块级元素拼接
    const text = extractTextFromCleaned(cleaned);
    const cjkCount = (text.match(/[一-鿿぀-ヿ]/g) || []).length;
    const latinCount = text.split(/\s+/).filter(w => /[a-zA-Z]{2,}/.test(w)).length;
    if (cjkCount + latinCount < MIN_WORDS) {
      return {
        error: 'CONTENT_TOO_SHORT: 文章内容过短，无法生成卡片'
      };
    }
    const title = extractTitle();
    const result = {
      title,
      text: text.slice(0, MAX_CHARS),
      url: location.href
    };
    window.__rednoteExtractorResult = result;
    return result;
  } catch (err) {
    return {
      error: 'EXTRACT_ERROR: ' + err.message
    };
  }

  /* ---------- 打分算法 ---------- */
  function scoreContainers() {
    // 候选：包含足够多 <p> 的容器（div/section/article/main）
    const containers = document.querySelectorAll('div, section, article, main');
    let best = null;
    let bestScore = -Infinity;
    containers.forEach(el => {
      if (BLOCK_TAGS.has(el.tagName)) return;
      const idClass = (el.className || '') + ' ' + (el.id || '');

      // 直接子段落
      const ps = el.querySelectorAll(':scope > p, :scope > div > p');
      if (ps.length < 2) return; // 段落太少跳过

      const textLen = (el.textContent || '').trim().length;
      if (textLen < 200) return;

      // 链接文本占比（过高一般是导航/聚合页）
      let linkTextLen = 0;
      el.querySelectorAll('a').forEach(a => {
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
      if (avgPLen < 40) score -= 20;else if (avgPLen > 80) score += 10;

      // 4. 标签语义加分
      const tag = el.tagName;
      if (tag === 'ARTICLE') score += 30;else if (tag === 'MAIN') score += 20;else if (tag === 'SECTION') score += 10;

      // 5. 类名/ID 正向关键词
      if (POSITIVE_PATTERN.test(idClass)) score += 25;

      // 6. 噪音类名扣分
      if (NOISE_PATTERN.test(idClass)) score -= 50;

      // 7. 链接密度反向加权
      score -= linkDensity * 100;

      // 8. 列表/菜单嵌套扣分（<ul>/<ol> 多说明可能是导航）
      const lists = el.querySelectorAll(':scope > ul, :scope > ol');
      if (lists.length > 3) score -= 15;
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    });
    return best;
  }

  /* ---------- 清理噪音子节点 ---------- */
  function pruneNoise(root) {
    // 移除整体丢弃的标签
    BLOCK_TAGS.forEach(tag => {
      root.querySelectorAll(tag).forEach(el => el.remove());
    });

    // 移除符合噪音黑名单的子节点
    const allElements = root.querySelectorAll('*');
    const toRemove = [];
    allElements.forEach(el => {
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
    toRemove.forEach(el => {
      if (el.parentNode) el.parentNode.removeChild(el);
    });

    // 移除链接密度过高的子块（推荐/相关阅读列表）
    root.querySelectorAll('div, section, ul, ol').forEach(el => {
      const textLen = (el.textContent || '').trim().length;
      if (textLen < 50) return;
      let linkTextLen = 0;
      el.querySelectorAll('a').forEach(a => {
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
    const BLOCK_LEVEL = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TR', 'TD', 'TH', 'FIGURE', 'FIGCAPTION', 'BR']);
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
    return parts.join('').replace(/[ \t]+/g, ' ').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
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
  GET_SETTINGS: handleGetSettings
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
  const {
    tabId,
    model: msgModel,
    cardCount: msgCount
  } = message;

  // 1. 注入文章提取脚本
  let extractResult;
  try {
    const results = await chrome.scripting.executeScript({
      target: {
        tabId
      },
      func: pageArticleExtractor
    });
    extractResult = results?.[0]?.result;
  } catch (err) {
    return sendResponse({
      error: `INJECT_ERROR: 无法注入提取脚本 - ${err.message}`
    });
  }
  if (!extractResult) {
    return sendResponse({
      error: 'EXTRACT_ERROR: 未获取到提取结果'
    });
  }
  if (extractResult.error) {
    return sendResponse({
      error: extractResult.error
    });
  }

  // 2. 调用 AI 生成卡片 — 优先使用消息中的实时值
  let rawAIResponse;
  let useCount;
  try {
    const useModel = msgModel || (await (0,_utils_storage_js__WEBPACK_IMPORTED_MODULE_2__.getModel)());
    useCount = Number.isFinite(msgCount) ? msgCount : await (0,_utils_storage_js__WEBPACK_IMPORTED_MODULE_2__.getCardCount)();
    rawAIResponse = await (0,_utils_aiClient_js__WEBPACK_IMPORTED_MODULE_0__.generateCards)(extractResult.text, useModel, useCount);
  } catch (err) {
    return sendResponse({
      error: err.message
    });
  }

  // 3. 解析并校验
  let parsed;
  try {
    parsed = (0,_utils_cardBuilder_js__WEBPACK_IMPORTED_MODULE_1__.parseAIResponse)(rawAIResponse, useCount);
  } catch (err) {
    return sendResponse({
      error: err.message
    });
  }
  sendResponse({
    cards: parsed.cards,
    source: parsed.source
  });
}
async function handleSaveSettings(message, sendResponse) {
  try {
    const {
      apiKey,
      model,
      theme,
      watermark,
      cardCount
    } = message;
    if (apiKey !== undefined) await (0,_utils_storage_js__WEBPACK_IMPORTED_MODULE_2__.setApiKey)(apiKey);
    if (model !== undefined) await (0,_utils_storage_js__WEBPACK_IMPORTED_MODULE_2__.setModel)(model);
    if (theme !== undefined) await (0,_utils_storage_js__WEBPACK_IMPORTED_MODULE_2__.setTheme)(theme);
    if (watermark !== undefined) await (0,_utils_storage_js__WEBPACK_IMPORTED_MODULE_2__.setWatermark)(watermark);
    if (cardCount !== undefined) await (0,_utils_storage_js__WEBPACK_IMPORTED_MODULE_2__.setCardCount)(cardCount);
    sendResponse({
      ok: true
    });
  } catch (err) {
    sendResponse({
      error: err.message
    });
  }
}
async function handleGetSettings(_message, sendResponse) {
  try {
    const settings = await (0,_utils_storage_js__WEBPACK_IMPORTED_MODULE_2__.getAllSettings)();
    sendResponse({
      settings
    });
  } catch (err) {
    sendResponse({
      error: err.message
    });
  }
}
})();

/******/ })()
;
//# sourceMappingURL=background.js.map