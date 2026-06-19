/**
 * Main entry — bootstraps the Electron app.
 */
import { app, BrowserWindow } from 'electron'
import { settingsStore } from './settings'
import { createAvatarWindow, getAvatarWindow } from './avatarWindow'
import { registerIpc } from './ipcHandlers'
import { createTray } from './tray'
import * as chaosEngine from './chaosEngine'
import * as battleEngine from './battleEngine'
import { KONAMI } from '@shared/constants'

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) { app.quit(); process.exit(0) }

app.on('second-instance', () => { getAvatarWindow()?.show() })
app.on('window-all-closed', () => { /* tray app — keep running */ })

// ─── Konami code tracker ───────────────────────────────
let konamiProgress = 0
function handleKeyForKonami(key: string): void {
  // x key: stop battle if active
  if (key === 'x' || key === 'X') {
    if (battleEngine.isActive()) battleEngine.stopBattle()
    return
  }
  if (key === KONAMI[konamiProgress]) {
    konamiProgress++
    if (konamiProgress === KONAMI.length) {
      konamiProgress = 0
      if (chaosEngine.isActive()) chaosEngine.stopChaos()
      else chaosEngine.startChaos()
    }
  } else {
    konamiProgress = key === KONAMI[0] ? 1 : 0
  }
}

app.whenReady().then(() => {
  // Persist settings singleton
  settingsStore()

  // Register IPC before any window loads
  registerIpc()

  const avatarWin = createAvatarWindow()

  // Konami key listener (global shortcut approach via renderer relay)
  // The renderer sends KEY events via ipcMain that we check here
  const { ipcMain } = require('electron')
  ipcMain.on('key:down', (_e: unknown, key: string) => handleKeyForKonami(key))

  createTray(() => {
    globalThis.__desktopBrawlQuitting = true
    chaosEngine.stopChaos()
    app.quit()
  })

  // macOS activate
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createAvatarWindow()
    else avatarWin.show()
  })
})
