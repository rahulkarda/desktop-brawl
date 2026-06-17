/**
 * Avatar window — frameless, transparent, always-on-top macOS panel.
 * Mirrors pocket-clawd/avatarWindow.ts stripped of all chat/whisper refs.
 */
import { BrowserWindow, screen } from 'electron'
import path from 'path'
import { settingsStore } from './settings'
import { HALO_PX, AVATAR_SIZE_MIN, AVATAR_SIZE_MAX } from '@shared/constants'
import { IPC } from '@shared/ipc'
import type { AvatarLayout } from '@shared/types'

declare global {
  // eslint-disable-next-line no-var
  var __desktopBrawlQuitting: boolean | undefined
}

let win: BrowserWindow | null = null

function windowWidth(size: number): number {
  return Math.max(size, 200)
}

function windowHeight(size: number): number {
  return size + 2 * HALO_PX
}

function avatarSlotInsetX(size: number): number {
  return Math.floor((windowWidth(size) - size) / 2)
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n))
}

function defaultAvatarPosition(size: number): { x: number; y: number } {
  const display = screen.getPrimaryDisplay()
  const { x: dx, y: dy, width: dw, height: dh } = display.workArea
  return { x: dx + dw - size - 24, y: dy + dh - size - 24 }
}

function isPositionOnScreen(pos: { x: number; y: number }): boolean {
  const displays = screen.getAllDisplays()
  return displays.some(({ workArea: { x, y, width, height } }) =>
    pos.x >= x && pos.x < x + width && pos.y >= y && pos.y < y + height
  )
}

function clampWindowToScreen(
  avatarPos: { x: number; y: number },
  size: number
): { windowPos: { x: number; y: number }; slotInsetX: number; slotInsetY: number } {
  const display = screen.getDisplayNearestPoint({ x: avatarPos.x, y: avatarPos.y })
  const { x: dx, y: dy, width: dw, height: dh } = display.workArea
  const ww = windowWidth(size)
  const wh = windowHeight(size)
  let wx = avatarPos.x - avatarSlotInsetX(size)
  let wy = avatarPos.y - HALO_PX
  if (wx < dx) wx = dx
  if (wy < dy) wy = dy
  if (wx + ww > dx + dw) wx = dx + dw - ww
  if (wy + wh > dy + dh) wy = dy + dh - wh
  return {
    windowPos: { x: wx, y: wy },
    slotInsetX: avatarPos.x - wx,
    slotInsetY: avatarPos.y - wy
  }
}

function windowPosToAvatarPos(p: { x: number; y: number }, size: number): { x: number; y: number } {
  return { x: p.x + avatarSlotInsetX(size), y: p.y + HALO_PX }
}

let lastLayout: AvatarLayout | null = null

function emitLayout(slotInsetX: number, slotInsetY: number, size: number): void {
  if (!win || win.isDestroyed()) return
  const payload: AvatarLayout = {
    slotInsetX, slotInsetY,
    windowWidth: windowWidth(size),
    windowHeight: windowHeight(size),
    avatarSize: size
  }
  lastLayout = payload
  win.webContents.send(IPC.AVATAR_LAYOUT, payload)
}

export function createAvatarWindow(): BrowserWindow {
  if (win && !win.isDestroyed()) return win

  const settings = settingsStore().get()
  const size = clamp(settings.avatarSize, AVATAR_SIZE_MIN, AVATAR_SIZE_MAX)
  const savedPos = settings.avatarPosition
  const avatarPos = (savedPos && isPositionOnScreen(savedPos)) ? savedPos : defaultAvatarPosition(size)
  const { windowPos, slotInsetX, slotInsetY } = clampWindowToScreen(avatarPos, size)

  win = new BrowserWindow({
    width: windowWidth(size),
    height: windowHeight(size),
    x: windowPos.x,
    y: windowPos.y,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    movable: false,
    focusable: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  win.setVisibleOnAllWorkspaces(settings.showOnAllSpaces, { visibleOnFullScreen: true })
  win.setAlwaysOnTop(true, 'screen-saver')

  if (process.env['ELECTRON_RENDERER_URL']) {
    void win.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/avatar.html`)
  } else {
    void win.loadFile(path.join(__dirname, '../renderer/avatar.html'))
  }

  win.webContents.on('did-finish-load', () => {
    emitLayout(slotInsetX, slotInsetY, size)
    win?.setAlwaysOnTop(true, 'screen-saver')
    win?.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
    win?.show()
  })

  win.on('close', (e) => {
    if (!globalThis.__desktopBrawlQuitting) {
      e.preventDefault()
      win?.hide()
      setTimeout(() => win?.show(), 50)
    }
  })
  win.on('closed', () => { win = null })

  return win
}

export function getAvatarWindow(): BrowserWindow | null { return win }

// ─── Drag ────────────────────────────────────────────────

let dragOffset: { dx: number; dy: number } | null = null

export function startDrag(cx: number, cy: number): void {
  if (!win || win.isDestroyed()) return
  const [wx, wy] = win.getPosition()
  dragOffset = { dx: cx - wx, dy: cy - wy }
}

export function dragTo(cx: number, cy: number): void {
  if (!win || win.isDestroyed() || !dragOffset) return
  win.setPosition(Math.round(cx - dragOffset.dx), Math.round(cy - dragOffset.dy), false)
}

export function endDrag(): void {
  if (!win || win.isDestroyed() || !dragOffset) { dragOffset = null; return }
  const settings = settingsStore().get()
  const size = clamp(settings.avatarSize, AVATAR_SIZE_MIN, AVATAR_SIZE_MAX)
  const [wx, wy] = win.getPosition()
  const avatarPos = windowPosToAvatarPos({ x: wx, y: wy }, size)
  const { windowPos, slotInsetX, slotInsetY } = clampWindowToScreen(avatarPos, size)
  win.setPosition(windowPos.x, windowPos.y, false)
  emitLayout(slotInsetX, slotInsetY, size)
  settingsStore().update({ avatarPosition: avatarPos })
  dragOffset = null
}

export function resizeAvatar(newSize: number): void {
  if (!win || win.isDestroyed()) return
  const size = clamp(newSize, AVATAR_SIZE_MIN, AVATAR_SIZE_MAX)
  const old = settingsStore().get()
  const oldSize = clamp(old.avatarSize, AVATAR_SIZE_MIN, AVATAR_SIZE_MAX)
  const [oldWx, oldWy] = win.getPosition()
  const avatarPos = windowPosToAvatarPos({ x: oldWx, y: oldWy }, oldSize)
  const { windowPos, slotInsetX, slotInsetY } = clampWindowToScreen(avatarPos, size)
  win.setSize(windowWidth(size), windowHeight(size), true)
  win.setPosition(windowPos.x, windowPos.y, false)
  emitLayout(slotInsetX, slotInsetY, size)
  settingsStore().update({ avatarSize: size, avatarPosition: avatarPos })
}

export function getLastLayout(): AvatarLayout | null { return lastLayout }
