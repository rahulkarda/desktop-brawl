/**
 * Tray icon — right-click menu for Desktop Brawl.
 */
import { Tray, Menu, nativeImage, app } from 'electron'
import path from 'path'
import { CHARACTERS } from '@shared/characters'
import * as funEngine from './funEngine'
import * as battleEngine from './battleEngine'
import * as chaosEngine from './chaosEngine'
import { settingsStore } from './settings'
import { openPickerWindow } from './pickerWindow'
import type { CharacterId } from '@shared/types'

let tray: Tray | null = null

function iconPath(): string {
  const dev = path.join(__dirname, '../../assets/tray-iconTemplate.png')
  const prod = path.join(process.resourcesPath, 'assets/tray-iconTemplate.png')
  return app.isPackaged ? prod : dev
}

export function createTray(onQuit: () => void): Tray {
  const img = nativeImage.createFromPath(iconPath())
  if (!img.isEmpty()) img.setTemplateImage(true)

  tray = new Tray(img)
  tray.setToolTip('Desktop Brawl')

  tray.on('right-click', () => {
    const settings = settingsStore().get()
    const characterId = settings.characterId
    const allIds = Object.keys(CHARACTERS) as CharacterId[]
    const opp = allIds.filter((id) => id !== characterId)[Math.floor(Math.random() * (allIds.length - 1))]

    const menu = Menu.buildFromTemplate([
      { label: `▶  Play (${CHARACTERS[characterId].label})`,
        click: () => funEngine.toggle(characterId) },
      { label: battleEngine.isActive() ? '⚔️  Stop Battle' : '⚔️  Start Battle!',
        click: () => battleEngine.isActive() ? battleEngine.stopBattle() : battleEngine.startBattle(opp) },
      { label: chaosEngine.isActive() ? '🌪  Stop Chaos' : '🌪  Chaos Mode (all chars!)',
        click: () => chaosEngine.isActive() ? chaosEngine.stopChaos() : chaosEngine.startChaos() },
      { label: '🃏  Change Character…', click: () => openPickerWindow() },
      { type: 'separator' },
      { label: settings.mute ? '🔊 Unmute' : '🔇 Mute',
        click: () => settingsStore().update({ mute: !settings.mute }) },
      { type: 'separator' },
      { label: 'Quit', click: onQuit }
    ])
    tray!.popUpContextMenu(menu)
  })

  tray.on('click', () => {
    const settings = settingsStore().get()
    funEngine.toggle(settings.characterId)
  })

  return tray
}
