/**
 * Battle mode — spawns two BrowserWindows that chase each other.
 * User can drag either fighter to separate them (referee mode);
 * releasing resumes the fight. Battle stops only via stopBattle().
 */
import { BrowserWindow, screen } from 'electron'
import path from 'path'
import { IPC } from '@shared/ipc'
import { HALO_PX } from '@shared/constants'
import { CHARACTERS } from '@shared/characters'
import { settingsStore } from './settings'
import { getAvatarWindow } from './avatarWindow'
import { playMainSound } from './sound'
import type { CharacterId, BattleFrame } from '@shared/types'

interface FighterState {
  id: string
  characterId: CharacterId
  win: BrowserWindow
  ax: number
  ay: number
  vx: number
  vy: number
  rotateDeg: number
  scaleX: number
  scaleY: number
  dragging: boolean
  dragOffsetX: number  // screen cursor X minus fighter ax at drag start
  dragOffsetY: number
}

interface BattleState {
  active: boolean
  tickHandle: NodeJS.Timeout | null
  fighters: FighterState[]
  lastTickAt: number
}

const battle: BattleState = {
  active: false,
  tickHandle: null,
  fighters: [],
  lastTickAt: 0
}

const TICK_MS = 16
const BATTLE_SIZE = 64

function createFighterWindow(characterId: CharacterId, fid: string, x: number, y: number): BrowserWindow {
  const ww = Math.max(BATTLE_SIZE, 200)
  const wh = BATTLE_SIZE + 2 * HALO_PX

  const w = new BrowserWindow({
    width: ww, height: wh,
    x, y,
    frame: false, transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false, resizable: false,
    skipTaskbar: true, alwaysOnTop: true,
    movable: false, focusable: true,
    type: 'panel',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: false
    }
  })

  w.setAlwaysOnTop(true, 'screen-saver')
  w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  const charParam = encodeURIComponent(characterId)
  const fidParam = encodeURIComponent(fid)

  if (process.env['ELECTRON_RENDERER_URL']) {
    void w.loadURL(
      `${process.env['ELECTRON_RENDERER_URL']}/avatar.html?char=${charParam}&battle=1&fid=${fidParam}`
    )
  } else {
    void w.loadFile(path.join(__dirname, '../renderer/avatar.html'), {
      query: { char: characterId, battle: '1', fid }
    })
  }

  return w
}

function broadcastBattleState(): void {
  const payload = {
    active: battle.active,
    fighters: battle.fighters.map((f) => ({ id: f.id, characterId: f.characterId }))
  }
  for (const w of BrowserWindow.getAllWindows()) {
    if (!w.isDestroyed()) w.webContents.send(IPC.BATTLE_STATE, payload)
  }
}

function tick(): void {
  if (!battle.active || battle.fighters.length < 2) return
  const now = Date.now()
  const dt = Math.min(0.05, (now - battle.lastTickAt) / 1000)
  battle.lastTickAt = now

  const [f1, f2] = battle.fighters

  for (const [fi, enemy] of [[f1, f2], [f2, f1]] as [FighterState, FighterState][]) {
    if (fi.win.isDestroyed()) continue

    // While dragged by user: physics is frozen — position set directly in dragTo
    if (fi.dragging) continue

    const char = CHARACTERS[fi.characterId]
    const GRAVITY = char.physics.gravity
    const runSpeed = char.physics.runSpeed

    const dx = enemy.ax - fi.ax
    const dy = enemy.ay - fi.ay
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist > 80) {
      fi.vx += (dx / dist) * runSpeed * dt * 3
      fi.vx = Math.max(-runSpeed * 1.5, Math.min(runSpeed * 1.5, fi.vx))
    } else {
      fi.vx = -(dx / (dist + 1)) * runSpeed * 0.8
      fi.vy = char.physics.jumpVy * 0.4
      playMainSound('battle-clash')
    }

    fi.vy += GRAVITY * dt
    fi.ax += fi.vx * dt
    fi.ay += fi.vy * dt

    const display = screen.getDisplayNearestPoint({ x: fi.ax, y: fi.ay })
    const { x: dxW, y: dyW, width: dw, height: dh } = display.workArea
    const floor = dyW + dh - BATTLE_SIZE - 4
    const ceiling = dyW + HALO_PX + 4

    if (!Number.isFinite(fi.ax)) fi.ax = dxW + dw / 2
    if (!Number.isFinite(fi.ay)) fi.ay = dyW + dh / 2

    if (fi.ax < dxW + 4) { fi.ax = dxW + 4; fi.vx = Math.abs(fi.vx) * char.physics.bounceDamping }
    if (fi.ax > dxW + dw - BATTLE_SIZE - 4) { fi.ax = dxW + dw - BATTLE_SIZE - 4; fi.vx = -Math.abs(fi.vx) * char.physics.bounceDamping }
    if (fi.ay > floor) { fi.ay = floor; fi.vy = -Math.abs(fi.vy) * char.physics.bounceDamping }
    if (fi.ay < ceiling) { fi.ay = ceiling; fi.vy = Math.max(60, Math.abs(fi.vy) * 0.5) }

    const speed = Math.sqrt(fi.vx * fi.vx + fi.vy * fi.vy)
    fi.rotateDeg += fi.vx * dt * 2
    fi.scaleX = 1 + speed * 0.0003
    fi.scaleY = 1 - speed * 0.0002

    const ww = Math.max(fi.win.getSize()[0], 64)
    const wx = Math.round(fi.ax - Math.floor((ww - BATTLE_SIZE) / 2))
    const wy = Math.round(fi.ay - HALO_PX)
    if (Number.isFinite(wx) && Number.isFinite(wy) && !fi.win.isDestroyed()) {
      try { fi.win.setPosition(wx, wy, false) } catch { /* window destroyed mid-tick */ }
    }

    const frame: BattleFrame = {
      id: fi.id,
      x: fi.ax, y: fi.ay,
      rotateDeg: fi.rotateDeg,
      scaleX: fi.scaleX,
      scaleY: fi.scaleY,
      mood: dist < 100 ? 'rage' : 'excited'
    }
    if (!fi.win.isDestroyed()) fi.win.webContents.send(IPC.BATTLE_FRAME, frame)
  }
}

let _idCounter = 0

export function startBattle(challengerId: CharacterId): void {
  if (battle.active) return
  const mainWin = getAvatarWindow()
  if (!mainWin || mainWin.isDestroyed()) return

  const settings = settingsStore().get()
  const heroId = settings.characterId
  const display = screen.getPrimaryDisplay()
  const { x: dx, y: dy, width: dw, height: dh } = display.workArea

  const heroPos = { x: dx + 100, y: dy + dh - BATTLE_SIZE - 40 }
  const chalPos = { x: dx + dw - BATTLE_SIZE - 100, y: dy + dh - BATTLE_SIZE - 40 }

  const heroFid = `f${++_idCounter}`
  const chalFid = `f${++_idCounter}`
  const heroWin = createFighterWindow(heroId, heroFid, heroPos.x - HALO_PX, heroPos.y - HALO_PX)
  const chalWin = createFighterWindow(challengerId, chalFid, chalPos.x - HALO_PX, chalPos.y - HALO_PX)

  mainWin.hide()

  battle.fighters = [
    { id: heroFid, characterId: heroId, win: heroWin, ax: heroPos.x, ay: heroPos.y,
      vx: 0, vy: 0, rotateDeg: 0, scaleX: 1, scaleY: 1, dragging: false, dragOffsetX: 0, dragOffsetY: 0 },
    { id: chalFid, characterId: challengerId, win: chalWin, ax: chalPos.x, ay: chalPos.y,
      vx: 0, vy: 0, rotateDeg: 0, scaleX: 1, scaleY: 1, dragging: false, dragOffsetX: 0, dragOffsetY: 0 }
  ]
  battle.lastTickAt = Date.now() - TICK_MS
  battle.active = true
  battle.tickHandle = setInterval(tick, TICK_MS)
  broadcastBattleState()
  playMainSound('battle-clash')
}

export function stopBattle(): void {
  if (!battle.active) return
  battle.active = false
  if (battle.tickHandle) { clearInterval(battle.tickHandle); battle.tickHandle = null }
  for (const f of battle.fighters) {
    if (!f.win.isDestroyed()) f.win.destroy()
  }
  battle.fighters = []
  broadcastBattleState()
  const mainWin = getAvatarWindow()
  if (mainWin && !mainWin.isDestroyed()) mainWin.show()
}

export function dragStart(fid: string, screenX: number, screenY: number): void {
  const fi = battle.fighters.find((f) => f.id === fid)
  if (!fi) return
  fi.dragging = true
  fi.dragOffsetX = screenX - fi.ax
  fi.dragOffsetY = screenY - fi.ay
  fi.vx = 0; fi.vy = 0
}

export function dragTo(fid: string, screenX: number, screenY: number): void {
  const fi = battle.fighters.find((f) => f.id === fid)
  if (!fi || !fi.dragging || fi.win.isDestroyed()) return
  fi.ax = screenX - fi.dragOffsetX
  fi.ay = screenY - fi.dragOffsetY
  const ww = Math.max(fi.win.getSize()[0], 64)
  const wx = Math.round(fi.ax - Math.floor((ww - BATTLE_SIZE) / 2))
  const wy = Math.round(fi.ay - HALO_PX)
  if (Number.isFinite(wx) && Number.isFinite(wy)) {
    try { fi.win.setPosition(wx, wy, false) } catch { /* window destroyed */ }
  }
}

export function dragEnd(fid: string): void {
  const fi = battle.fighters.find((f) => f.id === fid)
  if (!fi) return
  fi.dragging = false
  // Give a small nudge toward the enemy so it immediately re-engages
  const enemy = battle.fighters.find((f) => f.id !== fid)
  if (enemy) {
    const dx = enemy.ax - fi.ax
    const dy = enemy.ay - fi.ay
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    const char = CHARACTERS[fi.characterId]
    fi.vx = (dx / dist) * char.physics.runSpeed * 0.5
    fi.vy = char.physics.jumpVy * 0.2
  }
}

export function isActive(): boolean { return battle.active }
