import { THEMES } from '../../cards/themes.js';

/**
 * 风格选择器。
 * 5 个圆形缩略色卡横排，点击切换主题。
 * 每个缩略图由两个色块组成：背景色 + accent 色，下面带标签。
 */
export default function ThemeSelector({ currentTheme, onChange }) {
  return (
    <div className="theme-selector">
      <div className="theme-selector-header">
        <span className="theme-selector-title">视觉风格</span>
        <span className="theme-selector-hint">
          {THEMES.find((t) => t.id === currentTheme)?.label}
        </span>
      </div>
      <div className="theme-selector-grid">
        {THEMES.map((t) => (
          <button
            key={t.id}
            className={`theme-chip${currentTheme === t.id ? ' active' : ''}`}
            onClick={() => onChange(t.id)}
            aria-label={`切换到${t.label}风格`}
            aria-pressed={currentTheme === t.id}
            title={`${t.label} — ${t.description}`}
          >
            <div
              className="theme-chip-swatch"
              style={{
                background: t.thumbBg,
                borderColor: currentTheme === t.id ? t.thumbAccent : 'transparent',
              }}
            >
              <div
                className="theme-chip-accent"
                style={{ background: t.thumbAccent }}
              />
              <div
                className="theme-chip-line"
                style={{ background: t.thumbText, opacity: 0.5 }}
              />
              <div
                className="theme-chip-line2"
                style={{ background: t.thumbText, opacity: 0.25 }}
              />
            </div>
            <span className="theme-chip-name">{t.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
