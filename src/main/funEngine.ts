/**
 * Fun engine — moves the active character around the screen with physics.
 * Ported from pocket-clawd/funEngine.ts with per-character physics profiles.
 *
 * Main owns position; per-frame squash/rotate transforms are broadcast
 * to the renderer via AVATAR_FUN_FRAME.
 *
 * Spider-Man wall-crawl: when wallCrawl=true and the character reaches a
 * horizontal edge, vx flips but the character also sticks to the wall for
 * ~600 ms, crawling vertically instead of bouncing off.
 */
import { screen } from 'electron'
import { IPC } from '@shared/ipc'
import { HALO_PX } from '@shared/constants'
import { CHARACTERS } from '@shared/characters'
import type { FunFrame, CharacterId } from '@shared/types'
import { settingsStore } from './settings'
import { getAvatarWindow } from './avatarWindow'
import { playMainSound } from './sound'

interface Behavior {
  name: 'run' | 'jump' | 'roll' | 'bounce' | 'spin' | 'idle' | 'tumble' | 'wall-crawl'
  startedAt: number
  durationMs: number
  params: Record<string, number>
}

interface FunState {
  active: boolean
  tickHandle: NodeJS.Timeout | null
  lastTickAt: number
  ax: number
  ay: number
  baselineY: number
  vx: number
  vy: number
  current: Behavior | null
  rotateDeg: number
  scaleY: number
  scaleX: number
  lastWinX: number
  lastWinY: number
  wallCrawlUntil: number   // epoch ms; >0 while stuck to wall
  wallCrawlSide: 'left' | 'right' | null
  characterId: CharacterId
}

const state: FunState = {
  active: false,
  tickHandle: null,
  lastTickAt: 0,
  ax: 0, ay: 0, baselineY: 0,
  vx: 0, vy: 0,
  current: null,
  rotateDeg: 0, scaleY: 1, scaleX: 1,
  lastWinX: Number.NaN, lastWinY: Number.NaN,
  wallCrawlUntil: 0, wallCrawlSide: null,
  characterId: 'batman'
}

const TICK_MS = 16

function broadcastFunState(active: boolean): void {
  const win = getAvatarWindow()
  if (win && !win.isDestroyed()) win.webContents.send(IPC.AVATAR_FUN_STATE, { active })
}

function broadcastFrame(): void {
  const win = getAvatarWindow()
  if (!win || win.isDestroyed()) return
  const frame: FunFrame = {
    rotateDeg: state.rotateDeg,
    scaleY: state.scaleY,
    scaleX: state.scaleX,
    mood:
      state.wallCrawlUntil > Date.now() ? 'crawl'
      : state.current?.name === 'spin' || state.current?.name === 'tumble' ? 'dizzy'
      : 'excited'
  }
  win.webContents.send(IPC.AVATAR_FUN_FRAME, frame)
}

function pickNextBehavior(now: number, avatarSize: number, characterId: CharacterId): Behavior {
  const char = CHARACTERS[characterId]
  const wallCrawl = char.physics.wallCrawl

  const choices: Array<{ name: Behavior['name']; weight: number }> = [
    { name: 'run',    weight: 4 },
    { name: 'jump',   weight: 3 },
    { name: 'roll',   weight: 3 },
    { name: 'bounce', weight: 2 },
    { name: 'spin',   weight: 1 },
    { name: 'tumble', weight: 2 },
    { name: 'idle',   weight: 1 },
    ...(wallCrawl ? [{ name: 'wall-crawl' as const, weight: 3 }] : [])
  ]
  const total = choices.reduce((s, c) => s + c.weight, 0)
  let pick = Math.random() * total
  let chosen: Behavior['name'] = 'run'
  for (const c of choices) {
    pick -= c.weight
    if (pick <= 0) { chosen = c.name; break }
  }
  if (state.current && chosen === state.current.name) {
    return pickNextBehavior(now, avatarSize, characterId)
  }

  const p = char.physics
  const runSpeed = p.runSpeed
  const fastSpeed = runSpeed * p.fastRunMult

  switch (chosen) {
    case 'run': {
      const dir = Math.random() < 0.5 ? -1 : 1
      const speed = (Math.random() < 0.3 ? fastSpeed : runSpeed) * dir
      return { name: 'run', startedAt: now, durationMs: 1200 + Math.random() * 1200, params: { vx: speed } }
    }
    case 'jump': {
      const dir = Math.random() < 0.5 ? -1 : 1
      return { name: 'jump', startedAt: now, durationMs: 900,
        params: { vx: runSpeed * 0.7 * dir, vy: p.jumpVy } }
    }
    case 'roll': {
      const dir = Math.random() < 0.5 ? -1 : 1
      const speed = runSpeed * dir
      const circumference = Math.PI * avatarSize
      const rotPerSec = (Math.abs(speed) / circumference) * 360 * dir
      return { name: 'roll', startedAt: now, durationMs: 1500 + Math.random() * 1000,
        params: { vx: speed, rotPerSec } }
    }
    case 'bounce':
      return { name: 'bounce', startedAt: now, durationMs: 1500,
        params: { vy: p.jumpVy * 0.65 + Math.random() * -100, vx: (Math.random() - 0.5) * 80 } }
    case 'spin':
      return { name: 'spin', startedAt: now, durationMs: 800 + Math.random() * 600,
        params: { rotPerSec: (Math.random() < 0.5 ? -1 : 1) * (540 + Math.random() * 360) } }
    case 'tumble': {
      const dir = Math.random() < 0.5 ? -1 : 1
      return { name: 'tumble', startedAt: now, durationMs: 1100,
        params: { vx: runSpeed * 0.9 * dir, vy: p.jumpVy * 0.7, rotPerSec: dir * 720 } }
    }
    case 'wall-crawl': {
      // crawl toward nearest wall then stick
      const dir = Math.random() < 0.5 ? -1 : 1
      return { name: 'wall-crawl', startedAt: now, durationMs: 1800,
        params: { vx: runSpeed * dir } }
    }
    case 'idle':
    default:
      return { name: 'idle', startedAt: now, durationMs: 350 + Math.random() * 400, params: {} }
  }
}

function tick(): void {
  if (!state.active) return
  const win = getAvatarWindow()
  if (!win || win.isDestroyed()) { stop(); return }

  const now = Date.now()
  const dt = Math.min(0.05, (now - state.lastTickAt) / 1000)
  state.lastTickAt = now

  const settings = settingsStore().get()
  const avatarSize = Math.max(40, Math.min(120, settings.avatarSize))
  const char = CHARACTERS[state.characterId]
  const GRAVITY = char.physics.gravity
  const BOUNCE_DAMPING = char.physics.bounceDamping
  const MIN_WALL_BOUNCE_VX = 60

  if (!state.current || now - state.current.startedAt > state.current.durationMs) {
    const next = pickNextBehavior(now, avatarSize, state.characterId)
    state.current = next
    if (next.params.vx !== undefined) state.vx = next.params.vx
    if (next.params.vy !== undefined) state.vy = next.params.vy
    if (next.name === 'idle') { state.vx = 0; state.vy = 0 }
  }

  const cur = state.current
  // Wall-crawl override
  const crawling = state.wallCrawlUntil > now

  if (crawling && state.wallCrawlSide !== null) {
    // Move vertically along wall; oscillate up/down
    const t = (now - (state.wallCrawlUntil - 600)) / 1000
    state.vy = Math.sin(t * 4) * 120
    state.vx = 0
    state.rotateDeg = state.wallCrawlSide === 'left' ? -90 : 90
    state.scaleY = 1
    state.scaleX = 1
  } else {
    state.wallCrawlUntil = 0
    state.wallCrawlSide = null

    switch (cur.name) {
      case 'run': {
        const t = (now - cur.startedAt) / 1000
        state.scaleY = 1 + Math.sin(t * 18) * 0.06
        state.scaleX = 1 - Math.sin(t * 18) * 0.04
        state.rotateDeg = Math.sin(t * 18) * 4 * Math.sign(state.vx || 1)
        break
      }
      case 'jump': {
        state.vy += GRAVITY * dt
        state.scaleY = state.vy < 0 ? 1.15 : 0.92
        state.scaleX = state.vy < 0 ? 0.9 : 1.08
        state.rotateDeg = (state.vx || 1) > 0 ? 8 : -8
        break
      }
      case 'roll': {
        state.rotateDeg += (cur.params.rotPerSec ?? 360) * dt
        state.scaleY = 1; state.scaleX = 1
        break
      }
      case 'bounce': {
        state.vy += GRAVITY * dt
        state.scaleY = state.vy < 0 ? 1.18 : 0.9
        state.scaleX = state.vy < 0 ? 0.85 : 1.12
        state.rotateDeg = 0
        break
      }
      case 'spin': {
        state.rotateDeg += (cur.params.rotPerSec ?? 540) * dt
        state.scaleY = 1 + Math.sin((now - cur.startedAt) / 80) * 0.05
        state.scaleX = 1 - Math.sin((now - cur.startedAt) / 80) * 0.05
        state.vx *= 0.92
        break
      }
      case 'tumble': {
        state.vy += GRAVITY * dt
        state.rotateDeg += (cur.params.rotPerSec ?? 720) * dt
        state.scaleY = 1; state.scaleX = 1
        break
      }
      case 'wall-crawl': {
        // Run to a wall
        state.vy = 0
        const t = (now - cur.startedAt) / 1000
        state.scaleY = 1 + Math.sin(t * 18) * 0.06
        break
      }
      case 'idle': {
        state.vx *= Math.pow(0.9, dt * 60)
        state.vy = 0
        const t = (now - cur.startedAt) / 1000
        state.scaleY = 1 + Math.sin(t * 4) * 0.03
        state.scaleX = 1 - Math.sin(t * 4) * 0.03
        state.rotateDeg *= 0.9
        break
      }
    }
  }

  const safeNum = (n: number, fb: number): number => Number.isFinite(n) ? n : fb
  state.vx = safeNum(state.vx, 0)
  state.vy = safeNum(state.vy, 0)
  state.ax = safeNum(state.ax + state.vx * dt, state.ax)
  state.ay = safeNum(state.ay + state.vy * dt, state.ay)

  const display = screen.getDisplayNearestPoint({ x: state.ax, y: state.ay })
  const { x: dx, y: dy, width: dw, height: dh } = display.workArea
  const minX = dx + 4
  const maxX = dx + dw - avatarSize - 4
  const ceiling = dy + HALO_PX + 4
  const floor = dy + dh - avatarSize - 4

  // Wall collisions
  if (state.ax < minX) {
    state.ax = minX
    if (char.physics.wallCrawl && !crawling) {
      state.wallCrawlUntil = now + 600
      state.wallCrawlSide = 'left'
    } else {
      const v = Math.abs(state.vx) * BOUNCE_DAMPING
      state.vx = v < MIN_WALL_BOUNCE_VX ? MIN_WALL_BOUNCE_VX : v
      state.rotateDeg += 25
      // Hulk screen shake
      if (state.characterId === 'hulk') broadcastScreenShake()
      playMainSound(char.bounceSound)
    }
  } else if (state.ax > maxX) {
    state.ax = maxX
    if (char.physics.wallCrawl && !crawling) {
      state.wallCrawlUntil = now + 600
      state.wallCrawlSide = 'right'
    } else {
      const v = Math.abs(state.vx) * BOUNCE_DAMPING
      state.vx = -(v < MIN_WALL_BOUNCE_VX ? MIN_WALL_BOUNCE_VX : v)
      state.rotateDeg -= 25
      if (state.characterId === 'hulk') broadcastScreenShake()
      playMainSound(char.bounceSound)
    }
  }

  if (state.ay > floor) {
    state.ay = floor
    if (Math.abs(state.vy) > 60) {
      state.vy = -Math.abs(state.vy) * BOUNCE_DAMPING
    } else {
      state.vy = 0
    }
    state.baselineY = floor
  }
  if (state.ay < ceiling) {
    state.ay = ceiling
    state.vy = Math.max(80, Math.abs(state.vy) * 0.5)
  }

  const windowWidthPx = Math.max(win.getSize()[0], 64)
  const windowOriginX = Math.round(state.ax - Math.floor((windowWidthPx - avatarSize) / 2))
  const windowOriginY = Math.round(state.ay - HALO_PX)

  if (!Number.isFinite(windowOriginX) || !Number.isFinite(windowOriginY)) {
    // Recover to center of display rather than stopping
    const display = screen.getPrimaryDisplay()
    state.ax = display.workArea.x + display.workArea.width / 2
    state.ay = display.workArea.y + display.workArea.height - (Math.max(40, Math.min(120, settings.avatarSize))) - 4
    state.vx = 0; state.vy = 0
    return
  }

  if (windowOriginX !== state.lastWinX || windowOriginY !== state.lastWinY) {
    try {
      win.setPosition(windowOriginX, windowOriginY, false)
    } catch {
      if (win.isDestroyed()) { stop() }
      return
    }
    state.lastWinX = windowOriginX
    state.lastWinY = windowOriginY
  }

  broadcastFrame()
}

function broadcastScreenShake(): void {
  const win = getAvatarWindow()
  if (win && !win.isDestroyed()) win.webContents.send(IPC.AVATAR_SCREEN_SHAKE, {})
}

function settle(): void {
  state.scaleY = 1; state.scaleX = 1; state.rotateDeg = 0
  broadcastFrame()
}

export function isActive(): boolean { return state.active }

export function start(characterId: CharacterId): void {
  if (state.active) return
  const win = getAvatarWindow()
  if (!win || win.isDestroyed()) return
  state.characterId = characterId
  const settings = settingsStore().get()
  const avatarSize = Math.max(40, Math.min(120, settings.avatarSize))
  const display = screen.getDisplayNearestPoint(win.getBounds())
  const fallback = {
    x: display.workArea.x + display.workArea.width - avatarSize - 24,
    y: display.workArea.y + display.workArea.height - avatarSize - 24
  }
  const saved = settings.avatarPosition
  const startPos = saved && Number.isFinite(saved.x) && Number.isFinite(saved.y) ? saved : fallback
  state.ax = startPos.x; state.ay = startPos.y
  state.baselineY = display.workArea.y + display.workArea.height - avatarSize - 4
  state.vx = 0; state.vy = 0
  state.rotateDeg = 0; state.scaleX = 1; state.scaleY = 1
  state.current = null
  state.wallCrawlUntil = 0; state.wallCrawlSide = null
  state.lastWinX = Number.NaN; state.lastWinY = Number.NaN
  state.lastTickAt = Date.now() - TICK_MS
  state.active = true
  broadcastFunState(true)
  state.tickHandle = setInterval(tick, TICK_MS)
}

export function stop(): void {
  if (!state.active) return
  state.active = false
  if (state.tickHandle) { clearInterval(state.tickHandle); state.tickHandle = null }
  if (Number.isFinite(state.ax) && Number.isFinite(state.ay)) {
    settingsStore().update({ avatarPosition: { x: state.ax, y: state.ay } })
  }
  settle()
  broadcastFunState(false)
}

export function toggle(characterId: CharacterId): void {
  if (state.active) stop()
  else start(characterId)
}
