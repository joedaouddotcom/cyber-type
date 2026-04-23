export const REWARDS = {
  1: {
    trophy: { name: 'ROOKIE BADGE', desc: 'Survived your first boot sequence', icon: '🏅' },
    cosmetic: { name: 'Terminal Shades', type: 'glasses', color: '#00FF41' },
    ability: { name: 'NUKE', key: 'Q', desc: 'Destroys all enemies on screen', uses: 1 },
    unlockEndless: false
  },
  2: {
    trophy: { name: 'NETRUNNER', desc: 'Patched the network breach', icon: '🌐' },
    cosmetic: { name: 'Hacker Hoodie', type: 'outfit', color: '#0044FF' },
    ability: null,
    unlockEndless: false
  },
  3: {
    trophy: { name: 'FIREBREAKER', desc: 'Tore through the firewall', icon: '🔥' },
    cosmetic: { name: 'Ghost Skin', type: 'skin', color: '#88FF88' },
    ability: { name: 'SHIELD', key: 'W', desc: 'Blocks one enemy hit', uses: 1 },
    unlockEndless: false
  },
  4: {
    trophy: { name: 'DEEP DIVER', desc: 'Survived the deep scan', icon: '🔍' },
    cosmetic: { name: 'Cyber Visor', type: 'glasses', color: '#FFB000' },
    ability: null,
    unlockEndless: false
  },
  5: {
    trophy: { name: 'SURGE SURVIVOR', desc: 'Withstood the malware surge', icon: '⚡' },
    cosmetic: { name: 'Amber Mode', type: 'skin', color: '#FFB000' },
    ability: { name: 'SLOW', key: 'E', desc: 'Slows all enemies for 5 seconds', uses: 1 },
    unlockEndless: false
  },
  6: {
    trophy: { name: 'OVERRIDE KING', desc: 'Overrode the override itself', icon: '👑' },
    cosmetic: { name: 'Data Gloves', type: 'accessory', color: '#FF6600' },
    ability: null,
    unlockEndless: false
  },
  7: {
    trophy: { name: 'GHOST HUNTER', desc: 'Exposed the dark web ghosts', icon: '👻' },
    cosmetic: { name: 'Neon Mode', type: 'skin', color: '#00FFFF' },
    ability: { name: 'BURST', key: 'R', desc: 'Destroys 3 nearest enemies', uses: 1 },
    unlockEndless: false
  },
  8: {
    trophy: { name: 'PANIC MASTER', desc: 'Survived the kernel panic', icon: '💀' },
    cosmetic: { name: 'Neural Link', type: 'accessory', color: '#FF00FF' },
    ability: null,
    unlockEndless: false
  },
  9: {
    trophy: { name: 'ROOT HACKER', desc: 'Achieved root access', icon: '🔓' },
    cosmetic: { name: 'Root Mode', type: 'skin', color: '#FF3300' },
    ability: null,
    unlockEndless: false
  },
  10: {
    trophy: { name: 'MAINFRAME GOD', desc: 'Hacked the mainframe itself', icon: '🌟' },
    cosmetic: { name: 'God Mode Skin', type: 'full', color: '#FFFFFF' },
    ability: null,
    unlockEndless: true
  }
}

export const CHARACTERS = [
  { id: 0, name: 'ROOKIE', bodyColor: 0x0044FF, hairColor: 0x222222, skinColor: 0xFFCC99, desc: 'Balanced stats' },
  { id: 1, name: 'GHOST',  bodyColor: 0x880088, hairColor: 0xEEEEFF, skinColor: 0xDDEEFF, desc: 'Fast fingers' },
  { id: 2, name: 'CIPHER', bodyColor: 0x008844, hairColor: 0x00FF44, skinColor: 0xCCFFCC, desc: 'Power hacker' },
  { id: 3, name: 'PHANTOM', bodyColor: 0xAA1100, hairColor: 0x111111, skinColor: 0xFF9988, desc: 'Lives on edge' }
]

export const DIFFICULTIES = [
  {
    id: 0, name: 'CADET',
    speedMult: 0.6, spawnMult: 1.6, scoreMult: 0.6, maxEnemyMult: 0.7,
    color: '#00FF41', bgColor: '#001100',
    desc: 'Slow enemies', detail: 'For beginners'
  },
  {
    id: 1, name: 'HACKER',
    speedMult: 1.0, spawnMult: 1.0, scoreMult: 1.0, maxEnemyMult: 1.0,
    color: '#FFFF00', bgColor: '#111100',
    desc: 'Normal speed', detail: 'Standard challenge'
  },
  {
    id: 2, name: 'ELITE',
    speedMult: 1.45, spawnMult: 0.68, scoreMult: 1.6, maxEnemyMult: 1.3,
    color: '#FF8800', bgColor: '#110800',
    desc: 'Fast & harder', detail: 'Skilled hackers only'
  },
  {
    id: 3, name: 'NIGHTMARE',
    speedMult: 2.0, spawnMult: 0.45, scoreMult: 2.5, maxEnemyMult: 1.6,
    color: '#FF0000', bgColor: '#110000',
    desc: 'Max intensity', detail: 'You will lose'
  }
]
