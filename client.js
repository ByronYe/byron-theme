/**
 * Byron Theme Workbench: One Dark-inspired theme and appearance controls for
 * the DeepSeek Harness Web GUI.
 *
 * The palette rides the public Client Theme service through `overrideTokens`
 * (the built-in `dark` appearance stays the durable host preference), while
 * the non-token details and the switcher chrome are plain scoped CSS and a
 * single attribute on the document root. On the Windows desktop app the
 * switcher is a `shell.overlay` occupant placed beside the host's caption
 * menubar (the global window title bar); elsewhere it falls back to the
 * conversation title bar's leading seat.
 */
window.__ModuleLoader__.load({
  id: 'byron-theme',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } = React
    const h = React.createElement

    const PACKAGE_ID = 'byron-theme'
    const NS = 'byron-theme'
    const SKIN = 'onedark'
    const SKIN_ATTR = 'data-byron-theme-skin'
    const STYLE_ID = 'byron-theme-skin-style'
    const STORAGE_KEY = 'byron-theme:skin'

    /**
     * One Dark palette values keyed by the CSS custom property the Theme
     * service publishes. Override layers need a light and a dark value; One
     * Dark is a dark theme, so both sides repeat the same value.
     */
    const ONEDARK_TOKEN_VALUES = {
      // Canvas and surfaces
      '--dsw-alias-bg-base': '#282c34',
      '--dsw-alias-bg-document-preview': '#282c34',
      '--dsw-alias-bg-document-selection': 'rgba(97, 175, 239, 0.32)',
      '--dsw-alias-bg-presentation-stage': '#1e2227',
      '--dsw-alias-bg-layer-1': '#2c313a',
      '--dsw-alias-bg-layer-2': '#30353f',
      '--dsw-alias-bg-layer-3': '#343a46',
      '--dsw-alias-bg-overlay': '#21252b',
      '--dsw-alias-bg-module-platform': '#2c313a',
      '--dsw-alias-bg-multi-select': '#2c313a',
      '--dsw-alias-bg-skeleton': 'rgba(171, 178, 191, 0.08)',
      '--dsw-alias-bg-mask-drop': 'rgba(40, 44, 52, 0.7)',
      '--dsw-specific-sidebar-fill': '#21252b',
      '--dsw-specific-sidebar-nav-item-active': '#2c313a',
      '--dsw-specific-sidebar-nav-item-active-accent': '#3e4451',
      '--dsw-specific-sidebar-right-flash': '#61afef',
      '--dsw-specific-input-major': '#2c313a',
      '--dsw-specific-login-input': '#21252b',
      '--dsw-specific-selector': '#2c313a',
      '--dsw-specific-tip': '#2c313a',
      '--dsw-specific-bubble': '#2c313a',
      '--dsw-specific-bubble-highlight': '#3e4451',
      '--dsw-specific-guide-hero': '#2c313a',
      '--dsw-specific-file-upload-track': 'rgba(171, 178, 191, 0.14)',
      '--dsw-menu-surface-fill': 'rgba(33, 37, 43, 0.82)',
      '--dsw-specific-menu': 'rgba(33, 37, 43, 0.82)',
      '--dsw-alias-menu-group-header-fill': 'rgba(33, 37, 43, 0.94)',

      // Borders
      '--dsw-alias-border-l1': 'rgba(171, 178, 191, 0.07)',
      '--dsw-alias-border-l2': 'rgba(171, 178, 191, 0.12)',
      '--dsw-alias-border-l2-darkmode-thin': 'rgba(171, 178, 191, 0.07)',
      '--dsw-alias-border-l3': 'rgba(171, 178, 191, 0.16)',
      '--dsw-alias-border-l4': 'rgba(171, 178, 191, 0.22)',
      '--dsw-alias-border-selected': '#61afef',
      '--dsw-alias-border-inverted': 'rgba(171, 178, 191, 0.06)',
      '--dsw-alias-border-inverted2': 'rgba(171, 178, 191, 0.08)',
      '--dsw-alias-appearance-selected-border': '#61afef',

      // Labels
      '--dsw-alias-label-primary': '#c0c7d3',
      '--dsw-alias-label-primary-dimmed': '#d7dae0',
      '--dsw-alias-label-primary-bluish': '#61afef',
      '--dsw-alias-label-primary-foreground': '#21252b',
      '--dsw-alias-label-primary-inverted': '#21252b',
      '--dsw-alias-label-secondary': '#abb2bf',
      '--dsw-alias-label-tertiary': '#9aa4b6',
      '--dsw-alias-label-caption': '#909aac',
      '--dsw-alias-label-dimmed': '#3e4451',
      '--dsw-alias-label-shimmer': 'rgba(171, 178, 191, 0.35)',
      '--dsw-alias-label-on-color': '#21252b',
      '--dsw-alias-label-document-preview': '#9aa4b6',
      '--dsw-alias-menu-icon': '#abb2bf',
      '--dsw-alias-link': '#61afef',

      // Brand
      '--dsw-alias-brand-primary': '#61afef',
      '--dsw-alias-brand-text': '#d7dae0',
      '--dsw-alias-brand-primary-invert': '#282c34',
      '--dsw-alias-brand-primary-new-colorprimary-new-color': '#61afef',

      // Buttons
      '--dsw-alias-button-primary-hover': '#7cc0f4',
      '--dsw-alias-button-primary-dimmed': '#3e4451',
      '--dsw-alias-button-elevated-fill': '#2c313a',
      '--dsw-alias-button-floating-fill': '#2c313a',
      '--dsw-alias-button-floating-hover': '#333842',
      '--dsw-alias-button-ghost-active-fill': '#3e4451',
      '--dsw-alias-button-ghost-active-hover': '#47505f',
      '--dsw-alias-button-ghost-active-border': '#5c6370',
      '--dsw-alias-button-info-fill': '#61afef',
      '--dsw-alias-button-info-hover': '#528bff',
      '--dsw-alias-button-contrast-fill': '#d7dae0',
      '--dsw-alias-appearance-selected-fill': '#3e4451',

      // Interaction fills
      '--dsw-alias-interactive-bg-hover': 'rgba(171, 178, 191, 0.07)',
      '--dsw-alias-interactive-bg-hover-solid': '#2c313a',
      '--dsw-alias-interactive-bg-active': 'rgba(171, 178, 191, 0.13)',
      '--dsw-alias-interactive-bg-hover-accent': 'rgba(97, 175, 239, 0.18)',
      '--dsw-alias-interactive-bg-hover-danger': 'rgba(224, 108, 117, 0.14)',
      '--dsw-alias-json-tree-hover': 'rgba(171, 178, 191, 0.05)',

      // States
      '--dsw-alias-state-error-primary': '#e06c75',
      '--dsw-alias-state-error-secondary': '#f08a92',
      '--dsw-alias-state-success-primary': '#98c379',
      '--dsw-alias-state-success-secondary': '#b3d39a',
      '--dsw-alias-state-success-tertiary': '#2e3c31',
      '--dsw-alias-state-warn-primary': '#e5c07b',
      '--dsw-alias-state-warn-secondary': '#ecd09d',
      '--dsw-alias-state-warn-label': '#e5c07b',
      '--dsw-alias-state-warn-tertiary': '#3b3426',
      '--dsw-alias-state-idle-primary': '#5c6370',
      '--dsw-alias-state-done-primary': '#c678dd',
      '--dsw-alias-state-business-primary': '#61afef',
      '--dsw-alias-state-business-tertiary': '#2b3a4b',
      '--dsw-alias-trajectory-accent': '#61afef',

      // Diffs
      '--dsw-alias-code-diff-added': 'rgba(152, 195, 121, 0.15)',
      '--dsw-alias-code-diff-deleted': 'rgba(224, 108, 117, 0.15)',
      '--dsw-alias-file-diff-added-bg': '#2b3630',
      '--dsw-alias-file-diff-added-gutter': '#253029',
      '--dsw-alias-file-diff-added-marker': '#98c379',
      '--dsw-alias-file-diff-deleted-bg': '#3a2d31',
      '--dsw-alias-file-diff-deleted-gutter': '#2e2326',
      '--dsw-alias-file-diff-deleted-marker': '#e06c75',

      // Markdown and code
      '--dsw-alias-markdown-citation': '#2c313a',
      '--dsw-alias-markdown-code-block-banner': '#2c313a',
      '--dsw-alias-markdown-code-block': '#21252b',
      '--dsw-alias-markdown-code-segment-selected': '#3e4451',
      '--dsw-alias-markdown-code-segment-unselected': '#282c34',
      '--dsw-alias-markdown-inline-code': '#2c313a',
      '--dsw-alias-markdown-placeholder': '#2c313a',
      '--dsw-alias-markdown-tag': '#3e4451',
      '--dsw-alias-turn-trigger-bg': '#2c313a',
      '--dsw-alias-turn-trigger-bg-hover': '#333842',
      '--dsw-linear-gradient-think': 'linear-gradient(180deg, #282c34 20.19%, rgba(40, 44, 52, 0) 100%)',
      '--dsw-linear-think-select': 'linear-gradient(180deg, #2c313a 20.19%, rgba(44, 49, 58, 0) 100%)',

      // Syntax highlighting (shiki css-variables theme)
      '--shiki-foreground': '#abb2bf',
      '--shiki-background': '#21252b',
      '--shiki-token-constant': '#d19a66',
      '--shiki-token-string': '#98c379',
      '--shiki-token-comment': '#8f97a8',
      '--shiki-token-keyword': '#c678dd',
      '--shiki-token-parameter': '#e06c75',
      '--shiki-token-function': '#61afef',
      '--shiki-token-string-expression': '#56b6c2',
      '--shiki-token-punctuation': '#abb2bf',
      '--shiki-token-link': '#61afef',

      // Scrollbars
      '--dsw-alias-scrollbar-bg-l1': '#4b5263',
      '--dsw-alias-scrollbar-bg-l2': '#4b5263',
      '--dsw-alias-scrollbar-hover-l1': '#5c6370',
      '--dsw-alias-scrollbar-hover-l2': '#6b7385',

      // JSON tree
      '--dsw-alias-json-tree-icon': '#5c6370',
      '--dsw-alias-json-tree-keyword': '#d19a66',
      '--dsw-alias-json-tree-number': '#d19a66',
      '--dsw-alias-json-tree-property': '#e06c75',
      '--dsw-alias-json-tree-punctuation': '#abb2bf',
      '--dsw-alias-json-tree-string': '#98c379',

      // Charts and cards
      '--dsw-alias-chart-messages': '#61afef',
      '--dsw-alias-chart-system': '#5c6370',
      '--dsw-alias-chart-tools': '#c678dd',
      '--dsw-alias-card-fill': '#2c313a',
      '--dsw-alias-card-fill-hover': '#333842',
      '--dsw-alias-card-tile-fill': 'rgba(171, 178, 191, 0.05)',

      // Hover cards, tooltips, toasts
      '--dsw-alias-hovercard-bg': '#21252b',
      '--dsw-alias-hovercard-label-primary': '#d7dae0',
      '--dsw-alias-hovercard-label-secondary': '#abb2bf',
      '--dsw-alias-hovercard-label-tertiary': '#9aa4b6',
      '--dsw-alias-hovercard-state-done': '#c678dd',
      '--dsw-alias-hovercard-state-error': '#e06c75',
      '--dsw-alias-tooltip-bg': '#21252b',
      '--dsw-alias-tooltip-label': '#d7dae0',
      '--dsw-alias-toast-bg': '#333842',
      '--dsw-alias-toast-label': '#d7dae0',
      '--dsw-alias-toast-action': '#61afef',

      // Illustration placeholders
      '--dsw-alias-illustration-background': '#2c313a',
      '--dsw-alias-illustration-backing': '#3e4451',
      '--dsw-alias-illustration-detail': '#5c6370',
      '--dsw-alias-illustration-surface': '#3e4451',
      '--dsw-alias-illustration-shadow': '#262b33',
      '--dsw-alias-illustration-inset': '#2c313a',

      // Misc
      '--dsw-alias-switch-thumb': '#abb2bf',
    }

    const ONEDARK_TOKENS = Object.fromEntries(
      Object.entries(ONEDARK_TOKEN_VALUES).map(([name, value]) => [name, { light: value, dark: value }]),
    )

    /** Switcher copy, registered through the Client locale service. */
    const EN = {
      'trigger': 'Change theme',
      'triggerNamed': 'Change theme (current: {name})',
      'menuButtonNamed': 'Theme (current: {name})',
      'menu': 'Theme',
      'brand': 'Byron Theme Workbench',
      'heading': 'Theme',
      'group.plugin': 'Plugin theme',
      'group.builtin': 'Built-in appearance',
      'category.colors': 'Colors',
      'category.layout': 'Layout',
      'category.features': 'Features',
      'category.colorsHint': 'Choose One Dark or switch back to a built-in appearance.',
      'category.layoutHint': 'Give the conversation more room and make answers easier to scan.',
      'category.featuresHint': 'Behavior toggles for typing and zooming.',
      'soon': 'Coming soon',
      'back': 'Back to theme menu',
      'feature.zoom': 'Ctrl+wheel zoom',
      'feature.zoomHint': 'Adjusts the text, code, and terminal font sizes',
      'feature.zoomTip': 'Ctrl+wheel zoom adjusts the text, code, and terminal font sizes. Current: text {text} · code {code} · terminal {terminal}.',
      'feature.zoomSizes': 'Font sizes: text {text} · code {code} · terminal {terminal}',
      'feature.ctrlEnter': 'Ctrl+Enter for newline',
      'feature.ctrlEnterHint': 'In the composer, Ctrl+Enter inserts a new line instead of sending. Turn this off to restore the host’s Ctrl+Enter behavior.',
      'layout.hideLeft': 'Hide left history',
      'layout.hideLeftHint': 'Hide the turn-navigation rail beside the chat. The transcript and composer widen into the freed space.',
      'layout.hideRight': 'Hide right info',
      'layout.hideRightHint': 'Hide the right info panel (environment, subagents, and more). The conversation widens to use its room.',
      'layout.output': 'Polish output typography',
      'layout.outputHint': 'Scales headings and emphasis, opens up line height and paragraph spacing, and improves list, quote, and code hierarchy.',
      'option.onedark': 'One Dark',
      'option.onedarkHint': 'One Dark: a calm dark palette with soft contrast and colorful code syntax.',
      'option.system': 'System',
      'option.systemHint': 'Follow the operating system’s current light or dark appearance.',
      'option.light': 'Light',
      'option.lightHint': 'Always use the light appearance.',
      'option.dark': 'Dark',
      'option.darkHint': 'Always use the dark appearance.',
    }
    const ZH = {
      'trigger': '切换主题',
      'triggerNamed': '切换主题（当前：{name}）',
      'menuButtonNamed': '主题（当前：{name}）',
      'menu': '主题',
      'brand': 'Byron 主题与外观工作台',
      'heading': '主题',
      'group.plugin': '插件主题',
      'group.builtin': '内置外观',
      'category.colors': '配色',
      'category.layout': '布局',
      'category.features': '功能',
      'category.colorsHint': '选择 One Dark，或切换回宿主内置外观。',
      'category.layoutHint': '给对话更多空间，让长回答更有层次、更好读。',
      'category.featuresHint': '输入与缩放的行为开关。',
      'soon': '即将推出',
      'back': '返回主题菜单',
      'feature.zoom': 'Ctrl+滚轮缩放',
      'feature.zoomHint': '调整正文、代码与终端字号',
      'feature.zoomTip': 'Ctrl+滚轮缩放会调整正文、代码与终端字号。当前：正文 {text} · 代码 {code} · 终端 {terminal}。',
      'feature.zoomSizes': '当前字号：正文 {text} · 代码 {code} · 终端 {terminal}',
      'feature.ctrlEnter': 'Ctrl+回车换行',
      'feature.ctrlEnterHint': '在输入框内用 Ctrl+回车换行，不会发送消息。关闭后恢复宿主的 Ctrl+回车行为。',
      'layout.hideLeft': '隐藏左侧历史对话',
      'layout.hideLeftHint': '隐藏对话旁的轮次导航（历史对话），把空间让给正文和输入框。',
      'layout.hideRight': '隐藏右侧信息',
      'layout.hideRightHint': '隐藏右侧的环境、子智能体等信息面板，把空间让给对话。',
      'layout.output': '输出内容渲染优化',
      'layout.outputHint': '放大标题与重点，增加行高和段距，优化列表、引用与代码的阅读层次。',
      'option.onedark': 'One Dark',
      'option.onedarkHint': 'One Dark：深色底、柔和文字与彩色语法高亮。',
      'option.system': '跟随系统',
      'option.systemHint': '跟随系统当前的浅色或深色外观。',
      'option.light': '浅色',
      'option.lightHint': '始终使用浅色外观。',
      'option.dark': '深色',
      'option.darkHint': '始终使用深色外观。',
    }

    const SKIN_CSS = `
.byron-theme-trigger {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.byron-theme-trigger:hover,
.byron-theme-trigger[aria-expanded="true"] {
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.byron-theme-trigger[data-active="true"] {
  color: var(--dsw-alias-state-business-primary);
}
.byron-theme-trigger:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.byron-theme-active-dot {
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary);
  pointer-events: none;
}

/* The Windows desktop caption row is window chrome, so its trigger mirrors
   the host caption menubar buttons: 28px tall, 14px text, 6px radius. */
.byron-theme-titlebar-slot {
  position: fixed;
  top: 0;
  z-index: 1101;
  display: flex;
  align-items: center;
  height: var(--dsh-windows-titlebar-height, 40px);
  pointer-events: auto;
  -webkit-app-region: no-drag;
}
.byron-theme-titlebar-trigger {
  width: auto;
  height: 28px;
  padding: 0 10px;
  gap: 4px;
  border-radius: 6px;
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  cursor: default;
  -webkit-app-region: no-drag;
}
.byron-theme-titlebar-trigger:hover,
.byron-theme-titlebar-trigger[aria-expanded="true"] {
  color: var(--dsw-alias-label-primary);
}
.byron-theme-titlebar-trigger:focus-visible {
  outline-offset: -2px;
  border-radius: 6px;
}
.byron-theme-titlebar-trigger svg {
  width: 16px;
  height: 16px;
}
.byron-theme-titlebar-trigger .byron-theme-active-dot {
  position: static;
  display: inline-block;
  flex: none;
}
html[data-fullscreen] .byron-theme-titlebar-slot {
  display: none;
}
.byron-theme-menu-layer {
  position: fixed;
  z-index: 900;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}
.byron-theme-menu {
  position: relative;
  box-sizing: border-box;
  flex: none;
  width: 316px;
  max-width: calc(100vw - 16px);
  padding: 10px 10px 12px;
  overflow: visible;
  border: 0;
  border-radius: 16px;
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-overlay));
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(40px) saturate(150%));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(40px) saturate(150%));
  box-shadow: var(--dsw-elevation-prominent, 0 12px 32px rgba(0, 0, 0, 0.3));
  color: var(--dsw-alias-label-primary);
  font-size: 15px;
  line-height: 22px;
  text-align: left;
}
.byron-theme-menu-heading {
  padding: 12px 14px 10px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.02em;
}
.byron-theme-menu-brand {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
}
.byron-theme-menu-brand-name {
  color: var(--dsw-alias-label-primary);
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.01em;
}
.byron-theme-menu-brand-subtitle {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  letter-spacing: 0.02em;
}
.byron-theme-group-label {
  padding: 10px 14px 6px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.02em;
}
.byron-theme-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  width: 100%;
  min-height: 52px;
  padding: 13px 14px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 15px;
  line-height: 22px;
  text-align: left;
  cursor: pointer;
}
.byron-theme-item + .byron-theme-item {
  margin-top: 4px;
}
.byron-theme-item[aria-expanded="true"] {
  background: var(--dsw-alias-interactive-bg-hover);
}
.byron-theme-item:hover,
.byron-theme-item[aria-checked="true"] {
  background: var(--dsw-alias-interactive-bg-hover);
}
.byron-theme-item:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.byron-theme-item-label {
  flex: 1 1 auto;
  min-width: 0;
}
.byron-theme-item[aria-disabled="true"] {
  color: var(--dsw-alias-label-tertiary);
  cursor: default;
}
.byron-theme-item[aria-disabled="true"]:hover {
  background: transparent;
}
.byron-theme-category-meta {
  flex: none;
  margin-left: auto;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
  line-height: 22px;
}
.byron-theme-chevron {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-label-tertiary);
}
.byron-theme-soon {
  flex: none;
  margin-left: auto;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}
.byron-theme-submenu-head {
  display: flex;
  align-items: center;
  gap: 2px;
  box-sizing: border-box;
  min-height: 40px;
  padding: 6px 4px 6px 2px;
  margin-bottom: 4px;
}
.byron-theme-back {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.byron-theme-back:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.byron-theme-back:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.byron-theme-submenu-title {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.02em;
}
.byron-theme-hint {
  padding: 0 10px 5px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}
.byron-theme-glyph {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-label-tertiary);
}
.byron-theme-swatch {
  display: grid;
  flex: none;
  grid-template-columns: 6px 6px;
  gap: 2px;
  width: 16px;
  height: 16px;
  place-content: center;
}
.byron-theme-swatch > span {
  width: 6px;
  height: 6px;
  border-radius: 2px;
}
.byron-theme-check {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-state-business-primary);
  visibility: hidden;
}
.byron-theme-item[aria-checked="true"] .byron-theme-check {
  visibility: visible;
}
.byron-theme-tip {
  --byron-theme-tip-bg: var(--dsw-specific-menu, var(--dsw-alias-bg-overlay));
  position: absolute;
  z-index: 2;
  top: 50%;
  left: calc(100% + 12px);
  box-sizing: border-box;
  width: max-content;
  max-width: 264px;
  padding: 9px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--byron-theme-tip-bg);
  box-shadow: var(--dsw-elevation-prominent, 0 10px 28px rgba(0, 0, 0, 0.3));
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 400;
  line-height: 19px;
  letter-spacing: 0.01em;
  white-space: normal;
  text-align: left;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transform: translate(-4px, -50%);
  transition: opacity 120ms ease, transform 120ms ease, visibility 120ms ease;
}
.byron-theme-tip::before {
  position: absolute;
  top: 50%;
  left: -5px;
  width: 9px;
  height: 9px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  border-left: 1px solid var(--dsw-alias-border-l2);
  background: var(--byron-theme-tip-bg);
  content: '';
  transform: translateY(-50%) rotate(45deg);
}
.byron-theme-item:hover > .byron-theme-tip,
.byron-theme-item:focus-visible > .byron-theme-tip {
  opacity: 1;
  visibility: visible;
  transform: translate(0, -50%);
}
.byron-theme-menu-layer[data-submenu] > .byron-theme-menu:first-child .byron-theme-tip {
  display: none;
}
.byron-theme-sep {
  height: 1px;
  margin: 12px 10px;
  background: var(--dsw-alias-border-l2);
}

/* Layout: hide the chat's turn-history rail, and let the transcript and
   composer use the room freed by a hidden rail / Session panel. */
html[data-byron-theme-hide-rail] nav:has(button[data-index]) {
  display: none !important;
}
html[data-byron-theme-expand] [data-conversation-content] {
  --dsh-chat-user-width: calc(var(--dsh-conversation-column-width) - 64px - var(--dsh-chat-end-reserve, 0px)) !important;
}
html[data-byron-theme-expand]:not([data-byron-theme-hide-rail]) [data-conversation-content] {
  --dsh-chat-user-width: calc(var(--dsh-conversation-column-width) - 96px - 2 * var(--dsh-chat-end-reserve, 0px)) !important;
}

/* Output typography. JS tags only assistant prose roots, so reasoning rows,
   user bubbles, tool cards, and compact Markdown keep their own styling. */
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] {
  --byron-theme-output-accent: var(--dsw-alias-state-business-primary);
  --byron-theme-output-tint: color-mix(in srgb, var(--byron-theme-output-accent) 12%, transparent);
  font-size: 0.95em;
  line-height: 1.9;
  letter-spacing: 0.006em;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > p {
  margin: 1em 0;
  orphans: 2;
  widows: 2;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > :is(h1, h2, h3, h4, h5, h6):first-child,
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > p[data-byron-theme-output-heading]:first-child {
  margin-top: 0.42em;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > h1 {
  margin: 1.65em 0 0.7em;
  padding-bottom: 0.38em;
  border-bottom: 1px solid color-mix(in srgb, var(--byron-theme-output-accent) 38%, transparent);
  font-size: 1.88em;
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -0.018em;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > h2 {
  margin: 1.55em 0 0.65em;
  padding-left: 0.68em;
  border-left: 4px solid var(--byron-theme-output-accent);
  font-size: 1.52em;
  line-height: 1.35;
  font-weight: 700;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > h3 {
  margin: 1.3em 0 0.48em;
  font-size: 1.24em;
  line-height: 1.45;
  font-weight: 700;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > h4 {
  margin: 1.05em 0 0.35em;
  color: var(--dsw-alias-label-secondary);
  font-size: 1.08em;
  font-weight: 700;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] :is(h5, h6) {
  margin: 0.9em 0 0.3em;
  color: var(--dsw-alias-label-secondary);
  font-size: 0.99em;
  font-weight: 700;
  letter-spacing: 0.035em;
}
/* Plain-text lead-ins that end in a colon are the model's most common
   pseudo-section titles; give them a real section-head weight and rule. */
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > p[data-byron-theme-output-heading] {
  margin: 1.6em 0 0.7em;
  padding: 0.12em 0 0.12em 0.72em;
  border-left: 4px solid var(--byron-theme-output-accent);
  border-radius: 2px;
  background: linear-gradient(90deg, var(--byron-theme-output-tint), transparent 82%);
  color: var(--dsw-alias-label-primary);
  font-size: 1.27em;
  line-height: 1.55;
  font-weight: 700;
  letter-spacing: 0.006em;
  break-after: avoid;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > p[data-byron-theme-output-heading] + :is(p, ul, ol, blockquote, pre) {
  margin-top: 0.55em;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] strong {
  color: var(--dsw-alias-label-primary);
  font-weight: 700;
  background-image: linear-gradient(to top, var(--byron-theme-output-tint) 0, var(--byron-theme-output-tint) 0.36em, transparent 0.36em);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] > :is(ul, ol) {
  margin: 0.85em 0 1.1em;
  padding-left: 1.45em;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] li {
  margin-top: 0.55em;
  line-height: 1.82;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] li:first-child {
  margin-top: 0;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] li > :is(ul, ol) {
  margin-top: 0.42em;
  margin-bottom: 0.4em;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] li > p {
  margin: 0.42em 0;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] li::marker {
  color: var(--byron-theme-output-accent);
  font-weight: 650;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] blockquote {
  margin: 1.15em 0;
  padding: 0.7em 1em 0.7em 1.05em;
  border-left: 3px solid var(--byron-theme-output-accent);
  border-radius: 0 7px 7px 0;
  background: var(--byron-theme-output-tint);
  color: var(--dsw-alias-label-secondary);
  line-height: 1.82;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] blockquote > :first-child {
  margin-top: 0;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] blockquote > :last-child {
  margin-bottom: 0;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] hr {
  height: 1px;
  margin: 2em 0;
  background: color-mix(in srgb, var(--byron-theme-output-accent) 28%, transparent);
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] :not(pre) > code {
  padding: 0.08em 0.4em;
  border-color: color-mix(in srgb, var(--byron-theme-output-accent) 28%, var(--dsw-alias-border-l1));
  border-radius: 5px;
  color: var(--dsw-alias-label-primary);
  font-size: 0.86em !important;
}
html[data-byron-theme-output-rich] [data-byron-theme-output-prose] th {
  color: var(--dsw-alias-label-primary);
  font-weight: 680;
}

/* One Dark-only details that the alias tokens cannot express. */
html[${SKIN_ATTR}="${SKIN}"] ::selection {
  background-color: rgba(97, 175, 239, 0.3);
  color: #ffffff;
}
html[${SKIN_ATTR}="${SKIN}"] textarea,
html[${SKIN_ATTR}="${SKIN}"] input,
html[${SKIN_ATTR}="${SKIN}"] [contenteditable="true"] {
  caret-color: #528bff;
}
`

    function PaletteIcon() {
      return h(
        'svg',
        {
          width: 18,
          height: 18,
          viewBox: '0 0 20 20',
          fill: 'none',
          'aria-hidden': true,
        },
        h('path', {
          d: 'M10 2.7c-4.1 0-7.3 3-7.3 6.9 0 4.4 3.5 7.7 7.8 7.7 1 0 1.8-.7 1.8-1.6 0-.5-.2-.8-.4-1.1-.2-.2-.3-.5-.3-.8 0-.9.8-1.6 1.7-1.6h1.8c2.5 0 4.2-1.8 4.2-4.2 0-3-3.4-5.3-9.3-5.3Z',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinejoin: 'round',
        }),
        h('circle', { cx: 6.3, cy: 9.2, r: 1.05, fill: '#61afef' }),
        h('circle', { cx: 8.5, cy: 6.3, r: 1.05, fill: '#98c379' }),
        h('circle', { cx: 11.7, cy: 5.5, r: 1.05, fill: '#c678dd' }),
        h('circle', { cx: 14.2, cy: 7.5, r: 1.05, fill: '#e5c07b' }),
      )
    }

    function BuiltinGlyph({ id }) {
      const svg = {
        width: 16,
        height: 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }
      if (id === 'light') {
        return h(
          'svg',
          svg,
          h('circle', { cx: 12, cy: 12, r: 4 }),
          h('path', {
            d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41',
          }),
        )
      }
      if (id === 'dark') {
        return h('svg', svg, h('path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' }))
      }
      return h(
        'svg',
        svg,
        h('circle', { cx: 12, cy: 12, r: 9 }),
        h('path', { d: 'M12 3a9 9 0 0 1 0 18Z', fill: 'currentColor', stroke: 'none' }),
      )
    }

    function CheckIcon() {
      return h(
        'svg',
        {
          width: 14,
          height: 14,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M3.2 8.4l3 3.1 6.6-6.8' }),
      )
    }

    function ChevronIcon() {
      return h(
        'svg',
        {
          width: 14,
          height: 14,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M6 3.5 10.5 8 6 12.5' }),
      )
    }

    function BackIcon() {
      return h(
        'svg',
        {
          width: 14,
          height: 14,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M9.5 3.5 5 8l4.5 4.5' }),
      )
    }

    return {
      inject: ['slots', 'theme', 'locale'],
      apply(ctx) {
        let skinActive = false
        let overrideDispose = null
        let disposed = false
        const listeners = new Set()
        const root = document.documentElement

        const readSaved = () => {
          try {
            return window.localStorage.getItem(STORAGE_KEY)
          } catch {
            return null
          }
        }
        const writeSaved = (value) => {
          try {
            window.localStorage.setItem(STORAGE_KEY, value)
          } catch {
            // A blocked storage area only loses the remembered choice.
          }
        }
        const setSkinAttribute = (on) => {
          if (on) root.setAttribute(SKIN_ATTR, SKIN)
          else if (root.getAttribute(SKIN_ATTR) === SKIN) root.removeAttribute(SKIN_ATTR)
        }
        const notify = () => {
          for (const listener of Array.from(listeners)) listener()
        }
        const disposeOverride = () => {
          const dispose = overrideDispose
          overrideDispose = null
          if (dispose) dispose()
        }

        const activateSkin = () => {
          if (disposed || skinActive) return
          try {
            if (ctx.theme.getTheme().active.colorScheme !== 'dark') ctx.theme.setTheme('dark')
            if (ctx.theme.getTheme().active.colorScheme !== 'dark') return
            overrideDispose = ctx.theme.overrideTokens(PACKAGE_ID, ONEDARK_TOKENS)
          } catch (error) {
            console.error('[byron-theme] Could not enable One Dark:', error)
            return
          }
          skinActive = true
          setSkinAttribute(true)
          writeSaved(SKIN)
          notify()
        }

        const deactivateSkin = (remember = true) => {
          if (!skinActive) return
          skinActive = false
          setSkinAttribute(false)
          disposeOverride()
          if (remember) writeSaved('default')
          notify()
        }

        ctx.on('theme/change', (snapshot) => {
          if (disposed) return
          if (skinActive && snapshot.active.colorScheme !== 'dark') deactivateSkin(true)
        })

        ctx.effect(() => {
          const style = document.createElement('style')
          style.id = STYLE_ID
          style.textContent = SKIN_CSS
          document.head.appendChild(style)

          try {
            if (readSaved() === SKIN) {
              if (ctx.theme.getTheme().active.colorScheme === 'dark') {
                overrideDispose = ctx.theme.overrideTokens(PACKAGE_ID, ONEDARK_TOKENS)
                skinActive = true
                setSkinAttribute(true)
                notify()
              } else {
                writeSaved('default')
              }
            }
          } catch (error) {
            console.error('[byron-theme] Could not restore One Dark:', error)
          }

          return () => {
            disposed = true
            skinActive = false
            setSkinAttribute(false)
            disposeOverride()
            style.remove()
            listeners.clear()
            zoomListeners.clear()
            ctrlEnterListeners.clear()
            hideRailListeners.clear()
            outputEnhanceListeners.clear()
          }
        }, 'byron-theme: One Dark skin and stylesheet')

        ctx.effect(
          () => ctx.locale.register(NS, { zh: ZH, en: EN }),
          'byron-theme: switcher dictionaries',
        )

        ctx.effect(() => {
          let wheelAccum = 0
          const onWheel = (event) => {
            if (!event.ctrlKey && !event.metaKey) {
              wheelAccum = 0
              return
            }
            if (!wheelZoomEnabled) return
            const target = event.target
            if (target instanceof Element && target.closest('[data-office-viewport]') !== null) return
            event.preventDefault()
            event.stopPropagation()
            const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? 400 : 1
            wheelAccum += event.deltaY * unit
            if (Math.abs(wheelAccum) < 40) return
            const direction = wheelAccum < 0 ? 1 : -1
            wheelAccum = 0
            const sizes = ctx.theme.getTheme().fontSizes
            for (const role of FONT_ROLES) {
              const limit = FONT_SIZE_LIMITS[role]
              const next = Math.min(limit.max, Math.max(limit.min, sizes[role] + direction))
              if (next === sizes[role]) continue
              try {
                ctx.theme.setFontSize(role, next)
              } catch (error) {
                console.error('[byron-theme] Could not zoom font size:', error)
              }
            }
          }
          window.addEventListener('wheel', onWheel, { passive: false, capture: true })
          return () => {
            window.removeEventListener('wheel', onWheel, { capture: true })
            wheelAccum = 0
          }
        }, 'byron-theme: Ctrl+wheel font-size zoom')

        ctx.effect(() => {
          const onKeyDown = (event) => {
            if (!ctrlEnterEnabled || event.key !== 'Enter') return
            if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return
            if (event.ctrlKey && event.metaKey) return
            if (event.isComposing || event.keyCode === 229) return
            const target = event.target
            if (!(target instanceof Element) || target.closest('[data-composer-input]') === null) return
            // Turn Ctrl/Cmd+Enter into the host's Shift+Enter line-break path
            // instead of letting the composer's accelerated submit gesture run.
            Object.defineProperty(event, 'ctrlKey', { value: false, configurable: true })
            Object.defineProperty(event, 'metaKey', { value: false, configurable: true })
            Object.defineProperty(event, 'shiftKey', { value: true, configurable: true })
          }
          window.addEventListener('keydown', onKeyDown, true)
          return () => window.removeEventListener('keydown', onKeyDown, true)
        }, 'byron-theme: Ctrl+Enter line break')

        const subscribeSkin = (listener) => {
          listeners.add(listener)
          return () => {
            listeners.delete(listener)
          }
        }
        const getSkinSnapshot = () => skinActive

        const WHEEL_ZOOM_KEY = 'byron-theme:wheel-zoom'
        const FONT_ROLES = ['text', 'code', 'terminal']
        const FONT_SIZE_LIMITS = {
          text: { min: 10, max: 22 },
          code: { min: 10, max: 16 },
          terminal: { min: 10, max: 20 },
        }
        const readWheelZoom = () => {
          try {
            return window.localStorage.getItem(WHEEL_ZOOM_KEY) !== 'off'
          } catch {
            return true
          }
        }
        let wheelZoomEnabled = readWheelZoom()
        const zoomListeners = new Set()
        const subscribeWheelZoom = (listener) => {
          zoomListeners.add(listener)
          return () => {
            zoomListeners.delete(listener)
          }
        }
        const getWheelZoomSnapshot = () => wheelZoomEnabled
        const setWheelZoomEnabled = (enabled) => {
          if (wheelZoomEnabled === enabled) return
          wheelZoomEnabled = enabled
          try {
            window.localStorage.setItem(WHEEL_ZOOM_KEY, enabled ? 'on' : 'off')
          } catch {
            // A blocked storage area only forgets the toggle after reload.
          }
          for (const listener of Array.from(zoomListeners)) listener()
        }

        const CTRL_ENTER_KEY = 'byron-theme:ctrl-enter-newline'
        const readCtrlEnter = () => {
          try {
            return window.localStorage.getItem(CTRL_ENTER_KEY) !== 'off'
          } catch {
            return true
          }
        }
        let ctrlEnterEnabled = readCtrlEnter()
        const ctrlEnterListeners = new Set()
        const subscribeCtrlEnter = (listener) => {
          ctrlEnterListeners.add(listener)
          return () => {
            ctrlEnterListeners.delete(listener)
          }
        }
        const getCtrlEnterSnapshot = () => ctrlEnterEnabled
        const setCtrlEnterEnabled = (enabled) => {
          if (ctrlEnterEnabled === enabled) return
          ctrlEnterEnabled = enabled
          try {
            window.localStorage.setItem(CTRL_ENTER_KEY, enabled ? 'on' : 'off')
          } catch {
            // A blocked storage area only forgets the toggle after reload.
          }
          for (const listener of Array.from(ctrlEnterListeners)) listener()
        }

        const getSessionPanelToggle = () => document.querySelector('[data-session-panel-toggle]')
        const isSessionPanelHidden = () => {
          const toggle = getSessionPanelToggle()
          if (toggle !== null && !toggle.hasAttribute('aria-disabled')) {
            return toggle.getAttribute('aria-expanded') === 'false'
          }
          // Until the panel has a mounted Chat probe its toggle is disabled;
          // treating that transient as "hidden" would expand the transcript
          // before the panel ever gets a chance to reserve its dock.
          return false
        }

        const HIDE_RAIL_KEY = 'byron-theme:hide-rail'
        const readHideRail = () => {
          try {
            return window.localStorage.getItem(HIDE_RAIL_KEY) === 'on'
          } catch {
            return false
          }
        }
        let hideRailEnabled = readHideRail()
        const hideRailListeners = new Set()
        const subscribeHideRail = (listener) => {
          hideRailListeners.add(listener)
          return () => {
            hideRailListeners.delete(listener)
          }
        }
        const getHideRailSnapshot = () => hideRailEnabled
        const setHideRailEnabled = (enabled) => {
          if (hideRailEnabled === enabled) return
          hideRailEnabled = enabled
          try {
            window.localStorage.setItem(HIDE_RAIL_KEY, enabled ? 'on' : 'off')
          } catch {
            // A blocked storage area only forgets the toggle after reload.
          }
          for (const listener of Array.from(hideRailListeners)) listener()
        }

        const OUTPUT_KEY = 'byron-theme:output-enhance'
        const OUTPUT_PROSE_ATTR = 'data-byron-theme-output-prose'
        const OUTPUT_HEADING_ATTR = 'data-byron-theme-output-heading'
        const readOutputEnhance = () => {
          try {
            return window.localStorage.getItem(OUTPUT_KEY) !== 'off'
          } catch {
            return true
          }
        }
        let outputEnhanceEnabled = readOutputEnhance()
        const outputEnhanceListeners = new Set()
        const subscribeOutputEnhance = (listener) => {
          outputEnhanceListeners.add(listener)
          return () => {
            outputEnhanceListeners.delete(listener)
          }
        }
        const getOutputEnhanceSnapshot = () => outputEnhanceEnabled
        const setOutputEnhanceEnabled = (enabled) => {
          if (outputEnhanceEnabled === enabled) return
          outputEnhanceEnabled = enabled
          try {
            window.localStorage.setItem(OUTPUT_KEY, enabled ? 'on' : 'off')
          } catch {
            // A blocked storage area only forgets the toggle after reload.
          }
          for (const listener of Array.from(outputEnhanceListeners)) listener()
        }
        const isMarkdownRoot = (element) => {
          for (const token of element.classList) {
            if (token.endsWith('_markdown')) return true
          }
          return false
        }
        const decorateAssistantOutput = () => {
          const steps = document.querySelectorAll('[data-chat-flow-kind="assistant-step"]')
          for (const step of steps) {
            for (const root of step.querySelectorAll('div[class]')) {
              if (!isMarkdownRoot(root) || root.closest('[data-variant="think"]') !== null) continue
              root.setAttribute(OUTPUT_PROSE_ATTR, '')
              for (const paragraph of root.querySelectorAll('p')) {
                let heading = false
                if (paragraph.parentElement === root) {
                  const text = (paragraph.textContent || '').replace(/\u200b/g, '').replace(/\s+/g, ' ').trim()
                  if (text.length > 0 && text.length <= 56 && paragraph.querySelector('br, img, pre, table, input') === null) {
                    const onlyStrong = paragraph.children.length === 1
                      && paragraph.children[0].tagName === 'STRONG'
                      && text.length <= 44
                      && (paragraph.children[0].textContent || '').replace(/\s+/g, ' ').trim() === text
                    heading = onlyStrong || /[:：]$/.test(text)
                  }
                }
                if (heading) paragraph.setAttribute(OUTPUT_HEADING_ATTR, '')
                else paragraph.removeAttribute(OUTPUT_HEADING_ATTR)
              }
            }
          }
        }
        const clearAssistantOutputMarks = () => {
          for (const element of document.querySelectorAll(`[${OUTPUT_PROSE_ATTR}], [${OUTPUT_HEADING_ATTR}]`)) {
            element.removeAttribute(OUTPUT_PROSE_ATTR)
            element.removeAttribute(OUTPUT_HEADING_ATTR)
          }
        }

        const readTitlebarLeft = () => {
          const menu = document.querySelector('[data-windows-menu]')
          if (!menu) return null
          const rect = menu.getBoundingClientRect()
          if (rect.width === 0) return null
          return Math.round(rect.right + 4)
        }

        function ThemeSwitcher(props) {
          const variant = props.variant === 'titlebar' ? 'titlebar' : 'header'
          const t = typeof props.t === 'function' ? props.t : (key) => EN[key] || key
          const preference = props.useTheme((snapshot) => snapshot.preference)
          const fontSizes = props.useTheme((snapshot) => snapshot.fontSizes)
          const skinOn = useSyncExternalStore(subscribeSkin, getSkinSnapshot, getSkinSnapshot)
          const zoomOn = useSyncExternalStore(subscribeWheelZoom, getWheelZoomSnapshot, getWheelZoomSnapshot)
          const ctrlEnterOn = useSyncExternalStore(subscribeCtrlEnter, getCtrlEnterSnapshot, getCtrlEnterSnapshot)
          const hideRailOn = useSyncExternalStore(subscribeHideRail, getHideRailSnapshot, getHideRailSnapshot)
          const outputEnhanceOn = useSyncExternalStore(subscribeOutputEnhance, getOutputEnhanceSnapshot, getOutputEnhanceSnapshot)
          const rightPanelHidden = isSessionPanelHidden()
          const [open, setOpen] = useState(false)
          const [, bumpLayout] = useState(0)
          const [view, setView] = useState('root')
          const [position, setPosition] = useState(null)
          const [titlebarLeft, setTitlebarLeft] = useState(() =>
            variant === 'titlebar' ? readTitlebarLeft() : null,
          )
          const triggerRef = useRef(null)
          const menuRef = useRef(null)
          const itemRefs = useRef([])
          const menuId = 'byron-theme-menu-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
          const options = ['onedark', 'system', 'light', 'dark']
          const active = skinOn ? 'onedark' : preference

          useLayoutEffect(() => {
            if (variant !== 'titlebar') return undefined
            let disposed = false
            let observedMenu = null
            const update = () => {
              if (disposed) return
              const next = readTitlebarLeft()
              setTitlebarLeft((previous) => (previous === next ? previous : next))
            }
            const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
            const attachMenuObserver = () => {
              const menu = document.querySelector('[data-windows-menu]')
              if (menu === observedMenu) return
              if (observer) observer.disconnect()
              observedMenu = menu
              if (observer && menu) observer.observe(menu)
            }
            // The Desktop preload appends its Windows menu host after the shell
            // overlay mounts, and rc.4 moves that host when the sidebar collapses.
            // Watch for it instead of giving up when it is not there on first paint.
            attachMenuObserver()
            update()
            const timer = window.setInterval(() => {
              attachMenuObserver()
              update()
            }, 300)
            window.addEventListener('resize', update)
            return () => {
              disposed = true
              window.clearInterval(timer)
              if (observer) observer.disconnect()
              window.removeEventListener('resize', update)
            }
          }, [variant])

          const expandChat = hideRailOn || rightPanelHidden
          useLayoutEffect(() => {
            const doc = document.documentElement
            if (hideRailOn) doc.setAttribute('data-byron-theme-hide-rail', '')
            else doc.removeAttribute('data-byron-theme-hide-rail')
            if (expandChat) doc.setAttribute('data-byron-theme-expand', '')
            else doc.removeAttribute('data-byron-theme-expand')
            return () => {
              doc.removeAttribute('data-byron-theme-hide-rail')
              doc.removeAttribute('data-byron-theme-expand')
            }
          }, [hideRailOn, expandChat])

          useEffect(() => {
            const id = window.setInterval(() => {
              if (isSessionPanelHidden() !== rightPanelHidden) bumpLayout((value) => value + 1)
            }, 400)
            return () => window.clearInterval(id)
          }, [rightPanelHidden])

          useEffect(() => {
            const doc = document.documentElement
            if (!outputEnhanceOn) return undefined
            doc.setAttribute('data-byron-theme-output-rich', '')
            const update = () => decorateAssistantOutput()
            update()
            const id = window.setInterval(update, 450)
            return () => {
              window.clearInterval(id)
              doc.removeAttribute('data-byron-theme-output-rich')
              clearAssistantOutputMarks()
            }
          }, [outputEnhanceOn])

          const place = useCallback(() => {
            const el = triggerRef.current
            if (!el) return
            const rect = el.getBoundingClientRect()
            const width = 316
            const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
            const top = Math.min(rect.bottom + 6, Math.max(8, window.innerHeight - 300))
            setPosition({ left, top, maxHeight: Math.max(120, window.innerHeight - top - 8) })
          }, [])

          useEffect(() => {
            if (!open) return undefined
            const onPointerDown = (event) => {
              const target = event.target
              if (menuRef.current && menuRef.current.contains(target)) return
              if (triggerRef.current && triggerRef.current.contains(target)) return
              setOpen(false)
            }
            const onResize = () => {
              // Keep the menu open on a resize and simply re-anchor it. In
              // particular, do not dismiss on scroll: toggling a checkbox can
              // reflow the transcript and emit scroll events under the pointer.
              place()
            }
            document.addEventListener('pointerdown', onPointerDown, true)
            window.addEventListener('resize', onResize)
            return () => {
              document.removeEventListener('pointerdown', onPointerDown, true)
              window.removeEventListener('resize', onResize)
            }
          }, [open, place])

          useEffect(() => {
            if (!open) return
            let node
            if (view === 'colors') {
              node = itemRefs.current[10 + Math.max(0, options.indexOf(active))] || itemRefs.current[10]
            } else if (view === 'layout') {
              node = itemRefs.current[21]
            } else if (view === 'features') {
              node = itemRefs.current[31]
            } else {
              node = itemRefs.current[0]
            }
            if (node && typeof node.focus === 'function') node.focus({ preventScroll: true })
            // Focus follows the active option inside Colors, the zoom toggle
            // inside Features, and the first category at the root.
            // eslint-disable-next-line react-hooks/exhaustive-deps
          }, [open, view])

          const choose = (id) => {
            if (id === 'onedark') {
              activateSkin()
            } else {
              deactivateSkin()
              try {
                ctx.theme.setTheme(id)
              } catch (error) {
                console.error('[byron-theme] Could not switch theme:', error)
              }
            }
            setOpen(false)
            if (triggerRef.current) triggerRef.current.focus()
          }

          const onMenuKeyDown = (event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              setOpen(false)
              if (triggerRef.current) triggerRef.current.focus()
              return
            }
            if (event.key === 'Tab') {
              // Let the browser continue its normal Tab/Shift+Tab navigation
              // from the closing menu instead of trapping the user on the trigger.
              setOpen(false)
              return
            }
            if (view !== 'root' && event.key === 'ArrowLeft') {
              event.preventDefault()
              const category = view
              setView('root')
              window.setTimeout(() => {
                const index = category === 'colors' ? 0 : category === 'layout' ? 1 : 2
                if (itemRefs.current[index]) itemRefs.current[index].focus()
              }, 0)
              return
            }
            if (view === 'root' && event.key === 'ArrowRight') {
              const focused = document.activeElement
              const category = focused && focused.getAttribute('data-category')
              if (category === 'colors' || category === 'layout' || category === 'features') {
                event.preventDefault()
                setView(category)
              }
              return
            }
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return
            event.preventDefault()
            const slices = { root: [0, 3], colors: [10, 14], layout: [21, 24], features: [31, 33] }
            const [from, to] = slices[view] || slices.root
            const nodes = itemRefs.current.slice(from, to).filter((node) =>
              node && node.getAttribute('aria-disabled') !== 'true',
            )
            if (nodes.length === 0) return
            let index = nodes.indexOf(document.activeElement)
            if (index < 0) index = event.key === 'ArrowUp' || event.key === 'End' ? nodes.length : -1
            if (event.key === 'Home') index = 0
            else if (event.key === 'End') index = nodes.length - 1
            else if (event.key === 'ArrowDown') index = (index + 1 + nodes.length) % nodes.length
            else index = (index - 1 + nodes.length) % nodes.length
            nodes[index].focus()
          }

          const glyph = (id) => {
            if (id === 'onedark') {
              return h(
                'span',
                { className: 'byron-theme-swatch', 'aria-hidden': true },
                ['#61afef', '#98c379', '#c678dd', '#e5c07b'].map((color) =>
                  h('span', { key: color, style: { background: color } }),
                ),
              )
            }
            return h('span', { className: 'byron-theme-glyph', 'aria-hidden': true }, h(BuiltinGlyph, { id }))
          }

          const tipId = (name) => 'byron-theme-tip-' + name
          const tip = (name, text) =>
            h(
              'span',
              { id: tipId(name), role: 'tooltip', className: 'byron-theme-tip', 'aria-hidden': true },
              text,
            )

          const option = (id, index) =>
            h(
              'button',
              {
                key: id,
                ref: (node) => {
                  itemRefs.current[index] = node
                },
                type: 'button',
                role: 'menuitemradio',
                'aria-checked': active === id,
                'aria-describedby': tipId(id),
                tabIndex: -1,
                className: 'byron-theme-item',
                onClick: () => choose(id),
              },
              glyph(id),
              h('span', { className: 'byron-theme-item-label' }, t('option.' + id)),
              h('span', { className: 'byron-theme-check', 'aria-hidden': true }, h(CheckIcon)),
              tip(id, t('option.' + id + 'Hint')),
            )

          const currentLabel = t('option.' + active)
          const refreshLayout = () => {
            bumpLayout((value) => value + 1)
            window.setTimeout(() => bumpLayout((value) => value + 1), 160)
            window.setTimeout(() => bumpLayout((value) => value + 1), 400)
          }
          const toggleLeftRail = () => setHideRailEnabled(!hideRailOn)
          const toggleRightPanel = () => {
            const toggle = getSessionPanelToggle()
            if (toggle === null || toggle.hasAttribute('aria-disabled')) return
            if (isSessionPanelHidden()) {
              // Make room at the default width before asking the panel back;
              // showing it while the expanded-width override is active can
              // leave the panel unable to dock, so the toggle would do nothing.
              document.documentElement.removeAttribute('data-byron-theme-expand')
              window.setTimeout(() => {
                toggle.click()
                refreshLayout()
              }, 120)
            } else {
              toggle.click()
            }
            refreshLayout()
          }

          const rootMenu = [
            h(
              'div',
              { className: 'byron-theme-menu-brand', 'aria-hidden': true },
              h('span', { className: 'byron-theme-menu-brand-name' }, t('brand')),
              h('span', { className: 'byron-theme-menu-brand-subtitle' }, t('heading')),
            ),
            h(
              'button',
              {
                key: 'colors',
                ref: (node) => {
                  itemRefs.current[0] = node
                },
                type: 'button',
                role: 'menuitem',
                className: 'byron-theme-item byron-theme-category',
                'data-category': 'colors',
                'aria-haspopup': 'menu',
                'aria-expanded': view === 'colors',
                'aria-describedby': tipId('category-colors'),
                tabIndex: -1,
                onPointerEnter: () => setView('colors'),
                onClick: () => setView('colors'),
              },
              h('span', { className: 'byron-theme-item-label' }, t('category.colors')),
              h('span', { className: 'byron-theme-category-meta' }, currentLabel),
              h('span', { className: 'byron-theme-chevron', 'aria-hidden': true }, h(ChevronIcon)),
              tip('category-colors', t('category.colorsHint')),
            ),
            h(
              'button',
              {
                key: 'layout',
                ref: (node) => {
                  itemRefs.current[1] = node
                },
                type: 'button',
                role: 'menuitem',
                className: 'byron-theme-item byron-theme-category',
                'aria-haspopup': 'menu',
                'data-category': 'layout',
                'aria-expanded': view === 'layout',
                'aria-describedby': tipId('category-layout'),
                tabIndex: -1,
                onPointerEnter: () => setView('layout'),
                onClick: () => setView('layout'),
              },
              h('span', { className: 'byron-theme-item-label' }, t('category.layout')),
              h('span', { className: 'byron-theme-chevron', 'aria-hidden': true }, h(ChevronIcon)),
              tip('category-layout', t('category.layoutHint')),
            ),
            h(
              'button',
              {
                key: 'features',
                ref: (node) => {
                  itemRefs.current[2] = node
                },
                type: 'button',
                role: 'menuitem',
                className: 'byron-theme-item byron-theme-category',
                'aria-haspopup': 'menu',
                'data-category': 'features',
                'aria-expanded': view === 'features',
                'aria-describedby': tipId('category-features'),
                tabIndex: -1,
                onPointerEnter: () => setView('features'),
                onClick: () => setView('features'),
              },
              h('span', { className: 'byron-theme-item-label' }, t('category.features')),
              h('span', { className: 'byron-theme-chevron', 'aria-hidden': true }, h(ChevronIcon)),
              tip('category-features', t('category.featuresHint')),
            ),
          ]

          const colorMenu = [
            h(
              'div',
              { className: 'byron-theme-submenu-head' },
              h(
                'button',
                {
                  ref: (node) => {
                    itemRefs.current[9] = node
                  },
                  type: 'button',
                  role: 'menuitem',
                  className: 'byron-theme-back',
                  'aria-label': t('back'),
                  title: t('back'),
                  tabIndex: -1,
                  onClick: () => setView('root'),
                },
                h(BackIcon),
              ),
              h('span', { className: 'byron-theme-submenu-title' }, t('category.colors')),
            ),
            h(
              'div',
              { role: 'group', 'aria-label': t('group.plugin') },
              h('div', { className: 'byron-theme-group-label', 'aria-hidden': true }, t('group.plugin')),
              option('onedark', 10),
            ),
            h('div', { role: 'separator', className: 'byron-theme-sep' }),
            h(
              'div',
              { role: 'group', 'aria-label': t('group.builtin') },
              h('div', { className: 'byron-theme-group-label', 'aria-hidden': true }, t('group.builtin')),
              option('system', 11),
              option('light', 12),
              option('dark', 13),
            ),
          ]

          const layoutMenu = [
            h(
              'div',
              { className: 'byron-theme-submenu-head' },
              h(
                'button',
                {
                  ref: (node) => {
                    itemRefs.current[20] = node
                  },
                  type: 'button',
                  role: 'menuitem',
                  className: 'byron-theme-back',
                  'aria-label': t('back'),
                  title: t('back'),
                  tabIndex: -1,
                  onClick: () => setView('root'),
                },
                h(BackIcon),
              ),
              h('span', { className: 'byron-theme-submenu-title' }, t('category.layout')),
            ),
            h(
              'div',
              { role: 'group', 'aria-label': t('category.layout') },
              h(
                'button',
                {
                  ref: (node) => {
                    itemRefs.current[21] = node
                  },
                  type: 'button',
                  role: 'menuitemcheckbox',
                  'aria-checked': hideRailOn,
                  'aria-describedby': tipId('layout-hide-left'),
                  className: 'byron-theme-item',
                  tabIndex: -1,
                  onClick: toggleLeftRail,
                },
                h('span', { className: 'byron-theme-item-label' }, t('layout.hideLeft')),
                h('span', { className: 'byron-theme-check', 'aria-hidden': true }, h(CheckIcon)),
                tip('layout-hide-left', t('layout.hideLeftHint')),
              ),
              h(
                'button',
                {
                  ref: (node) => {
                    itemRefs.current[22] = node
                  },
                  type: 'button',
                  role: 'menuitemcheckbox',
                  'aria-checked': rightPanelHidden,
                  'aria-describedby': tipId('layout-hide-right'),
                  className: 'byron-theme-item',
                  tabIndex: -1,
                  onClick: toggleRightPanel,
                },
                h('span', { className: 'byron-theme-item-label' }, t('layout.hideRight')),
                h('span', { className: 'byron-theme-check', 'aria-hidden': true }, h(CheckIcon)),
                tip('layout-hide-right', t('layout.hideRightHint')),
              ),
              h(
                'button',
                {
                  ref: (node) => {
                    itemRefs.current[23] = node
                  },
                  type: 'button',
                  role: 'menuitemcheckbox',
                  'aria-checked': outputEnhanceOn,
                  'aria-describedby': tipId('layout-output'),
                  className: 'byron-theme-item',
                  tabIndex: -1,
                  onClick: () => setOutputEnhanceEnabled(!outputEnhanceOn),
                },
                h('span', { className: 'byron-theme-item-label' }, t('layout.output')),
                h('span', { className: 'byron-theme-check', 'aria-hidden': true }, h(CheckIcon)),
                tip('layout-output', t('layout.outputHint')),
              ),
            ),
          ]

          const featuresMenu = [
            h(
              'div',
              { className: 'byron-theme-submenu-head' },
              h(
                'button',
                {
                  ref: (node) => {
                    itemRefs.current[30] = node
                  },
                  type: 'button',
                  role: 'menuitem',
                  className: 'byron-theme-back',
                  'aria-label': t('back'),
                  title: t('back'),
                  tabIndex: -1,
                  onClick: () => setView('root'),
                },
                h(BackIcon),
              ),
              h('span', { className: 'byron-theme-submenu-title' }, t('category.features')),
            ),
            h(
              'div',
              { role: 'group', 'aria-label': t('category.features') },
              h(
                'button',
                {
                  ref: (node) => {
                    itemRefs.current[31] = node
                  },
                  type: 'button',
                  role: 'menuitemcheckbox',
                  'aria-checked': zoomOn,
                  'aria-describedby': tipId('feature-zoom'),
                  className: 'byron-theme-item byron-theme-feature-check',
                  tabIndex: -1,
                  onClick: () => setWheelZoomEnabled(!zoomOn),
                },
                h('span', { className: 'byron-theme-item-label' }, t('feature.zoom')),
                h('span', { className: 'byron-theme-check', 'aria-hidden': true }, h(CheckIcon)),
                tip('feature-zoom', t('feature.zoomTip', {
                  text: fontSizes.text,
                  code: fontSizes.code,
                  terminal: fontSizes.terminal,
                })),
              ),
              h('div', { role: 'separator', className: 'byron-theme-sep' }),
              h(
                'button',
                {
                  ref: (node) => {
                    itemRefs.current[32] = node
                  },
                  type: 'button',
                  role: 'menuitemcheckbox',
                  'aria-checked': ctrlEnterOn,
                  'aria-describedby': tipId('feature-ctrl-enter'),
                  className: 'byron-theme-item',
                  tabIndex: -1,
                  onClick: () => setCtrlEnterEnabled(!ctrlEnterOn),
                },
                h('span', { className: 'byron-theme-item-label' }, t('feature.ctrlEnter')),
                h('span', { className: 'byron-theme-check', 'aria-hidden': true }, h(CheckIcon)),
                tip('feature-ctrl-enter', t('feature.ctrlEnterHint')),
              ),
            ),
          ]

          const submenu =
            view === 'colors'
              ? { key: 'colors', id: menuId + '-colors', label: t('category.colors'), items: colorMenu.slice(1) }
              : view === 'layout'
                ? { key: 'layout', id: menuId + '-layout', label: t('category.layout'), items: layoutMenu.slice(1) }
                : view === 'features'
                  ? { key: 'features', id: menuId + '-features', label: t('category.features'), items: featuresMenu.slice(1) }
                  : null

          const menu =
            open && position
              ? createPortal(
                  h(
                    'div',
                    {
                      ref: menuRef,
                      className: 'byron-theme-menu-layer',
                      'data-submenu': submenu === null ? undefined : submenu.key,
                      style: { left: position.left, top: position.top },
                      onKeyDown: onMenuKeyDown,
                    },
                    h(
                      'div',
                      {
                        id: menuId,
                        role: 'menu',
                        'aria-label': t('menu'),
                        className: 'byron-theme-menu',
                      },
                      ...rootMenu,
                    ),
                    submenu === null
                      ? null
                      : h(
                          'div',
                          {
                            key: submenu.key,
                            id: submenu.id,
                            role: 'menu',
                            'aria-label': submenu.label,
                            className: 'byron-theme-menu byron-theme-submenu',
                          },
                          ...submenu.items,
                        ),
                  ),
                  document.body,
                )
              : null

          const trigger = h(
            'button',
            {
              ref: triggerRef,
              type: 'button',
              className: variant === 'titlebar'
                ? 'byron-theme-trigger byron-theme-titlebar-trigger'
                : 'byron-theme-trigger',
              'aria-label': variant === 'titlebar'
                ? t('menuButtonNamed', { name: currentLabel })
                : t('triggerNamed', { name: currentLabel }),
              'aria-haspopup': 'menu',
              'aria-expanded': open,
              'aria-controls': open ? menuId : undefined,
              'data-active': skinOn ? 'true' : undefined,
              title: t('trigger'),
              onClick: () => {
                if (open) {
                  setOpen(false)
                } else {
                  setView('root')
                  place()
                  setOpen(true)
                }
              },
            },
            h(PaletteIcon),
            variant === 'titlebar'
              ? h('span', { className: 'byron-theme-trigger-label' }, t('menu'))
              : null,
            skinOn ? h('span', { className: 'byron-theme-active-dot', 'aria-hidden': true }) : null,
          )

          return h(
            React.Fragment,
            null,
            variant === 'titlebar'
              ? h(
                  'div',
                  {
                    className: 'byron-theme-titlebar-slot',
                    style: {
                      left: titlebarLeft === null ? 0 : titlebarLeft,
                      visibility: titlebarLeft === null ? 'hidden' : undefined,
                    },
                  },
                  trigger,
                )
              : trigger,
            menu,
          )
        }

        function TitlebarThemeEntry(props) {
          return h(ThemeSwitcher, { ...props, variant: 'titlebar' })
        }
        function HeaderThemeEntry(props) {
          return h(ThemeSwitcher, { ...props, variant: 'header' })
        }

        if (document.documentElement.hasAttribute('data-windows-titlebar')) {
          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register(
              {
                name: 'shell.overlay',
                id: 'byron-theme-titlebar',
                order: 50,
                locale: NS,
              },
              TitlebarThemeEntry,
            ),
          )
        } else {
          ctx.slots.inject('conversation.header.leading', () =>
            ctx.slots.register(
              {
                name: 'conversation.header.leading',
                locale: NS,
              },
              HeaderThemeEntry,
            ),
          )
        }
      },
    }
  },
})
