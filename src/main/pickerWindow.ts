/**
 * Picker window — small floating panel for character selection.
 */
import { BrowserWindow } from 'electron'
import path from 'path'
import { IPC } from '@shared/ipc'
import { settingsStore } from './settings'
import type { CharacterId } from '@shared/types'

let pickerWin: BrowserWindow | null = null

export function openPickerWindow(): void {
  if (pickerWin && !pickerWin.isDestroyed()) {
    pickerWin.focus()
    return
  }

  const display = require('electron').screen.getPrimaryDisplay()
  const { width, height } = display.workAreaSize

  pickerWin = new BrowserWindow({
    width: 420,
    height: 300,
    x: Math.round(width / 2 - 210),
    y: Math.round(height / 2 - 150),
    frame: false,
    transparent: false,
    backgroundColor: '#1a1a2e',
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    void pickerWin.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/picker.html`)
  } else {
    void pickerWin.loadFile(path.join(__dirname, '../renderer/picker.html'))
  }

  pickerWin.on('closed', () => { pickerWin = null })
}

export function closePickerWindow(): void {
  if (pickerWin && !pickerWin.isDestroyed()) pickerWin.close()
}

export function handleCharacterSet(id: CharacterId): void {
  settingsStore().update({ characterId: id })
  // broadcast to all windows
  for (const w of BrowserWindow.getAllWindows()) {
    if (!w.isDestroyed()) w.webContents.send(IPC.CHARACTER_CHANGED, id)
  }
  closePickerWindow()
}
