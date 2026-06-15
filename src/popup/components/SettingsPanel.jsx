import { useState } from 'react';

const MODEL_PRESETS = [
  { group: '推荐', items: [
    { id: 'anthropic/claude-sonnet-4-5', label: 'Claude Sonnet 4.5（推荐）' },
    { id: 'anthropic/claude-opus-4-7', label: 'Claude Opus 4.7（旗舰）' },
  ]},
  { group: '性价比', items: [
    { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
    { id: 'deepseek/deepseek-chat', label: 'DeepSeek Chat' },
  ]},
  { group: '极速响应', items: [
    { id: 'google/gemini-flash-1.5', label: 'Gemini Flash 1.5' },
    { id: 'google/gemini-2.0-flash-exp:free', label: 'Gemini 2.0 Flash（免费）' },
  ]},
  { group: '强能力', items: [
    { id: 'openai/gpt-4o', label: 'GPT-4o' },
    { id: 'anthropic/claude-3-5-sonnet', label: 'Claude 3.5 Sonnet' },
  ]},
  { group: '开源', items: [
    { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B' },
  ]},
];

const CUSTOM_MODEL_VALUE = '__custom__';
const CARD_COUNT_MIN = 2;
const CARD_COUNT_MAX = 9;

export function isPresetModel(id) {
  return MODEL_PRESETS.some((g) => g.items.some((m) => m.id === id));
}

export { CUSTOM_MODEL_VALUE };

/**
 * 受控式设置面板。
 * 不再持有任何业务 state — 数值与变更回调全部由 App 管。
 * 字段 onChange 实时上报 App；apiKey 失焦时由 App 决定何时落盘。
 *
 * Props:
 *  - values: { apiKey, model, customModel, cardCount, watermark }
 *  - apiKeyConfigured: boolean  // 是否已有持久化的 key
 *  - onChange: (field, value) => void
 *  - onApiKeyBlur?: () => void  // 失焦回调，App 用来决定持久化时机
 */
export default function SettingsPanel({ values, apiKeyConfigured, onChange, onApiKeyBlur }) {
  const { apiKey, model, customModel, cardCount, watermark } = values;
  const [keyFocused, setKeyFocused] = useState(false);

  const handleStepperChange = (delta) => {
    const next = Math.max(CARD_COUNT_MIN, Math.min(CARD_COUNT_MAX, cardCount + delta));
    if (next !== cardCount) onChange('cardCount', next);
  };

  // 失焦时如果不在输入态，把已配置 key 显示为掩码占位（仅占位文本，不在 input 实值中）
  const placeholder = !keyFocused && apiKeyConfigured && !apiKey
    ? '已配置（输入新值可替换）'
    : '输入 OpenRouter API Key';

  return (
    <section className="settings-flat">

      <div className="settings-flat-head">
        <span className="settings-flat-title">配置</span>
        {apiKeyConfigured && <span className="settings-flat-tag">Key 已配置</span>}
      </div>

      {/* API Key */}
      <div className="field-row">
        <label className="field-label" htmlFor="api-key">OpenRouter API Key</label>
        <input
          id="api-key"
          type="password"
          className="input"
          placeholder={placeholder}
          value={apiKey}
          onFocus={() => setKeyFocused(true)}
          onBlur={() => { setKeyFocused(false); onApiKeyBlur?.(); }}
          onChange={(e) => onChange('apiKey', e.target.value)}
          autoComplete="off"
        />
      </div>

      {/* 模型 */}
      <div className="field-row">
        <label className="field-label" htmlFor="model-select">AI 模型</label>
        <select
          id="model-select"
          className="select"
          value={model}
          onChange={(e) => onChange('model', e.target.value)}
        >
          {MODEL_PRESETS.map((g) => (
            <optgroup key={g.group} label={g.group}>
              {g.items.map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </optgroup>
          ))}
          <option value={CUSTOM_MODEL_VALUE}>自定义 model ID...</option>
        </select>
        {model === CUSTOM_MODEL_VALUE && (
          <input
            className="input"
            placeholder="例如 anthropic/claude-opus-4-7"
            value={customModel}
            onChange={(e) => onChange('customModel', e.target.value)}
            style={{ marginTop: 6 }}
          />
        )}
      </div>

      {/* 卡片数量 — 数字拨轮 */}
      <div className="field-row field-row-inline">
        <label className="field-label">卡片数量</label>
        <div className="stepper" role="spinbutton" aria-valuenow={cardCount} aria-valuemin={CARD_COUNT_MIN} aria-valuemax={CARD_COUNT_MAX}>
          <button
            type="button"
            className="stepper-btn"
            onClick={() => handleStepperChange(-1)}
            disabled={cardCount <= CARD_COUNT_MIN}
            aria-label="减少"
          >−</button>
          <span className="stepper-value">{cardCount}</span>
          <button
            type="button"
            className="stepper-btn"
            onClick={() => handleStepperChange(1)}
            disabled={cardCount >= CARD_COUNT_MAX}
            aria-label="增加"
          >+</button>
          <span className="stepper-hint">/ 最多 {CARD_COUNT_MAX}</span>
        </div>
      </div>

      {/* 水印 */}
      <div className="field-row">
        <label className="field-label" htmlFor="watermark-input">
          右下角水印 <span className="field-hint">最多 24 字</span>
        </label>
        <input
          id="watermark-input"
          type="text"
          className="input"
          placeholder="✦ AI Generated"
          value={watermark}
          maxLength={24}
          onChange={(e) => onChange('watermark', e.target.value)}
        />
      </div>
    </section>
  );
}
