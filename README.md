# wom-tauri

```sh
# 格式化并分析 rust 代码
cargo fmt && cargo clippy
```

## 图标来源

- 内置 svg
  - <https://pictogrammers.com/library/mdil/>
- vscode 风格化图标
  - （待实现） <https://github.com/crabnebula-dev/file-icons>
  - （待实现） <https://github.com/vscode-icons/vscode-icons>
- 提取应用图标
  - （待实现） <https://github.com/iohannrabeson/file_icon_provider>

## 风格化设计

设计语言

- Material Design - [M3 Expressive](https://m3.material.io/)
  - 中文翻译 <https://lht02.github.io/m3-material-zh/styles/color/roles> [源码](https://github.com/LHT02/m3-material-zh)
  - 配色工具 <https://github.com/material-foundation/material-color-utilities>

- Fluent Design - [Fluent 2](https://fluent2.microsoft.design/)
  - 配色算法 <https://github.com/microsoft/fluentui/tree/master/packages/react-components/theme-designer/src/colors>

- Glassmorphism 玻璃拟态

- Neumorphism 新拟物派

风格实现（仅包含主要风味，非全量实现）

- 风格抽象：
  - `--color-*` 颜色
  - `--radius-*` 圆角
  - `--shadow-*` 阴影
  - `--border-*` 边框
  - `--blur-*` 背景模糊
- 状态包含
  - `:focus`
  - `:hover`
  - `:active`
- 自定义配色与主题风格
  1. 自定义配色变量（支持分别定义深浅两套方案）
  2. 根据明暗主题实现变量映射
  3. 根据风格选择做颜色混合（使用的系统材质）
  4. 生成 Tailwind 语义化 Token

## 初始化步骤

```sh
# 官方模板
pnpm create tauri-app
cd project-name
# 使用 fnm 管理 nodejs
echo v24 > .node-version

# 添加 Tailwind CSS 依赖， -D 表示开发依赖
pnpm add -D tailwindcss @tailwindcss/vite
pnpm add -D prettier prettier-plugin-tailwindcss
```

编辑 `vite.config.ts`

```typescript
import tailwindcss from "@tailwindcss/vite";

// plugins 字段新增插件
tailwindcss()
```

编辑 `src/App.css`

```css
@import "tailwindcss";
```

编辑 `prettier.config.js`

```js
/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
export default {
  plugins: ['prettier-plugin-tailwindcss'],
  // Tailwind v4
  tailwindStylesheet: './src/App.css',
  // Tailwind v3 ，同目录无需配置
  // tailwindConfig: './tailwind.config.js',
};
```
