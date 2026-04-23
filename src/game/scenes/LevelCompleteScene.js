import Phaser from 'phaser'
import { REWARDS, CHARACTERS } from '../data/rewards'
import { LEVELS } from '../data/levels'
import { addTrophy, addCosmetic, addAbility, unlockEndless, loadSave } from '../utils/storage'
import { Audio } from '../utils/AudioManager'

export default class LevelCompleteScene extends Phaser.Scene {
  constructor() { super({ key: 'LevelCompleteScene' }) }

  init(data) {
    this.levelCompleted = data.levelCompleted
    this.score          = data.score
    this.charIndex      = data.character
    this.diffIndex      = data.difficulty ?? 1
    this.lives          = data.lives
    this.maxCombo       = data.maxCombo
    this.wordsTyped     = data.wordsTyped
    this.isEndless      = data.endless
  }

  create() {
    const W = 960, H = 640
    const reward = REWARDS[this.levelCompleted]
    const isLastLevel = this.levelCompleted >= 10
    const pc = '#00FF41'

    // Persist rewards
    if (reward) {
      if (reward.trophy)    addTrophy(reward.trophy.name)
      if (reward.cosmetic)  addCosmetic(reward.cosmetic.name)
      if (reward.ability)   addAbility(reward.ability.name)
      if (reward.unlockEndless) unlockEndless()
    }

    this.sys.game.canvas.setAttribute('tabindex', '1')
    this.sys.game.canvas.focus()

    // Background
    this.add.rectangle(0, 0, W, H, 0x000800).setOrigin(0, 0)
    const sl = this.add.graphics().setDepth(50)
    for (let y = 0; y < H; y += 4) { sl.fillStyle(0x000000, 0.18); sl.fillRect(0, y, W, 2) }
    const border = this.add.graphics().setDepth(51)
    border.lineStyle(3, 0x00FF41, 1); border.strokeRect(2, 2, W - 4, H - 4)

    // Celebration particles
    this.spawnConfetti()

    // Header
    this.add.text(W / 2, 30, isLastLevel ? '>> MAINFRAME HACKED! <<' : 'LEVEL CLEAR!', {
      fontFamily: "'Press Start 2P', monospace", fontSize: isLastLevel ? '20px' : '24px',
      color: '#00FF41', stroke: '#003300', strokeThickness: 4
    }).setOrigin(0.5).setDepth(10)

    this.add.text(W / 2, 68, `LEVEL ${this.levelCompleted}: ${LEVELS[this.levelCompleted - 1].name}`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '11px', color: '#008822'
    }).setOrigin(0.5).setDepth(10)

    // Stats panel
    const statX = 60
    let statY = 110
    const statStyle = { fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: '#00CC33' }
    const valStyle  = { fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: '#00FF41' }

    this.add.text(statX, statY, 'SCORE:', statStyle).setDepth(10)
    this.add.text(statX + 200, statY, this.score.toString().padStart(8, '0'), valStyle).setDepth(10)
    statY += 30
    this.add.text(statX, statY, 'MAX COMBO:', statStyle).setDepth(10)
    this.add.text(statX + 200, statY, `x${this.maxCombo}`, valStyle).setDepth(10)
    statY += 30
    this.add.text(statX, statY, 'WORDS TYPED:', statStyle).setDepth(10)
    this.add.text(statX + 200, statY, `${this.wordsTyped}`, valStyle).setDepth(10)
    statY += 30
    this.add.text(statX, statY, 'LIVES LEFT:', statStyle).setDepth(10)
    const heartsStr = '♥'.repeat(this.lives) + '♡'.repeat(3 - this.lives)
    this.add.text(statX + 200, statY, heartsStr, { ...valStyle, color: '#FF4444' }).setDepth(10)

    // Rewards panel
    if (reward) {
      const rx = W / 2 + 20
      let ry = 105

      this.add.text(rx, ry - 16, '── REWARDS UNLOCKED ──', {
        fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#005500'
      }).setOrigin(0.5, 0).setDepth(10)

      // Trophy
      if (reward.trophy) {
        const card = this.add.graphics().setDepth(9)
        card.fillStyle(0x001100, 0.9); card.fillRect(rx - 190, ry, 380, 56)
        card.lineStyle(2, 0x00FF41, 1); card.strokeRect(rx - 190, ry, 380, 56)
        this.add.text(rx, ry + 8,  `${reward.trophy.icon} TROPHY: ${reward.trophy.name}`, {
          fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#FFFF00'
        }).setOrigin(0.5, 0).setDepth(10)
        this.add.text(rx, ry + 30, reward.trophy.desc, {
          fontFamily: "'Press Start 2P', monospace", fontSize: '7px', color: '#888800'
        }).setOrigin(0.5, 0).setDepth(10)
        ry += 68
      }

      // Cosmetic
      if (reward.cosmetic) {
        const card = this.add.graphics().setDepth(9)
        card.fillStyle(0x001100, 0.9); card.fillRect(rx - 190, ry, 380, 44)
        card.lineStyle(2, 0x00AAFF, 1); card.strokeRect(rx - 190, ry, 380, 44)
        this.add.text(rx, ry + 8,  `★ COSMETIC: ${reward.cosmetic.name}`, {
          fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#00AAFF'
        }).setOrigin(0.5, 0).setDepth(10)
        this.add.text(rx, ry + 26, `Type: ${reward.cosmetic.type}`, {
          fontFamily: "'Press Start 2P', monospace", fontSize: '7px', color: '#004488'
        }).setOrigin(0.5, 0).setDepth(10)
        ry += 56
      }

      // Ability
      if (reward.ability) {
        const card = this.add.graphics().setDepth(9)
        card.fillStyle(0x001100, 0.9); card.fillRect(rx - 190, ry, 380, 56)
        card.lineStyle(2, 0xFF6600, 1); card.strokeRect(rx - 190, ry, 380, 56)
        this.add.text(rx, ry + 8,  `⚡ ABILITY: ${reward.ability.name} [${reward.ability.key}]`, {
          fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#FF6600'
        }).setOrigin(0.5, 0).setDepth(10)
        this.add.text(rx, ry + 28, reward.ability.desc, {
          fontFamily: "'Press Start 2P', monospace", fontSize: '7px', color: '#884400'
        }).setOrigin(0.5, 0).setDepth(10)
        ry += 68
      }

      if (reward.unlockEndless) {
        const unlockMsg = this.add.text(rx, ry + 8, '>> ENDLESS MODE UNLOCKED! <<', {
          fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: '#FF00FF'
        }).setOrigin(0.5, 0).setDepth(10)
        this.tweens.add({ targets: unlockMsg, alpha: 0, duration: 600, yoyo: true, repeat: -1 })
      }
    }

    // Trophy progress bar
    const save = loadSave()
    const trophyPct = save.trophies.length / 10
    this.add.text(W / 2, H - 120, `TROPHIES: ${save.trophies.length}/10`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#006611'
    }).setOrigin(0.5).setDepth(10)
    const barBg = this.add.rectangle(W / 2, H - 100, 400, 12, 0x002200).setDepth(9)
    const bar   = this.add.rectangle(W / 2 - 200, H - 100, 400 * trophyPct, 12, 0x00FF41).setOrigin(0, 0.5).setDepth(10)

    // Buttons
    const btnStyle = {
      fontFamily: "'Press Start 2P', monospace", fontSize: '13px',
      color: '#00FF41', backgroundColor: '#001100', padding: { x: 16, y: 10 }
    }

    if (!isLastLevel) {
      // Next level button
      const nextBtn = this.add.text(W / 2 + 110, H - 60, '[ NEXT LEVEL > ]', btnStyle)
        .setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })
      nextBtn.on('pointerover', () => nextBtn.setStyle({ color: '#000000', backgroundColor: '#00FF41' }))
      nextBtn.on('pointerout',  () => nextBtn.setStyle({ color: '#00FF41', backgroundColor: '#001100' }))
      nextBtn.on('pointerdown', () => {
        Audio.keyPress()
        this.scene.start('GameScene', {
          level: this.levelCompleted,
          score: this.score,
          lives: this.lives,
          character: this.charIndex,
          difficulty: this.diffIndex,
          endless: false
        })
      })
    } else {
      // Credits / return to menu
      const doneBtn = this.add.text(W / 2 + 110, H - 60, '[ HALL OF FAME ]', btnStyle)
        .setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })
      doneBtn.on('pointerover', () => doneBtn.setStyle({ color: '#000000', backgroundColor: '#00FF41' }))
      doneBtn.on('pointerout',  () => doneBtn.setStyle({ color: '#00FF41', backgroundColor: '#001100' }))
      doneBtn.on('pointerdown', () => { Audio.keyPress(); this.scene.start('MainMenuScene') })
    }

    // Return to menu
    const menuBtn = this.add.text(W / 2 - 110, H - 60, '[ MAIN MENU ]', {
      ...btnStyle, color: '#006611', backgroundColor: '#000800'
    }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })
    menuBtn.on('pointerover', () => menuBtn.setStyle({ color: '#000000', backgroundColor: '#006611' }))
    menuBtn.on('pointerout',  () => menuBtn.setStyle({ color: '#006611', backgroundColor: '#000800' }))
    menuBtn.on('pointerdown', () => { Audio.keyPress(); this.scene.start('MainMenuScene') })

    Audio.startBGM('green')
  }

  spawnConfetti() {
    const colors = ['#00FF41', '#00FFFF', '#FF00FF', '#FFFF00', '#FF6600']
    for (let i = 0; i < 30; i++) {
      const x = Phaser.Math.Between(0, 960)
      const y = Phaser.Math.Between(-20, 0)
      const color = Phaser.Math.RND.pick(colors)
      const p = this.add.rectangle(x, y, Phaser.Math.Between(4, 10), Phaser.Math.Between(4, 10),
        Phaser.Display.Color.HexStringToColor(color).color).setDepth(8)
      this.tweens.add({
        targets: p,
        y: 700, x: x + Phaser.Math.Between(-80, 80),
        angle: Phaser.Math.Between(0, 360),
        duration: Phaser.Math.Between(2000, 4000),
        delay: Phaser.Math.Between(0, 2000),
        repeat: -1,
        onRepeat: () => { p.x = Phaser.Math.Between(0, 960); p.y = -20 }
      })
    }
  }
}
