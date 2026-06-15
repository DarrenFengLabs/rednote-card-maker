import './card.css';
import ChartRenderer from './ChartRenderer.jsx';
import Illustration, { getDefaultMotif } from './Illustration.jsx';

// 哪些主题用分数式序列指示器（其它用点行式）
const FRACTION_THEMES = new Set(['obsidian', 'sunset']);

export default function CardRenderer({ card, theme, totalCards, source, watermark }) {
  if (!card) return null;

  const motif = card.motif || getDefaultMotif(card.index);
  const progressPct = `${(card.index / totalCards) * 100}%`;

  // 防内容溢出：bullets + chart + summary 同时存在时上限 3 条
  const maxBullets = (card.chart && card.summary) ? 3 : 4;
  const bullets = (card.bullets || []).slice(0, maxBullets);

  return (
    <div className="card-root" data-theme={theme} style={{ width: 540, height: 720 }}>
      {/* 主题装饰层 */}
      <div className="card-decor" />

      {/* 大号背景数字 */}
      <div className="card-bg-number">{String(card.index).padStart(2, '0')}</div>

      {/* 进度条 */}
      <div className="progress-track">
        <div className="progress-fill" style={{ width: progressPct }} />
      </div>

      {/* 顶部栏 */}
      <div className="card-top-bar">
        <SeriesIndicator index={card.index} total={totalCards} theme={theme} />
        {source && <span className="card-source-tag">{source}</span>}
      </div>

      <div className="card-inner">
        {/* 徽章 + 插画同行 */}
        <div className="card-header-row">
          <span className="card-badge">{card.badge}</span>
          <div className="card-illustration">
            <Illustration motif={motif} size={64} />
          </div>
        </div>

        {/* 标题 */}
        <h2 className="card-title">
          <TitleWithHighlight title={card.title} highlight={card.titleHighlight} />
        </h2>

        <hr className="card-divider" />

        {/* 要点区：可被压缩，超长自动裁剪，绝不挤出后续 chart/summary */}
        <div className="bullet-list">
          {bullets.map((bullet, i) => (
            <BulletRow
              key={i}
              bullet={bullet}
              theme={theme}
              orderIndex={i + 1}
            />
          ))}
        </div>

        {/* 图表 */}
        {card.chart && (
          <div className="chart-zone">
            {card.chart.title && <div className="chart-header">{card.chart.title}</div>}
            <ChartRenderer chart={card.chart} theme={theme} />
          </div>
        )}

        {/* 金句 */}
        {card.summary && (
          <div className="card-summary">
            <div className="card-summary-label">核心洞察 · INSIGHT</div>
            <div className="card-summary-text">{card.summary}</div>
          </div>
        )}
      </div>

      {/* 底部栏 */}
      <div className="card-bottom-bar">
        <span className="card-bottom-label">RedNote Card</span>
        <span className="card-bottom-mark">{watermark || '✦ AI Generated'}</span>
      </div>
    </div>
  );
}

/* ---------- 序列指示器 ---------- */
function SeriesIndicator({ index, total, theme }) {
  if (FRACTION_THEMES.has(theme)) {
    return (
      <div className="series-fraction">
        <span className="series-current">{String(index).padStart(2, '0')}</span>
        <span className="series-sep"> / </span>
        <span className="series-total">{String(total).padStart(2, '0')}</span>
      </div>
    );
  }
  return (
    <div className="series-dots">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={`dot${i + 1 === index ? ' active' : ''}`} />
      ))}
    </div>
  );
}

/* ---------- 带高亮的标题 ---------- */
function TitleWithHighlight({ title, highlight }) {
  if (!highlight || !title.includes(highlight)) return <>{title}</>;

  const idx = title.indexOf(highlight);
  return (
    <>
      {title.slice(0, idx)}
      <span className="title-highlight">{highlight}</span>
      {title.slice(idx + highlight.length)}
    </>
  );
}

/* ---------- 要点行 ---------- */
function BulletRow({ bullet, theme, orderIndex }) {
  const mark = theme === 'sunset'
    ? <span className="bullet-mark">{String(orderIndex).padStart(2, '0')}</span>
    : <span className="bullet-mark">{theme === 'obsidian' ? (bullet.icon || '·') : ''}</span>;

  return (
    <div className="bullet-row">
      {mark}
      <div className="bullet-text">{bullet.text}</div>
    </div>
  );
}
