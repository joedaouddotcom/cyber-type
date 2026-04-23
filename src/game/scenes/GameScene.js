import Phaser from 'phaser'
import { LEVELS } from '../data/levels'
import { CHARACTERS, DIFFICULTIES } from '../data/rewards'
import { getWordPool, getRandomWord } from '../data/words'
import { Audio } from '../utils/AudioManager'
import { loadSave, updateHighScore } from '../utils/storage'

const GAME_W = 960
const GAME_H = 640
const TERMINAL_W = 190
const HUD_H = 52
const INPUT_H = 52
const PLAY_TOP = HUD_H
const PLAY_BOT = GAME_H - INPUT_H
const PLAY_H = PLAY_BOT - PLAY_TOP

// Enemy sprite pixel maps (8x8 base, scale applied)
const SPRITE_MAPS = {
  virus: {
    color: 0xFF2222, darkColor: 0x880000,
    pixels: [
      '00111100',
      '01111110',
      '11011011',
      '11111111',
      '11011011',
      '11111111',
      '01111110',
      '00111100'
    ]
  },
  worm: {
    color: 0x22FF44, darkColor: 0x007722,
    pixels: [
      '00000011',
      '01100111',
      '11111111',
      '11110110',
      '01100110',
      '11111111',
      '01100111',
      '00000011'
    ]
  },
  trojan: {
    color: 0xFFAA00, darkColor: 0x885500,
    pixels: [
      '01111110',
      '01100110',
      '11111111',
      '11111111',
      '01111110',
      '00111100',
      '01111110',
      '01100110'
    ]
  },
  firewall: {
    color: 0x4444FF, darkColor: 0x000088,
    pixels: [
      '11111111',
      '10011001',
      '10111101',
      '11011011',
      '11011011',
      '10111101',
      '10011001',
      '11111111'
    ]
  },
  ghost: {
    color: 0xCCCCFF, darkColor: 0x666688,
    pixels: [
      '00111100',
      '01111110',
      '11111111',
      '11111111',
      '11111111',
      '11111111',
      '10110110',
      '00000000'
    ]
  }
}

function scrambleWord(word) {
  const arr = word.split('')
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.join('')
}

export default class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }) }

  init(data) {
    this.levelIndex  = data.level      ?? 0
    this.score       = data.score      ?? 0
    this.lives       = data.lives      ?? 3
    this.charIndex   = data.character  ?? 0
    this.isEndless   = data.endless    ?? false
    this.diffIndex   = data.difficulty ?? 1   // default: HACKER
    this.diff        = DIFFICULTIES[this.diffIndex]
    this.combo       = 0
    this.maxCombo    = 0
    this.wordsTyped  = 0
  }

  create() {
    const lvl = LEVELS[this.levelIndex]
    this.lvl = lvl
    this.enemies    = []
    this.typedStr   = ''
    this.target     = null
    this.waveKills  = 0
    this.bossActive = false
    this.boss       = null
    this.bossHpLeft = 0
    this.gameActive = true
    this.slowed     = false
    this.shielded   = false

    // Ability uses this level
    const save = loadSave()
    this.abilityInventory = {}
    save.abilities.forEach(a => { this.abilityInventory[a] = 1 })

    this.wordPool = getWordPool(lvl.id)

    this.buildTextures()
    this.setupBackground()
    this.setupTerminal()
    this.setupHUD()
    this.setupInputBar()
    this.setupKeyboard()
    this.setupAbilityKeys()

    // Force canvas focus so keyboard events are received immediately
    this.sys.game.canvas.setAttribute('tabindex', '1')
    this.sys.game.canvas.focus()

    // Re-focus on any pointer down in case focus was lost
    this.input.on('pointerdown', () => this.sys.game.canvas.focus())

    Audio.startBGM(lvl.palette)
    this.showLevelIntro(() => this.startWave())
  }

  // ─── TEXTURES ──────────────────────────────────────────────────────────────
  buildTextures() {
    Object.entries(SPRITE_MAPS).forEach(([type, def]) => {
      const key = `enemy_${type}`
      if (this.textures.exists(key)) return
      const g = this.make.graphics({ x: 0, y: 0, add: false })
      const s = 5
      def.pixels.forEach((row, ry) => {
        row.split('').forEach((px, rx) => {
          if (px === '1') {
            const c = (rx + ry) % 2 === 0 ? def.color : def.darkColor
            g.fillStyle(c)
            g.fillRect(rx * s, ry * s, s, s)
          }
        })
      })
      g.generateTexture(key, 8 * s, 8 * s)
      g.destroy()
    })

    // Boss texture (larger)
    if (!this.textures.exists('enemy_boss')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false })
      const s = 8
      const pixels = [
        '0011111100',
        '0111111110',
        '1101001011',
        '1111111111',
        '1100110011',
        '1111111111',
        '0111111110',
        '0011111100',
        '0001001000',
        '0001001000'
      ]
      pixels.forEach((row, ry) => {
        row.split('').forEach((px, rx) => {
          if (px === '1') {
            g.fillStyle((rx + ry) % 2 === 0 ? 0xFF4400 : 0x880000)
            g.fillRect(rx * s, ry * s, s, s)
          }
        })
      })
      g.generateTexture('enemy_boss', 10 * s, 10 * s)
      g.destroy()
    }

    // Player char texture
    const charKey = `char_${this.charIndex}`
    if (!this.textures.exists(charKey)) {
      const char = CHARACTERS[this.charIndex]
      const g = this.make.graphics({ x: 0, y: 0, add: false })
      const s = 4
      g.fillStyle(char.hairColor); g.fillRect(s, 0, 6*s, 2*s)
      g.fillStyle(char.skinColor); g.fillRect(s, 2*s, 6*s, 5*s)
      g.fillStyle(0x000000);       g.fillRect(2*s, 3*s, s, s); g.fillRect(5*s, 3*s, s, s)
      g.fillStyle(0x222222);       g.fillRect(3*s, 5*s, 2*s, s)
      g.fillStyle(char.bodyColor); g.fillRect(0, 7*s, 8*s, 5*s)
      g.fillStyle(char.bodyColor); g.fillRect(-s, 8*s, s, 4*s); g.fillRect(8*s, 8*s, s, 4*s)
      g.fillStyle(char.skinColor); g.fillRect(-s, 11*s, s, s);   g.fillRect(8*s, 11*s, s, s)
      g.fillStyle(0x222233);       g.fillRect(s, 12*s, 2*s, 4*s); g.fillRect(5*s, 12*s, 2*s, 4*s)
      g.fillStyle(0x111111);       g.fillRect(0, 16*s, 3*s, s);  g.fillRect(5*s, 16*s, 3*s, s)
      g.generateTexture(charKey, 9*s, 17*s)
      g.destroy()
    }
  }

  // ─── BACKGROUND ────────────────────────────────────────────────────────────
  setupBackground() {
    const lvl = this.lvl
    this.add.rectangle(0, 0, GAME_W, GAME_H, lvl.bgColor).setOrigin(0, 0).setDepth(0)

    // Grid in play area
    const grid = this.add.graphics().setDepth(1)
    grid.lineStyle(1, Phaser.Display.Color.HexStringToColor(lvl.secondaryColor).color, 0.25)
    for (let x = TERMINAL_W; x < GAME_W; x += 40) grid.lineBetween(x, HUD_H, x, PLAY_BOT)
    for (let y = HUD_H; y < PLAY_BOT; y += 40) grid.lineBetween(TERMINAL_W, y, GAME_W, y)

    // Scanlines
    const sl = this.add.graphics().setDepth(98)
    for (let y = 0; y < GAME_H; y += 4) { sl.fillStyle(0x000000, 0.15); sl.fillRect(0, y, GAME_W, 2) }

    // Outer border
    const border = this.add.graphics().setDepth(99)
    border.lineStyle(3, Phaser.Display.Color.HexStringToColor(lvl.primaryColor).color, 1)
    border.strokeRect(1, 1, GAME_W - 2, GAME_H - 2)

    // Divider between terminal and play zone
    const div = this.add.graphics().setDepth(5)
    div.lineStyle(2, Phaser.Display.Color.HexStringToColor(lvl.primaryColor).color, 0.8)
    div.lineBetween(TERMINAL_W, HUD_H, TERMINAL_W, PLAY_BOT)
  }

  // ─── TERMINAL PANEL ────────────────────────────────────────────────────────
  setupTerminal() {
    const pc = Phaser.Display.Color.HexStringToColor(this.lvl.primaryColor).color
    this.add.rectangle(0, HUD_H, TERMINAL_W, PLAY_H, 0x000A00).setOrigin(0, 0).setDepth(3)

    // Label
    this.add.text(TERMINAL_W / 2, HUD_H + 8, 'TERMINAL', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '7px', color: this.lvl.primaryColor
    }).setOrigin(0.5, 0).setDepth(4)

    // Character sprite
    this.charSprite = this.add.image(TERMINAL_W / 2, HUD_H + 80, `char_${this.charIndex}`)
      .setDepth(4).setScale(2)

    // Name
    this.add.text(TERMINAL_W / 2, HUD_H + 145, CHARACTERS[this.charIndex].name, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: this.lvl.primaryColor
    }).setOrigin(0.5).setDepth(4)

    // Terminal log
    this.termLog = []
    this.termText = this.add.text(8, HUD_H + 180, '', {
      fontFamily: 'monospace', fontSize: '8px', color: this.lvl.primaryColor,
      wordWrap: { width: TERMINAL_W - 16 }, lineSpacing: 4
    }).setDepth(4)
    this.pushLog('> SYSTEM ONLINE')
    this.pushLog('> AWAITING INPUT')
  }

  pushLog(msg) {
    this.termLog.push(msg)
    if (this.termLog.length > 18) this.termLog.shift()
    this.termText.setText(this.termLog.join('\n'))
  }

  // ─── HUD ───────────────────────────────────────────────────────────────────
  setupHUD() {
    const pc = this.lvl.primaryColor
    this.add.rectangle(0, 0, GAME_W, HUD_H, 0x000000).setOrigin(0, 0).setDepth(6)
    const div = this.add.graphics().setDepth(7)
    div.lineStyle(2, Phaser.Display.Color.HexStringToColor(pc).color, 0.8)
    div.lineBetween(0, HUD_H, GAME_W, HUD_H)

    this.scoreText = this.add.text(20, 16, 'SCORE: 00000000', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '11px', color: pc
    }).setDepth(8)

    this.levelText = this.add.text(GAME_W / 2, 16, `LEVEL ${this.lvl.id}: ${this.lvl.name}`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: pc
    }).setOrigin(0.5, 0).setDepth(8)

    // Lives
    this.heartsGroup = []
    for (let i = 0; i < 3; i++) {
      const h = this.add.text(GAME_W - 30 - i * 28, 16, '♥', {
        fontFamily: 'monospace', fontSize: '18px', color: '#FF4444'
      }).setDepth(8)
      this.heartsGroup.unshift(h)
    }

    // Difficulty badge (right of level name)
    this.add.text(GAME_W - 110, 16, `[${this.diff.name}]`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: this.diff.color
    }).setOrigin(0.5, 0).setDepth(8)

    // Combo
    this.comboText = this.add.text(GAME_W / 2, HUD_H - 18, '', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: '#FFFF00'
    }).setOrigin(0.5, 1).setDepth(8)

    this.updateHUD()
  }

  updateHUD() {
    this.scoreText.setText(`SCORE: ${this.score.toString().padStart(8, '0')}`)
    this.heartsGroup.forEach((h, i) => {
      h.setStyle({ color: i < this.lives ? '#FF4444' : '#440000' })
    })
    if (this.combo >= 3) {
      this.comboText.setText(`COMBO x${this.combo}!`)
    } else {
      this.comboText.setText('')
    }
  }

  // ─── INPUT BAR ─────────────────────────────────────────────────────────────
  setupInputBar() {
    const pc = this.lvl.primaryColor
    this.add.rectangle(0, PLAY_BOT, GAME_W, INPUT_H, 0x000000).setOrigin(0, 0).setDepth(6)
    const div = this.add.graphics().setDepth(7)
    div.lineStyle(2, Phaser.Display.Color.HexStringToColor(pc).color, 0.8)
    div.lineBetween(0, PLAY_BOT, GAME_W, PLAY_BOT)

    this.add.text(20, PLAY_BOT + 14, '>', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '14px', color: pc
    }).setDepth(8)

    this.inputDisplay = this.add.text(44, PLAY_BOT + 14, '', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '14px', color: '#FFFFFF'
    }).setDepth(8)

    // Blinking cursor
    this.cursor = this.add.text(44, PLAY_BOT + 14, '_', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '14px', color: pc
    }).setDepth(8)
    this.tweens.add({ targets: this.cursor, alpha: 0, duration: 400, yoyo: true, repeat: -1 })

    // Ability slots (right side of input bar)
    this.abilityDisplay = this.add.text(GAME_W - 20, PLAY_BOT + 14, '', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#888888'
    }).setOrigin(1, 0).setDepth(8)
    this.refreshAbilityDisplay()
  }

  refreshAbilityDisplay() {
    const save = loadSave()
    const parts = save.abilities.map(a => {
      const used = !this.abilityInventory[a]
      return `[${a[0]}:${a}]${used ? '✗' : '✓'}`
    })
    this.abilityDisplay.setText(parts.join('  '))
  }

  // ─── KEYBOARD ──────────────────────────────────────────────────────────────
  setupKeyboard() {
    this.input.keyboard.on('keydown', (e) => {
      if (!this.gameActive) return
      if (e.key === 'Backspace') {
        this.typedStr = this.typedStr.slice(0, -1)
        if (!this.typedStr) this.target = null
        this.updateInputDisplay()
        return
      }
      if (e.key === 'Escape') {
        this.typedStr = ''
        this.target = null
        this.updateInputDisplay()
        return
      }
      if (e.key.length === 1 && /[a-zA-Z0-9\-. ]/.test(e.key)) {
        this.handleChar(e.key.toLowerCase())
      }
    })
  }

  setupAbilityKeys() {
    const abilities = { q: 'NUKE', w: 'SHIELD', e: 'SLOW', r: 'BURST' }
    Object.entries(abilities).forEach(([key, name]) => {
      this.input.keyboard.on(`keydown-${key.toUpperCase()}`, () => {
        if (!this.gameActive) return
        this.useAbility(name)
      })
    })
  }

  handleChar(char) {
    // Safety: drop stale target if the enemy was already destroyed
    if (this.target?.destroyed) {
      this.target = null
      this.typedStr = ''
    }

    const newStr = this.typedStr + char

    if (this.target) {
      const word = this.target.word
      if (word.startsWith(newStr)) {
        this.typedStr = newStr
        Audio.keyPress()
        this.updateTargetLabel()
        this.updateInputDisplay()
        if (this.typedStr === word) this.destroyTarget()
      } else {
        Audio.keyError()
        this.flashError()
        // Split mechanic
        if (this.lvl.specialMechanic === 'split' && newStr.length > 1) {
          this.splitEnemy(this.target)
        }
        this.typedStr = ''
        this.target = null
        this.combo = 0
        this.updateHUD()
        this.updateInputDisplay()
        this.clearAllLabels()
      }
      return
    }

    // No target — scan for match
    const match = this.enemies.find(e => !e.destroyed && e.word.startsWith(newStr))
    if (match) {
      this.typedStr = newStr
      this.target = match
      Audio.keyPress()
      this.updateTargetLabel()
      this.updateInputDisplay()
      if (this.typedStr === match.word) this.destroyTarget()
    } else {
      Audio.keyError()
      this.flashError()
      this.typedStr = ''
      this.combo = 0
      this.updateHUD()
      this.updateInputDisplay()
    }
  }

  updateInputDisplay() {
    this.inputDisplay.setText(this.typedStr)
    const textW = this.inputDisplay.width
    this.cursor.setX(44 + textW + 4)
  }

  // ─── ENEMY CREATION ────────────────────────────────────────────────────────
  startWave() {
    if (!this.gameActive) return
    const lvl = this.lvl
    const delay = (this.slowed ? lvl.spawnRate * 2 : lvl.spawnRate) * this.diff.spawnMult

    this.spawnTimer = this.time.addEvent({
      delay,
      callback: () => {
        if (!this.gameActive) return
        if (this.bossActive) return
        if (this.enemies.filter(e => !e.destroyed).length >= lvl.maxEnemies) return

        if (this.waveKills >= lvl.waveCount) {
          this.spawnTimer.remove()
          this.time.delayedCall(1000, () => this.startBoss())
          return
        }

        this.spawnEnemy()
      },
      loop: true
    })
  }

  spawnEnemy(overrideType = null, overrideWord = null) {
    const lvl = this.lvl
    const type = overrideType || Phaser.Math.RND.pick(lvl.enemyTypes)
    const word = overrideWord || getRandomWord(this.wordPool, lvl.minWordLen, lvl.maxWordLen)

    // Avoid duplicate words
    if (this.enemies.some(e => !e.destroyed && e.word === word)) return

    const y = Phaser.Math.Between(PLAY_TOP + 40, PLAY_BOT - 40)
    const textureKey = `enemy_${type}`

    const sprite = this.add.image(GAME_W + 30, y, textureKey).setDepth(10).setScale(1.5)
    const pc = Phaser.Display.Color.HexStringToColor(lvl.primaryColor).color
    const ac = Phaser.Display.Color.HexStringToColor(lvl.accentColor).color

    // Scramble display?
    const isScrambled = lvl.specialMechanic === 'scramble' && Math.random() < 0.4
    const displayWord = isScrambled ? scrambleWord(word) : word

    // Word label
    const label = this.add.text(GAME_W + 30, y - 34, displayWord.toUpperCase(), {
      fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: lvl.primaryColor,
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(11)

    // Ghost mechanic — invisible until midpoint
    const isGhost = (type === 'ghost') || (lvl.specialMechanic === 'ghost' && Math.random() < 0.35)
    if (isGhost) { sprite.setAlpha(0); label.setAlpha(0) }

    const speed = lvl.enemySpeed * this.diff.speedMult

    const enemy = { sprite, label, word, displayWord, type, y, speed, destroyed: false, isGhost, isScrambled }
    this.enemies.push(enemy)

    // Decoy mechanic — spawn a twin with same word after delay
    if (lvl.specialMechanic === 'decoy' && Math.random() < 0.25) {
      this.time.delayedCall(600, () => {
        if (this.gameActive && !enemy.destroyed) this.spawnEnemy(type, word)
      })
    }

    // Spawn animation
    this.tweens.add({ targets: [sprite, label], x: { from: GAME_W + 60, to: sprite.x }, duration: 300, ease: 'Power2' })

    return enemy
  }

  // ─── BOSS ──────────────────────────────────────────────────────────────────
  startBoss() {
    if (!this.gameActive) return
    this.bossActive = true
    this.bossHpLeft = this.lvl.bossHp

    // Clear remaining enemies and reset any active target
    this.enemies.forEach(e => { if (!e.destroyed) this.killEnemy(e, false) })
    this.enemies = []
    this.target = null
    this.typedStr = ''
    this.updateInputDisplay()

    const bossDisplayName = this.lvl.bossName
    const bossWord = bossDisplayName.toLowerCase()   // stored lowercase for matching
    const y = GAME_H / 2

    const sprite = this.add.image(GAME_W + 60, y, 'enemy_boss').setDepth(10).setScale(3)
    this.tweens.add({ targets: sprite, x: GAME_W - 120, duration: 1200, ease: 'Power2' })

    // Boss label — show original casing, user types lowercase
    const label = this.add.text(GAME_W - 120, y - 60, bossDisplayName, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '11px',
      color: '#FF4400', stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(11)

    // Boss HP bar background
    const hpBg = this.add.rectangle(GAME_W - 220, y + 60, 200, 14, 0x330000).setOrigin(0).setDepth(10)
    this.bossHpBar = this.add.rectangle(GAME_W - 220, y + 60, 200, 14, 0xFF2200).setOrigin(0).setDepth(11)
    this.bossHpText = this.add.text(GAME_W - 120, y + 78, `HP: ${this.bossHpLeft}/${this.lvl.bossHp}`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '7px', color: '#FF4400'
    }).setOrigin(0.5).setDepth(12)

    // Flash warning
    const warn = this.add.text(GAME_W / 2 + 100, GAME_H / 2, `BOSS: ${bossDisplayName}`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '20px', color: '#FF0000'
    }).setOrigin(0.5).setDepth(20)
    this.tweens.add({ targets: warn, alpha: 0, duration: 1500, onComplete: () => warn.destroy() })
    Audio.bossHit()

    this.boss = { sprite, label, word: bossWord, hp: this.bossHpLeft, destroyed: false, y, hpBg, isGhost: false }
    this.enemies.push(this.boss)

    // Boss advances slowly
    this.bossMoveTween = this.tweens.add({
      targets: sprite,
      x: TERMINAL_W + 80,
      duration: (18000 / this.lvl.bossHp) * this.lvl.bossHp,
      ease: 'Linear',
      onComplete: () => { if (!this.boss.destroyed && this.gameActive) this.playerHit() }
    })
  }

  hitBoss() {
    if (!this.boss || this.boss.destroyed) return
    Audio.bossHit()
    this.bossHpLeft--
    this.boss.hp = this.bossHpLeft

    const pct = this.bossHpLeft / this.lvl.bossHp
    this.bossHpBar.setScale(pct, 1)
    this.bossHpText.setText(`HP: ${this.bossHpLeft}/${this.lvl.bossHp}`)

    // Flash sprite red
    this.boss.sprite.setTint(0xFFFFFF)
    this.time.delayedCall(150, () => { if (this.boss && !this.boss.destroyed) this.boss.sprite.clearTint() })

    if (this.bossHpLeft <= 0) {
      this.killBoss()
    } else {
      // Keep same word — player must retype it for each HP phase
      this.target = null
      this.typedStr = ''
      this.updateInputDisplay()
    }
  }

  killBoss() {
    const b = this.boss
    b.destroyed = true
    this.enemies = this.enemies.filter(e => e !== b)

    Audio.bossDefeat()
    this.bossMoveTween?.stop()

    // Explosion effect
    this.explode(b.sprite.x, b.sprite.y, 3)
    b.sprite.destroy()
    b.label.destroy()
    b.hpBg?.destroy()
    this.bossHpBar?.destroy()
    this.bossHpText?.destroy()

    this.score += 500 * this.lvl.id
    this.wordsTyped++
    this.combo++
    this.maxCombo = Math.max(this.maxCombo, this.combo)
    this.updateHUD()

    this.time.delayedCall(1200, () => this.levelComplete())
  }

  // ─── DESTROY ENEMY ─────────────────────────────────────────────────────────
  destroyTarget() {
    if (!this.target) return
    const enemy = this.target

    if (enemy === this.boss) {
      this.hitBoss()
      this.target = null
      this.typedStr = ''
      this.updateInputDisplay()
      return
    }

    this.killEnemy(enemy, true)
    this.target = null
    this.typedStr = ''
    this.combo++
    this.maxCombo = Math.max(this.maxCombo, this.combo)
    this.waveKills++
    this.wordsTyped++

    const baseScore = Math.floor(enemy.word.length * 10 * this.lvl.id * this.diff.scoreMult)
    const comboBonus = Math.floor(this.combo * 5)
    this.score += baseScore + comboBonus

    Audio.wordComplete()
    if (this.combo >= 3) Audio.combo(this.combo)
    this.pushLog(`> NEUTRALIZED: ${enemy.word.toUpperCase()}`)
    this.updateHUD()
    this.updateInputDisplay()

    // Score popup
    this.showScorePopup(enemy.sprite.x, enemy.sprite.y, baseScore + comboBonus)
  }

  killEnemy(enemy, withEffect = true) {
    enemy.destroyed = true
    this.enemies = this.enemies.filter(e => e !== enemy)
    if (withEffect) {
      this.explode(enemy.sprite.x, enemy.sprite.y, 1)
      Audio.enemyDestroy()
    }
    enemy.sprite?.destroy()
    enemy.label?.destroy()
  }

  splitEnemy(enemy) {
    // Split into two smaller enemies with shorter words
    const word = enemy.word
    if (word.length < 4) return
    const w1 = word.slice(0, Math.ceil(word.length / 2))
    const w2 = word.slice(Math.ceil(word.length / 2))
    this.killEnemy(enemy, true)
    this.target = null
    this.spawnEnemy(enemy.type, w1)
    this.spawnEnemy(enemy.type, w2)
  }

  // ─── ABILITIES ─────────────────────────────────────────────────────────────
  useAbility(name) {
    if (!this.abilityInventory[name]) return
    this.abilityInventory[name] = 0
    this.refreshAbilityDisplay()

    switch (name) {
      case 'NUKE':
        Audio.nukeAbility()
        this.pushLog('> NUKE DEPLOYED!')
        const toKill = [...this.enemies].filter(e => e !== this.boss)
        toKill.forEach(e => { this.killEnemy(e, true); this.score += 5 * this.lvl.id })
        this.enemies = this.boss ? [this.boss] : []
        this.target = null; this.typedStr = ''; this.updateInputDisplay()
        this.updateHUD()
        // Flash white
        const flash = this.add.rectangle(0, 0, GAME_W, GAME_H, 0xFFFFFF, 0.6).setOrigin(0).setDepth(90)
        this.tweens.add({ targets: flash, alpha: 0, duration: 400, onComplete: () => flash.destroy() })
        break

      case 'SHIELD':
        Audio.shieldAbility()
        this.shielded = true
        this.pushLog('> SHIELD ACTIVE!')
        const shieldIndicator = this.add.text(TERMINAL_W + 10, PLAY_BOT - 30, '[ SHIELD ACTIVE ]', {
          fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: '#00FFFF'
        }).setDepth(15)
        this.tweens.add({ targets: shieldIndicator, alpha: 0, duration: 3000, onComplete: () => shieldIndicator.destroy() })
        break

      case 'SLOW':
        Audio.slowAbility()
        this.slowed = true
        this.pushLog('> SLOW FIELD ACTIVE!')
        this.enemies.forEach(e => {
          if (!e.destroyed) e.speed *= 0.4
        })
        const slowText = this.add.text(GAME_W / 2 + 100, PLAY_TOP + 20, '>> SLOW <<', {
          fontFamily: "'Press Start 2P', monospace", fontSize: '14px', color: '#00FFFF'
        }).setOrigin(0.5).setDepth(15)
        this.tweens.add({ targets: slowText, alpha: 0, duration: 5000, onComplete: () => slowText.destroy() })
        this.time.delayedCall(5000, () => {
          this.slowed = false
          this.enemies.forEach(e => { if (!e.destroyed) e.speed = this.lvl.enemySpeed * this.diff.speedMult })
        })
        break

      case 'BURST':
        Audio.burstAbility()
        this.pushLog('> BURST FIRED!')
        const sorted = [...this.enemies].filter(e => !e.destroyed)
          .sort((a, b) => a.sprite.x - b.sprite.x)
          .slice(0, 3)
        sorted.forEach(e => { this.killEnemy(e, true); this.score += 5 * this.lvl.id })
        this.enemies = this.enemies.filter(e => !e.destroyed)
        this.target = null; this.typedStr = ''; this.updateInputDisplay()
        this.updateHUD()
        break
    }
  }

  // ─── PLAYER HIT ────────────────────────────────────────────────────────────
  playerHit(enemy) {
    if (!this.gameActive || this.lives <= 0) return
    if (this.shielded) {
      this.shielded = false
      this.pushLog('> SHIELD ABSORBED HIT!')
      Audio.shieldAbility()
      if (enemy) this.killEnemy(enemy, true)
      return
    }

    this.lives--
    Audio.playerHit()
    this.pushLog(`> BREACH DETECTED! (${this.lives} lives left)`)
    this.updateHUD()

    // Shake screen
    this.cameras.main.shake(300, 0.015)
    // Flash red
    const flash = this.add.rectangle(0, 0, GAME_W, GAME_H, 0xFF0000, 0.3).setOrigin(0).setDepth(90)
    this.tweens.add({ targets: flash, alpha: 0, duration: 500, onComplete: () => flash.destroy() })

    // Char recoil animation
    this.tweens.add({ targets: this.charSprite, x: TERMINAL_W / 2 - 10, duration: 80, yoyo: true, repeat: 3 })

    if (enemy) this.killEnemy(enemy, false)
    this.target = null; this.typedStr = ''; this.updateInputDisplay()

    if (this.lives <= 0) {
      this.time.delayedCall(600, () => this.doGameOver())
    }
  }

  doGameOver() {
    if (!this.gameActive) return
    this.gameActive = false
    Audio.gameOver()
    Audio.stopBGM()
    this.enemies.forEach(e => e.sprite?.destroy())
    const isNew = updateHighScore(this.score)
    this.time.delayedCall(800, () => {
      this.scene.start('GameOverScene', {
        score: this.score, level: this.levelIndex + 1,
        maxCombo: this.maxCombo, wordsTyped: this.wordsTyped, isNewHigh: isNew
      })
    })
  }

  levelComplete() {
    if (!this.gameActive) return
    this.gameActive = false
    Audio.levelComplete()
    Audio.stopBGM()

    const banner = this.add.text(GAME_W / 2 + 100, GAME_H / 2, 'LEVEL CLEAR!', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '28px',
      color: '#00FF41', stroke: '#003300', strokeThickness: 4
    }).setOrigin(0.5).setDepth(50)
    this.tweens.add({ targets: banner, scale: { from: 0.5, to: 1.2 }, duration: 400, ease: 'Back.Out' })

    this.time.delayedCall(1500, () => {
      this.scene.start('LevelCompleteScene', {
        levelCompleted: this.lvl.id,
        score: this.score,
        character: this.charIndex,
        difficulty: this.diffIndex,
        lives: this.lives,
        maxCombo: this.maxCombo,
        wordsTyped: this.wordsTyped,
        endless: this.isEndless
      })
    })
  }

  // ─── VISUAL FX ─────────────────────────────────────────────────────────────
  explode(x, y, scale = 1) {
    const colors = [0xFF4400, 0xFF8800, 0xFFFF00, 0xFF0000]
    for (let i = 0; i < 10; i++) {
      const p = this.add.rectangle(x, y, 6 * scale, 6 * scale,
        colors[Math.floor(Math.random() * colors.length)]).setDepth(15)
      const angle = Math.random() * Math.PI * 2
      const dist = Phaser.Math.Between(30, 80) * scale
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0, scale: 0,
        duration: Phaser.Math.Between(300, 600),
        ease: 'Power2',
        onComplete: () => p.destroy()
      })
    }
  }

  showScorePopup(x, y, amount) {
    const t = this.add.text(x, y - 20, `+${amount}`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#FFFF00',
      stroke: '#000000', strokeThickness: 2
    }).setOrigin(0.5).setDepth(20)
    this.tweens.add({ targets: t, y: y - 60, alpha: 0, duration: 800, onComplete: () => t.destroy() })
  }

  flashError() {
    this.inputDisplay.setStyle({ color: '#FF0000' })
    this.time.delayedCall(200, () => this.inputDisplay.setStyle({ color: '#FFFFFF' }))
  }

  updateTargetLabel() {
    if (!this.target) return
    const word = this.target.word.toUpperCase()
    const typed = this.typedStr.toUpperCase()
    const pc = this.lvl.primaryColor
    const ac = this.lvl.accentColor
    // Rebuild label with typed portion in accent color
    this.target.label.setText(word)
    this.target.label.setStyle({ color: ac })
    // Tint sprite
    const tintColor = Phaser.Display.Color.HexStringToColor(ac).color
    this.target.sprite.setTint(tintColor)
  }

  clearAllLabels() {
    this.enemies.forEach(e => {
      if (!e.destroyed) {
        e.label.setStyle({ color: this.lvl.primaryColor })
        e.sprite.clearTint()
      }
    })
  }

  // ─── LEVEL INTRO ───────────────────────────────────────────────────────────
  showLevelIntro(callback) {
    const overlay = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.85).setOrigin(0).setDepth(60)
    const lvl = this.lvl

    const t1 = this.add.text(GAME_W / 2, GAME_H / 2 - 50, `LEVEL ${lvl.id}`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '32px', color: lvl.primaryColor
    }).setOrigin(0.5).setDepth(61).setAlpha(0)

    const t2 = this.add.text(GAME_W / 2, GAME_H / 2, lvl.name, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '18px', color: lvl.accentColor
    }).setOrigin(0.5).setDepth(61).setAlpha(0)

    const t3 = this.add.text(GAME_W / 2, GAME_H / 2 + 50, lvl.subtitle, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: '#888888'
    }).setOrigin(0.5).setDepth(61).setAlpha(0)

    this.tweens.add({
      targets: [t1, t2, t3], alpha: 1, duration: 400,
      onComplete: () => {
        this.time.delayedCall(1400, () => {
          this.tweens.add({
            targets: [overlay, t1, t2, t3], alpha: 0, duration: 400,
            onComplete: () => {
              overlay.destroy(); t1.destroy(); t2.destroy(); t3.destroy()
              callback()
            }
          })
        })
      }
    })
  }

  // ─── UPDATE LOOP ───────────────────────────────────────────────────────────
  update(time, delta) {
    if (!this.gameActive) return
    const dt = delta / 1000

    this.enemies.forEach(enemy => {
      if (enemy.destroyed) return

      const speed = enemy === this.boss ? 0 : (this.slowed ? enemy.speed * 0.35 : enemy.speed)
      const newX = enemy.sprite.x - speed * dt
      enemy.sprite.setX(newX)
      enemy.label.setX(newX)

      // Ghost reveal
      if (enemy.isGhost && newX < GAME_W / 2) {
        const alpha = 1 - (newX - TERMINAL_W) / (GAME_W / 2 - TERMINAL_W)
        const a = Math.min(1, Math.max(0, alpha))
        enemy.sprite.setAlpha(a)
        enemy.label.setAlpha(a)
      }

      // Enemy reached terminal
      if (newX < TERMINAL_W + 20 && !enemy.destroyed) {
        this.playerHit(enemy)
      }
    })
  }
}
