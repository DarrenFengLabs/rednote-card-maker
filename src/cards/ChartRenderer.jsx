import { useMemo } from 'react';

const CHART_FONT = "'Noto Sans SC', sans-serif";
const MAX_BAR_ITEMS = 6;
const MAX_PIE_SEGMENTS = 5;

/**
 * 纯内联 SVG 图表组件。
 * html2canvas 可靠捕获 SVG，不依赖任何外部图表库。
 * SVG text 必须显式指定 font-family，html2canvas 不继承 CSS font-family。
 */
export default function ChartRenderer({ chart, theme }) {
  if (!chart || !chart.data || chart.data.length === 0) return null;

  const colors = getColors(theme);

  if (chart.type === 'bar') {
    return <BarChart chart={chart} colors={colors} />;
  }
  if (chart.type === 'pie' || chart.type === 'donut') {
    return <DonutChart chart={chart} colors={colors} isDonut={chart.type === 'donut'} />;
  }
  return null;
}

/* ---------- 水平条形图 ---------- */
function BarChart({ chart, colors }) {
  const data = chart.data.slice(0, MAX_BAR_ITEMS);
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  const BAR_H = 14;
  const GAP = 10;
  const LABEL_W = 80;
  const BAR_AREA_W = 300;
  const SVG_W = LABEL_W + BAR_AREA_W + 40;
  const SVG_H = data.length * (BAR_H + GAP) + 4;

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      width="100%"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {data.map((item, i) => {
        const y = i * (BAR_H + GAP);
        const barW = Math.max(4, (item.value / maxVal) * BAR_AREA_W);
        const color = colors[i % colors.length];

        return (
          <g key={i} transform={`translate(0, ${y})`}>
            {/* 标签 */}
            <text
              x={LABEL_W - 6}
              y={BAR_H / 2 + 4}
              textAnchor="end"
              fontSize="10"
              fill={colors[0]}
              fontFamily={CHART_FONT}
              fontWeight="400"
            >
              {truncateLabel(item.label, 7)}
            </text>
            {/* 背景轨道 */}
            <rect
              x={LABEL_W}
              y={0}
              width={BAR_AREA_W}
              height={BAR_H}
              rx={BAR_H / 2}
              fill="rgba(128,128,128,0.08)"
            />
            {/* 数值条 */}
            <rect
              x={LABEL_W}
              y={0}
              width={barW}
              height={BAR_H}
              rx={BAR_H / 2}
              fill={color}
              opacity="0.85"
            />
            {/* 数值标签 */}
            <text
              x={LABEL_W + barW + 5}
              y={BAR_H / 2 + 4}
              fontSize="10"
              fill={colors[0]}
              fontFamily={CHART_FONT}
              fontWeight="600"
            >
              {item.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- 甜甜圈 / 饼图 ---------- */
function DonutChart({ chart, colors, isDonut }) {
  const data = chart.data.slice(0, MAX_PIE_SEGMENTS);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;

  const CX = 55;
  const CY = 55;
  const R = 46;
  const INNER_R = isDonut ? R * 0.55 : 0;
  const SVG_W = 260;
  const SVG_H = 115;

  const slices = useMemo(() => buildSlices(data, total, CX, CY, R, INNER_R), [
    data, total,
  ]);

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      width="100%"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {slices.map((s, i) => (
        <path
          key={i}
          d={s.d}
          fill={colors[i % colors.length]}
          opacity="0.85"
          stroke="none"
        />
      ))}

      {/* 图例 */}
      {data.map((item, i) => {
        const legendX = 125 + (i % 2) * 65;
        const legendY = 16 + Math.floor(i / 2) * 22;
        return (
          <g key={i} transform={`translate(${legendX}, ${legendY})`}>
            <rect width="8" height="8" rx="2" fill={colors[i % colors.length]} opacity="0.85" />
            <text
              x="12"
              y="8"
              fontSize="10"
              fill={colors[0]}
              fontFamily={CHART_FONT}
              fontWeight="400"
            >
              {truncateLabel(item.label, 5)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- 工具函数 ---------- */

function buildSlices(data, total, cx, cy, r, innerR) {
  let startAngle = -Math.PI / 2;
  return data.map((item) => {
    const ratio = item.value / total;
    const angle = ratio * 2 * Math.PI;
    const endAngle = startAngle + angle;
    const d = describeSlice(cx, cy, r, innerR, startAngle, endAngle);
    startAngle = endAngle;
    return { d };
  });
}

function describeSlice(cx, cy, r, innerR, startAngle, endAngle) {
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

  if (innerR > 0) {
    const ix1 = cx + innerR * Math.cos(endAngle);
    const iy1 = cy + innerR * Math.sin(endAngle);
    const ix2 = cx + innerR * Math.cos(startAngle);
    const iy2 = cy + innerR * Math.sin(startAngle);
    return [
      `M ${x1} ${y1}`,
      `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix1} ${iy1}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2}`,
      'Z',
    ].join(' ');
  }

  return [
    `M ${cx} ${cy}`,
    `L ${x1} ${y1}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
    'Z',
  ].join(' ');
}

function getColors(theme) {
  if (theme === 'obsidian') {
    return ['#A09AFF', '#7C6FFF', '#C4BFFF', '#3D3580', '#55556A'];
  }
  return ['#1A56E8', '#6B9FFF', '#B8CFFF', '#4070CC', '#9B9B94'];
}

function truncateLabel(str, max) {
  return str.length > max ? str.slice(0, max) + '…' : str;
}
