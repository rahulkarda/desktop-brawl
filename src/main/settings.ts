/**
 * Settings persistence — wraps electron-store, broadcasts on change.
 */
import Store from 'electron-store'
import { app, BrowserWindow } from 'electron'
import { IPC } from '@shared/ipc'
import { DEFAULT_SETTINGS, type AppSettings } from '@shared/types'

class SettingsStore {
  private store: Store<AppSettings>

  constructor() {
    this.store = new Store<AppSettings>({
      name: 'settings',
      defaults: {
        ...DEFAULT_SETTINGS,
        avatarPosition: {
          x: 100,
          y: app.isReady()
            ? require('electron').screen.getPrimaryDisplay().workAreaSize.height - 120
            : 800
        }
      }
    })
  }

  get(): AppSettings {
    return this.store.store
  }

  update(patch: Partial<AppSettings>): AppSettings {
    const next = { ...this.store.store, ...patch }
    this.store.store = next
    for (const w of BrowserWindow.getAllWindows()) {
      if (!w.isDestroyed()) w.webContents.send(IPC.SETTINGS_CHANGED, next)
    }
    return next
  }
}

let _instance: SettingsStore | null = null
export function settingsStore(): SettingsStore {
  if (!_instance) _instance = new SettingsStore()
  return _instance
}
