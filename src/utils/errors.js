/**
 * 错误码 → 用户友好提示的映射。
 * 后端抛出的错误形如 "ERROR_CODE: detail"，前端按前缀匹配。
 */
const FRIENDLY_MAP = {
  NO_API_KEY: '请先在设置中填写 OpenRouter API Key',
  CONTENT_TOO_SHORT: '当前页面内容过短，无法生成卡片',
  CONTENT_NOT_FOUND: '未能提取到文章内容，请确保当前页面为文章页',
  INJECT_ERROR: '无法访问当前页面，请刷新后重试',
  EXTRACT_ERROR: '文章提取失败，请尝试刷新页面',
  NO_TAB: '无法获取当前标签页',
  API_ERROR: 'AI 服务请求失败，请检查 API Key 或稍后重试',
};

export function formatError(raw) {
  if (typeof raw !== 'string') return '未知错误';
  for (const [key, msg] of Object.entries(FRIENDLY_MAP)) {
    if (raw.includes(key)) return msg;
  }
  if (raw.includes('PARSE_ERROR')) return raw.replace('PARSE_ERROR: ', '');
  return raw;
}
