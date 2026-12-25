# Miemie VS Code Theme (`dsh-miemie-vscode-theme`)

纯正 **VS Code** 配色皮肤，包含当前默认的现代主题 **Dark Modern、Light Modern** 以及微软官方 **High Contrast（Dark High Contrast / Light High Contrast）**，侵入面压到极限。

## 用法

1. 启用插件后自动生效（默认 **Dark Modern / Light Modern**）：
   - **Dark Modern**（深外观）：`#1F1F1F` 编辑器底、`#181818` 侧栏/面板/标题栏、`#2B2B2B` 边框、`#0078D4` 强调蓝、按钮 `#0078D4` → `#026EC1`、`#313131` 输入框、代码块 `#2B2B2B`（`textCodeBlock.background`）。
   - **Light Modern**（浅外观）：`#FFFFFF` 编辑器底、`#F8F8F8` 侧栏/面板、`#E5E5E5` 面板边框、`#005FB8` 强调蓝、按钮 `#005FB8` → `#0258A8`、文字 `#3B3B3B`、链接 `#005FB8`、代码块 `#F8F8F8`。
2. 打开官方 **「设置 → 通用」**，在「语言 / 外观 / 字体大小」下方找到「**高对比度模式（VS Code High Contrast）**」开关：
   - **关闭（默认）**：Dark Modern / Light Modern。
   - **开启**：切换为微软官方 **Dark High Contrast**（纯黑 `#000000`、青蓝对比边框 `#6FC3DF`、橙色焦点 `#F38518`、亮蓝链接 `#21A6FF`）或 **Light High Contrast**（白底 `#FFFFFF`、深海军蓝边框 `#0F4A85`、蓝焦点 `#006BBD`）。
3. 在官方「**设置 → 通用 → 外观**」切换浅色 / 深色 / 跟随系统，即可无缝切换（不写 Host 设置存储）。
4. 在「插件」页禁用或卸载本插件：覆盖层与开关行同时卸载，**立即完整还原原生界面**。

## 色值依据

直接从微软 `microsoft/vscode` 官方仓库源码核对提取（非凭记忆估算）：

- 现代主题：`extensions/theme-defaults/themes/dark_modern.json`（含 `include` 继承链 `dark_plus.json` → `dark_vs.json`）与 `light_modern.json`（`light_plus.json` → `light_vs.json`）合并后的 `colors` 和 `tokenColors`。
- 高对比度工作台色：`src/vs/platform/theme/common/colors/*.ts` 与 `src/vs/workbench/common/theme.ts` 中的 `hcDark` / `hcLight` 字段。
- 高对比度语法色：`extensions/theme-defaults/themes/hc_black.json` 与 `hc_light.json` 的 `tokenColors`。

## 侵入面

- Host `index.js` 为空 `apply()`（零路由、零文件读写）。
- 客户端只 `require('react')`（宿主模块表的 React，无重复 React）；**零 `<style>` 标签、零自定义 CSS 选择器、零 DOM 查询/修改/隐藏、零 `MutationObserver`、零 monkey-patch、零 Host 设置写入、零字体/宽度/布局覆盖**。
- 主题只有一层官方 `ctx.theme.overrideTokens`（切换开关时用同一 `source` 原子替换该层）；开关本身只挂在官方列表槽 `settings.general.item`（全新 id，不替换任何内置项）。开关状态仅保存在浏览器 `localStorage`。

## 离线测试

```sh
node scripts/smoke-test.mjs
```

## License

MIT（配色数值来自 Microsoft Visual Studio Code 公开主题与令牌定义，VS Code 为 Microsoft 商标）。
