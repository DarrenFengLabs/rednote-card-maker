# 小红书卡片生成器 Chrome 插件

> **版本：v1.0.0-beta**

将任意网页文章一键转为小红书图文卡片，5 套高级视觉风格 + AI 智能插画，导出 1080×1440px PNG。

## 核心功能

- **智能正文提取**：Readability 风格多策略评分算法，自动屏蔽导航、推荐位、评论、广告等无关内容
- **AI 内容生成**：通过 OpenRouter 调用 Claude / GPT / Gemini / Llama，提炼为 3 张高转化率信息卡片
- **5 套视觉风格**：
  - **Obsidian** 深邃黑曜（深色 · 电感紫）
  - **Ivory** 象牙简报（简洁 · 钴蓝）
  - **Sakura** 樱雪柔光（少女 · 樱粉）
  - **Forest** 雾林手记（自然 · 苔绿）
  - **Sunset** 落日杂志（复古 · 暖橙）
- **AI 智能插画**：10 种语义化 SVG 插画（增长 / 数据 / 平衡 / 连接 / 灵感 / 路径 / 层级 / 波动 / 时间 / 抽象），AI 自动为每张卡片匹配最契合的意象
- **大图预览 + 一键导出**：缩略图点击放大，方向键/Esc 快捷操作；导出 1080×1440px PNG（3:4 小红书竖版标准）

## 技术栈

- Chrome MV3 + React 18 + Webpack 5
- html2canvas（PNG 导出）+ JSZip（多文件打包）
- OpenRouter API（OpenAI 兼容格式）

## 项目结构

```
src/
├── manifest.json                  # Chrome MV3 清单
├── background/
│   └── service-worker.js          # API 调用 + 消息路由 + 文章提取（注入式）
├── popup/                         # 弹窗 UI（React）
│   ├── index.html / index.jsx
│   ├── App.jsx                    # 状态机
│   ├── popup.css                  # UI 样式（含 5 套主题色板）
│   └── components/
│       ├── ThemeSelector.jsx      # 5 风格选择器
│       ├── SettingsPanel.jsx      # API Key / 模型设置
│       ├── CardPreview.jsx        # 缩略图网格 + 大图模态
│       ├── CardItem.jsx           # 单张缩略图
│       ├── ExportButton.jsx       # 导出触发
│       └── LoadingState.jsx       # 加载状态
├── cards/
│   ├── CardRenderer.jsx           # 卡片渲染（预览/导出共用）
│   ├── ChartRenderer.jsx          # 内联 SVG 图表
│   ├── Illustration.jsx           # SVG 插画组件
│   ├── motifs.js                  # 插画 motif 枚举（service-worker 安全）
│   ├── themes.js                  # 主题元数据
│   └── card.css                   # 5 套主题变量 + 卡片结构样式
└── utils/
    ├── storage.js                 # chrome.storage.local 封装
    ├── aiClient.js                # OpenRouter 请求封装
    ├── cardBuilder.js             # AI 响应解析 + 数据归一化
    ├── chartDecision.js           # 图表预算（≤40%）
    ├── exporter.js                # html2canvas + JSZip 导出
    └── errors.js                  # 错误码映射
```

## 开发

```bash
npm install
npm run dev          # 监听模式
npm run build:dev    # 开发构建
npm run build        # 生产构建
```

加载插件：Chrome → `chrome://extensions` → 开发者模式 → 加载已解压的扩展程序 → 选择 `dist/` 目录

## 使用

1. 在 [OpenRouter](https://openrouter.ai) 获取 API Key
2. 打开任意文章页面，点击插件图标
3. 在「API 设置」中填入 Key 并保存
4. 选择喜欢的视觉风格
5. 点击「生成 3 张卡片」
6. 点击缩略图预览大图，或点击「导出全部」下载 PNG

## 已知限制

- 仅支持纯文本提取，不抓取文章中的原始图片
- 当前 beta 版每次固定生成 3 张卡片
- 导出 PNG 尺寸固定 1080×1440px（3:4）

## 设计规范

详见 [DESIGN.md](DESIGN.md)。
