/**
 * IPC handlers — wires main/renderer bridge.
 */
import { ipcMain, BrowserWindow } from 'electron'
import { IPC } from '@shared/ipc'
import { CHARACTERS } from '@shared/characters'
import { settingsStore } from './settings'
import * as funEngine from './funEngine'
import * as battleEngine from './battleEngine'
import * as chaosEngine from './chaosEngine'
import {
  startDrag, dragTo, endDrag,
  resizeAvatar, getLastLayout
} from './avatarWindow'
import { openPickerWindow, closePickerWindow, handleCharacterSet } from './pickerWindow'
import type { CharacterId } from '@shared/types'

export function broadcast(channel: string, payload?: unknown): void {
  for (const w of BrowserWindow.getAllWindows()) {
    if (!w.isDestroyed()) w.webContents.send(channel, payload)
  }
}

export function registerIpc(): void {
  // ─── Settings ─────────────────────────────────────
  ipcMain.handle(IPC.SETTINGS_GET, () => settingsStore().get())
  ipcMain.handle(IPC.SETTINGS_UPDATE, (_e, patch) => settingsStore().update(patch))

  // ─── Avatar resize / drag ─────────────────────────
  ipcMain.handle(IPC.AVATAR_RESIZE, (_e, size: number) => { resizeAvatar(size) })
  ipcMain.handle(IPC.AVATAR_DRAG_START, (_e, x: number, y: number) => { startDrag(x, y) })
  ipcMain.handle(IPC.AVATAR_DRAG_TO, (_e, x: number, y: number) => { dragTo(x, y) })
  ipcMain.handle(IPC.AVATAR_DRAG_END, () => { endDrag() })
  ipcMain.handle(IPC.AVATAR_GET_LAYOUT, () => getLastLayout())

  // ─── Context menu ─────────────────────────────────
  ipcMain.handle(IPC.AVATAR_CONTEXT_MENU, () => {
    const { Menu } = require('electron')
    const settings = settingsStore().get()
    const menu = Menu.buildFromTemplate([
      { label: '▶  Play / Stop', click: () => funEngine.toggle(settings.characterId) },
      { label: '⚔️  Battle!', click: () => {
      const ids = Object.keys(CHARACTERS) as CharacterId[]
        const opp = ids.filter((id) => id !== settings.characterId)[Math.floor(Math.random() * (ids.length - 1))]
        if (battleEngine.isActive()) battleEngine.stopBattle()
        else battleEngine.startBattle(opp)
      }},
      { label: '🃏  Change Character…', click: () => openPickerWindow() },
      { type: 'separator' },
      { label: settings.mute ? '🔊 Unmute' : '🔇 Mute', click: () => {
        const next = !settings.mute
        settingsStore().update({ mute: next })
      }},
      { type: 'separator' },
      { label: 'Quit Desktop Brawl', click: () => { require('electron').app.quit() } }
    ])
    menu.popup()
  })

  // ─── Fun mode ─────────────────────────────────────
  ipcMain.handle(IPC.AVATAR_FUN_TOGGLE, () => {
    const settings = settingsStore().get()
    funEngine.toggle(settings.characterId)
    return funEngine.isActive()
  })

  // ─── Rage click → power move ──────────────────────
  ipcMain.handle(IPC.AVATAR_RAGE_CLICK, () => {
    const settings = settingsStore().get()
    const char = CHARACTERS[settings.characterId]
    broadcast(IPC.AVATAR_POWER_MOVE, { characterId: settings.characterId, emoji: char.powerEmoji })
    require('./sound').playMainSound(char.powerSound)
  })

  // ─── Battle mode ──────────────────────────────────
  ipcMain.handle(IPC.BATTLE_START, (_e, challengerId: CharacterId) => {
    if (battleEngine.isActive()) battleEngine.stopBattle()
    else battleEngine.startBattle(challengerId)
  })
  ipcMain.handle(IPC.BATTLE_STOP, () => { battleEngine.stopBattle() })

  // ─── Chaos mode ───────────────────────────────────
  ipcMain.handle(IPC.CHAOS_START, () => {
    if (chaosEngine.isActive()) chaosEngine.stopChaos()
    else chaosEngine.startChaos()
  })
  ipcMain.handle(IPC.CHAOS_STOP, () => { chaosEngine.stopChaos() })

  // ─── Character picker ─────────────────────────────
  ipcMain.handle(IPC.PICKER_OPEN, () => { openPickerWindow() })
  ipcMain.handle(IPC.PICKER_CLOSE, () => { closePickerWindow() })
  ipcMain.handle(IPC.CHARACTER_SET, (_e, id: CharacterId) => { handleCharacterSet(id) })

  // ─── App quit ─────────────────────────────────────
  ipcMain.handle(IPC.APP_QUIT, () => { require('electron').app.quit() })
}
