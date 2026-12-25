import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const clientCode = readFileSync(new URL('../client.js', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'utf8')
assert.ok(!/\bdocument\s*\./.test(clientCode), 'client must not touch document directly')
assert.ok(!/createElement\(\s*['"]style['"]/.test(clientCode), 'client must not create <style> elements')

const localStore = {}
const windowObj = {
  __ModuleLoader__: { load(def) { loaded = def } },
  localStorage: {
    getItem(k) { return Object.hasOwn(localStore, k) ? localStore[k] : null },
    setItem(k, v) { localStore[k] = String(v) },
  },
}
let loaded = null
vm.runInNewContext(clientCode, { window: windowObj }, { timeout: 3000 })
assert.ok(loaded && loaded.id === 'dsh-miemie-vscode-theme')

// Minimal fake React runtime (only useSyncExternalStore + createElement used)
const fakeReact = {
  useSyncExternalStore(subscribe, getSnapshot) {
    activeSubscribers.push(subscribe)
    return getSnapshot()
  },
  createElement(type, props, ...children) {
    return { type, props: { ...(props || {}), children: children.flat() } }
  },
}
let activeSubscribers = []
const mod = loaded.factory((spec) => {
  if (spec === 'react') return fakeReact
  throw new Error('Unexpected require: ' + spec)
})
assert.deepEqual(Array.from(mod.inject), ['theme', 'slots'])

// ThemeRuntime overrideTokens simulation (same source replaces layer)
const BASE = {
  light: { '--dsw-alias-bg-base': '#native-light', '--shiki-token-keyword': '#native-kw' },
  dark: { '--dsw-alias-bg-base': '#native-dark', '--shiki-token-keyword': '#native-kw-d' },
}
let scheme = 'dark'
let layers = new Map()
function compose() {
  const out = { ...BASE[scheme] }
  for (const tokens of layers.values()) {
    for (const [k, modes] of Object.entries(tokens)) out[k] = modes[scheme]
  }
  return out
}
let lastPalettes = []
function overrideTokens(source, tokens) {
  lastPalettes.push(tokens)
  for (const [k, v] of Object.entries(tokens)) {
    assert.equal(typeof v.light, 'string', k + ' light string')
    assert.equal(typeof v.dark, 'string', k + ' dark string')
  }
  layers.set(source, tokens)
  return () => {
    if (layers.get(source) === tokens) layers.delete(source)
  }
}

const slotRegistrations = []
let effectCleanups = []
const fakeCtx = {
  theme: { overrideTokens },
  get(name) {
    if (name === 'locale') return { getSnapshot: () => ({ active: 'zh-CN' }) }
    return undefined
  },
  effect(cb) { effectCleanups.push(cb()) },
  slots: {
    inject(slotName, cb) {
      assert.equal(slotName, 'settings.general.item')
      cb()
      return () => {}
    },
    register(options, component) {
      slotRegistrations.push({ options, component })
      return () => {}
    },
  },
}

mod.apply(fakeCtx)
assert.equal(layers.size, 1)
const dmDark = compose()
assert.equal(dmDark['--dsw-alias-bg-base'], '#1f1f1f')
assert.equal(dmDark['--dsw-specific-sidebar-fill'], '#181818')
assert.equal(dmDark['--dsw-alias-button-primary-fill'], '#0078d4')
assert.equal(dmDark['--dsw-alias-button-primary-hover'], '#026ec1')
assert.equal(dmDark['--dsw-specific-input-major'], '#313131')
assert.equal(dmDark['--dsw-alias-label-primary'], '#cccccc')
assert.equal(dmDark['--shiki-token-keyword'], '#569cd6')
assert.equal(dmDark['--shiki-background'], '#2b2b2b')
assert.equal(slotRegistrations.length, 1)
assert.equal(slotRegistrations[0].options.id, 'miemie-vscode-hc')
assert.equal(slotRegistrations[0].options.order, 10.5, 'HC switch row must sit directly between Appearance (10) and Font size (11)')

// Render switch row with fake hooks
activeSubscribers = []
function renderRow() {
  const el = slotRegistrations[0].component()
  const col = el.props.children[0]
  const titleText = col.props.children[0].props.children
  const btn = el.props.children[1]
  return { titleText, btn }
}
let r = renderRow()
assert.ok(String(r.titleText).includes('高对比度'), 'zh title shown: ' + r.titleText)
assert.equal(r.btn.props['aria-checked'], false)

// Toggle HC ON
r.btn.props.onClick()
assert.equal(localStore['miemie-vscode-theme:highContrast'], '1')
r = renderRow()
assert.equal(r.btn.props['aria-checked'], true)
const hcDark = compose()
assert.equal(hcDark['--dsw-alias-bg-base'], '#000000')
assert.equal(hcDark['--dsw-specific-sidebar-fill'], '#000000')
assert.equal(hcDark['--dsw-alias-border-l2'], '#6fc3df')
assert.equal(hcDark['--dsw-focus-ring-color'], '#f38518')
assert.equal(hcDark['--shiki-token-keyword'], '#569cd6')
assert.equal(hcDark['--shiki-token-function'], '#dcdcaa')
assert.equal(hcDark['--shiki-token-comment'], '#7ca668')

scheme = 'light'
const hcLight = compose()
assert.equal(hcLight['--dsw-alias-bg-base'], '#ffffff')
assert.equal(hcLight['--dsw-alias-border-l2'], '#0f4a85')
assert.equal(hcLight['--dsw-focus-ring-color'], '#006bbd')
assert.equal(hcLight['--shiki-token-keyword'], '#0f4a85')
assert.equal(hcLight['--shiki-token-function'], '#5e2cbc')
assert.equal(hcLight['--shiki-token-comment'], '#515151')

// Palette key sets must be identical between standard and HC
const stdKeys = Object.keys(lastPalettes[0]).sort()
const hcKeys = Object.keys(lastPalettes[1]).sort()
assert.deepEqual(hcKeys, stdKeys, 'HC palette must define exact same token key set as STD palette')

// Toggle HC OFF -> back to Light Modern
r.btn.props.onClick()
assert.equal(localStore['miemie-vscode-theme:highContrast'], '0')
const lmLight = compose()
assert.equal(lmLight['--dsw-alias-bg-base'], '#ffffff')
assert.equal(lmLight['--dsw-specific-sidebar-fill'], '#f8f8f8')
assert.equal(lmLight['--dsw-alias-button-primary-fill'], '#005fb8')
assert.equal(lmLight['--dsw-alias-label-primary'], '#3b3b3b')
assert.equal(lmLight['--shiki-token-keyword'], '#0000ff')

// Full dispose -> native base restored 100%
scheme = 'dark'
for (const c of effectCleanups.reverse()) if (typeof c === 'function') c()
assert.equal(layers.size, 0)
assert.deepEqual(compose(), BASE.dark, 'native theme restored 100% on dispose')
console.log('[smoke] Dark Modern / Light Modern + official HC (Dark/Light), switch interaction, key parity, and 100% restore all OK.')
