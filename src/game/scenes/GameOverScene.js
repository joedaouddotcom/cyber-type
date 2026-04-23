import Phaser from 'phaser'
import { loadSave } from '../utils/storage'
import { Audio } from '../utils/AudioManager'

export default class GameOverScene extends Phaser.Scene {
  constructor() { super({ key: 'GameOverScene' }) }

  init(data) {
    this.score      = data.score      ?? 0
    this.level      = data.level      ?? 1
    this.maxCombo   = data.maxCombo   ?? 0
    this.wordsTyped = data.wordsTyped ?? 0
    this.isNewHigh  = data.isNewHigh  ?? false
  }

  create() {
    const W = 960, H = 640
    const save = loadSave()

    // Restore canvas focus so keyboard (ENTER) and pointer events work
    this.sys.game.canvas.setAttribute('tabindex', '1')
    this.sys.game.canvas.focus()

    this.add.rectangle(0, 0, W, H, 0x080000).setOrigin(0, 0)
    const sl = this.add.graphics().setDepth(50)
    for (let y = 0; y < H; y += 4) { sl.fillStyle(0x000000, 0.25); sl.fillRect(0, y, W, 2) }
    const border = this.add.graphics().setDepth(51)
    border.lineStyle(3, 0xFF2200, 1); border.strokeRect(2, 2, W - 4, H - 4)

    // Static noise effect
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, W), y = Phaser.Math.Between(0, H)
      this.add.rectangle(x, y, Phaser.Math.Between(2, 6), 2, 0xFF0000, 0.3).setDepth(1)
    }

    // GAME OVER text
    const goText = this.add.text(W / 2, 100, 'SYSTEM', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '48px',
      color: '#FF0000', stroke: '#440000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(10).setAlpha(0)

    const goText2 = this.add.text(W / 2, 165, 'BREACH', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '48px',
      color: '#CC0000', stroke: '#440000', strokeThickness: 6
    }).setOrigin(0.5).setDepth(10).setAlpha(0)

    this.tweens.add({ targets: [goText, goText2], alpha: 1, duration: 600, ease: 'Power2' })

    this.add.text(W / 2, 218, '>> CONNECTION TERMINATED <<', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#660000'
    }).setOrigin(0.5).setDepth(10)

    // Stats
    const cx = W / 2
    let sy = 270
    const label = { fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: '#880000' }
    const value = { fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: '#FF4444' }

    const stats = [
      ['REACHED LEVEL:', `${this.level}`],
      ['FINAL SCORE:', this.score.toString().padStart(8, '0')],
      ['MAX COMBO:', `x${this.maxCombo}`],
      ['WORDS TYPED:', `${this.wordsTyped}`],
      ['HIGH SCORE:', save.highScore.toString().padStart(8, '0')]
    ]
    stats.forEach(([l, v]) => {
      this.add.text(cx - 180, sy, l, label).setDepth(10)
      this.add.text(cx + 180, sy, v, value).setOrigin(1, 0).setDepth(10)
      sy += 32
    })

    // New high score flash
    if (this.isNewHigh) {
      const nhText = this.add.text(cx, sy + 10, '>> NEW HIGH SCORE! <<', {
        fontFamily: "'Press Start 2P', monospace", fontSize: '13px', color: '#FFFF00'
      }).setOrigin(0.5).setDepth(10)
      this.tweens.add({ targets: nhText, alpha: 0, duration: 500, yoyo: true, repeat: -1 })
      sy += 40
    }

    // Buttons
    const btnStyle = {
      fontFamily: "'Press Start 2P', monospace", fontSize: '13px',
      color: '#FF4444', backgroundColor: '#1A0000', padding: { x: 16, y: 10 }
    }

    const retryBtn = this.add.text(cx - 120, H - 80, '[ RETRY ]', btnStyle)
      .setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })
    retryBtn.on('pointerover', () => retryBtn.setStyle({ color: '#000000', backgroundColor: '#FF4444' }))
    retryBtn.on('pointerout',  () => retryBtn.setStyle({ color: '#FF4444', backgroundColor: '#1A0000' }))
    retryBtn.on('pointerdown', () => {
      Audio.keyPress()
      this.scene.start('CharacterSelectScene')
    })

    const menuBtn = this.add.text(cx + 120, H - 80, '[ MAIN MENU ]', {
      ...btnStyle, color: '#884444', backgroundColor: '#110000'
    }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })
    menuBtn.on('pointerover', () => menuBtn.setStyle({ color: '#000000', backgroundColor: '#884444' }))
    menuBtn.on('pointerout',  () => menuBtn.setStyle({ color: '#884444', backgroundColor: '#110000' }))
    menuBtn.on('pointerdown', () => { Audio.keyPress(); this.scene.start('MainMenuScene') })

    // Tip
    this.add.text(cx, H - 30, 'PRESS ENTER TO RETRY', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: '#440000'
    }).setOrigin(0.5).setDepth(10)
    this.input.keyboard.once('keydown-ENTER', () => {
      Audio.keyPress(); this.scene.start('CharacterSelectScene')
    })

    Audio.startBGM('amber')
  }
}
