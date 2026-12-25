/**
 * dsh-miemie-vscode-theme v0.3.4 — VS Code Dark Modern / Light Modern + High Contrast palettes, blue brand, and HC readable selection.
 *
 * Invasiveness surface:
 * - ONE official ctx.theme.overrideTokens layer (re-called with the same source to swap palette atomically).
 * - ONE additive row in the official settings.general.item list (native flow layout, no DOM queries/hiding).
 * - React comes from the host module table (require('react')). Zero <style> tags, zero custom CSS selectors,
 *   zero MutationObserver, zero monkey-patching, zero Host settings writes. localStorage stores only the toggle.
 */
window.__ModuleLoader__.load({
  id: 'dsh-miemie-vscode-theme',
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;
    var React = require('react');
    var primitives = require('@deepseek-ai/dsh-client-ui-primitives/client');

    function p(light, dark) {
      return { light: light, dark: dark };
    }

    // Standard VS Code Dark+ and Light+ palette
    // Standard VS Code Dark Modern and Light Modern palette
    // Official workbench values from microsoft/vscode dark_modern.json (inherits dark_plus -> dark_vs)
    // and light_modern.json (inherits light_plus -> light_vs), including textCodeBlock/input/button colors.
    var STD_TOKENS = {
      '--dsw-alias-bg-base': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-bg-layer-1': p('#f8f8f8', '#181818'),
      '--dsw-alias-bg-layer-2': p('#f3f3f3', '#2b2b2b'),
      '--dsw-alias-bg-layer-3': p('#e5e5e5', '#3c3c3c'),
      '--dsw-alias-bg-module-platform': p('#f8f8f8', '#181818'),
      '--dsw-alias-bg-overlay': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-bg-skeleton': p('rgba(0, 0, 0, 0.06)', 'rgba(255, 255, 255, 0.08)'),
      '--dsw-alias-bg-multi-select': p('#e5ebf1', '#3a3d41'),
      '--dsw-alias-bg-document-preview': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-label-document-preview': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-bg-document-selection': p('#bed6ed', 'rgba(36, 137, 219, 0.51)'),
      '--dsw-alias-bg-presentation-stage': p('#000000', '#000000'),
      '--dsw-alias-bg-mask-1': p('rgba(0, 0, 0, 0.24)', 'rgba(0, 0, 0, 0.5)'),
      '--dsw-alias-bg-mask-2': p('rgba(0, 0, 0, 0.12)', 'rgba(0, 0, 0, 0.25)'),
      '--dsw-alias-bg-mask-3': p('rgba(0, 0, 0, 0.48)', 'rgba(0, 0, 0, 0.6)'),
      '--dsw-alias-bg-mask-photo': p('rgba(0, 0, 0, 0.88)', 'rgba(0, 0, 0, 0.88)'),
      '--dsw-alias-bg-mask-drop': p('rgba(255, 255, 255, 0.72)', 'rgba(31, 31, 31, 0.72)'),
      '--dsw-alias-appearance-selected-fill': p('#e4e6f1', '#37373d'),
      '--dsw-alias-appearance-selected-border': p('#005fb8', '#0078d4'),

      '--dsw-alias-border-l1': p('#e5e5e5', '#2b2b2b'),
      '--dsw-alias-border-l2': p('#cecece', '#3c3c3c'),
      '--dsw-alias-border-l2-darkmode-thin': p('#e5e5e5', '#2b2b2b'),
      '--dsw-alias-border-l3': p('#cecece', '#454545'),
      '--dsw-alias-border-l4': p('#cccccc', '#616161'),
      '--dsw-alias-border-selected': p('#005fb8', '#0078d4'),
      '--dsw-alias-border-inverted': p('rgba(0, 0, 0, 0.06)', 'rgba(255, 255, 255, 0.09)'),
      '--dsw-alias-border-inverted2': p('rgba(0, 0, 0, 0.1)', 'rgba(255, 255, 255, 0.14)'),
      '--dsw-focus-ring-color': p('#005fb8', '#0078d4'),

      '--dsw-alias-brand-primary': p('#005fb8', '#0078d4'),
      '--dsw-alias-brand-primary-invert': p('#ffffff', '#ffffff'),
      '--dsw-alias-brand-primary-new-colorprimary-new-color': p('#005fb8', '#0078d4'),
      '--dsw-alias-brand-text': p('#005fb8', '#4daafc'),
      '--dsw-alias-button-primary-fill': p('#005fb8', '#0078d4'),
      '--dsw-alias-button-primary-hover': p('#0258a8', '#026ec1'),
      '--dsw-alias-button-primary-dimmed': p('rgba(0, 95, 184, 0.35)', 'rgba(0, 120, 212, 0.45)'),
      '--dsw-alias-button-contrast-fill': p('#005fb8', '#0078d4'),
      '--dsw-alias-button-info-fill': p('#005fb8', '#0078d4'),
      '--dsw-alias-button-info-hover': p('#0258a8', '#026ec1'),
      '--dsw-alias-button-elevated-fill': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-button-floating-fill': p('#ffffff', '#202020'),
      '--dsw-alias-button-floating-hover': p('#e5e5e5', '#2b2b2b'),
      '--dsw-alias-button-ghost-active-fill': p('#bed6ed', 'rgba(36, 137, 219, 0.35)'),
      '--dsw-alias-button-ghost-active-hover': p('#d0e2f2', 'rgba(36, 137, 219, 0.45)'),
      '--dsw-alias-button-ghost-active-border': p('#005fb8', '#0078d4'),
      '--dsw-alias-button-tool-bar-fill-invisible': p('rgba(248, 248, 248, 0.7)', 'rgba(24, 24, 24, 0.7)'),
      '--dsw-alias-button-tool-bar-fill': p('rgba(45, 45, 45, 0.85)', 'rgba(32, 32, 32, 0.88)'),
      '--dsw-alias-button-tool-bar-hover': p('rgba(24, 24, 24, 0.95)', 'rgba(60, 60, 60, 0.95)'),

      '--dsw-alias-card-fill': p('#f3f3f3', '#2b2b2b'),
      '--dsw-alias-card-fill-hover': p('#ebebeb', '#313131'),
      '--dsw-alias-card-tile-fill': p('#f3f3f3', '#2b2b2b'),
      '--dsw-alias-interactive-bg-hover': p('#f2f2f2', 'rgba(255, 255, 255, 0.07)'),
      '--dsw-alias-interactive-bg-hover-solid': p('#e5e5e5', '#2b2b2b'),
      '--dsw-alias-interactive-bg-hover-accent': p('#e4e6f1', '#37373d'),
      '--dsw-alias-interactive-bg-hover-danger': p('rgba(248, 81, 73, 0.1)', 'rgba(248, 81, 73, 0.18)'),
      '--dsw-alias-interactive-bg-active': p('#e8e8e8', '#37373d'),

      '--dsw-alias-label-primary': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-label-primary-dimmed': p('#3b3b3b', '#9d9d9d'),
      '--dsw-alias-label-primary-bluish': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-label-secondary': p('#3b3b3b', '#9d9d9d'),
      '--dsw-alias-label-tertiary': p('#616161', '#868686'),
      '--dsw-alias-label-caption': p('#767676', '#9d9d9d'),
      '--dsw-alias-label-dimmed': p('#8b949e', '#6e7681'),
      '--dsw-alias-label-on-color': p('#ffffff', '#ffffff'),
      '--dsw-alias-label-primary-foreground': p('#ffffff', '#181818'),
      '--dsw-alias-label-primary-inverted': p('#ffffff', '#181818'),
      '--dsw-alias-label-shimmer': p('rgba(59, 59, 59, 0.3)', 'rgba(204, 204, 204, 0.4)'),
      '--dsw-alias-label-deep-diving': p('#005fb8', '#4daafc'),
      '--dsw-alias-label-deep-diving-shimmer': p('#0078d4', '#4daafc'),
      '--dsw-alias-menu-icon': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-link': p('#005fb8', '#4daafc'),

      '--dsw-alias-markdown-code-block': p('#f8f8f8', '#2b2b2b'),
      '--dsw-alias-markdown-code-block-banner': p('#f8f8f8', '#181818'),
      '--dsw-alias-markdown-inline-code': p('rgba(0, 0, 0, 0.1)', '#3c3c3c'),
      '--dsw-alias-markdown-code-segment-selected': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-markdown-code-segment-unselected': p('#f3f3f3', '#2b2b2b'),
      '--dsw-alias-markdown-citation': p('#f8f8f8', '#2b2b2b'),
      '--dsw-alias-markdown-tag': p('#e5e5e5', '#3c3c3c'),
      '--dsw-alias-markdown-placeholder': p('#cccccc', '#6e7681'),
      '--dsw-alias-turn-trigger-bg': p('#f8f8f8', '#2b2b2b'),
      '--dsw-alias-turn-trigger-bg-hover': p('#f2f2f2', '#37373d'),

      '--dsw-specific-sidebar-fill': p('#f8f8f8', '#181818'),
      '--dsw-specific-sidebar-nav-item-active': p('#e8e8e8', '#37373d'),
      '--dsw-specific-sidebar-nav-item-active-accent': p('rgba(0, 95, 184, 0.14)', 'rgba(0, 120, 212, 0.24)'),
      '--dsw-specific-selector': p('#ffffff', '#313131'),
      '--dsw-specific-input-major': p('#ffffff', '#313131'),
      '--dsw-specific-login-input': p('#ffffff', '#313131'),
      '--dsw-specific-tip': p('#f8f8f8', '#2b2b2b'),
      '--dsw-specific-guide-hero': p('#f3f3f3', '#2b2b2b'),
      '--dsw-specific-bubble': p('#f3f3f3', '#2b2b2b'),
      '--dsw-specific-bubble-highlight': p('#e4e6f1', '#37373d'),
      '--dsw-specific-file-upload-track': p('rgba(0, 0, 0, 0.08)', 'rgba(255, 255, 255, 0.12)'),
      '--dsw-specific-sidebar-right-flash': p('#005fb8', '#0078d4'),

      '--dsw-menu-surface-fill': p('#ffffff', '#1f1f1f'),
      '--dsw-specific-menu': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-menu-group-header-fill': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-hovercard-bg': p('#f8f8f8', '#202020'),
      '--dsw-alias-hovercard-label-primary': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-hovercard-label-secondary': p('#3b3b3b', '#9d9d9d'),
      '--dsw-alias-hovercard-label-tertiary': p('#767676', '#868686'),
      '--dsw-alias-hovercard-state-done': p('#795e26', '#dcdcaa'),
      '--dsw-alias-hovercard-state-error': p('#f85149', '#f85149'),
      '--dsw-alias-tooltip-bg': p('#f8f8f8', '#202020'),
      '--dsw-alias-tooltip-label': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-tooltip-key-bg': p('#e5e5e5', '#2b2b2b'),
      '--dsw-alias-toast-bg': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-toast-label': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-toast-action': p('#005fb8', '#4daafc'),

      '--dsw-alias-scrollbar-bg-l1': p('rgba(100, 100, 100, 0.4)', 'rgba(121, 121, 121, 0.4)'),
      '--dsw-alias-scrollbar-bg-l2': p('rgba(100, 100, 100, 0.4)', 'rgba(121, 121, 121, 0.4)'),
      '--dsw-alias-scrollbar-hover-l1': p('rgba(100, 100, 100, 0.6)', 'rgba(121, 121, 121, 0.6)'),
      '--dsw-alias-scrollbar-hover-l2': p('rgba(100, 100, 100, 0.6)', 'rgba(121, 121, 121, 0.6)'),

      '--dsw-alias-state-business-primary': p('#005fb8', '#0078d4'),
      '--dsw-alias-state-business-tertiary': p('rgba(0, 95, 184, 0.12)', 'rgba(0, 120, 212, 0.2)'),
      '--dsw-alias-state-error-primary': p('#f85149', '#f85149'),
      '--dsw-alias-state-error-secondary': p('#f85149', '#f85149'),
      '--dsw-alias-state-warn-primary': p('#9a6d00', '#e2c08d'),
      '--dsw-alias-state-warn-secondary': p('#cd9731', '#e2c08d'),
      '--dsw-alias-state-warn-label': p('#895503', '#e2c08d'),
      '--dsw-alias-state-warn-tertiary': p('rgba(187, 128, 9, 0.16)', 'rgba(187, 128, 9, 0.4)'),
      '--dsw-alias-state-success-primary': p('#2ea043', '#3fb950'),
      '--dsw-alias-state-success-secondary': p('#2ea043', '#2ea043'),
      '--dsw-alias-state-success-tertiary': p('rgba(46, 160, 67, 0.14)', 'rgba(46, 160, 67, 0.18)'),
      '--dsw-alias-state-idle-primary': p('#cecece', '#616161'),
      '--dsw-alias-state-done-primary': p('#5e2cbc', '#c586c0'),
      '--dsw-alias-switch-thumb': p('#ffffff', '#ffffff'),
      '--dsw-alias-trajectory-accent': p('#005fb8', '#0078d4'),
      '--dsw-alias-chart-messages': p('#005fb8', '#0078d4'),
      '--dsw-alias-chart-system': p('#6e7681', '#868686'),
      '--dsw-alias-chart-tools': p('#c586c0', '#c586c0'),

      '--dsw-alias-code-diff-added': p('rgba(46, 160, 67, 0.14)', 'rgba(46, 160, 67, 0.22)'),
      '--dsw-alias-code-diff-deleted': p('rgba(248, 81, 73, 0.14)', 'rgba(248, 81, 73, 0.2)'),
      '--dsw-alias-file-diff-added-bg': p('#e6f4ea', '#12261e'),
      '--dsw-alias-file-diff-added-gutter': p('#d1ead8', '#1b3528'),
      '--dsw-alias-file-diff-added-marker': p('#2ea043', '#2ea043'),
      '--dsw-alias-file-diff-deleted-bg': p('#fdeceb', '#2d1517'),
      '--dsw-alias-file-diff-deleted-gutter': p('#fadbd9', '#3f1d1f'),
      '--dsw-alias-file-diff-deleted-marker': p('#f85149', '#f85149'),

      '--dsw-alias-json-tree-hover': p('#f2f2f2', 'rgba(255, 255, 255, 0.07)'),
      '--dsw-alias-json-tree-icon': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-json-tree-keyword': p('#0000ff', '#569cd6'),
      '--dsw-alias-json-tree-number': p('#098658', '#b5cea8'),
      '--dsw-alias-json-tree-property': p('#0451a5', '#9cdcfe'),
      '--dsw-alias-json-tree-punctuation': p('#3b3b3b', '#cccccc'),
      '--dsw-alias-json-tree-string': p('#a31515', '#ce9178'),

      '--dsw-alias-illustration-background': p('#f8f8f8', '#181818'),
      '--dsw-alias-illustration-backing': p('#e5e5e5', '#2b2b2b'),
      '--dsw-alias-illustration-detail': p('#cecece', '#3c3c3c'),
      '--dsw-alias-illustration-inset': p('#ffffff', '#1f1f1f'),
      '--dsw-alias-illustration-shadow': p('rgba(0, 0, 0, 0.06)', 'rgba(0, 0, 0, 0.2)'),
      '--dsw-alias-illustration-surface': p('#f3f3f3', '#2b2b2b'),

      '--shiki-foreground': p('#1f1f1f', '#d4d4d4'),
      '--shiki-background': p('#f8f8f8', '#2b2b2b'),
      '--shiki-token-keyword': p('#0000ff', '#569cd6'),
      '--shiki-token-string': p('#a31515', '#ce9178'),
      '--shiki-token-string-expression': p('#a31515', '#ce9178'),
      '--shiki-token-comment': p('#008000', '#6a9955'),
      '--shiki-token-function': p('#795e26', '#dcdcaa'),
      '--shiki-token-parameter': p('#001080', '#9cdcfe'),
      '--shiki-token-constant': p('#098658', '#b5cea8'),
      '--shiki-token-punctuation': p('#3b3b3b', '#d4d4d4'),
      '--shiki-token-link': p('#0451a5', '#4daafc'),
      '--shiki-token-inserted': p('#098658', '#b5cea8'),
      '--shiki-token-deleted': p('#a31515', '#ce9178'),
      '--shiki-token-changed': p('#0451a5', '#569cd6'),

      '--shiki-ansi-black': p('#000000', '#000000'),
      '--shiki-ansi-red': p('#cd3131', '#cd3131'),
      '--shiki-ansi-green': p('#0dbc79', '#0dbc79'),
      '--shiki-ansi-yellow': p('#e5e510', '#e5e510'),
      '--shiki-ansi-blue': p('#2472c8', '#2472c8'),
      '--shiki-ansi-magenta': p('#bc3fbc', '#bc3fbc'),
      '--shiki-ansi-cyan': p('#11a8cd', '#11a8cd'),
      '--shiki-ansi-white': p('#333333', '#e5e5e5'),
      '--shiki-ansi-bright-black': p('#666666', '#666666'),
      '--shiki-ansi-bright-red': p('#f14c4c', '#f14c4c'),
      '--shiki-ansi-bright-green': p('#23d18b', '#23d18b'),
      '--shiki-ansi-bright-yellow': p('#f5f543', '#f5f543'),
      '--shiki-ansi-bright-blue': p('#3b8eea', '#3b8eea'),
      '--shiki-ansi-bright-magenta': p('#d670d6', '#d670d6'),
      '--shiki-ansi-bright-cyan': p('#29b8db', '#29b8db'),
      '--shiki-ansi-bright-white': p('#666666', '#e5e5e5'),
    };

    // Official VS Code High Contrast Dark (hc_black) & High Contrast Light (hc_light)
    // Values verified against microsoft/vscode:
    //   src/vs/platform/theme/common/colors/*.ts (hcDark / hcLight) and
    //   extensions/theme-defaults/themes/hc_black.json & hc_light.json.
    // Signature traits: pure black #000000 surfaces + cyan contrastBorder #6FC3DF + orange focus #F38518 (dark);
    // white surfaces + deep navy contrastBorder #0F4A85 + blue focus #006BBD (light).
    var HC_TOKENS = {
      '--dsw-alias-bg-base': p('#ffffff', '#000000'),
      '--dsw-alias-bg-layer-1': p('#ffffff', '#000000'),
      '--dsw-alias-bg-layer-2': p('#ffffff', '#000000'),
      '--dsw-alias-bg-layer-3': p('#ffffff', '#000000'),
      '--dsw-alias-bg-module-platform': p('#ffffff', '#000000'),
      '--dsw-alias-bg-overlay': p('#ffffff', '#0c141f'),
      '--dsw-alias-bg-skeleton': p('rgba(0, 0, 0, 0.14)', 'rgba(255, 255, 255, 0.14)'),
      '--dsw-alias-bg-multi-select': p('#dddddd', '#383a49'),
      '--dsw-alias-bg-document-preview': p('#ffffff', '#000000'),
      '--dsw-alias-label-document-preview': p('#292929', '#ffffff'),
      '--dsw-alias-bg-document-selection': p('rgba(15, 74, 133, 0.25)', 'rgba(0, 128, 0, 0.45)'),
      '--dsw-alias-bg-presentation-stage': p('#000000', '#000000'),
      '--dsw-alias-bg-mask-1': p('rgba(0, 0, 0, 0.35)', 'rgba(0, 0, 0, 0.65)'),
      '--dsw-alias-bg-mask-2': p('rgba(0, 0, 0, 0.2)', 'rgba(0, 0, 0, 0.4)'),
      '--dsw-alias-bg-mask-3': p('rgba(0, 0, 0, 0.55)', 'rgba(0, 0, 0, 0.7)'),
      '--dsw-alias-bg-mask-photo': p('rgba(0, 0, 0, 0.88)', 'rgba(0, 0, 0, 0.88)'),
      '--dsw-alias-bg-mask-drop': p('rgba(255, 255, 255, 0.85)', 'rgba(0, 0, 0, 0.85)'),
      '--dsw-alias-appearance-selected-fill': p('#d6e8f7', '#0c141f'),
      '--dsw-alias-appearance-selected-border': p('#006bbd', '#f38518'),

      // HC contrast borders (#0F4A85 light / #6FC3DF dark) frame panels, cards and inputs
      '--dsw-alias-border-l1': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-border-l2': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-border-l2-darkmode-thin': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-border-l3': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-border-l4': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-border-selected': p('#006bbd', '#f38518'),
      '--dsw-alias-border-inverted': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-border-inverted2': p('#0f4a85', '#6fc3df'),
      '--dsw-focus-ring-color': p('#006bbd', '#f38518'),

      '--dsw-alias-brand-primary': p('#0f4a85', '#000000'),
      '--dsw-alias-brand-primary-invert': p('#ffffff', '#ffffff'),
      '--dsw-alias-brand-primary-new-colorprimary-new-color': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-brand-text': p('#0f4a85', '#21a6ff'),
      '--dsw-alias-button-primary-fill': p('#0f4a85', '#000000'),
      '--dsw-alias-button-primary-hover': p('#0f4a85', '#0c141f'),
      '--dsw-alias-button-primary-dimmed': p('#6c8aa5', '#4b606c'),
      '--dsw-alias-button-contrast-fill': p('#0f4a85', '#000000'),
      '--dsw-alias-button-info-fill': p('#0f4a85', '#0f4a85'),
      '--dsw-alias-button-info-hover': p('#0b3968', '#21a6ff'),
      '--dsw-alias-button-elevated-fill': p('#ffffff', '#000000'),
      '--dsw-alias-button-floating-fill': p('#ffffff', '#0c141f'),
      '--dsw-alias-button-floating-hover': p('#dddddd', '#0c141f'),
      '--dsw-alias-button-ghost-active-fill': p('#d6e8f7', '#0c141f'),
      '--dsw-alias-button-ghost-active-hover': p('#c4ddf5', '#16324a'),
      '--dsw-alias-button-ghost-active-border': p('#006bbd', '#6fc3df'),
      '--dsw-alias-button-tool-bar-fill-invisible': p('rgba(255, 255, 255, 0.8)', 'rgba(0, 0, 0, 0.85)'),
      '--dsw-alias-button-tool-bar-fill': p('#0f4a85', '#0c141f'),
      '--dsw-alias-button-tool-bar-hover': p('#0b3968', '#008000'),

      '--dsw-alias-card-fill': p('#ffffff', '#000000'),
      '--dsw-alias-card-fill-hover': p('#f2f2f2', '#0c141f'),
      '--dsw-alias-card-tile-fill': p('#ffffff', '#000000'),
      '--dsw-alias-interactive-bg-hover': p('#e8f1fa', 'rgba(255, 255, 255, 0.12)'),
      '--dsw-alias-interactive-bg-hover-solid': p('#dddddd', '#0c141f'),
      '--dsw-alias-interactive-bg-hover-accent': p('#d6e8f7', '#16324a'),
      '--dsw-alias-interactive-bg-hover-danger': p('rgba(181, 32, 13, 0.14)', 'rgba(244, 135, 113, 0.2)'),
      '--dsw-alias-interactive-bg-active': p('#c4ddf5', 'rgba(255, 255, 255, 0.18)'),

      '--dsw-alias-label-primary': p('#292929', '#ffffff'),
      '--dsw-alias-label-primary-dimmed': p('#000000', '#ffffff'),
      '--dsw-alias-label-primary-bluish': p('#0f4a85', '#ffffff'),
      '--dsw-alias-label-secondary': p('#292929', '#ffffff'),
      '--dsw-alias-label-tertiary': p('#515151', '#a5a5a5'),
      '--dsw-alias-label-caption': p('#515151', '#a5a5a5'),
      '--dsw-alias-label-dimmed': p('#7f7f7f', '#a5a5a5'),
      '--dsw-alias-label-on-color': p('#ffffff', '#ffffff'),
      '--dsw-alias-label-primary-foreground': p('#ffffff', '#000000'),
      '--dsw-alias-label-primary-inverted': p('#ffffff', '#ffffff'),
      '--dsw-alias-label-shimmer': p('rgba(0, 0, 0, 0.3)', 'rgba(255, 255, 255, 0.5)'),
      '--dsw-alias-label-deep-diving': p('#0f4a85', '#21a6ff'),
      '--dsw-alias-label-deep-diving-shimmer': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-menu-icon': p('#292929', '#ffffff'),
      '--dsw-alias-link': p('#0f4a85', '#21a6ff'),

      '--dsw-alias-markdown-code-block': p('#f2f2f2', '#000000'),
      '--dsw-alias-markdown-code-block-banner': p('#ffffff', '#0c141f'),
      '--dsw-alias-markdown-inline-code': p('#f2f2f2', '#0c141f'),
      '--dsw-alias-markdown-code-segment-selected': p('#ffffff', '#000000'),
      '--dsw-alias-markdown-code-segment-unselected': p('#f2f2f2', '#0c141f'),
      '--dsw-alias-markdown-citation': p('#f2f2f2', '#0c141f'),
      '--dsw-alias-markdown-tag': p('#dddddd', '#0c141f'),
      '--dsw-alias-markdown-placeholder': p('#7f7f7f', '#a5a5a5'),
      '--dsw-alias-turn-trigger-bg': p('#ffffff', '#000000'),
      '--dsw-alias-turn-trigger-bg-hover': p('#dddddd', 'rgba(255, 255, 255, 0.1)'),

      '--dsw-specific-sidebar-fill': p('#ffffff', '#000000'),
      '--dsw-specific-sidebar-nav-item-active': p('#d6e8f7', '#0c141f'),
      '--dsw-specific-sidebar-nav-item-active-accent': p('#0f4a85', '#6fc3df'),
      '--dsw-specific-selector': p('#ffffff', '#000000'),
      '--dsw-specific-input-major': p('#ffffff', '#000000'),
      '--dsw-specific-login-input': p('#ffffff', '#000000'),
      '--dsw-specific-tip': p('#ffffff', '#0c141f'),
      '--dsw-specific-guide-hero': p('#dddddd', '#0c141f'),
      '--dsw-specific-bubble': p('#f2f2f2', '#000000'),
      '--dsw-specific-bubble-highlight': p('#dddddd', '#383a49'),
      '--dsw-specific-file-upload-track': p('rgba(0, 0, 0, 0.15)', 'rgba(111, 195, 223, 0.3)'),
      '--dsw-specific-sidebar-right-flash': p('#0f4a85', '#6fc3df'),

      '--dsw-menu-surface-fill': p('#ffffff', '#000000'),
      '--dsw-specific-menu': p('#ffffff', '#000000'),
      '--dsw-alias-menu-group-header-fill': p('#ffffff', '#000000'),
      '--dsw-alias-hovercard-bg': p('#ffffff', '#0c141f'),
      '--dsw-alias-hovercard-label-primary': p('#000000', '#ffffff'),
      '--dsw-alias-hovercard-label-secondary': p('#292929', '#ffffff'),
      '--dsw-alias-hovercard-label-tertiary': p('#515151', '#a5a5a5'),
      '--dsw-alias-hovercard-state-done': p('#185e73', '#4ec9b0'),
      '--dsw-alias-hovercard-state-error': p('#b5200d', '#f48771'),
      '--dsw-alias-tooltip-bg': p('#ffffff', '#0c141f'),
      '--dsw-alias-tooltip-label': p('#000000', '#ffffff'),
      '--dsw-alias-tooltip-key-bg': p('#dddddd', '#000000'),
      '--dsw-alias-toast-bg': p('#ffffff', '#000000'),
      '--dsw-alias-toast-label': p('#000000', '#ffffff'),
      '--dsw-alias-toast-action': p('#0f4a85', '#21a6ff'),

      '--dsw-alias-scrollbar-bg-l1': p('rgba(15, 74, 133, 0.4)', 'rgba(111, 195, 223, 0.6)'),
      '--dsw-alias-scrollbar-bg-l2': p('rgba(15, 74, 133, 0.4)', 'rgba(111, 195, 223, 0.6)'),
      '--dsw-alias-scrollbar-hover-l1': p('rgba(15, 74, 133, 0.8)', 'rgba(111, 195, 223, 0.8)'),
      '--dsw-alias-scrollbar-hover-l2': p('rgba(15, 74, 133, 0.8)', 'rgba(111, 195, 223, 0.8)'),

      '--dsw-alias-state-business-primary': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-state-business-tertiary': p('rgba(15, 74, 133, 0.16)', 'rgba(111, 195, 223, 0.2)'),
      '--dsw-alias-state-error-primary': p('#b5200d', '#f48771'),
      '--dsw-alias-state-error-secondary': p('#b5200d', '#f44747'),
      '--dsw-alias-state-warn-primary': p('#895503', '#ffd370'),
      '--dsw-alias-state-warn-secondary': p('#b27c00', '#ffcc00'),
      '--dsw-alias-state-warn-label': p('#895503', '#ffd370'),
      '--dsw-alias-state-warn-tertiary': p('rgba(255, 204, 0, 0.2)', 'rgba(255, 211, 112, 0.2)'),
      '--dsw-alias-state-success-primary': p('#096d48', '#b5cea8'),
      '--dsw-alias-state-success-secondary': p('#02715d', '#4ec9b0'),
      '--dsw-alias-state-success-tertiary': p('rgba(9, 109, 72, 0.16)', 'rgba(181, 206, 168, 0.2)'),
      '--dsw-alias-state-idle-primary': p('#7f7f7f', '#a5a5a5'),
      '--dsw-alias-state-done-primary': p('#5e2cbc', '#c586c0'),
      '--dsw-alias-switch-thumb': p('#ffffff', '#ffffff'),
      '--dsw-alias-trajectory-accent': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-chart-messages': p('#0f4a85', '#6fc3df'),
      '--dsw-alias-chart-system': p('#515151', '#a5a5a5'),
      '--dsw-alias-chart-tools': p('#5e2cbc', '#c586c0'),

      '--dsw-alias-code-diff-added': p('rgba(9, 109, 72, 0.18)', 'rgba(181, 206, 168, 0.2)'),
      '--dsw-alias-code-diff-deleted': p('rgba(181, 32, 13, 0.18)', 'rgba(206, 145, 120, 0.2)'),
      '--dsw-alias-file-diff-added-bg': p('#e6f2ec', '#102618'),
      '--dsw-alias-file-diff-added-gutter': p('#d2ebdc', '#183a24'),
      '--dsw-alias-file-diff-added-marker': p('#096d48', '#b5cea8'),
      '--dsw-alias-file-diff-deleted-bg': p('#fae9e6', '#2e1714'),
      '--dsw-alias-file-diff-deleted-gutter': p('#f3d7d2', '#421f1b'),
      '--dsw-alias-file-diff-deleted-marker': p('#b5200d', '#ce9178'),

      '--dsw-alias-json-tree-hover': p('rgba(15, 74, 133, 0.12)', 'rgba(255, 255, 255, 0.1)'),
      '--dsw-alias-json-tree-icon': p('#292929', '#ffffff'),
      '--dsw-alias-json-tree-keyword': p('#0f4a85', '#569cd6'),
      '--dsw-alias-json-tree-number': p('#096d48', '#b5cea8'),
      '--dsw-alias-json-tree-property': p('#0451a5', '#9cdcfe'),
      '--dsw-alias-json-tree-punctuation': p('#000000', '#ffffff'),
      '--dsw-alias-json-tree-string': p('#0f4a85', '#ce9178'),

      '--dsw-alias-illustration-background': p('#ffffff', '#000000'),
      '--dsw-alias-illustration-backing': p('#dddddd', '#0c141f'),
      '--dsw-alias-illustration-detail': p('#6fc3df', '#6fc3df'),
      '--dsw-alias-illustration-inset': p('#ffffff', '#000000'),
      '--dsw-alias-illustration-shadow': p('rgba(0, 0, 0, 0.1)', 'rgba(0, 0, 0, 0.4)'),
      '--dsw-alias-illustration-surface': p('#f2f2f2', '#0c141f'),

      // Official hc_black.json & hc_light.json tokenColors mapped to Shiki's variable groups
      '--shiki-foreground': p('#000000', '#ffffff'),
      '--shiki-background': p('#f2f2f2', '#000000'),
      '--shiki-token-keyword': p('#0f4a85', '#569cd6'),
      '--shiki-token-string': p('#0f4a85', '#ce9178'),
      '--shiki-token-string-expression': p('#0f4a85', '#ce9178'),
      '--shiki-token-comment': p('#515151', '#7ca668'),
      '--shiki-token-function': p('#5e2cbc', '#dcdcaa'),
      '--shiki-token-parameter': p('#001080', '#9cdcfe'),
      '--shiki-token-constant': p('#096d48', '#b5cea8'),
      '--shiki-token-punctuation': p('#000000', '#ffffff'),
      '--shiki-token-link': p('#0f4a85', '#21a6ff'),
      '--shiki-token-inserted': p('#096d48', '#b5cea8'),
      '--shiki-token-deleted': p('#5a5a5a', '#ce9178'),
      '--shiki-token-changed': p('#0451a5', '#569cd6'),

      '--shiki-ansi-black': p('#000000', '#000000'),
      '--shiki-ansi-red': p('#b5200d', '#cd3131'),
      '--shiki-ansi-green': p('#096d48', '#0dbc79'),
      '--shiki-ansi-yellow': p('#895503', '#e5e510'),
      '--shiki-ansi-blue': p('#0f4a85', '#2472c8'),
      '--shiki-ansi-magenta': p('#800080', '#bc3fbc'),
      '--shiki-ansi-cyan': p('#185e73', '#11a8cd'),
      '--shiki-ansi-white': p('#292929', '#ffffff'),
      '--shiki-ansi-bright-black': p('#515151', '#a5a5a5'),
      '--shiki-ansi-bright-red': p('#cd3131', '#f14c4c'),
      '--shiki-ansi-bright-green': p('#02715d', '#23d18b'),
      '--shiki-ansi-bright-yellow': p('#cd9731', '#f5f543'),
      '--shiki-ansi-bright-blue': p('#006bbd', '#3b8eea'),
      '--shiki-ansi-bright-magenta': p('#800080', '#d670d6'),
      '--shiki-ansi-bright-cyan': p('#0451a5', '#29b8db'),
      '--shiki-ansi-bright-white': p('#000000', '#ffffff'),
    };

    var SOURCE_ID = 'dsh-miemie-vscode-theme';
    var STORAGE_KEY = 'miemie-vscode-theme:highContrast';
    var name = 'dsh-miemie-vscode-theme';
    var inject = ['theme', 'slots'];

    function readStoredHc() {
      try { return window.localStorage.getItem(STORAGE_KEY) === '1'; } catch (_) { return false; }
    }

    function makeSwitchRow(ctx, store, isZhFn) {
      function HcSwitchRow() {
        var hc = React.useSyncExternalStore(store.subscribe, store.getSnapshot);
        var isZh = isZhFn();
        var h = React.createElement;
        return h('div', {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            padding: '10px 0',
            width: '100%',
          },
        },
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 } },
            h('div', { style: { color: 'var(--dsw-alias-label-primary)', fontSize: '13px', lineHeight: 1.4 } },
              isZh ? '高对比度模式（VS Code High Contrast）' : 'High Contrast mode (VS Code High Contrast)'),
            h('div', { style: { color: 'var(--dsw-alias-label-secondary)', fontSize: '12px', lineHeight: 1.45 } },
              isZh
                ? (hc
                    ? '已开启：深外观为 High Contrast Dark（纯黑 #000000 + 青框 #6FC3DF + 橙焦点 #F38518），浅外观为 High Contrast Light（白底 + 深蓝框 #0F4A85）。'
                    : '已关闭：使用 VS Code Dark Modern / Light Modern 配色。开启后切换到官方高对比度配色，跟随深/浅外观自动切换。')
                : (hc
                    ? 'On: Dark HC (pure black + cyan contrast borders + orange focus) in dark mode, Light HC (white + navy borders) in light mode.'
                    : 'Off: VS Code Dark Modern / Light Modern. Turn on for official High Contrast palettes.')),
          ),
          h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': hc,
            'aria-label': isZh ? '切换高对比度模式' : 'Toggle High Contrast mode',
            onClick: store.toggle,
            style: {
              position: 'relative',
              flex: 'none',
              width: '36px',
              height: '20px',
              borderRadius: '999px',
              border: '1px solid var(--dsw-alias-border-selected)',
              background: hc ? 'var(--dsw-alias-button-primary-fill)' : 'var(--dsw-alias-bg-layer-3)',
              cursor: 'pointer',
              padding: 0,
              transition: 'background-color 0.12s ease',
            },
          },
            h('span', {
              'aria-hidden': true,
              style: {
                position: 'absolute',
                top: '2px',
                left: hc ? '17px' : '2px',
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                background: hc ? 'var(--dsw-alias-label-on-color)' : 'var(--dsw-alias-label-primary)',
                transition: 'left 0.12s ease',
              },
            }),
          ),
        );
      }
      return HcSwitchRow;
    }


    // VS Code icon main face blue (#23A8F2) with VS Code fold shade (#0065A9) depth.
    var VS_CODE_BRAND_BLUE = '#23A8F2';
    function BlueBrandMark(props) {
      var size = props && typeof props.size === 'number' ? props.size : 24;
      return React.createElement('span', {
        style: {
          color: VS_CODE_BRAND_BLUE,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 'none',
          filter: 'drop-shadow(1px 1px 0 rgba(0, 101, 169, 0.85)) drop-shadow(0 2px 5px rgba(35, 168, 242, 0.2))',
        },
      }, React.createElement(primitives.FishLogo, { size: size }));
    }

    function BlueBrandName() {
      return React.createElement('span', {
        style: {
          color: VS_CODE_BRAND_BLUE,
          display: 'inline-flex',
          alignItems: 'center',
          flex: 'none',
          minWidth: 'max-content',
        },
      }, React.createElement(primitives.BrandWordmark, { includeMark: false, size: 24 }));
    }

    function apply(ctx) {
      var overrideFn = function (source, tokens) {
        return ctx.theme.overrideTokens(source, tokens);
      };
      // Register override layer inside ctx.effect; keep disposer so disable/unload restores native theme.
      var storeRef = { current: null, layerDispose: null };
      ctx.effect(function () {
        // Initial layer registered via overrideTokens inside effect lifecycle
        var layerDisposer = overrideFn(SOURCE_ID, readStoredHc() ? HC_TOKENS : STD_TOKENS);
        storeRef.layerDispose = layerDisposer;
        var hc = readStoredHc();
        var listeners = [];
        var store = {
          getSnapshot: function () { return hc; },
          subscribe: function (fn) {
            listeners.push(fn);
            return function () { listeners = listeners.filter(function (l) { return l !== fn; }); };
          },
          toggle: function () {
            hc = !hc;
            try { window.localStorage.setItem(STORAGE_KEY, hc ? '1' : '0'); } catch (_) {}
            // Re-calling overrideTokens with the same source atomically replaces the whole layer.
            overrideFn(SOURCE_ID, hc ? HC_TOKENS : STD_TOKENS);
            for (var i = 0; i < listeners.length; i++) listeners[i]();
          },
        };
        storeRef.current = store;
        return function () {
          listeners = [];
          storeRef.current = null;
          if (typeof layerDisposer === 'function') layerDisposer();
          storeRef.layerDispose = null;
        };
      }, 'dsh-miemie-vscode-theme: overrideTokens');

      ctx.slots.inject('sidebar.brand.mark', function () {
        return ctx.slots.register({ name: 'sidebar.brand.mark', priority: -10 }, BlueBrandMark);
      });
      ctx.slots.inject('sidebar.brand.name', function () {
        return ctx.slots.register({ name: 'sidebar.brand.name', priority: -10 }, BlueBrandName);
      });
      ctx.slots.inject('settings.general.item', function () {
        var isZhFn = function () {
          try {
            var loc = typeof ctx.get === 'function' ? ctx.get('locale') : ctx.locale;
            var snap = loc && typeof loc.getSnapshot === 'function' ? loc.getSnapshot() : null;
            var active = snap && (snap.active || snap.locale);
            if (typeof active === 'string') return active.toLowerCase().indexOf('zh') === 0;
          } catch (_) {}
          return typeof navigator !== 'undefined' && String(navigator.language || '').toLowerCase().indexOf('zh') === 0;
        };
        return ctx.slots.register(
          { name: 'settings.general.item', id: 'miemie-vscode-hc', order: 10.5, label: function () { return isZhFn() ? '高对比度外观' : 'High Contrast' } },
          makeSwitchRow(ctx, {
            getSnapshot: function () { return storeRef.current ? storeRef.current.getSnapshot() : false; },
            subscribe: function (fn) { return storeRef.current ? storeRef.current.subscribe(fn) : function () {}; },
            toggle: function () { if (storeRef.current) storeRef.current.toggle(); },
          }, isZhFn),
        );
      });
    }

    module.exports = { name: name, inject: inject, apply: apply };
    return module.exports;
  },
});
