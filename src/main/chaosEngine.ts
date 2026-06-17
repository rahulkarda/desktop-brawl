/**
 * Chaos mode — Konami code spawns ALL 9 characters simultaneously.
 * Each gets its own BrowserWindow running independent fun-mode physics.
 */
import { BrowserWindow, screen } from 'electron'
import path from 'path'
import { IPC } from '@shared/ipc'
import { HALO_PX } from '@shared/constants'
import { CHARACTERS } from '@shared/characters'
import { getAvatarWindow } from './avatarWindow'
import { playMainSound } from './sound'
import type { CharacterId, FunFrame } from '@shared/types'

interface ChaosChar {
  characterId: CharacterId
  win: BrowserWindow
  ax: number; ay: number
  vx: number; vy: number
  rotateDeg: number; scaleX: number; scaleY: number
  current: { name: string; startedAt: number; durationMs: number; params: Record<string, number> } | null
  wallCrawlUntil: number
}

const chaos = {
  active: false,
  tickHandle: null as NodeJS.Timeout | null,
  chars: [] as ChaosChar[],
  lastTickAt: 0
}

const TICK_MS = 16
const CHAOS_SIZE = 48

function createChaosWindow(characterId: CharacterId, x: number, y: number): BrowserWindow {
  const ww = Math.max(CHAOS_SIZE, 200)
  const wh = CHAOS_SIZE + 2 * HALO_PX
  const w = new BrowserWindow({
    width: ww, height: wh, x, y,
    frame: false, transparent: true, backgroundColor: '#00000000',
    hasShadow: false, resizable: false, skipTaskbar: true, alwaysOnTop: true,
    movable: false, focusable: false, type: 'panel',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: false
    }
  })
  w.setAlwaysOnTop(true, 'screen-saver')
  w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  const charParam = encodeURIComponent(characterId)
  if (process.env['ELECTRON_RENDERER_URL']) {
    void w.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/avatar.html?char=${charParam}&chaos=1`)
  } else {
    void w.loadFile(path.join(__dirname, '../renderer/avatar.html'), { query: { char: characterId, chaos: '1' } })
  }
  return w
}

function pickBehavior(now: number, char: ChaosChar): void {
  const p = CHARACTERS[char.characterId].physics
  const choices = ['run', 'jump', 'bounce', 'spin', 'tumble'] as const
  const name = choices[Math.floor(Math.random() * choices.length)]
  const dir = Math.random() < 0.5 ? -1 : 1
  char.current = { name, startedAt: now, durationMs: 800 + Math.random() * 1200,
    params: { vx: p.runSpeed * dir * (0.8 + Math.random() * 0.4), vy: p.jumpVy } }
  if (name !== 'jump' && name !== 'bounce') char.current.params.vy = 0
  char.vx = char.current.params.vx ?? 0
  if (name === 'jump' || name === 'bounce') char.vy = char.current.params.vy
}

function tick(): void {
  if (!chaos.active) return
  const now = Date.now()
  const dt = Math.min(0.05, (now - chaos.lastTickAt) / 1000)
  chaos.lastTickAt = now

  const display = screen.getPrimaryDisplay()
  const { x: dxW, y: dyW, width: dw, height: dh } = display.workArea

  for (const c of chaos.chars) {
    if (c.win.isDestroyed()) continue
    const char = CHARACTERS[c.characterId]
    const GRAVITY = char.physics.gravity

    if (!c.current || now - c.current.startedAt > c.current.durationMs) pickBehavior(now, c)

    c.vy += GRAVITY * dt
    c.ax += c.vx * dt
    c.ay += c.vy * dt

    // guard against NaN/Inf that would crash setPosition
    if (!Number.isFinite(c.ax)) c.ax = dxW + dw / 2
    if (!Number.isFinite(c.ay)) c.ay = dyW + dh / 2

    const floor = dyW + dh - CHAOS_SIZE - 4
    const ceiling = dyW + HALO_PX + 4
    const minX = dxW + 4, maxX = dxW + dw - CHAOS_SIZE - 4

    if (c.ax < minX) { c.ax = minX; c.vx = Math.abs(c.vx) * char.physics.bounceDamping }
    if (c.ax > maxX) { c.ax = maxX; c.vx = -Math.abs(c.vx) * char.physics.bounceDamping }
    if (c.ay > floor) { c.ay = floor; c.vy = -Math.abs(c.vy) * char.physics.bounceDamping; if (Math.abs(c.vy) < 40) c.vy = 0 }
    if (c.ay < ceiling) { c.ay = ceiling; c.vy = Math.max(60, Math.abs(c.vy) * 0.4) }

    c.rotateDeg += c.vx * dt * 0.5
    c.scaleX = 1 + Math.sin(now / 120 + c.ax) * 0.05
    c.scaleY = 1 - Math.sin(now / 120 + c.ax) * 0.05

    const ww = c.win.getSize()[0]
    const wx = Math.round(c.ax - Math.floor((ww - CHAOS_SIZE) / 2))
    const wy = Math.round(c.ay - HALO_PX)
    if (Number.isFinite(wx) && Number.isFinite(wy) && !c.win.isDestroyed()) {
      try { c.win.setPosition(wx, wy, false) } catch { /* window destroyed mid-tick */ }
    }

    const frame: FunFrame = { rotateDeg: c.rotateDeg, scaleX: c.scaleX, scaleY: c.scaleY, mood: 'excited' }
    if (!c.win.isDestroyed()) c.win.webContents.send(IPC.AVATAR_FUN_FRAME, frame)
  }
}

export function startChaos(): void {
  if (chaos.active) return
  // Stop battle mode if running — can't have both at once
  const battle = require('./battleEngine')
  if (battle.isActive()) battle.stopBattle()
  const mainWin = getAvatarWindow()
  if (mainWin && !mainWin.isDestroyed()) mainWin.hide()

  const display = screen.getPrimaryDisplay()
  const { x: dx, y: dy, width: dw, height: dh } = display.workArea
  const allIds = Object.keys(CHARACTERS) as CharacterId[]

  chaos.chars = allIds.map((id, i) => {
    const ax = dx + (dw / allIds.length) * i + 20
    const ay = dy + dh - 100
    const w = createChaosWindow(id, ax, ay)
    return { characterId: id, win: w, ax, ay, vx: (Math.random() - 0.5) * 400, vy: -300 + Math.random() * -400,
      rotateDeg: 0, scaleX: 1, scaleY: 1, current: null, wallCrawlUntil: 0 }
  })

  chaos.lastTickAt = Date.now() - TICK_MS
  chaos.active = true
  chaos.tickHandle = setInterval(tick, TICK_MS)

  for (const w of BrowserWindow.getAllWindows()) {
    if (!w.isDestroyed()) w.webContents.send(IPC.CHAOS_STATE, { active: true })
  }
  playMainSound('chaos-start')
}

export function stopChaos(): void {
  if (!chaos.active) return
  chaos.active = false
  if (chaos.tickHandle) { clearInterval(chaos.tickHandle); chaos.tickHandle = null }
  for (const c of chaos.chars) {
    if (!c.win.isDestroyed()) c.win.destroy()
  }
  chaos.chars = []
  for (const w of BrowserWindow.getAllWindows()) {
    if (!w.isDestroyed()) w.webContents.send(IPC.CHAOS_STATE, { active: false })
  }
  const mainWin = getAvatarWindow()
  if (mainWin && !mainWin.isDestroyed()) mainWin.show()
}

export function isActive(): boolean { return chaos.active }
