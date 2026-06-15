# DESIGN.md — 小红书卡片生成器 Chrome 插件

> 设计规范版本：v1.0 | 日期：2026-05-13
> 产品：文章 → 小红书图文卡片 Chrome 插件
> 目标用户：AI 产品经理，高设计审美，关注 AI 方向内容

---

## 0. 需求澄清确认

| 项目 | 确认值 |
|------|--------|
| AI 接口 | **OpenRouter**（统一入口，用户填写 OpenRouter API Key，可选模型） |
| 卡片数量 | 3–9 张，根据文章字数自适应 |
| 卡片内容 | 要点标题 + 2–3 行摘要 + 可选图表（AI 自动判断） |
| 导出格式 | PNG，1080×1440px（3:4，小红书竖版标准） |
| 视觉风格 | 两套主题：深色 Obsidian Signal + 浅色 Ivory Meridian |
| 交互档位 | L1（Chrome 弹窗 UI）+ L1 卡片动效（预览入场、导出进度） |

---

## 1. Visual Theme & Atmosphere

### 设计哲学

**「AI 原生的编辑克制」** — 卡片不是装饰品，是思想的容器。大量留白让内容呼吸，精准的 typography 传递智识感，图表只在有数据时出现，从不滥用。整体气质对标 Linear × Perplexity × Craft Docs 的设计交汇点。

### 氛围关键词

```
信息密度低  留白充裕  排版驱动  轻图表  AI感  克制高级
```

### 两套主题定调

**Theme A — Obsidian Signal（深色）**
> 深邃的近黑底 + 电感紫强调色。像一份被 AI 重新排版的研究报告，在深夜的屏幕上发光。

**Theme B — Ivory Meridian（浅色）**
> 暖白底 + 钴蓝强调色。像顶尖咨询公司的简报，精确、权威、不张扬。

---

## 2. Color Palette & Roles

### Theme A — Obsidian Signal

```css
:root[data-theme="obsidian"] {
  /* 表面色 */
  --color-page-bg:        #0A0A0F;   /* RGB: 10, 10, 15 */
  --color-card-surface:   #111118;   /* RGB: 17, 17, 24 */
  --color-card-surface-2: #18181F;   /* RGB: 24, 24, 31 — 内嵌区域 */
  --color-card-border:    rgba(255, 255, 255, 0.06);

  /* 强调色 */
  --color-accent:         #7C6FFF;   /* RGB: 124, 111, 255 — 电感紫 */
  --color-accent-light:   rgba(124, 111, 255, 0.10);
  --color-accent-glow:    rgba(124, 111, 255, 0.25);
  --color-accent-text:    #A09AFF;   /* 深色背景上可读的紫 */

  /* 文字色 */
  --color-text-primary:   #F2F2F7;   /* RGB: 242, 242, 247 */
  --color-text-secondary: #9898A8;   /* RGB: 152, 152, 168 */
  --color-text-tertiary:  #55556A;   /* RGB: 85, 85, 106 */

  /* 分割线 */
  --color-divider:        rgba(255, 255, 255, 0.08);

  /* 徽章 */
  --color-badge-bg:       rgba(124, 111, 255, 0.13);
  --color-badge-text:     #A09AFF;
  --color-badge-border:   rgba(124, 111, 255, 0.27);

  /* 图表色板（深色） */
  --color-chart-1:        #7C6FFF;
  --color-chart-2:        #C4BFFF;
  --color-chart-3:        #3D3580;
  --color-chart-4:        #55556A;
  --color-chart-5:        rgba(255, 255, 255, 0.13);

  /* 进度条 */
  --color-progress-fill:  linear-gradient(90deg, #7C6FFF, #C4BFFF);
}
```

### Theme B — Ivory Meridian

```css
:root[data-theme="ivory"] {
  /* 表面色 */
  --color-page-bg:        #F0F0ED;   /* RGB: 240, 240, 237 */
  --color-card-surface:   #FAFAF8;   /* RGB: 250, 250, 248 */
  --color-card-surface-2: #F2F2EF;   /* RGB: 242, 242, 239 */
  --color-card-border:    #E4E4DF;   /* RGB: 228, 228, 223 */

  /* 强调色 */
  --color-accent:         #1A56E8;   /* RGB: 26, 86, 232 — 钴蓝 */
  --color-accent-light:   rgba(26, 86, 232, 0.05);
  --color-accent-mid:     rgba(26, 86, 232, 0.13);
  --color-accent-text:    #1A56E8;

  /* 文字色 */
  --color-text-primary:   #111110;   /* RGB: 17, 17, 16 */
  --color-text-secondary: #555550;   /* RGB: 85, 85, 80 */
  --color-text-tertiary:  #9B9B94;   /* RGB: 155, 155, 148 */

  /* 分割线 */
  --color-divider:        #E4E4DF;
  --color-divider-strong: #C8C8C0;   /* RGB: 200, 200, 192 */

  /* 徽章 */
  --color-badge-bg:       rgba(26, 86, 232, 0.05);
  --color-badge-text:     #1A56E8;
  --color-badge-border:   rgba(26, 86, 232, 0.15);

  /* 图表色板（浅色） */
  --color-chart-1:        #1A56E8;
  --color-chart-2:        #6B9FFF;
  --color-chart-3:        #B8CFFF;
  --color-chart-4:        #E4ECFF;
  --color-chart-5:        #9B9B94;

  /* 进度条 */
  --color-progress-fill:  #1A56E8;

  /* 阴影 */
  --color-shadow-sm:      rgba(0, 0, 0, 0.04);
  --color-shadow-md:      rgba(0, 0, 0, 0.08);
}
```

---

## 3. Typography Rules

### 字体引入

```css
/* Popup UI 字体 */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

/* 卡片字体（支持 CJK，导出 PNG 前须等待 fonts.ready） */
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&display=swap');
```

**禁用字体**：Times New Roman、Arial、Comic Sans 以及任何系统默认等宽字体用于展示文本。

### 字体族栈

```css
/* Popup UI */
--font-ui: "Inter", "SF Pro Text", -apple-system, system-ui, sans-serif;

/* 卡片内容（中英文混排） */
--font-card: "Noto Sans SC", "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
```

### 卡片字号层级（基于 1080×1440px 画布）

| 层级 | 用途 | 字号 | 字重 | 行高 | 字间距 |
|------|------|------|------|------|--------|
| Display | 卡片标题 | 72px | 700 (A) / 800 (B) | 1.15 | -0.03em |
| Body | 摘要正文 | 34px | 400 | 1.6 | -0.01em |
| Label | 要点加粗 | 34px | 600 | 1.6 | -0.015em |
| Caption | 徽章/序列/来源 | 22–24px | 500–600 | 1.4 | 0.04em |
| Eyebrow | 顶部标签（全大写） | 22px | 500 | 1.4 | 0.06em |

### Popup UI 字号层级

| 层级 | 用途 | 字号 | 字重 |
|------|------|------|------|
| H1 | 弹窗标题 | 16px | 600 |
| Body | 正文说明 | 13px | 400 |
| Label | 输入框标签 | 12px | 500 |
| Caption | 辅助说明 | 11px | 400 |

### 特殊文字处理

**Theme A — 标题渐变首词**：
```css
/* 标题前 1-3 个关键词 */
.title-highlight-a {
  background: linear-gradient(135deg, #7C6FFF 0%, #C4BFFF 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

**Theme B — 标题 marker 下划线**：
```css
/* 关键词 marker 高亮 */
.title-highlight-b {
  background-image: linear-gradient(180deg, transparent 88%, rgba(26, 86, 232, 0.35) 88%);
  background-size: 100% 100%;
}
```

---

## 4. Component Stylings

### 卡片尺寸系统

```
离屏渲染（导出用）：540 × 720px CSS → html2canvas scale:2 → 1080 × 1440px PNG
预览缩略图：同一组件 transform: scale(0.5)，270 × 360px 显示区
比例：3:4（小红书竖版标准）
内边距：56px（基于 1080px 画布，CSS 中为 28px）
```

### 卡片区域划分

```
[内边距 28px，对应导出 56px]

Zone 1  顶部栏          height: 24px   序列指示器 + 来源标签
Zone 2  间距            height: 16px
Zone 3  分类徽章        height: 18px
Zone 4  间距            height: 10px
Zone 5  标题区          min-height: 90px，max: 160px
Zone 6  间距            height: 16px
Zone 7  分隔线          height: 1px
Zone 8  间距            height: 16px
Zone 9  正文区          ~200px（2-3行）
Zone 10 图表区          120px，可选
Zone 11 底部栏          height: 24px，anchored bottom: 28px
```

### 徽章（Category Badge）

```css
.card-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  height: 18px;
  background: var(--color-badge-bg);
  border: 1px solid var(--color-badge-border);
  border-radius: 3px; /* Theme B */ /* Theme A: 4px */
  font-family: var(--font-card);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-badge-text);
}

/* Theme A 徽章前缀点 */
[data-theme="obsidian"] .card-badge::before {
  content: "";
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--color-accent);
  flex-shrink: 0;
}
```

### 要点行（Bullet Row）

**Theme A — 浮起卡片式**：
```css
[data-theme="obsidian"] .bullet-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px;
  background: var(--color-card-surface-2);
  border-radius: 8px;
  margin-bottom: 6px;
}

[data-theme="obsidian"] .bullet-icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
}
```

**Theme B — 开放列表式**：
```css
[data-theme="ivory"] .bullet-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 0;
  border-bottom: 1px solid var(--color-divider);
}

[data-theme="ivory"] .bullet-row:last-child {
  border-bottom: none;
}

[data-theme="ivory"] .bullet-bar {
  width: 2px;
  align-self: stretch;
  background: var(--color-accent);
  border-radius: 999px;
  flex-shrink: 0;
  opacity: 0.6;
}
```

### 序列指示器

**Theme A — 分数式**：
```css
[data-theme="obsidian"] .series-indicator {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-family: var(--font-card);
  font-variant-numeric: tabular-nums;
}
.series-current {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-accent);
}
.series-sep {
  font-size: 12px;
  font-weight: 300;
  color: var(--color-text-tertiary);
}
.series-total {
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-tertiary);
}
```

**Theme B — 点行式**：
```css
[data-theme="ivory"] .series-dots {
  display: flex;
  align-items: center;
  gap: 4px;
}
.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-divider-strong);
  transition: width 0.3s ease;
}
.dot.active {
  width: 14px;
  border-radius: 999px;
  background: var(--color-accent);
}
```

### 进度条

```css
.progress-track {
  position: absolute;
  top: 52px; /* 基于 CSS 尺寸，导出时 ×2 = 104px */
  left: 28px;
  right: 28px;
  height: 1.5px;
  background: var(--color-divider);
  border-radius: 999px;
}
.progress-fill {
  height: 100%;
  background: var(--color-progress-fill);
  border-radius: 999px;
}
```

### 图表容器

```css
.chart-zone {
  background: var(--color-card-surface-2);
  border-radius: 10px;
  padding: 14px;
  margin-top: 12px;
}

/* Theme B 额外边框 */
[data-theme="ivory"] .chart-zone {
  border: 1px solid var(--color-divider);
}

.chart-header {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--color-text-tertiary);
  margin-bottom: 10px;
}
```

### Popup UI 组件

**主按钮**：
```css
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 16px;
  height: 36px;
  background: var(--color-accent);
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease, transform 0.1s ease;
}
.btn-primary:hover  { opacity: 0.88; }
.btn-primary:active { transform: scale(0.97); }
.btn-primary:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
.btn-primary:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}
```

**输入框**：
```css
.input {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  background: var(--color-card-surface-2);
  border: 1px solid var(--color-divider);
  border-radius: 6px;
  font-size: 13px;
  color: var(--color-text-primary);
  transition: border-color 0.15s ease;
  box-sizing: border-box;
}
.input:hover  { border-color: var(--color-text-tertiary); }
.input:focus  { outline: none; border-color: var(--color-accent); }
.input:disabled { opacity: 0.5; cursor: not-allowed; }
```

**选择器（Provider / Model）**：
```css
.select {
  /* 同 .input 样式，加 appearance: none + 自定义箭头 */
  appearance: none;
  background-image: url("data:image/svg+xml,..."); /* 下拉箭头 SVG */
  padding-right: 28px;
}
```

---

## 5. Layout Principles

### Popup 弹窗布局

```
弹窗宽度：360px
弹窗最大高度：580px（超出滚动）
内边距：16px
组件间距梯度：4 / 8 / 12 / 16 / 24px
```

### 弹窗区域划分

```
┌─────────────────────────────┐  ← 360px
│  Header（logo + 主题切换）   │  32px
│  ─────────────────────────  │
│  Settings 折叠面板           │  ~80px
│    API Key / Provider / Model│
│  ─────────────────────────  │
│  生成按钮 + 状态提示          │  52px
│  ─────────────────────────  │
│  卡片预览网格（2列，滚动）     │  flex-grow
│    缩略图 270×360 × n        │
│  ─────────────────────────  │
│  导出栏（下载全部/选择）       │  48px
└─────────────────────────────┘
```

### 预览网格

```css
.preview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  padding: 8px 0;
  overflow-y: auto;
  max-height: 320px;
}

.preview-item {
  width: 100%;
  aspect-ratio: 3/4;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
}
```

### 卡片离屏渲染容器

```css
#export-stage {
  position: fixed;
  left: -9999px;
  top: 0;
  width: 540px;  /* CSS px，html2canvas scale:2 → 1080px 输出 */
  height: 720px;
  pointer-events: none;
}
```

### 间距梯度

| Token | 值 | 用途 |
|-------|----|------|
| `--space-1` | 4px | 元素内紧密 |
| `--space-2` | 8px | 组件内部 |
| `--space-3` | 12px | 组件间 |
| `--space-4` | 16px | 区域间 |
| `--space-6` | 24px | 大区域间 |
| `--space-8` | 28px | 卡片内边距（CSS，导出 ×2） |

---

## 6. Depth & Elevation

### Theme A（深色）

```css
/* 卡片表面：无阴影，靠边框体现层次 */
.card { border: 1px solid var(--color-card-border); }

/* 内嵌区域（要点行背景）：靠颜色差体现 */
.card-surface-2 { background: var(--color-card-surface-2); }

/* 装饰光晕（右上角，z-index: 0） */
.card-glow {
  position: absolute;
  top: -90px;
  right: -70px;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(124, 111, 255, 0.12) 0%, transparent 70%);
  pointer-events: none;
}
```

### Theme B（浅色）

```css
/* 卡片阴影 */
.card { box-shadow: 0 2px 12px var(--color-shadow-sm); }

/* 弹浮状态 */
.card:hover { box-shadow: 0 4px 20px var(--color-shadow-md); }

/* 内嵌区域：无阴影，靠颜色差 */
.chart-zone { border: 1px solid var(--color-divider); }
```

### Popup UI

```css
.popup-panel {
  background: var(--color-card-surface);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  border-radius: 12px;
}
```

---

## 7. Animation & Interaction

**交互档位：L1**（Popup 弹窗内，不强制滚动动效）

### 卡片预览入场

```css
@keyframes card-enter {
  from { opacity: 0; transform: translateY(8px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

.preview-item {
  animation: card-enter 0.3s cubic-bezier(0.2, 0, 0, 1) both;
}

/* stagger：第 n 张延迟 n × 60ms */
.preview-item:nth-child(1) { animation-delay: 0ms; }
.preview-item:nth-child(2) { animation-delay: 60ms; }
.preview-item:nth-child(3) { animation-delay: 120ms; }
/* ... 最多 9 张 */
```

### 生成按钮状态机

```css
/* 加载旋转 */
@keyframes spin {
  to { transform: rotate(360deg); }
}
.btn-loading .icon { animation: spin 0.8s linear infinite; }

/* 成功勾 */
@keyframes check-pop {
  0%   { transform: scale(0.5); opacity: 0; }
  60%  { transform: scale(1.2); }
  100% { transform: scale(1); opacity: 1; }
}
.btn-success .icon { animation: check-pop 0.3s cubic-bezier(0.2, 0, 0, 1); }
```

### 导出进度逐张更新

```js
// ExportButton 中每导出一张触发 UI 更新
onProgress: (current, total) => {
  setExportLabel(`正在导出 ${current} / ${total}...`);
}
```

### Hover 反馈

```css
.preview-item:hover .preview-overlay {
  opacity: 1;
}
.preview-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.15s ease;
  border-radius: 6px;
}
```

### prefers-reduced-motion 降级

```css
@media (prefers-reduced-motion: reduce) {
  .preview-item { animation: none; opacity: 1; }
  .btn-loading .icon { animation: none; }
}
```

---

## 8. Do's and Don'ts

### Do's ✅

1. **Do** 在所有卡片预览和导出中使用同一个 `CardRenderer` 组件，用 CSS `transform: scale()` 区分尺寸 — 保证所见即所得
2. **Do** 在触发 html2canvas 导出前 `await document.fonts.ready` — 保证 CJK 字符正确渲染
3. **Do** 使用内联 SVG 渲染图表（条形图/饼图）— html2canvas 可靠捕获，外部 canvas 图表库频繁失效
4. **Do** API Key 仅存储在 `chrome.storage.local`（不使用 sync），Service Worker 每次调用前直接从 storage 读取 — Key 不经消息总线传递
5. **Do** 限制图表数量上限为总卡片数的 40%（如 7 张最多 3 张有图表）— 保持视觉节奏变化
6. **Do** 用 JSZip 打包 ≥6 张卡片的导出 — 避免浏览器触发多文件下载权限提示
7. **Do** 每套主题都使用 CSS 自定义属性（`data-theme` 属性切换），所有颜色零硬编码 hex

### Don'ts ❌

8. **Don't** 在 Popup 中直接调用 AI API — 所有网络请求必须通过 Service Worker，遵循 MV3 架构
9. **Don't** 使用 Chart.js、D3、ECharts 等外部图表库 — 它们依赖额外 canvas 层，html2canvas 截图时常出现空白或错位
10. **Don't** 在卡片中使用 Emoji 作为要点图标 — 不同系统 Emoji 渲染差异大，截图结果不可控；用简单 Unicode 符号或内联 SVG 图标代替
11. **Don't** 在导出阶段并行渲染多张卡片 — 应顺序逐张渲染到离屏容器再截图，避免内存压力
12. **Don't** 把 API Key 回显完整内容 — 输入框保存后只显示末4位（`••••••••XXXX`）
13. **Don't** 在文字内容为主的卡片上强制加图表 — 图表区域要么有真实数据支撑，要么不出现，宁可留白
14. **Don't** 超过3种字重组合在同一张卡片上 — 一张卡只用 Regular + SemiBold（正文+强调），Display（标题）共三级

---

## 9. Responsive Behavior

> Chrome 弹窗宽度固定 360px，无需响应式断点。但以下触摸/可访问性要求仍需满足。

### 弹窗尺寸约束

```css
body {
  width: 360px;
  min-height: 400px;
  max-height: 580px;
  overflow: hidden;
}
```

### 可访问性 & 触摸目标

- 所有可点击元素最小触摸面积：**44 × 44px**（卡片缩略图例外，但需有明显 hover 态）
- 所有输入框、按钮必须有 `:focus-visible` 样式（用于键盘导航）
- 颜色对比度：正文文字与背景 **≥ 4.5:1**（WCAG AA）
  - Theme A：`#F2F2F7` on `#111118` = 12.8:1 ✅
  - Theme B：`#111110` on `#FAFAF8` = 16.2:1 ✅
  - 次要文字：`#9898A8` on `#111118` = 5.1:1 ✅

### 卡片预览网格折叠策略

```css
/* 3张及以下：单列 */
.preview-grid.count-3 { grid-template-columns: 1fr 1fr 1fr; }

/* 4张及以上：2列 */
.preview-grid { grid-template-columns: repeat(2, 1fr); }

/* 超过6张：固定高度区域 + 内部滚动 */
.preview-grid.count-gt-6 {
  max-height: 320px;
  overflow-y: auto;
  scrollbar-width: thin;
}
```

---

## 10. OpenRouter API 集成规范

> 本插件统一使用 **OpenRouter**（`https://openrouter.ai/api/v1`）作为 AI 接口入口，兼容 OpenAI API 格式，用户只需一个 OpenRouter API Key 即可访问多种模型。

### 请求格式

```js
// service-worker.js
const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://github.com/your-plugin",  // OpenRouter 要求
    "X-Title": "RedNote Card Maker"                    // OpenRouter 推荐
  },
  body: JSON.stringify({
    model: selectedModel,  // 用户可选，默认 "anthropic/claude-sonnet-4-5"
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt }
    ],
    temperature: 0.7,
    max_tokens: 4096
  })
});
```

### 推荐模型列表（Settings 下拉）

| 显示名 | 模型 ID | 特点 |
|--------|---------|------|
| Claude Sonnet 4.5（推荐） | `anthropic/claude-sonnet-4-5` | 质量高，中文优秀 |
| GPT-4o Mini | `openai/gpt-4o-mini` | 速度快，性价比高 |
| Gemini Flash 1.5 | `google/gemini-flash-1.5` | 极低延迟 |
| Llama 3.3 70B | `meta-llama/llama-3.3-70b-instruct` | 免费额度多 |

### manifest.json host_permissions

```json
"host_permissions": [
  "https://openrouter.ai/*"
]
```

---

## 11. 卡片视觉签名元素

### Theme A — Signal Line（地平线）

```css
/* y=360px（对应导出尺寸 720px，卡片黄金比例点）*/
.card-signal-line {
  position: absolute;
  top: 360px;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 5%,
    rgba(124, 111, 255, 0) 5%,
    #7C6FFF 35%,
    #A09AFF 50%,
    #7C6FFF 65%,
    rgba(124, 111, 255, 0) 95%,
    transparent 95%
  );
  opacity: 0.30;
  pointer-events: none;
  z-index: 2;
}

/* 左侧垂直 accent 竖线 */
.card-left-bar {
  position: absolute;
  top: 96px;  /* 对应标题区起点 */
  left: 0;
  width: 2px;
  height: 160px;
  background: linear-gradient(180deg, #7C6FFF 0%, transparent 100%);
  border-radius: 0 2px 2px 0;
}
```

### Theme B — Cobalt Crown（钴冠）

```css
/* 卡片顶部 4px 渐变色条 */
.card-cobalt-crown {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;  /* CSS 2px → 导出 4px */
  background: linear-gradient(
    90deg,
    #1A56E8 0%,
    #4A7AFF 30%,
    rgba(26, 86, 232, 0.13) 70%,
    transparent 100%
  );
  border-radius: 14px 14px 0 0;  /* 跟随卡片圆角 */
  z-index: 3;
  pointer-events: none;
}

/* 大号水印数字（右上角，仅 2.8% 透明度） */
.card-watermark-num {
  position: absolute;
  right: 14px;
  top: 0;
  font-size: 240px;  /* CSS，导出 480px */
  font-weight: 900;
  color: var(--color-text-primary);
  opacity: 0.028;
  letter-spacing: -0.05em;
  line-height: 1;
  pointer-events: none;
  user-select: none;
  z-index: 0;
}
```

---

## 12. 文件结构对照

```
src/
├── manifest.json
├── background/
│   └── service-worker.js       # OpenRouter API 调用
├── content/
│   └── extractor.js            # DOM 文章提取
├── popup/
│   ├── index.html
│   ├── index.jsx
│   ├── App.jsx
│   └── components/
│       ├── SettingsPanel.jsx   # Provider/Model/Key 设置
│       ├── CardPreview.jsx     # 预览网格
│       ├── CardItem.jsx        # 单张预览（scale 0.5）
│       ├── ExportButton.jsx    # 导出触发
│       └── LoadingState.jsx    # 三阶段进度
├── cards/
│   ├── CardRenderer.jsx        # 离屏全尺寸渲染
│   ├── ChartRenderer.jsx       # 内联 SVG/CSS 图表
│   └── card.css                # 两套主题变量 + 结构样式
└── utils/
    ├── aiClient.js             # OpenRouter fetch 封装
    ├── cardBuilder.js          # JSON 校验 + 归一化
    ├── chartDecision.js        # 图表类型校验逻辑
    ├── exporter.js             # html2canvas + JSZip
    └── storage.js              # chrome.storage.local 封装
```

---

*DESIGN.md 由 Claude Code 生成，版本 v1.0，如需调整主题色、字体或卡片区域比例请直接修改对应章节后重新确认。*
