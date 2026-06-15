import { useState, useEffect } from 'react';
import SettingsPanel, { CUSTOM_MODEL_VALUE, isPresetModel } from './components/SettingsPanel.jsx';
import ThemeSelector from './components/ThemeSelector.jsx';
import { DEFAULT_THEME, isValidTheme } from '../cards/themes.js';
import { setSessionPayload } from '../utils/storage.js';
import { formatError } from '../utils/errors.js';

const PHASE = {
  IDLE: 'idle',
  EXTRACTING: 'extracting',
  GENERATING: 'generating',
  DONE: 'done',
  ERROR: 'error',
};

const DEFAULT_WATERMARK = '✦ AI Generated';
const DEFAULT_MODEL = 'anthropic/claude-sonnet-4-5';

/**
 * App 持有所有 settings 的单一源（除 theme 由 ThemeSelector 直接持久化外）。
 * - apiKey：失焦自动写 storage（敏感凭证，必须持久化）
 * - model / cardCount / watermark：仅 popup 内存活，点击「生成」时随消息下发给 service-worker
 * 不再有「保存按钮」流程。
 */
export default function App() {
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [phase, setPhase] = useState(PHASE.IDLE);
  const [error, setError] = useState('');

  // —— 受控 settings：所有字段都住在这里 ——
  const [settings, setSettings] = useState({
    apiKey: '',          // 仅承载用户的本次输入；持久化的 key 不回显
    model: DEFAULT_MODEL,
    customModel: '',
    cardCount: 3,
    watermark: DEFAULT_WATERMARK,
  });
  const [apiKeyConfigured, setApiKeyConfigured] = useState(false);

  // 挂载：从 storage 拉一次，初始化非敏感字段；apiKey 仅以 "已配置" 标志体现
  useEffect(() => {
    chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (resp) => {
      if (!resp?.settings) {
        applyTheme(DEFAULT_THEME);
        return;
      }
      const s = resp.settings;

      const t = isValidTheme(s.theme) ? s.theme : DEFAULT_THEME;
      applyTheme(t);

      // 模型字段：判断是预设还是自定义
      let modelValue = DEFAULT_MODEL;
      let customModelValue = '';
      if (s.model) {
        if (isPresetModel(s.model)) modelValue = s.model;
        else { modelValue = CUSTOM_MODEL_VALUE; customModelValue = s.model; }
      }

      setSettings({
        apiKey: '',  // 不回显，仅由占位文字告知"已配置"
        model: modelValue,
        customModel: customModelValue,
        cardCount: typeof s.cardCount === 'number' ? s.cardCount : 3,
        watermark: typeof s.watermark === 'string' && s.watermark ? s.watermark : DEFAULT_WATERMARK,
      });
      setApiKeyConfigured(Boolean(s.apiKey));
    });
  }, []);

  function applyTheme(t) {
    setTheme(t);
    document.documentElement.setAttribute('data-theme', t);
  }

  const handleThemeChange = (next) => {
    applyTheme(next);
    chrome.runtime.sendMessage({ type: 'SAVE_SETTINGS', theme: next });
  };

  // SettingsPanel 字段变更回调
  const handleSettingsChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  // API Key 失焦时持久化（如果非空）
  const handleApiKeyBlur = () => {
    const k = settings.apiKey.trim();
    if (k) {
      chrome.runtime.sendMessage({ type: 'SAVE_SETTINGS', apiKey: k }, () => {
        setApiKeyConfigured(true);
      });
    }
  };

  const handleGenerate = async () => {
    setPhase(PHASE.EXTRACTING);
    setError('');

    // 解析当前会用到的模型 id（处理"自定义"分支）
    const finalModel = settings.model === CUSTOM_MODEL_VALUE
      ? (settings.customModel.trim() || DEFAULT_MODEL)
      : settings.model;

    // 若 apiKey 字段有未失焦的新值，立刻同步落盘后再生成
    if (settings.apiKey.trim()) {
      await new Promise((resolve) => {
        chrome.runtime.sendMessage(
          { type: 'SAVE_SETTINGS', apiKey: settings.apiKey.trim() },
          () => { setApiKeyConfigured(true); resolve(); }
        );
      });
    } else if (!apiKeyConfigured) {
      // 既没输入也没已存的 key
      setError('请先填写 OpenRouter API Key');
      setPhase(PHASE.ERROR);
      return;
    }

    let tabId;
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      tabId = tab?.id;
      if (!tabId) throw new Error('NO_TAB');
    } catch {
      setError('无法获取当前标签页');
      setPhase(PHASE.ERROR);
      return;
    }

    setPhase(PHASE.GENERATING);

    chrome.runtime.sendMessage(
      {
        type: 'EXTRACT_AND_GENERATE',
        tabId,
        // 实时下发本次生成所用的非敏感配置
        model: finalModel,
        cardCount: settings.cardCount,
        watermark: settings.watermark.trim() || DEFAULT_WATERMARK,
      },
      async (response) => {
        if (chrome.runtime.lastError) {
          setError(formatError(chrome.runtime.lastError.message || '通信错误'));
          setPhase(PHASE.ERROR);
          return;
        }
        if (response?.error) {
          setError(formatError(response.error));
          setPhase(PHASE.ERROR);
          return;
        }
        try {
          await setSessionPayload({
            cards: response.cards || [],
            source: response.source || '',
            theme,
            watermark: settings.watermark.trim() || DEFAULT_WATERMARK,
          });
          const viewerUrl = chrome.runtime.getURL('viewer/index.html');
          await chrome.tabs.create({ url: viewerUrl, active: true });
          setPhase(PHASE.DONE);
        } catch (e) {
          setError('打开预览页失败：' + e.message);
          setPhase(PHASE.ERROR);
        }
      }
    );
  };

  const isLoading = phase === PHASE.EXTRACTING || phase === PHASE.GENERATING;
  const isDone = phase === PHASE.DONE;
  const isError = phase === PHASE.ERROR;

  return (
    <div className="popup-root" data-theme={theme}>

      <header className="popup-header">
        <div className="popup-brand">
          <span className="brand-mark">✦</span>
          <div className="brand-text">
            <span className="brand-title">
              小红书卡片
              <span className="brand-beta">BETA</span>
            </span>
            <span className="brand-sub">RedNote · AI Card Maker</span>
          </div>
        </div>
        <div className="header-status" data-status={phase}>
          <span className="status-dot" />
          <span>{getStatusLabel(phase)}</span>
        </div>
      </header>

      <ThemeSelector currentTheme={theme} onChange={handleThemeChange} />

      <SettingsPanel
        values={settings}
        apiKeyConfigured={apiKeyConfigured}
        onChange={handleSettingsChange}
        onApiKeyBlur={handleApiKeyBlur}
      />

      {/* 主操作区 */}
      <div className="action-section">
        <button
          className={`action-btn${isLoading ? ' is-loading' : ''}${isDone ? ' is-done' : ''}${isError ? ' is-error' : ''}`}
          onClick={handleGenerate}
          disabled={isLoading}
        >
          {isLoading && <span className="action-btn-progress" aria-hidden="true" />}

          <span className="action-btn-content">
            {isLoading ? (
              <>
                <span className="action-btn-spinner" aria-hidden="true" />
                <span className="action-btn-label">
                  {phase === PHASE.EXTRACTING ? '提取文章中' : '生成卡片中'}
                </span>
                <span className="action-btn-sub">请稍候，约需 10-30 秒</span>
              </>
            ) : isDone ? (
              <>
                <span className="action-btn-icon">✓</span>
                <span className="action-btn-label">生成成功</span>
                <span className="action-btn-sub">已在新标签页打开 · 点击可再次生成</span>
              </>
            ) : isError ? (
              <>
                <span className="action-btn-icon">↻</span>
                <span className="action-btn-label">重新生成</span>
                <span className="action-btn-sub">上次失败，请重试</span>
              </>
            ) : (
              <>
                <span className="action-btn-icon">✦</span>
                <span className="action-btn-label">生成卡片</span>
                <span className="action-btn-sub">提取当前页文章并交给 AI</span>
              </>
            )}
          </span>
        </button>

        {isError && <p className="error-msg">{error}</p>}
      </div>

      <div className="popup-footer">
        <span>v1.1.0-beta · 生成后自动跳转新标签页</span>
      </div>
    </div>
  );
}

function getStatusLabel(phase) {
  switch (phase) {
    case PHASE.EXTRACTING: return '提取中';
    case PHASE.GENERATING: return '生成中';
    case PHASE.DONE: return '已打开';
    case PHASE.ERROR: return '出错';
    default: return '待命';
  }
}
