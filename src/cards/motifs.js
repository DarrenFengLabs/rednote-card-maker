/**
 * 卡片插画 motif 枚举的单一来源。
 * 由 cardBuilder（service-worker 内）和 Illustration（popup 内）共同消费。
 * 此文件保持为纯 JS，不引入任何 React 依赖，确保可被 webworker bundle 安全引入。
 */

export const MOTIF_IDS = [
  'growth',   // 增长 / 趋势 / 提升
  'data',     // 数据 / 统计 / 量化
  'balance',  // 平衡 / 对比 / 权衡
  'network',  // 连接 / 协作 / 生态
  'spark',    // 灵感 / 创意 / 突破
  'path',     // 路径 / 流程 / 演进
  'layers',   // 层级 / 结构 / 体系
  'wave',     // 波动 / 节奏 / 周期
  'time',     // 时间 / 演化 / 长期
  'target',   // 目标 / 聚焦
  'compass',  // 方向 / 决策
  'bloom',    // 绽放 / 突破
  'bridge',   // 跨越 / 衔接
  'crystal',  // 价值 / 精炼
  'pulse',    // 信号 / 心跳
  'abstract', // 兜底通用
];

export function isValidMotif(motif) {
  return MOTIF_IDS.includes(motif);
}

export function getDefaultMotif(index) {
  // 当 AI 未指定时，按索引轮转一组高频 motif
  const fallback = ['spark', 'data', 'path'];
  return fallback[(index - 1) % fallback.length];
}
