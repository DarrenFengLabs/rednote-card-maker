import { enforceChartBudget, validateChartData } from './chartDecision.js';
import { isValidMotif } from '../cards/motifs.js';

const MAX_BADGE_LEN = 10;
const MAX_TITLE_LEN = 30;
const MAX_BULLETS = 4;
const MIN_BULLETS = 1;

/**
 * 从 AI 返回的原始文本中解析并校验卡片数据。
 * 支持纯 JSON 字符串和 markdown code fence 包裹的 JSON。
 */
export function parseAIResponse(rawText, maxCount = 3) {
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

  const normalizedCards = parsed.cards.map((card, i) =>
    normalizeCard(card, i + 1)
  );

  const cards = enforceChartBudget(normalizedCards);
  const source = typeof parsed.source === 'string' ? parsed.source.trim() : '';

  return { cards, source };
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
    if (text[i] === '{') depth++;
    else if (text[i] === '}') {
      depth--;
      if (depth === 0) { end = i; break; }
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
    bullets = card.bullets
      .filter((b) => b && typeof b.text === 'string' && b.text.trim())
      .slice(0, MAX_BULLETS)
      .map((b) => ({
        icon: sanitizeIcon(b.icon),
        text: b.text.trim(),
      }));
  }
  if (bullets.length < MIN_BULLETS) {
    bullets = [{ icon: '→', text: title }];
  }

  // chart 校验
  let chart = null;
  if (card.chart && validateChartData(card.chart)) {
    chart = {
      type: card.chart.type,
      title: String(card.chart.title || '').trim(),
      data: card.chart.data.slice(0, 6).map((d) => ({
        label: String(d.label),
        value: Number(d.value),
      })),
    };
  }

  const summary = typeof card.summary === 'string' ? card.summary.trim().slice(0, 80) : '';

  // motif 校验：复用 Illustration.jsx 的枚举，避免重复维护
  const motif = isValidMotif(card.motif) ? card.motif : null;

  return { index, badge, title, titleHighlight, bullets, summary, motif, chart };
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
