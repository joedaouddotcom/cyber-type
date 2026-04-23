export const LEVELS = [
  {
    id: 1, name: 'BOOT SEQUENCE', subtitle: 'Initialize systems...',
    palette: 'green', bgColor: 0x000800,
    primaryColor: '#00FF41', secondaryColor: '#003B00', accentColor: '#00CC33',
    enemyTypes: ['virus'],
    minWordLen: 3, maxWordLen: 5,
    spawnRate: 4200, maxEnemies: 3, enemySpeed: 38, waveCount: 8,
    bossName: 'BOOT.VIRUS', bossHp: 3, specialMechanic: null
  },
  {
    id: 2, name: 'NETWORK BREACH', subtitle: 'Hostile packets detected...',
    palette: 'green', bgColor: 0x000800,
    primaryColor: '#00FF41', secondaryColor: '#003B00', accentColor: '#00CC33',
    enemyTypes: ['virus', 'worm'],
    minWordLen: 3, maxWordLen: 6,
    spawnRate: 3800, maxEnemies: 4, enemySpeed: 46, waveCount: 10,
    bossName: 'WORM.EXE', bossHp: 3, specialMechanic: null
  },
  {
    id: 3, name: 'FIREWALL DOWN', subtitle: 'WARNING: Scrambled packets!',
    palette: 'green', bgColor: 0x000800,
    primaryColor: '#00FF41', secondaryColor: '#003B00', accentColor: '#00CC33',
    enemyTypes: ['virus', 'worm', 'firewall'],
    minWordLen: 4, maxWordLen: 7,
    spawnRate: 3400, maxEnemies: 4, enemySpeed: 52, waveCount: 12,
    bossName: 'FIREWALL.SYS', bossHp: 4, specialMechanic: 'scramble'
  },
  {
    id: 4, name: 'DEEP SCAN', subtitle: 'Trojans in the network...',
    palette: 'amber', bgColor: 0x0A0500,
    primaryColor: '#FFB000', secondaryColor: '#3B2800', accentColor: '#FF8800',
    enemyTypes: ['worm', 'trojan', 'firewall'],
    minWordLen: 4, maxWordLen: 7,
    spawnRate: 3000, maxEnemies: 5, enemySpeed: 58, waveCount: 12,
    bossName: 'TROJAN.HORSE', bossHp: 4, specialMechanic: null
  },
  {
    id: 5, name: 'MALWARE SURGE', subtitle: 'WARNING: Splitting payloads!',
    palette: 'amber', bgColor: 0x0A0500,
    primaryColor: '#FFB000', secondaryColor: '#3B2800', accentColor: '#FF8800',
    enemyTypes: ['virus', 'worm', 'trojan'],
    minWordLen: 5, maxWordLen: 8,
    spawnRate: 2700, maxEnemies: 5, enemySpeed: 64, waveCount: 14,
    bossName: 'MALWARE.BIN', bossHp: 5, specialMechanic: 'split'
  },
  {
    id: 6, name: 'SYSTEM OVERRIDE', subtitle: 'Core systems compromised...',
    palette: 'amber', bgColor: 0x0A0500,
    primaryColor: '#FFB000', secondaryColor: '#3B2800', accentColor: '#FF8800',
    enemyTypes: ['trojan', 'firewall', 'worm'],
    minWordLen: 5, maxWordLen: 8,
    spawnRate: 2400, maxEnemies: 6, enemySpeed: 70, waveCount: 14,
    bossName: 'OVERRIDE.EXE', bossHp: 5, specialMechanic: null
  },
  {
    id: 7, name: 'DARK WEB', subtitle: 'Ghost protocols activated...',
    palette: 'neon', bgColor: 0x00001A,
    primaryColor: '#00FFFF', secondaryColor: '#003344', accentColor: '#FF00FF',
    enemyTypes: ['virus', 'trojan', 'ghost'],
    minWordLen: 5, maxWordLen: 9,
    spawnRate: 2100, maxEnemies: 6, enemySpeed: 75, waveCount: 15,
    bossName: 'GHOST.DAEMON', bossHp: 5, specialMechanic: 'ghost'
  },
  {
    id: 8, name: 'KERNEL PANIC', subtitle: 'Decoy signals flooding...',
    palette: 'neon', bgColor: 0x00001A,
    primaryColor: '#FF00FF', secondaryColor: '#330033', accentColor: '#00FFFF',
    enemyTypes: ['trojan', 'firewall', 'worm'],
    minWordLen: 6, maxWordLen: 9,
    spawnRate: 1900, maxEnemies: 7, enemySpeed: 80, waveCount: 15,
    bossName: 'KERNEL.PANIC', bossHp: 6, specialMechanic: 'decoy'
  },
  {
    id: 9, name: 'ROOT ACCESS', subtitle: 'All systems compromised!',
    palette: 'neon', bgColor: 0x0A001A,
    primaryColor: '#FF6600', secondaryColor: '#330000', accentColor: '#FF00FF',
    enemyTypes: ['virus', 'worm', 'trojan', 'firewall'],
    minWordLen: 6, maxWordLen: 12,
    spawnRate: 1600, maxEnemies: 7, enemySpeed: 86, waveCount: 16,
    bossName: 'ROOT.DAEMON', bossHp: 6, specialMechanic: 'scramble'
  },
  {
    id: 10, name: 'FINAL HACK', subtitle: 'THE MAINFRAME AWAITS...',
    palette: 'neon', bgColor: 0x000000,
    primaryColor: '#FFFFFF', secondaryColor: '#FF00FF', accentColor: '#00FFFF',
    enemyTypes: ['virus', 'worm', 'trojan', 'firewall'],
    minWordLen: 7, maxWordLen: 15,
    spawnRate: 1400, maxEnemies: 8, enemySpeed: 92, waveCount: 18,
    bossName: 'MAINFRAME.GOD', bossHp: 8, specialMechanic: 'ghost'
  }
]
