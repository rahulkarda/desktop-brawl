import type { CharacterDef, CharacterId } from './types'

/**
 * All 9 character definitions. Physics tuned per character personality.
 */
export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  batman: {
    id: 'batman',
    label: 'Batman',
    color: '#1a1a2e',
    trailColor: '#4a4aff',
    bounceSound: 'wall-bounce',
    powerSound: 'batman-power',
    powerEmoji: '🦇',
    physics: {
      runSpeed: 200,
      fastRunMult: 1.4,
      gravity: 1200,        // glides — lower gravity
      bounceDamping: 0.45,
      wallCrawl: false,
      jumpVy: -620
    }
  },
  hulk: {
    id: 'hulk',
    label: 'Hulk',
    color: '#2d7a2d',
    trailColor: '#5eff5e',
    bounceSound: 'hulk-smash',
    powerSound: 'hulk-smash',
    powerEmoji: '💥',
    physics: {
      runSpeed: 180,
      fastRunMult: 1.8,     // when enraged, much faster
      gravity: 2400,        // heavy — falls fast
      bounceDamping: 0.65,  // bounces hard off walls
      wallCrawl: false,
      jumpVy: -900           // huge jump
    }
  },
  ironman: {
    id: 'ironman',
    label: 'Iron Man',
    color: '#c0392b',
    trailColor: '#f39c12',
    bounceSound: 'wall-bounce',
    powerSound: 'ironman-blast',
    powerEmoji: '🔴',
    physics: {
      runSpeed: 380,        // flies fast
      fastRunMult: 2.0,
      gravity: 600,         // almost floats
      bounceDamping: 0.4,
      wallCrawl: false,
      jumpVy: -500
    }
  },
  deadpool: {
    id: 'deadpool',
    label: 'Deadpool',
    color: '#c0392b',
    trailColor: '#f9ca24',
    bounceSound: 'deadpool-quip',
    powerSound: 'deadpool-quip',
    powerEmoji: '💬',
    physics: {
      runSpeed: 280,
      fastRunMult: 1.6,
      gravity: 1800,
      bounceDamping: 0.6,   // chaotic bouncing
      wallCrawl: false,
      jumpVy: -750
    }
  },
  spiderman: {
    id: 'spiderman',
    label: 'Spider-Man',
    color: '#e74c3c',
    trailColor: '#d5d8dc',
    bounceSound: 'spiderman-thwip',
    powerSound: 'spiderman-thwip',
    powerEmoji: '🕸️',
    physics: {
      runSpeed: 260,
      fastRunMult: 1.5,
      gravity: 1800,
      bounceDamping: 0.55,
      wallCrawl: true,      // unique: sticks to edges
      jumpVy: -700
    }
  },
  goku: {
    id: 'goku',
    label: 'Goku',
    color: '#f39c12',
    trailColor: '#3498db',
    bounceSound: 'goku-kamehameha',
    powerSound: 'goku-kamehameha',
    powerEmoji: '🔵',
    physics: {
      runSpeed: 320,
      fastRunMult: 3.0,     // SSJ speed burst
      gravity: 900,
      bounceDamping: 0.5,
      wallCrawl: false,
      jumpVy: -850
    }
  },
  crewmate: {
    id: 'crewmate',
    label: 'Crewmate',
    color: '#e74c3c',
    trailColor: 'none',
    bounceSound: 'crewmate-vent',
    powerSound: 'crewmate-vent',
    powerEmoji: '📮',
    physics: {
      runSpeed: 220,
      fastRunMult: 1.3,
      gravity: 1600,
      bounceDamping: 0.5,
      wallCrawl: false,
      jumpVy: -650
    }
  },
  pikachu: {
    id: 'pikachu',
    label: 'Pikachu',
    color: '#f1c40f',
    trailColor: '#f1c40f',
    bounceSound: 'pikachu-thunder',
    powerSound: 'pikachu-thunder',
    powerEmoji: '⚡',
    physics: {
      runSpeed: 300,
      fastRunMult: 1.7,
      gravity: 1400,
      bounceDamping: 0.55,
      wallCrawl: false,
      jumpVy: -730
    }
  },
  doge: {
    id: 'doge',
    label: 'Doge',
    color: '#e6bc8a',
    trailColor: '#ff6b9d',
    bounceSound: 'doge-wow',
    powerSound: 'doge-wow',
    powerEmoji: '✨',
    physics: {
      runSpeed: 250,
      fastRunMult: 1.5,
      gravity: 1700,
      bounceDamping: 0.5,
      wallCrawl: false,
      jumpVy: -680
    }
  }
}

export const CHARACTER_IDS = Object.keys(CHARACTERS) as CharacterId[]
