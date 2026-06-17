/**
 * Battle mode — spawns a second BrowserWindow for an opponent character
 * and runs an independent physics simulation for it. Both characters
 * autonomously chase each other.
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

function createFighterWindow(characterId: CharacterId, x: number, y: number): BrowserWindow {
  const ww = Math.max(BATTLE_SIZE, 200)
  const wh = BATTLE_SIZE + 2 * HALO_PX

  const w = new BrowserWindow({
    width: ww, height: wh,
    x, y,
    frame: false, transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false, resizable: false,
    skipTaskbar: true, alwaysOnTop: true,
    movable: false, focusable: false,
    type: 'panel',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: false
    }
  })

  w.setAlwaysOnTop(true, 'screen-saver')
  w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  const charParam = encodeURIComponent(characterId)
  const isBattle = 'battle=1'

  if (process.env['ELECTRON_RENDERER_URL']) {
    void w.loadURL(
      `${process.env['ELECTRON_RENDERER_URL']}/avatar.html?char=${charParam}&${isBattle}`
    )
  } else {
    void w.loadFile(path.join(__dirname, '../renderer/avatar.html'), {
      query: { char: characterId, battle: '1' }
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
    const char = CHARACTERS[fi.characterId]
    const GRAVITY = char.physics.gravity
    const runSpeed = char.physics.runSpeed

    // Chase enemy
    const dx = enemy.ax - fi.ax
    const dy = enemy.ay - fi.ay
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist > 80) {
      fi.vx += (dx / dist) * runSpeed * dt * 3
      fi.vx = Math.max(-runSpeed * 1.5, Math.min(runSpeed * 1.5, fi.vx))
    } else {
      // Close range — bounce off each other
      fi.vx = -(dx / (dist + 1)) * runSpeed * 0.8
      fi.vy = char.physics.jumpVy * 0.4
      playMainSound('battle-clash')
    }

    fi.vy += GRAVITY * dt

    fi.ax += fi.vx * dt
    fi.ay += fi.vy * dt

    if (!Number.isFinite(fi.ax)) fi.ax = dxW + dw / 2
    if (!Number.isFinite(fi.ay)) fi.ay = dyW + dh / 2

    const display = screen.getDisplayNearestPoint({ x: fi.ax, y: fi.ay })
    const { x: dxW, y: dyW, width: dw, height: dh } = display.workArea
    const floor = dyW + dh - BATTLE_SIZE - 4
    const ceiling = dyW + HALO_PX + 4

    if (fi.ax < dxW + 4) { fi.ax = dxW + 4; fi.vx = Math.abs(fi.vx) * char.physics.bounceDamping }
    if (fi.ax > dxW + dw - BATTLE_SIZE - 4) { fi.ax = dxW + dw - BATTLE_SIZE - 4; fi.vx = -Math.abs(fi.vx) * char.physics.bounceDamping }
    if (fi.ay > floor) { fi.ay = floor; fi.vy = -Math.abs(fi.vy) * char.physics.bounceDamping }
    if (fi.ay < ceiling) { fi.ay = ceiling; fi.vy = Math.max(60, Math.abs(fi.vy) * 0.5) }

    // Visual squash based on velocity
    const speed = Math.sqrt(fi.vx * fi.vx + fi.vy * fi.vy)
    fi.rotateDeg += (fi.vx * dt * 2)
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
  // Stop chaos mode if running — 11 simultaneous windows is too many
  const chaos = require('./chaosEngine')
  if (chaos.isActive()) chaos.stopChaos()
  const mainWin = getAvatarWindow()
  if (!mainWin || mainWin.isDestroyed()) return

  const settings = settingsStore().get()
  const heroId = settings.characterId
  const display = screen.getPrimaryDisplay()
  const { x: dx, y: dy, width: dw, height: dh } = display.workArea

  const heroPos = { x: dx + 100, y: dy + dh - BATTLE_SIZE - 40 }
  const chalPos = { x: dx + dw - BATTLE_SIZE - 100, y: dy + dh - BATTLE_SIZE - 40 }

  const heroWin = createFighterWindow(heroId, heroPos.x - HALO_PX, heroPos.y - HALO_PX)
  const chalWin = createFighterWindow(challengerId, chalPos.x - HALO_PX, chalPos.y - HALO_PX)

  // hide main avatar during battle
  mainWin.hide()

  battle.fighters = [
    { id: `f${++_idCounter}`, characterId: heroId, win: heroWin, ax: heroPos.x, ay: heroPos.y, vx: 0, vy: 0, rotateDeg: 0, scaleX: 1, scaleY: 1 },
    { id: `f${++_idCounter}`, characterId: challengerId, win: chalWin, ax: chalPos.x, ay: chalPos.y, vx: 0, vy: 0, rotateDeg: 0, scaleX: 1, scaleY: 1 }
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
  // restore main avatar
  const mainWin = getAvatarWindow()
  if (mainWin && !mainWin.isDestroyed()) mainWin.show()
}

export function isActive(): boolean { return battle.active }
