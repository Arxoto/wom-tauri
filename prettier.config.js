/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
export default {
  plugins: ['prettier-plugin-tailwindcss'],
  // Tailwind v4
  tailwindStylesheet: './src/App.css',
  // Tailwind v3 ，同目录无需配置
  // tailwindConfig: './tailwind.config.js',
};
