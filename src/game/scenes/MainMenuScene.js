import Phaser from 'phaser'
import { loadSave } from '../utils/storage'
import { Audio } from '../utils/AudioManager'

export default class MainMenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MainMenuScene' }) }

  create() {
    const W = 960, H = 640
    const save = loadSave()

    this.sys.game.canvas.setAttribute('tabindex', '1')
    this.sys.game.canvas.focus()

    // Background
    this.add.rectangle(0, 0, W, H, 0x000800).setOrigin(0, 0)

    // Scanlines
    const sl = this.add.graphics()
    for (let y = 0; y < H; y += 4) {
      sl.fillStyle(0x000000, 0.18)
      sl.fillRect(0, y, W, 2)
    }
    sl.setDepth(50)

    // Animated grid
    const grid = this.add.graphics().setDepth(1)
    grid.lineStyle(1, 0x003B00, 0.4)
    for (let x = 0; x < W; x += 40) grid.lineBetween(x, 0, x, H)
    for (let y = 0; y < H; y += 40) grid.lineBetween(0, y, W, y)

    // CRT border
    const border = this.add.graphics().setDepth(51)
    border.lineStyle(3, 0x00FF41, 1)
    border.strokeRect(2, 2, W - 4, H - 4)

    // Glowing title
    this.add.text(W / 2, 100, 'CYBER', {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '64px',
      color: '#00FF41',
      stroke: '#003300',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(10)

    this.add.text(W / 2, 170, 'TYPE', {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '64px',
      color: '#00CC33',
      stroke: '#003300',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(10)

    this.add.text(W / 2, 240, '>> HACKER TYPING SIMULATOR <<', {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '10px',
      color: '#008822'
    }).setOrigin(0.5).setDepth(10)

    // Blinking cursor
    const cursor = this.add.text(W / 2, 290, '_', {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '18px',
      color: '#00FF41'
    }).setOrigin(0.5).setDepth(10)
    this.tweens.add({ targets: cursor, alpha: 0, duration: 500, yoyo: true, repeat: -1 })

    // Menu buttons
    const btnStyle = {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '16px',
      color: '#00FF41',
      backgroundColor: '#001100',
      padding: { x: 20, y: 10 }
    }

    const playBtn = this.add.text(W / 2, 360, '[ START MISSION ]', btnStyle)
      .setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })

    playBtn.on('pointerover', () => { playBtn.setStyle({ color: '#000000', backgroundColor: '#00FF41' }) })
    playBtn.on('pointerout',  () => { playBtn.setStyle({ color: '#00FF41', backgroundColor: '#001100' }) })
    playBtn.on('pointerdown', () => {
      Audio.keyPress()
      this.scene.start('CharacterSelectScene')
    })

    // Endless mode button (if unlocked)
    if (save.endlessUnlocked) {
      const endlessBtn = this.add.text(W / 2, 430, '[ ENDLESS MODE ]', {
        ...btnStyle, color: '#00FFFF', backgroundColor: '#001A1A'
      }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })

      endlessBtn.on('pointerover', () => endlessBtn.setStyle({ color: '#000000', backgroundColor: '#00FFFF' }))
      endlessBtn.on('pointerout',  () => endlessBtn.setStyle({ color: '#00FFFF', backgroundColor: '#001A1A' }))
      endlessBtn.on('pointerdown', () => {
        Audio.keyPress()
        this.scene.start('GameScene', { level: 0, lives: 3, score: 0, character: 0, endless: true })
      })
    }

    // High score display
    this.add.text(W / 2, H - 80, `HIGH SCORE: ${save.highScore.toString().padStart(8, '0')}`, {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '12px',
      color: '#008822'
    }).setOrigin(0.5).setDepth(10)

    // Trophy count
    this.add.text(W / 2, H - 50, `TROPHIES: ${save.trophies.length} / 10`, {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '10px',
      color: '#006611'
    }).setOrigin(0.5).setDepth(10)

    // Controls hint
    this.add.text(W / 2, H - 20, 'TYPE TO DESTROY THREATS  |  ABILITIES: Q W E R', {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '7px',
      color: '#004400'
    }).setOrigin(0.5).setDepth(10)

    // Floating particles
    this.spawnParticles()

    // Start ambient BGM
    Audio.startBGM('green')
  }

  spawnParticles() {
    for (let i = 0; i < 20; i++) {
      const x = Phaser.Math.Between(0, 960)
      const y = Phaser.Math.Between(0, 640)
      const p = this.add.text(x, y, Phaser.Math.RND.pick(['0', '1', '>', '#', '$']), {
        fontFamily: 'monospace',
        fontSize: Phaser.Math.Between(8, 14) + 'px',
        color: '#003300'
      }).setDepth(2)
      this.tweens.add({
        targets: p,
        y: y - Phaser.Math.Between(50, 150),
        alpha: { from: 0.6, to: 0 },
        duration: Phaser.Math.Between(3000, 8000),
        delay: Phaser.Math.Between(0, 4000),
        repeat: -1,
        onRepeat: () => {
          p.x = Phaser.Math.Between(0, 960)
          p.y = Phaser.Math.Between(400, 640)
          p.setAlpha(0.6)
        }
      })
    }
  }
}
