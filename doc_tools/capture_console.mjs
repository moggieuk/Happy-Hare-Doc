// Screenshots and animated clips of the Happy Hare Console, driven by the simulator.
//
//   node doc_tools/capture_console.mjs [--only NAME[,NAME...]] [--list] [--url URL] [--doc DIR] [--readme DIR] [--stdin PIPE]
//
// The simulator must already be running and serving the app, from a Happy Hare checkout that matches
// HAPPY_HARE_REF, with the Happy-Hare-Console checkout beside it:   make console ARGS='--profile boxturtle2_ercf --seed 7028'
// Each recipe restarts the simulator on the profile it needs through the app's own Simulator setup panel,
// so one running simulator is enough. See doc_tools/README.md, "Photographing the Happy Hare Console".
import fs from 'fs'
import os from 'os'
import path from 'path'
import { spawnSync } from 'child_process'
import { fileURLToPath } from 'url'
import { Browser, sleep } from './console_cdp.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const option = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback }
const URL_BASE = option('--url', 'http://127.0.0.1:7125/sim/console/')
const DOC = path.resolve(option('--doc', path.join(here, '..', 'doc')))
// The Console repository's own docs folder, for the images its README shows
const README = path.resolve(option('--readme', path.join(here, '..', '..', 'Happy-Hare-Console', 'docs')))
// The named pipe the simulator reads its commands from, for the recipes that type the simulator's own `/` commands
const SIM_STDIN = option('--stdin', null)
const PYTHON = process.env.PYTHON || path.join(here, '..', 'venv', 'bin', 'python')
const WS_URL = URL_BASE.replace(/^http/, 'ws').replace(/\/sim\/console\/?$/, '/websocket')
const WIDTH = 1440, HEIGHT = 1040
const FIRST_CARD = 'main > section > .card'   // the scene card

// ---- the simulator's own Moonraker API, for reading state without going through the page ----
function rpc(method, params = {}) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(WS_URL)
    ws.onopen = () => ws.send(JSON.stringify({ jsonrpc: '2.0', method, params, id: 1 }))
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1) { ws.close(); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result) } }
    setTimeout(() => reject(new Error('simulator did not answer')), 180000)
  })
}
// Blocks until the simulator has finished any command it is running, then returns the mmu object's status.
const mmuStatus = async () => (await rpc('printer.objects.query', { objects: { mmu: null } })).status.mmu

class Session {
  constructor(b) { this.b = b; this.profileName = null }

  async open() {
    await this.b.goto(URL_BASE)
    await this.b.until(`/Connected to/.test(document.querySelector('#connection').textContent)`, 60000)
    await sleep(1500)
    await this.telemetry()
  }

  // A new browser profile starts on the Live view: the recipes all use the telemetry stream
  async telemetry() {
    await this.b.eval(`(() => { const s = document.querySelector('#view-mode'); if (s.value === 'playback') return
      s.value = 'playback'; s.dispatchEvent(new Event('change', { bubbles: true })) })()`)
    await sleep(1500)
  }

  // Open or close a panel by its id
  async panel(selector, open) {
    const closed = await this.b.eval(`document.querySelector(${JSON.stringify(selector)}).classList.contains('collapsed')`)
    if (closed === open) { await this.b.click(`${selector} button[aria-expanded]`); await sleep(600) }
  }

  // Restart the simulator on a profile (a fresh capture), on the telemetry stream and the dark theme.
  async profile(name) {
    const { b } = this
    await b.eval(`(() => { const s = document.querySelector('#profiles'); s.value = ${JSON.stringify(name)}; s.dispatchEvent(new Event('change', { bubbles: true })) })()`)
    await b.click('#restart')
    await sleep(3000)
    await b.until(`/Fresh profile session started/.test(document.querySelector('#simulator-message').textContent) && /Connected to/.test(document.querySelector('#connection').textContent)`, 180000)
    await sleep(3000)
    await this.telemetry()
    this.profileName = name
  }

  // Send a command from the page, wait for the simulator to finish it, and for the page to catch up.
  async run(command, { settle = true } = {}) {
    await this.b.eval(`(() => { const i = document.querySelector('#command'); i.value = ${JSON.stringify(command)}; i.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#command-form').requestSubmit() })()`)
    await sleep(500)
    if (settle) { const m = await this.settle(); if (process.env.DEBUG) console.log(command, m.gate, m.tool, m.filament_pos, await this.b.eval(`document.querySelector('#mode').textContent`)) }
  }

  async settle() {
    const status = await mmuStatus()
    await sleep(500)
    await this.b.until(`/Following stream/.test(document.querySelector('#mode').textContent)`, 240000)
    await sleep(1000)
    return status
  }

  // Seek to the nth trace row whose text matches.
  async seek(pattern, nth = 0) {
    const seq = await this.b.eval(`(() => {
      const rows = [...document.querySelectorAll('#trace .trace-event')].filter(r => new RegExp(${JSON.stringify(pattern)}).test(r.textContent))
      const row = rows.at(${nth}); if (!row) return null
      row.querySelector('button').click(); return Number(row.dataset.seq) })()`)
    if (seq === null) throw new Error(`no trace row matching ${pattern}`)
    await sleep(400)
    return seq
  }

  async lastSeq(pattern) {
    return this.b.eval(`(() => { const rows = [...document.querySelectorAll('#trace .trace-event')].filter(r => new RegExp(${JSON.stringify(pattern)}).test(r.textContent))
      return rows.length ? Number(rows.at(-1).dataset.seq) : null })()`)
  }

  // Play continuously from the current step until a step whose row matches `until` has been reached.
  async playUntil(untilPattern, timeout = 180000) {
    const target = await this.b.eval(`(() => { const row = [...document.querySelectorAll('#trace .trace-event')].filter(r => new RegExp(${JSON.stringify(untilPattern)}).test(r.textContent)).at(-1)
      return row ? Number(row.dataset.seq) : null })()`)
    if (target === null) throw new Error(`no trace row matching ${untilPattern}`)
    await this.b.click('#replay')
    await this.b.until(`(() => { const m = /event (\\d+)/.exec(document.querySelector('#mode').textContent); return m && Number(m[1]) >= ${target} })()`, timeout)
    await sleep(700)
  }

  async pause() {
    if (await this.b.eval(`/Playing/.test(document.querySelector('#mode').textContent)`)) await this.b.click('#replay')
    await sleep(800)
  }

  // The gates a toolchange can go to: available, and not the selected one.
  async otherGate() {
    const s = await mmuStatus()
    const gate = s.gate_status.findIndex((v, i) => v > 0 && i !== s.gate)
    if (gate < 0) throw new Error('no other available gate')
    return gate
  }

  shot(name, clip) { return this.b.screenshot(path.join(this.outDir, name), clip) }
  async shotOf(name, selector, pad = 0) {
    const r = await this.b.rect(selector)
    if (!r) throw new Error(`no element ${selector}`)
    return this.shot(name, { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: r.width + 2 * pad, height: r.height + 2 * pad })
  }

  // Record a clip of the scene card while `action()` runs.
  async clip(name, action, { scale = 0.75, fps = 10, quality = 60, hold = 1.5, selector = FIRST_CARD } = {}) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hh-clip-'))
    await this.b.eval('scrollTo(0, 0)')
    await sleep(300)
    const rect = await this.b.rect(selector)
    const frames = await this.b.record(dir, action, { quality: 70 })
    const manifest = path.join(dir, 'frames.json')
    fs.writeFileSync(manifest, JSON.stringify(frames))
    const out = path.join(this.outDir, name)
    const r = spawnSync(PYTHON, [path.join(here, 'assemble_clip.py'), manifest, out, '--crop', [rect.x, rect.y, rect.width, rect.height].join(','),
      '--scale', scale, '--fps', fps, '--quality', quality, '--hold', hold], { stdio: 'inherit' })
    if (process.env.KEEP) console.log('kept', dir); else fs.rmSync(dir, { recursive: true, force: true })
    if (r.status !== 0) throw new Error(`assemble_clip failed for ${name}`)
  }
}

// ---- numbered callouts for the layout image ----
async function addCallouts(b, items) {
  await b.eval(`(${(items, scale) => {
    const badges = []
    for (const [index, [selector, where]] of items.entries()) {
      const el = document.querySelector(selector)
      if (!el) { console.warn('no element for callout', selector); continue }
      const r = el.getBoundingClientRect()
      const [dx, dy] = where || [0, 0]
      const badge = document.createElement('div')
      badge.className = 'doc-callout'
      badge.textContent = String(index + 1)
      badge.style.cssText = `position:absolute;z-index:99999;width:26px;height:26px;border-radius:13px;background:#ff2f92;color:#fff;font:700 15px/26px sans-serif;text-align:center;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.5);left:${r.left + scrollX + dx - 13}px;top:${r.top + scrollY + dy - 13}px;pointer-events:none`
      document.body.append(badge); badges.push(badge)
    }
  }})(${JSON.stringify(items)})`)
}
const removeCallouts = b => b.eval(`document.querySelectorAll('.doc-callout').forEach(e => e.remove())`)

// ---- the recipes ----
// Each recipe: { out: directory under doc/, run(session) }. Clips are animated WebP; the profile named in each
// recipe is the one the image was taken on, and is part of the caption on the page.
const CONSOLE = 'Happy-Hare-Console', TELEMETRY = 'Feature-Telemetry', SIM = 'Dev-Simulator', BUFFER = 'Feature-Sync-Feedback-Buffer'

const tool = async (s, cutPattern, name, { to = 'gate changed', from = 'MMU_CHANGE_TOOL' } = {}) => {
  await s.run('MMU_LOAD')
  const gate = await s.otherGate()
  await s.run(`MMU_CHANGE_TOOL GATE=${gate}`)
  await s.seek(from)
  await s.clip(name, () => s.playUntil(to))
}

const recipes = {
  // -- clips: one toolchange each, replayed from the capture so it is reproducible --
  'clip-form-tip': { out: CONSOLE, run: async s => { await s.profile('boxturtle'); await tool(s, null, 'toolchange-form-tip.webp') } },
  'clip-cut-inside': { out: CONSOLE, run: async s => { await s.profile('ercf_vvd'); await tool(s, null, 'toolchange-cut-inside.webp') } },
  'clip-cut-outside': { out: CONSOLE, run: async s => { await s.profile('qidi'); await tool(s, null, 'toolchange-cut-outside.webp') } },
  'clip-mmu-cut': { out: CONSOLE, run: async s => { await s.profile('ercf_mmu_cutter'); await tool(s, null, 'toolchange-mmu-cut.webp') } },
}


const itemClick = async (s, gate, label) => {
  await s.b.click(`#scene [data-part="gate-status-pill"][data-gate="${gate}"]`)
  await sleep(1200)
  const ok = await s.b.eval(`(() => { const x = [...document.querySelectorAll('#gate-menu button')].find(e => e.textContent.trim() === ${JSON.stringify(label)}); if (!x || x.disabled) return false
    x.dataset.hit = '1'; return true })()`)
  if (!ok) throw new Error(`gate menu has no enabled ${label}`)
  await s.b.click('#gate-menu button[data-hit="1"]')
}

// Whole page in the viewport, so any element can be cropped without scrolling.
async function tall(s) { const h = await s.b.eval('document.documentElement.scrollHeight'); await s.b.setView({ width: WIDTH, height: h }); await sleep(600) }
const normal = s => s.b.setView({ width: WIDTH, height: HEIGHT })

const CALLOUTS = [
  ['#connection', [-20, 12]], ['#settings-toggle', [0, 0]], ['#connection-panel', [0, 12]], ['#simulator-controls', [0, 6]],
  ['#sidebar-playback', [0, 12]], ['#tool-mapping', [0, 12]], ['#sensor-readout', [0, 12]], ['#runtime-parameters', [0, 12]],
  ['#mode', [-20, 0]], ['#position', [-20, 0]], ['#scene-macros', [-14, 6]], ['[data-part="unit-footer"]', [-14, 10]],
  ['#spool-library', [0, 12]], ['#toolhead-movement', [0, 12]], ['[data-panel="trace"]', [0, 12]], ['#timeline', [-14, 0]],
  ['[data-panel="console"]', [0, 12]], ['#command', [-14, 0]],
]

// A load and a change of tool on the BoxTurtle unit, paused where the espooler assists the load
async function midLoad(s) {
  await s.run('MMU_LOAD')
  await s.run('MMU_CHANGE_TOOL GATE=4')
  await s.seek('espooler.*assist', -1)
  await s.pause()
}
const settingsMenu = async (s, open) => {
  if ((await s.b.eval(`!document.querySelector('#console-settings')?.checkVisibility()`)) === open) await s.b.click('#settings-toggle')
  await sleep(600)
}

Object.assign(recipes, {
  'shots-console': { out: CONSOLE, run: async s => {
    await s.profile('boxturtle2_ercf')
    await s.run('MMU_SELECT GATE=5')
    await tall(s)
    await s.b.click('#scene [data-part="gate-status-pill"][data-gate="5"]')
    await sleep(1000)
    const menu = await s.b.rect('#gate-menu')
    await s.shot('gate-menu.png', { x: menu.x - 150, y: menu.y - 40, width: menu.width + 300, height: menu.height + 60 })
    await s.b.key('Escape')
    await normal(s)
    await midLoad(s)
    await s.panel('#sensor-readout', true)
    await s.panel('#runtime-parameters', true)
    await tall(s)
    await s.b.move(5, 5)
    await s.shotOf('connection.png', '#connection-panel', 6)
    await s.shotOf('playback.png', '#sidebar-playback', 6)
    await s.shotOf('tool-mapping.png', '#tool-mapping', 6)
    await s.shotOf('parameters.png', '#runtime-parameters', 6)
    await s.shotOf('console.png', '[data-panel="console"]', 6)
    await s.shotOf('trace.png', '[data-panel="trace"]', 6)
    const rack = await s.b.rect('[data-part="unit-footer"]'), scene = await s.b.rect('#scene')
    await s.shot('unit-footer.png', { x: scene.x, y: rack.y - 190, width: scene.width, height: 260 })
    await settingsMenu(s, true)
    await s.b.move(5, 5)
    await sleep(400)
    await s.shotOf('settings.png', '#console-settings', 6)
    await settingsMenu(s, false)
    await s.panel('#sensor-readout', false)
    await s.panel('#runtime-parameters', false)
    // callouts over a full-page capture
    await tall(s)
    await addCallouts(s.b, CALLOUTS)
    await s.shot('layout.png')
    await removeCallouts(s.b)
    // The whole toolchange's toolhead path, and the library with its spools
    await s.b.click('#live')
    await sleep(1500)
    await s.shotOf('toolhead-movement.png', '#toolhead-movement', 6)
    await s.panel('#sensor-readout', true)
    await tall(s)
    await s.shotOf('readout.png', '#sensor-readout', 6)
    await s.panel('#sensor-readout', false)
    await s.panel('#spool-library', true)
    await sleep(1500)
    await tall(s)
    await s.shotOf('spoolman-library.png', '#spool-library', 6)
    await s.panel('#spool-library', false)
    await normal(s)
  } },

  // The images the Console repository's README shows, at twice the size so they stay sharp
  'shots-readme': { out: README, run: async s => {
    await s.profile('boxturtle2_ercf')
    await midLoad(s)
    await s.b.setView({ width: WIDTH, height: 1150, scale: 2 })
    await s.b.eval('scrollTo(0, 0)')
    await sleep(800)
    await s.b.move(5, 5)
    const card = await s.b.rect(FIRST_CARD)
    await s.shot('console.png', { x: 0, y: 0, width: WIDTH, height: card.y + card.height + 24 })
    await s.b.setView({ width: WIDTH, height: 2400, scale: 2 })
    await s.b.click('#live')
    await sleep(1500)
    await sleep(600)
    await s.shotOf('toolhead-movement.png', '#toolhead-movement', 0)
    await s.panel('#spool-library', true)
    await sleep(1500)
    await s.shotOf('spoolman-library.png', '#spool-library', 0)
    await s.panel('#spool-library', false)
    await normal(s)
  } },

  // The gate menu: Select, Load and Unload from a spool's pop-up, on a BoxTurtle gate (the espooler assists the load and rewinds on unload)
  'clip-gate-menu': { out: CONSOLE, run: async s => {
    await s.profile('boxturtle2_ercf')
    await s.run('MMU_SELECT GATE=4')
    await s.clip('gate-menu.webp', async () => {
      await itemClick(s, 5, 'Select'); await s.settle()
      await itemClick(s, 5, 'Load'); await s.settle()
      await itemClick(s, 5, 'Unload'); await s.settle()
    }, { scale: 0.6, fps: 6, quality: 45 })
  } },
})


Object.assign(recipes, {
  // Stepping through a captured toolchange, and a configuration edit appearing in the trace
  'shots-telemetry': { out: TELEMETRY, run: async s => {
    await s.profile('qidi')
    await s.run('MMU_LOAD')
    await s.run(`MMU_CHANGE_TOOL GATE=${await s.otherGate()}`)
    await s.seek('Toolhead filament cut')
    await s.pause()
    await tall(s)
    await s.b.move(5, 5)
    await s.shotOf('step-cut.png', FIRST_CARD, 0)
    await s.panel('#runtime-parameters', true)
    await s.b.eval(`(() => { const set = (id, value, event) => { const e = document.querySelector(id); e.value = value; e.dispatchEvent(new Event(event, { bubbles: true })) }
      const menu = document.querySelector('#parameter')
      set('#parameter', [...menu.options].find(o => o.textContent.trim() === 'toolhead_extruder_to_nozzle').value, 'change')
      set('#value', '80', 'input') })()`)
    await sleep(300)
    await s.b.click('#apply')
    await sleep(4000)
    await s.b.click('#live')
    await sleep(1500)
    // the config step's variables are in its telemetry details
    await s.b.click('#show-internal')
    await s.b.move(5, 5)
    await sleep(800)
    await s.b.eval(`(() => { const d = [...document.querySelectorAll('#trace .trace-event details')].at(-1); d.open = true
      const list = document.querySelector('#trace'); list.scrollTop = list.scrollHeight })()`)
    await tall(s)
    await s.shotOf('config-edit.png', '[data-panel="trace"]', 6)
    await s.b.click('#show-internal')
    await s.panel('#runtime-parameters', false)
    await normal(s)
  } },

  'shots-simulator': { out: SIM, run: async s => {
    await s.profile('boxturtle2_ercf')
    await s.run('MMU_LOAD')
    await s.b.eval('scrollTo(0, 0)')
    await sleep(300)
    await s.b.move(5, 5)
    await s.shot('console.png')
    await tall(s)
    await s.shotOf('simulator-setup.png', '#simulator-controls', 6)
    await normal(s)
  } },
})

// ---- the MMU/Extruder synchronization panel, from the simulator's generated print job ----
// `/print job test` is typed at the simulator's own prompt, so these recipes need its stdin: see --stdin.
const simulator = line => {
  if (!SIM_STDIN) throw new Error('this recipe types simulator commands: start the simulator reading a named pipe and pass the pipe with --stdin')
  fs.appendFileSync(SIM_STDIN, line + '\n')
}
const printState = async () => (await rpc('printer.objects.query', { objects: { print_stats: null } })).status.print_stats.state
// Fill every gate, then print the generated job and wait until it has finished or been paused by FlowGuard.
async function job(s, gates, options) {
  for (let gate = 0; gate < gates; gate++) { simulator(`/insert ${gate}`); await sleep(1500) }
  simulator('/advance 3')
  await sleep(4000)
  simulator(`/print job test ${options}`)
  await sleep(15000)
  for (let waited = 0; (await printState()) === 'printing'; waited += 3) {
    if (waited > 1200) throw new Error(`the job ${options} did not end`)
    await sleep(3000)
  }
  await sleep(3000)
  // Happy Hare's pause notice covers the page until it is shut
  await s.b.eval(`document.querySelector('dialog.prompt[open]')?.close()`)
  await sleep(600)
}
const flowGate = async (s, label) => {
  await s.b.eval(`(() => { const e = document.querySelector('.flow-gate select'); const o = [...e.options].find(o => o.textContent.trim() === ${JSON.stringify(label)})
    e.value = o.value; e.dispatchEvent(new Event('change', { bubbles: true })) })()`)
  await sleep(800)
}
// "Show flowguard debug" is in the Debug group of Settings, which Ctrl-D brings out with the menu open. The group
// is left out afterwards: putting it away turns its settings off again.
const flowDebug = async (s, on) => {
  if (await s.b.eval(`!!document.querySelector('#flow-debug')`)) await settingsMenu(s, true)
  else { await s.b.eval(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', ctrlKey: true, cancelable: true }))`); await sleep(600) }
  if ((await s.b.eval(`document.querySelector('#flow-debug').checked`)) !== on) await s.b.click('#flow-debug')
  await sleep(300)
  await settingsMenu(s, false)
}
// Drag across the graph from `from` to `to`, each a share of the plot's width, to zoom in on that part
async function flowZoom(s, from, to) {
  const r = await s.b.rect('#flow-graph .flow-box'), y = r.y + r.height / 2
  const x = share => r.x + r.width * share
  await s.b.move(x(from), y)
  await s.b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x(from), y, button: 'left', clickCount: 1 })
  for (let i = 1; i <= 8; i++) await s.b.move(x(from + (to - from) * i / 8), y)
  await s.b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x(to), y, button: 'left', clickCount: 1 })
  await sleep(800)
}
const flowShot = async (s, name) => { await tall(s); await s.b.move(5, 5); await sleep(400); await s.shotOf(name, '#flow-graph', 6) }

const BOXTURTLE_GATES = 4, EMU_GATES = 5
Object.assign(recipes, {
  // A switch buffer (two-level): five loads through four gates, so the first gate has two runs
  'shots-sync': { out: CONSOLE, run: async s => {
    await s.profile('boxturtle')
    await s.panel('#flow-graph', true)
    await flowDebug(s, false)
    await job(s, BOXTURTLE_GATES, 'TOOLCHANGES=4 LENGTH=500 WANDER=5 SEED=3')
    await flowGate(s, 'Gate 0')
    await flowShot(s, 'synchronization.png')
    await flowGate(s, 'Follow')
    await normal(s)
  } },

  // A clog: the paused print's graph, the trip close up and the debug traces
  'shots-sync-clog': { out: CONSOLE, run: async s => {
    await s.profile('boxturtle')
    await s.panel('#flow-graph', true)
    await flowDebug(s, false)
    await job(s, BOXTURTLE_GATES, 'TOOLCHANGES=1 LENGTH=400 WANDER=5 SEED=3 END=clog')
    await flowShot(s, 'synchronization-clog.png')
    await flowZoom(s, 0.7, 1)
    const box = await s.b.rect('#flow-graph .flow-box')
    await s.b.move(box.x + box.width * 0.8, box.y + box.height * 0.4)
    await sleep(500)
    await s.shotOf('synchronization-zoom.png', '#flow-graph', 6)
    await s.b.click('#flow-graph .flow-buttons button:nth-child(3)')
    await flowDebug(s, true)
    await flowShot(s, 'synchronization-debug.png')
    await flowDebug(s, false)
    simulator('/print cancel')
    await sleep(3000)
    await normal(s)
  } },

  'shots-sync-tangle': { out: CONSOLE, run: async s => {
    await s.profile('boxturtle')
    await s.panel('#flow-graph', true)
    await flowDebug(s, false)
    await job(s, BOXTURTLE_GATES, 'TOOLCHANGES=1 LENGTH=400 WANDER=5 SEED=3 END=tangle')
    await flowShot(s, 'synchronization-tangle.png')
    simulator('/print cancel')
    await sleep(3000)
    await normal(s)
  } },

  // A proportional buffer (EKF), for the sync-feedback page
  'shots-sync-ekf': { out: BUFFER, run: async s => {
    await s.profile('emu')
    await s.panel('#flow-graph', true)
    await flowDebug(s, false)
    await job(s, EMU_GATES, 'TOOLCHANGES=1 LENGTH=600 WANDER=8 SEED=3')
    await flowGate(s, 'Gate 1')
    await flowShot(s, 'console-ekf.png')
    await flowGate(s, 'Follow')
    await normal(s)
  } },
})

const only = option('--only', '').split(',').filter(Boolean)
if (args.includes('--list')) { console.log(Object.keys(recipes).join('\n')); process.exit(0) }

const b = await Browser.launch({ width: WIDTH, height: HEIGHT, scale: 1 })
const session = new Session(b)
try {
  await session.open()
  for (const [name, recipe] of Object.entries(recipes)) {
    if (only.length && !only.includes(name)) continue
    session.outDir = path.resolve(DOC, recipe.out)
    fs.mkdirSync(session.outDir, { recursive: true })
    console.log(`== ${name}`)
    await recipe.run(session)
  }
} finally { await b.close() }
