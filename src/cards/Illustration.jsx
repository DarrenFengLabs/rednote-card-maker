/**
 * 抽象 SVG 插画组件。
 *
 * 设计理念：每张卡片右上角嵌入一个抽象几何插画，呼应内容语义。
 * 所有插画使用 currentColor + var(--color-accent)，自动适配主题。
 * 风格统一为：扁平 + 线条 + 圆形 + 几何，借鉴 Stripe/Linear/Vercel illustration 风格。
 */
import { isValidMotif, getDefaultMotif } from './motifs.js';

export { getDefaultMotif };

const MOTIFS = {
  // 增长 / 趋势
  growth: (
    <>
      <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="1" opacity="0.15" fill="none" />
      <path d="M 20 70 L 35 55 L 50 60 L 65 35 L 82 28" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="70" r="3" fill="var(--color-accent)" />
      <circle cx="35" cy="55" r="3" fill="var(--color-accent)" opacity="0.7" />
      <circle cx="50" cy="60" r="3" fill="var(--color-accent)" opacity="0.7" />
      <circle cx="65" cy="35" r="3" fill="var(--color-accent)" opacity="0.7" />
      <circle cx="82" cy="28" r="4" fill="var(--color-accent)" />
      <path d="M 78 28 L 82 24 L 86 28" stroke="var(--color-accent)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  // 数据 / 图表
  data: (
    <>
      <rect x="15" y="15" width="70" height="70" rx="6" stroke="currentColor" strokeWidth="1" opacity="0.15" fill="none" />
      <rect x="25" y="55" width="8" height="22" rx="2" fill="var(--color-accent)" opacity="0.3" />
      <rect x="38" y="42" width="8" height="35" rx="2" fill="var(--color-accent)" opacity="0.55" />
      <rect x="51" y="28" width="8" height="49" rx="2" fill="var(--color-accent)" opacity="0.8" />
      <rect x="64" y="38" width="8" height="39" rx="2" fill="var(--color-accent)" />
    </>
  ),

  // 平衡 / 对比
  balance: (
    <>
      <circle cx="32" cy="50" r="20" stroke="var(--color-accent)" strokeWidth="2" fill="none" />
      <circle cx="68" cy="50" r="20" fill="var(--color-accent)" opacity="0.85" />
      <circle cx="50" cy="50" r="6" fill="currentColor" opacity="0.5" />
    </>
  ),

  // 网络 / 连接
  network: (
    <>
      <line x1="20" y1="30" x2="50" y2="50" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <line x1="50" y1="50" x2="80" y2="30" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <line x1="20" y1="30" x2="80" y2="30" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <line x1="50" y1="50" x2="30" y2="78" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <line x1="50" y1="50" x2="72" y2="78" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <circle cx="20" cy="30" r="5" fill="var(--color-accent)" opacity="0.5" />
      <circle cx="80" cy="30" r="5" fill="var(--color-accent)" opacity="0.5" />
      <circle cx="30" cy="78" r="5" fill="var(--color-accent)" opacity="0.5" />
      <circle cx="72" cy="78" r="5" fill="var(--color-accent)" opacity="0.5" />
      <circle cx="50" cy="50" r="8" fill="var(--color-accent)" />
    </>
  ),

  // 灵感 / 火花
  spark: (
    <>
      <path d="M 50 15 L 53 47 L 85 50 L 53 53 L 50 85 L 47 53 L 15 50 L 47 47 Z" fill="var(--color-accent)" opacity="0.85" />
      <circle cx="50" cy="50" r="4" fill="currentColor" opacity="0.4" />
      <circle cx="22" cy="22" r="2" fill="var(--color-accent)" opacity="0.6" />
      <circle cx="78" cy="22" r="2" fill="var(--color-accent)" opacity="0.6" />
      <circle cx="22" cy="78" r="2" fill="var(--color-accent)" opacity="0.6" />
      <circle cx="78" cy="78" r="2" fill="var(--color-accent)" opacity="0.6" />
    </>
  ),

  // 路径 / 流程
  path: (
    <>
      <path d="M 15 25 Q 35 25 35 50 Q 35 75 55 75 Q 75 75 75 50 Q 75 25 85 25" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeDasharray="0,0" />
      <circle cx="15" cy="25" r="5" fill="var(--color-accent)" />
      <circle cx="85" cy="25" r="5" fill="var(--color-accent)" opacity="0.6" />
      <path d="M 81 25 L 85 21 L 89 25" stroke="var(--color-accent)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
    </>
  ),

  // 层级 / 结构
  layers: (
    <>
      <rect x="20" y="22" width="60" height="14" rx="3" fill="var(--color-accent)" opacity="0.3" />
      <rect x="15" y="43" width="70" height="14" rx="3" fill="var(--color-accent)" opacity="0.6" />
      <rect x="25" y="64" width="50" height="14" rx="3" fill="var(--color-accent)" />
    </>
  ),

  // 波动 / 节奏
  wave: (
    <>
      <path d="M 10 50 Q 25 30 40 50 T 70 50 T 95 50" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.4" />
      <path d="M 10 55 Q 25 35 40 55 T 70 55 T 95 55" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M 10 60 Q 25 40 40 60 T 70 60 T 95 60" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),

  // 时间 / 演进
  time: (
    <>
      <circle cx="50" cy="50" r="32" stroke="var(--color-accent)" strokeWidth="2" fill="none" />
      <circle cx="50" cy="50" r="32" stroke="var(--color-accent)" strokeWidth="3" fill="none" strokeDasharray="60 200" strokeLinecap="round" />
      <line x1="50" y1="50" x2="50" y2="28" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="50" y1="50" x2="68" y2="50" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      <circle cx="50" cy="50" r="3" fill="var(--color-accent)" />
    </>
  ),

  // 目标 / 聚焦
  target: (
    <>
      <circle cx="50" cy="50" r="36" stroke="currentColor" strokeWidth="1" opacity="0.2" fill="none" />
      <circle cx="50" cy="50" r="26" stroke="var(--color-accent)" strokeWidth="1.5" fill="none" opacity="0.5" />
      <circle cx="50" cy="50" r="16" stroke="var(--color-accent)" strokeWidth="2" fill="none" opacity="0.8" />
      <circle cx="50" cy="50" r="6" fill="var(--color-accent)" />
      <line x1="50" y1="14" x2="50" y2="22" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
      <line x1="50" y1="78" x2="50" y2="86" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
      <line x1="14" y1="50" x2="22" y2="50" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
      <line x1="78" y1="50" x2="86" y2="50" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
    </>
  ),

  // 方向 / 决策（罗盘）
  compass: (
    <>
      <circle cx="50" cy="50" r="36" stroke="currentColor" strokeWidth="1" opacity="0.2" fill="none" />
      <circle cx="50" cy="50" r="36" stroke="var(--color-accent)" strokeWidth="1.5" fill="none" opacity="0.5" strokeDasharray="3 4" />
      <path d="M 50 18 L 56 50 L 50 56 L 44 50 Z" fill="var(--color-accent)" />
      <path d="M 50 82 L 56 50 L 50 44 L 44 50 Z" fill="var(--color-accent)" opacity="0.3" />
      <circle cx="50" cy="50" r="4" fill="currentColor" opacity="0.6" />
      <circle cx="50" cy="14" r="2" fill="var(--color-accent)" />
    </>
  ),

  // 绽放 / 突破
  bloom: (
    <>
      <circle cx="50" cy="50" r="8" fill="var(--color-accent)" />
      <ellipse cx="50" cy="22" rx="6" ry="14" fill="var(--color-accent)" opacity="0.7" />
      <ellipse cx="50" cy="78" rx="6" ry="14" fill="var(--color-accent)" opacity="0.7" />
      <ellipse cx="22" cy="50" rx="14" ry="6" fill="var(--color-accent)" opacity="0.5" />
      <ellipse cx="78" cy="50" rx="14" ry="6" fill="var(--color-accent)" opacity="0.5" />
      <ellipse cx="30" cy="30" rx="10" ry="5" fill="var(--color-accent)" opacity="0.4" transform="rotate(-45 30 30)" />
      <ellipse cx="70" cy="30" rx="10" ry="5" fill="var(--color-accent)" opacity="0.4" transform="rotate(45 70 30)" />
      <ellipse cx="30" cy="70" rx="10" ry="5" fill="var(--color-accent)" opacity="0.4" transform="rotate(45 30 70)" />
      <ellipse cx="70" cy="70" rx="10" ry="5" fill="var(--color-accent)" opacity="0.4" transform="rotate(-45 70 70)" />
    </>
  ),

  // 跨越 / 衔接
  bridge: (
    <>
      <circle cx="22" cy="62" r="10" stroke="var(--color-accent)" strokeWidth="2" fill="none" />
      <circle cx="78" cy="62" r="10" fill="var(--color-accent)" opacity="0.85" />
      <path d="M 22 52 Q 50 18 78 52" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <line x1="22" y1="74" x2="78" y2="74" stroke="currentColor" strokeWidth="1" opacity="0.25" />
      <circle cx="50" cy="32" r="3" fill="var(--color-accent)" />
    </>
  ),

  // 价值 / 精炼（晶体）
  crystal: (
    <>
      <path d="M 50 16 L 78 32 L 78 64 L 50 84 L 22 64 L 22 32 Z" fill="var(--color-accent)" opacity="0.18" stroke="var(--color-accent)" strokeWidth="1.5" />
      <path d="M 50 16 L 50 84" stroke="var(--color-accent)" strokeWidth="1.2" opacity="0.55" />
      <path d="M 22 32 L 78 64" stroke="var(--color-accent)" strokeWidth="1.2" opacity="0.55" />
      <path d="M 78 32 L 22 64" stroke="var(--color-accent)" strokeWidth="1.2" opacity="0.55" />
      <circle cx="50" cy="48" r="6" fill="var(--color-accent)" />
    </>
  ),

  // 信号 / 心跳
  pulse: (
    <>
      <line x1="10" y1="50" x2="28" y2="50" stroke="currentColor" strokeWidth="1.5" opacity="0.35" strokeLinecap="round" />
      <path d="M 28 50 L 36 50 L 42 28 L 50 72 L 58 36 L 64 50 L 72 50" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <line x1="72" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="1.5" opacity="0.35" strokeLinecap="round" />
      <circle cx="50" cy="72" r="3.5" fill="var(--color-accent)" />
    </>
  ),

  // 默认 / 抽象
  abstract: (
    <>
      <circle cx="35" cy="35" r="22" stroke="var(--color-accent)" strokeWidth="2" fill="none" opacity="0.6" />
      <circle cx="62" cy="62" r="20" fill="var(--color-accent)" opacity="0.85" />
      <circle cx="62" cy="62" r="6" fill="currentColor" opacity="0.4" />
    </>
  ),
};

export default function Illustration({ motif, size = 100 }) {
  const key = isValidMotif(motif) ? motif : 'abstract';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', color: 'currentColor' }}
      aria-hidden="true"
    >
      {MOTIFS[key]}
    </svg>
  );
}
