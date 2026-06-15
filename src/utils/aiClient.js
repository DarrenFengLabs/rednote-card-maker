import { getApiKey } from './storage.js';
import { MOTIF_IDS } from '../cards/motifs.js';

const API_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

function buildSystemPrompt(cardCount) {
  const motifList = MOTIF_IDS.map((m) => `"${m}"`).join('、');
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
export async function generateCards(articleText, model, cardCount = 3) {
  const apiKey = await getApiKey();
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
        'X-Title': 'RedNote Card Maker',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 4096,
      }),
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
