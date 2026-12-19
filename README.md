# wom-tauri

```sh
# 格式化并分析 rust 代码
cargo fmt && cargo clippy
```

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
