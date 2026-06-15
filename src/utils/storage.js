import { DEFAULT_THEME } from '../cards/themes.js';

const DEFAULT_MODEL = 'anthropic/claude-sonnet-4-5';
const DEFAULT_WATERMARK = '✦ AI Generated';
const DEFAULT_CARD_COUNT = 3;

export const CARD_COUNT_RANGE = { min: 2, max: 9 };

/* ---------- 单字段读写 ---------- */
export async function getApiKey() {
  const r = await chrome.storage.local.get('apiKey');
  return r.apiKey || null;
}
export async function setApiKey(key) {
  await chrome.storage.local.set({ apiKey: key });
}

export async function getModel() {
  const r = await chrome.storage.local.get('model');
  return r.model || DEFAULT_MODEL;
}
export async function setModel(model) {
  await chrome.storage.local.set({ model });
}

export async function getTheme() {
  const r = await chrome.storage.local.get('theme');
  return r.theme || DEFAULT_THEME;
}
export async function setTheme(theme) {
  await chrome.storage.local.set({ theme });
}

export async function getWatermark() {
  const r = await chrome.storage.local.get('watermark');
  return typeof r.watermark === 'string' ? r.watermark : DEFAULT_WATERMARK;
}
export async function setWatermark(watermark) {
  await chrome.storage.local.set({ watermark: String(watermark).slice(0, 24) });
}

export async function getCardCount() {
  const r = await chrome.storage.local.get('cardCount');
  const n = Number(r.cardCount);
  if (!Number.isFinite(n)) return DEFAULT_CARD_COUNT;
  return Math.max(CARD_COUNT_RANGE.min, Math.min(CARD_COUNT_RANGE.max, n));
}
export async function setCardCount(count) {
  const n = Math.max(CARD_COUNT_RANGE.min, Math.min(CARD_COUNT_RANGE.max, Number(count) || DEFAULT_CARD_COUNT));
  await chrome.storage.local.set({ cardCount: n });
}

/* ---------- 一次性读取全部设置 ---------- */
export async function getAllSettings() {
  const r = await chrome.storage.local.get([
    'apiKey', 'model', 'theme', 'watermark', 'cardCount',
  ]);
  const n = Number(r.cardCount);
  return {
    apiKey: r.apiKey || null,
    model: r.model || DEFAULT_MODEL,
    theme: r.theme || DEFAULT_THEME,
    watermark: typeof r.watermark === 'string' ? r.watermark : DEFAULT_WATERMARK,
    cardCount: Number.isFinite(n)
      ? Math.max(CARD_COUNT_RANGE.min, Math.min(CARD_COUNT_RANGE.max, n))
      : DEFAULT_CARD_COUNT,
  };
}

/* ---------- Session 数据：popup → viewer 跨页传递 ---------- */
const SESSION_KEY = 'pendingViewerPayload';

export async function setSessionPayload(payload) {
  // chrome.storage.session 是扩展运行时内存，关闭浏览器自动清空
  await chrome.storage.session.set({ [SESSION_KEY]: payload });
}

export async function getSessionPayload() {
  const r = await chrome.storage.session.get(SESSION_KEY);
  return r[SESSION_KEY] || null;
}

export async function clearSessionPayload() {
  await chrome.storage.session.remove(SESSION_KEY);
}
