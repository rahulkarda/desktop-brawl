/**
 * Trail effect — renders a fading particle trail behind the character.
 * Iron Man: orange rocket trail. Pikachu: yellow sparks. Deadpool: confetti.
 * Goku: blue ki orbs. Spider-Man: white web strands. Others: no trail.
 */
import { useEffect, useRef, useState } from 'react'
import type { CharacterId } from '@shared/types'

interface Particle {
  id: number
  x: number
  y: number
  opacity: number
  size: number
  color: string
  rotation: number
}

interface TrailProps {
  characterId: CharacterId
  /** Avatar center x in window coords. */
  cx: number
  /** Avatar center y in window coords. */
  cy: number
  active: boolean
}

const TRAIL_COLORS: Partial<Record<CharacterId, string[]>> = {
  ironman:   ['#f39c12', '#e74c3c', '#fff'],
  pikachu:   ['#f1c40f', '#fff', '#f9ca24'],
  deadpool:  ['#e74c3c', '#f39c12', '#2ecc71', '#9b59b6'],
  goku:      ['#3498db', '#74b9ff', '#0984e3'],
  spiderman: ['#dfe6e9', '#b2bec3', '#fff'],
  doge:      ['#ff6b9d', '#a29bfe', '#55efc4']
}

let _pid = 0

export function Trail({ characterId, cx, cy, active }: TrailProps): JSX.Element | null {
  const [particles, setParticles] = useState<Particle[]>([])
  const tickRef = useRef<number | null>(null)
  const spawnRef = useRef<number | null>(null)

  const colors = TRAIL_COLORS[characterId]
  if (!colors) return null

  useEffect(() => {
    if (!active) {
      setParticles([])
      return
    }

    // Spawn new particles
    spawnRef.current = window.setInterval(() => {
      const color = colors[Math.floor(Math.random() * colors.length)]
      const p: Particle = {
        id: ++_pid,
        x: cx + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 10,
        opacity: 0.9,
        size: 4 + Math.random() * 6,
        color,
        rotation: Math.random() * 360
      }
      setParticles((ps) => [...ps.slice(-30), p])
    }, 40)

    // Fade particles
    tickRef.current = window.setInterval(() => {
      setParticles((ps) =>
        ps
          .map((p) => ({ ...p, opacity: p.opacity - 0.06, y: p.y - 1.5 }))
          .filter((p) => p.opacity > 0)
      )
    }, 30)

    return () => {
      if (spawnRef.current) clearInterval(spawnRef.current)
      if (tickRef.current) clearInterval(tickRef.current)
    }
  }, [active, cx, cy, colors])

  return (
    <>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'fixed',
            left: p.x - p.size / 2,
            top: p.y - p.size / 2,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: p.opacity,
            borderRadius: characterId === 'spiderman' ? '0' : '50%',
            transform: `rotate(${p.rotation}deg)`,
            pointerEvents: 'none',
            zIndex: 9999
          }}
        />
      ))}
    </>
  )
}
