/**
 * 主题元数据集中配置。
 * 每套风格包含：标识、显示名、描述、缩略图色、accent 色（用于 UI 选择器）。
 * 实际样式 CSS 变量由 card.css 的 [data-theme="..."] 块定义。
 */

export const THEMES = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    label: '深邃黑曜',
    description: '深色克制 · 电感紫',
    thumbBg: '#0F0F1A',
    thumbAccent: '#7C6FFF',
    thumbText: '#F0F0FA',
  },
  {
    id: 'ivory',
    name: 'Ivory',
    label: '象牙简报',
    description: '暖白权威 · 钴蓝',
    thumbBg: '#FAFAF7',
    thumbAccent: '#1A56E8',
    thumbText: '#111110',
  },
  {
    id: 'sakura',
    name: 'Sakura',
    label: '樱雪柔光',
    description: '少女文艺 · 樱粉',
    thumbBg: '#FFF5F7',
    thumbAccent: '#E84A7A',
    thumbText: '#3D2A30',
  },
  {
    id: 'forest',
    name: 'Forest',
    label: '雾林手记',
    description: '自然静谧 · 苔绿',
    thumbBg: '#F2F3EE',
    thumbAccent: '#3D6B4A',
    thumbText: '#1A2620',
  },
  {
    id: 'sunset',
    name: 'Sunset',
    label: '落日杂志',
    description: '复古杂志 · 暖橙',
    thumbBg: '#FAF0E4',
    thumbAccent: '#E8722C',
    thumbText: '#3A2616',
  },
];

export const DEFAULT_THEME = 'obsidian';

export function isValidTheme(id) {
  return THEMES.some((t) => t.id === id);
}
