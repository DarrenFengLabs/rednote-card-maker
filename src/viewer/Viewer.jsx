import { useState, useEffect, useCallback } from 'react';
import CardRenderer from '../cards/CardRenderer.jsx';
import ExportButton from '../popup/components/ExportButton.jsx';
import { THEMES, DEFAULT_THEME, isValidTheme } from '../cards/themes.js';
import { getSessionPayload, clearSessionPayload, setTheme as persistTheme } from '../utils/storage.js';

export default function Viewer() {
  const [payload, setPayload] = useState(null);
  const [theme, setThemeState] = useState(DEFAULT_THEME);
  const [error, setError] = useState('');
  const [modalIndex, setModalIndex] = useState(null);

  useEffect(() => {
    getSessionPayload().then((p) => {
      if (!p || !p.cards || p.cards.length === 0) {
        setError('未找到卡片数据，请回到插件弹窗重新生成');
        return;
      }
      setPayload(p);
      const t = isValidTheme(p.theme) ? p.theme : DEFAULT_THEME;
      setThemeState(t);
      document.documentElement.setAttribute('data-theme', t);
      clearSessionPayload();
    }).catch(() => setError('读取数据失败'));
  }, []);

  const handleThemeChange = (next) => {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
    persistTheme(next);
  };

  // 模态键盘交互
  const handleKey = useCallback((e) => {
    if (modalIndex === null || !payload) return;
    if (e.key === 'Escape') setModalIndex(null);
    if (e.key === 'ArrowLeft')  setModalIndex((modalIndex - 1 + payload.cards.length) % payload.cards.length);
    if (e.key === 'ArrowRight') setModalIndex((modalIndex + 1) % payload.cards.length);
  }, [modalIndex, payload]);

  useEffect(() => {
    if (modalIndex !== null) {
      window.addEventListener('keydown', handleKey);
      return () => window.removeEventListener('keydown', handleKey);
    }
  }, [modalIndex, handleKey]);

  if (error) {
    return (
      <div className="viewer-empty">
        <div className="viewer-empty-icon">✦</div>
        <h2>{error}</h2>
        <button className="viewer-empty-btn" onClick={() => window.close()}>关闭</button>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="viewer-empty">
        <div className="viewer-loading-spinner" />
        <p className="viewer-loading-text">加载中...</p>
      </div>
    );
  }

  const { cards, source, watermark } = payload;

  return (
    <div className="viewer-root" data-theme={theme}>

      <header className="viewer-toolbar">
        <div className="viewer-brand">
          <span className="viewer-brand-mark">✦</span>
          <div className="viewer-brand-text">
            <span className="viewer-brand-title">
              卡片预览
              <span className="viewer-brand-beta">BETA</span>
            </span>
            <span className="viewer-brand-sub">{cards.length} 张 · {source || '未知来源'}</span>
          </div>
        </div>

        <div className="viewer-toolbar-right">
          <div className="viewer-theme-pills">
            {THEMES.map((t) => (
              <button
                key={t.id}
                className={`viewer-theme-pill${theme === t.id ? ' active' : ''}`}
                onClick={() => handleThemeChange(t.id)}
                title={`${t.label} — ${t.description}`}
                style={{ '--pill-bg': t.thumbBg, '--pill-accent': t.thumbAccent }}
              >
                <span className="viewer-theme-pill-dot" />
                <span className="viewer-theme-pill-name">{t.label}</span>
              </button>
            ))}
          </div>

          <ExportButton
            cards={cards}
            theme={theme}
            source={source}
            watermark={watermark}
          />
        </div>
      </header>

      {/* 卡片画廊：响应式网格 */}
      <main className="viewer-gallery">
        {cards.map((card, i) => (
          <div key={card.index} className="viewer-card-wrap">
            <div className="viewer-card-label">{String(card.index).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}</div>
            <div
              className="viewer-card-frame"
              onClick={() => setModalIndex(i)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setModalIndex(i)}
              aria-label={`放大查看第 ${card.index} 张卡片`}
            >
              <div className="viewer-card-scaler">
                <CardRenderer
                  card={card}
                  theme={theme}
                  totalCards={cards.length}
                  source={source}
                  watermark={watermark}
                />
              </div>
            </div>
          </div>
        ))}

        <div className="viewer-footer-note">
          点击任意卡片放大查看 · 顶部工具栏可切换风格或导出 PNG
        </div>
      </main>

      {/* 放大模态 */}
      {modalIndex !== null && (
        <div className="viewer-modal-mask" onClick={() => setModalIndex(null)}>
          <div className="viewer-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="viewer-modal-card-frame">
              <CardRenderer
                card={cards[modalIndex]}
                theme={theme}
                totalCards={cards.length}
                source={source}
                watermark={watermark}
              />
            </div>
            <div className="viewer-modal-toolbar">
              <button
                className="viewer-modal-nav"
                onClick={() => setModalIndex((modalIndex - 1 + cards.length) % cards.length)}
                disabled={cards.length <= 1}
                aria-label="上一张"
              >‹</button>
              <span className="viewer-modal-counter">{modalIndex + 1} / {cards.length}</span>
              <button
                className="viewer-modal-nav"
                onClick={() => setModalIndex((modalIndex + 1) % cards.length)}
                disabled={cards.length <= 1}
                aria-label="下一张"
              >›</button>
            </div>
          </div>
          <button className="viewer-modal-close" onClick={() => setModalIndex(null)} aria-label="关闭">✕</button>
        </div>
      )}
    </div>
  );
}
