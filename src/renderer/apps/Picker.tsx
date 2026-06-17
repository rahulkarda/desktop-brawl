/**
 * Picker — "Pick Your Fighter" character selection panel.
 * Rendered in its own BrowserWindow (picker.html).
 */
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CHARACTER_SVGS } from '../components/Characters'
import { CHARACTERS, CHARACTER_IDS } from '@shared/characters'
import type { CharacterId } from '@shared/types'

export function Picker(): JSX.Element {
  const [current, setCurrent] = useState<CharacterId>('batman')
  const [hovered, setHovered] = useState<CharacterId | null>(null)

  useEffect(() => {
    void window.api.settings.get().then((s) => setCurrent(s.characterId))
  }, [])

  const select = (id: CharacterId): void => {
    setCurrent(id)
    void window.api.character.set(id)
  }

  const close = (): void => void window.api.picker.close()

  return (
    <div style={{
      width: '100%', height: '100%',
      backgroundColor: '#0d0d1a',
      color: '#fff',
      fontFamily: 'monospace',
      display: 'flex', flexDirection: 'column',
      userSelect: 'none', overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 16px',
        borderBottom: '1px solid #2a2a4a'
      }}>
        <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: 2, color: '#e2b714' }}>
          PICK YOUR FIGHTER
        </span>
        <button
          onClick={close}
          style={{
            background: 'none', border: 'none', color: '#666',
            cursor: 'pointer', fontSize: 18, lineHeight: 1
          }}
        >×</button>
      </div>

      {/* Character grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: 8,
        padding: '12px 12px',
        flex: 1
      }}>
        {CHARACTER_IDS.map((id) => {
          const char = CHARACTERS[id]
          const CharSvg = CHARACTER_SVGS[id]
          const isSelected = id === current
          const isHovered = id === hovered

          return (
            <motion.button
              key={id}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => select(id)}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: isSelected
                  ? `${char.color}33`
                  : isHovered ? '#1a1a3a' : '#0f0f22',
                border: isSelected
                  ? `2px solid ${char.color}`
                  : '2px solid #2a2a4a',
                borderRadius: 8,
                padding: '8px 4px 4px',
                cursor: 'pointer',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: 4
              }}
            >
              <CharSvg width={44} height={44} />
              <span style={{
                fontSize: 9, color: isSelected ? char.color : '#888',
                fontWeight: isSelected ? 700 : 400,
                letterSpacing: 0.5
              }}>
                {char.label.toUpperCase()}
              </span>
            </motion.button>
          )
        })}
      </div>

      {/* Hovered character info */}
      <div style={{
        padding: '8px 16px 12px',
        borderTop: '1px solid #2a2a4a',
        fontSize: 10, color: '#555', minHeight: 28
      }}>
        {hovered && (
          <span style={{ color: CHARACTERS[hovered].color }}>
            {CHARACTERS[hovered].label}
            {CHARACTERS[hovered].physics.wallCrawl ? ' · Wall Crawler' : ''}
            {hovered === 'hulk' ? ' · Screen Shake' : ''}
            {hovered === 'batman' ? ' · Night Brooder' : ''}
            {hovered === 'pikachu' ? ' · Electric Trail · Sleeps Late' : ''}
            {hovered === 'ironman' ? ' · Rocket Trail · Fast' : ''}
            {hovered === 'goku' ? ' · Ki Aura · SSJ Burst' : ''}
            {hovered === 'deadpool' ? ' · Confetti Trail · Chaotic' : ''}
            {hovered === 'doge' ? ' · Such Trail · Much Wow' : ''}
          </span>
        )}
      </div>
    </div>
  )
}
