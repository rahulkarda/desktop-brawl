/**
 * Sound broker — main process receives play requests and re-broadcasts
 * to the avatar renderer (which has a real AudioContext). Also used
 * internally to trigger character sounds from physics events.
 */
import { BrowserWindow } from 'electron'
import { IPC } from '@shared/ipc'
import type { BrawlSoundName } from '@shared/types'

export function playMainSound(name: BrawlSoundName): void {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) {
      win.webContents.send(IPC.AVATAR_PLAY_SOUND, name)
    }
  }
}
