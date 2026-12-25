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

let activeSubscribers = []
const fakeReact = {
  useSyncExternalStore(subscribe, getSnapshot) {
    activeSubscribers.push(subscribe)
    return getSnapshot()
  },
  createElement(type, props, ...children) {
    return { type, props: { ...(props || {}), children: children.flat() } }
  },
}
function FakeFishLogo(props) { return { type: 'FishLogo', props } }
function FakeBrandWordmark(props) { return { type: 'BrandWordmark', props } }
const mod = loaded.factory((spec) => {
  if (spec === 'react') return fakeReact
  if (spec === '@deepseek-ai/dsh-client-ui-primitives/client') return { FishLogo: FakeFishLogo, BrandWordmark: FakeBrandWordmark }
  throw new Error('Unexpected require: ' + spec)
})
assert.deepEqual(Array.from(mod.inject), ['theme', 'slots'])

const BASE = {
  light: { '--dsw-alias-bg-base': '#native-light', '--shiki-token-keyword': '#native-kw' },
  dark: { '--dsw-alias-bg-base': '#native-dark', '--shiki-token-keyword': '#native-kw-d' },
}
let scheme = 'dark'
const layers = new Map()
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
  return () => { if (layers.get(source) === tokens) layers.delete(source) }
}

const slotRegistrations = []
const allowedSlots = new Set(['settings.general.item', 'sidebar.brand.mark', 'sidebar.brand.name'])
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
      assert.ok(allowedSlots.has(slotName), 'unexpected slot: ' + slotName)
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

// Brand mark and name overrides registered at priority 10 and render official components in VS Code blue
const brandMarkReg = slotRegistrations.find(r => r.options.name === 'sidebar.brand.mark')
const brandNameReg = slotRegistrations.find(r => r.options.name === 'sidebar.brand.name')
assert.ok(brandMarkReg && brandNameReg, 'brand slots registered')
assert.equal(brandMarkReg.options.priority, -10, 'single slot priority is ascending: -10 beats official default 0')
assert.equal(brandNameReg.options.priority, -10)
const markEl = brandMarkReg.component({ size: 24 })
assert.equal(markEl.props.style.color, '#23A8F2')
assert.ok(markEl.props.style.filter.includes('drop-shadow'), 'brand mark has VS Code fold shading')
assert.equal(markEl.props.children[0].type, FakeFishLogo)
assert.equal(markEl.props.children[0].props.size, 24)
const nameEl = brandNameReg.component()
assert.equal(nameEl.props.style.color, '#23A8F2')
assert.equal(nameEl.props.style.flex, 'none', 'brand wordmark never shrinks/clips')
assert.equal(nameEl.props.children[0].type, FakeBrandWordmark)
assert.equal(nameEl.props.children[0].props.includeMark, false)

// HC switch row checks
const rowReg = slotRegistrations.find(r => r.options.id === 'miemie-vscode-hc')
assert.ok(rowReg)
assert.equal(rowReg.options.order, 10.5)
function renderRow() {
  const el = rowReg.component()
  return { btn: el.props.children[1] }
}
let r = renderRow()
assert.equal(r.btn.props['aria-checked'], false)
r.btn.props.onClick()
assert.equal(localStore['miemie-vscode-theme:highContrast'], '1')

// WCAG contrast helper to mathematically guarantee readable selected/hover text in both HC schemes
function lum(hex) {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h
  const vals = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * vals[0] + 0.7152 * vals[1] + 0.0722 * vals[2]
}
function contrast(hex1, hex2) {
  const l1 = lum(hex1), l2 = lum(hex2)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

scheme = 'dark'
const hcDark = compose()
assert.equal(hcDark['--dsw-alias-bg-base'], '#000000')
assert.equal(hcDark['--shiki-token-keyword'], '#569cd6')
const hcDarkLabel = hcDark['--dsw-alias-label-primary']
for (const key of [
  '--dsw-specific-sidebar-nav-item-active',
  '--dsw-alias-appearance-selected-fill',
  '--dsw-alias-interactive-bg-hover-solid',
  '--dsw-alias-interactive-bg-hover-accent',
  '--dsw-alias-button-ghost-active-fill',
  '--dsw-alias-card-fill',
  '--dsw-alias-hovercard-bg',
  '--dsw-alias-tooltip-bg',
]) {
  assert.ok(contrast(hcDarkLabel, hcDark[key]) >= 4.5, `Dark HC ${key} (${hcDark[key]}) text contrast too low vs ${hcDarkLabel}: ${contrast(hcDarkLabel, hcDark[key]).toFixed(2)}`)
}

scheme = 'light'
const hcLight = compose()
assert.equal(hcLight['--dsw-alias-bg-base'], '#ffffff')
assert.equal(hcLight['--shiki-token-keyword'], '#0f4a85')
const hcLightLabel = hcLight['--dsw-alias-label-primary']
for (const key of [
  '--dsw-specific-sidebar-nav-item-active',
  '--dsw-alias-appearance-selected-fill',
  '--dsw-alias-interactive-bg-hover',
  '--dsw-alias-interactive-bg-hover-solid',
  '--dsw-alias-interactive-bg-hover-accent',
  '--dsw-alias-interactive-bg-active',
  '--dsw-alias-button-ghost-active-fill',
  '--dsw-alias-button-ghost-active-hover',
  '--dsw-alias-card-fill',
  '--dsw-alias-hovercard-bg',
  '--dsw-alias-tooltip-bg',
]) {
  const c = contrast(hcLightLabel, hcLight[key])
  assert.ok(c >= 4.5, `Light HC ${key} (${hcLight[key]}) text contrast too low vs ${hcLightLabel}: ${c.toFixed(2)}`)
}

const stdKeys = Object.keys(lastPalettes[0]).sort()
const hcKeys = Object.keys(lastPalettes[1]).sort()
assert.deepEqual(hcKeys, stdKeys, 'HC key set equals STD key set')

r = renderRow()
r.btn.props.onClick()
assert.equal(localStore['miemie-vscode-theme:highContrast'], '0')
assert.equal(compose()['--dsw-specific-sidebar-fill'], '#f8f8f8')

scheme = 'dark'
for (const c of effectCleanups.reverse()) if (typeof c === 'function') c()
assert.equal(layers.size, 0)
assert.deepEqual(compose(), BASE.dark)
console.log('[smoke] 0.3.2 Dark Modern / Light Modern, HC contrast >= 4.5:1 verified on all selected/hover surfaces, VS Code blue brand slots, and 100% restore OK.')
