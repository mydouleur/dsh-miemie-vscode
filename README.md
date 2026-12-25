# Miemie VS Code Theme (`dsh-miemie-vscode-theme`)

纯正 **VS Code** 配色与细节皮肤，包含 **Dark Modern、Light Modern**、微软官方 **High Contrast（Dark High Contrast / Light High Contrast）**，并把左上角品牌统一为 **VS Code 图标主色蓝（`#23A8F2` 亮面带 `#0065A9` 折角阴影）**。

## 功能

1. **默认现代配色**（随官方深/浅外观自动切换）：
   - **Dark Modern**：`#1F1F1F` 编辑器底、`#181818` 侧栏/面板、`#0078D4` 蓝、按钮 `#0078D4` → `#026EC1`、`#313131` 输入框、代码块 `#2B2B2B`。
   - **Light Modern**：`#FFFFFF` 底、`#F8F8F8` 侧栏、`#005FB8` 蓝、文字 `#3B3B3B`。
2. **左上角品牌 VS Code 蓝**：通过官方槽位 `sidebar.brand.mark` / `sidebar.brand.name`（`priority: -10`，官方单席位槽位按 priority 升序选中，默认 `0`）复用官方 `FishLogo` 与 `BrandWordmark` 形状，图标固定为 `#23A8F2` 主面 + `rgba(0, 101, 169, 0.85)` 锐利折角阴影，字标同为 `#23A8F2`（四个模式一致，含所有高对比模式）。禁用或卸载插件自动恢复官方品牌。
3. **高对比度开关**：在官方 **「设置 → 通用」→「外观」正下方一行**（`settings.general.item`，`order: 10.5`）有「高对比度外观（VS Code High Contrast）」开关：
   - **关闭（默认）**：Dark Modern / Light Modern。
   - **开启**：切换为官方 **Dark High Contrast**（纯黑 `#000000`、青框 `#6FC3DF`、橙焦点 `#F38518`）或 **Light High Contrast**（白底、深蓝框 `#0F4A85`、蓝焦点 `#006BBD`）。
   - 选中/hover 可读性：遵循 DSH 选中态沿用 `label-primary` 文字令牌的机制，Light HC 选中底色使用浅蓝 `#D6E8F7` 并配深蓝边框 `#006BBD`，Dark HC 选中底色使用深面 `#0C141F` 并配橙焦点边框 `#F38518`；所有选中/hover 面文字对比度 **≥ 4.5:1**（离线测试有 WCAG 对比度断言）。

## 色值依据

直接从微软 `microsoft/vscode` 官方仓库源码核对提取（非凭记忆估算）：

- 现代主题：`extensions/theme-defaults/themes/dark_modern.json`（`include` 继承链 `dark_plus.json` → `dark_vs.json`）与 `light_modern.json`（`light_plus.json` → `light_vs.json`）合并后的 `colors` 和 `tokenColors`。
- 高对比度工作台色：`src/vs/platform/theme/common/colors/*.ts` 与 `src/vs/workbench/common/theme.ts` 中的 `hcDark` / `hcLight` 字段。
- 高对比度语法色：`extensions/theme-defaults/themes/hc_black.json` 与 `hc_light.json` 的 `tokenColors`。

## 侵入面

- Host `index.js` 为空 `apply()`（零路由、零文件读写、零外部脚本）。
- 客户端只 `require('react')` 与官方模块 `@deepseek-ai/dsh-client-ui-primitives/client`（复用其 `FishLogo` / `BrandWordmark`）；**零 `<style>` 标签、零自定义 CSS 选择器、零 DOM 查询/修改/隐藏、零 `MutationObserver`、零 monkey-patch、零 Host 设置写入、零字体/宽度/布局覆盖**。
- 主题只有一层官方 `ctx.theme.overrideTokens`（切换开关时用同一 `source` 原子替换该层）；开关与品牌均走官方插槽。开关状态仅保存在浏览器 `localStorage`。禁用/卸载插件立即完整还原原生界面与品牌。

## 离线测试

```sh
node scripts/smoke-test.mjs
```

## License

MIT（配色数值来自 Microsoft Visual Studio Code 公开主题与令牌定义，VS Code 为 Microsoft 商标）。
