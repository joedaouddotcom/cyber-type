import Phaser from 'phaser'
import { CHARACTERS, DIFFICULTIES } from '../data/rewards'
import { Audio } from '../utils/AudioManager'

export default class CharacterSelectScene extends Phaser.Scene {
  constructor() { super({ key: 'CharacterSelectScene' }) }

  create() {
    const W = 960, H = 640
    this.selectedChar = 0
    this.selectedDiff = 1   // default: HACKER

    this.sys.game.canvas.setAttribute('tabindex', '1')
    this.sys.game.canvas.focus()

    // Background
    this.add.rectangle(0, 0, W, H, 0x000800).setOrigin(0, 0)
    const sl = this.add.graphics().setDepth(50)
    for (let y = 0; y < H; y += 4) { sl.fillStyle(0x000000, 0.18); sl.fillRect(0, y, W, 2) }
    const border = this.add.graphics().setDepth(51)
    border.lineStyle(3, 0x00FF41, 1); border.strokeRect(2, 2, W - 4, H - 4)

    // Title
    this.add.text(W / 2, 28, 'SELECT YOUR HACKER', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '18px', color: '#00FF41'
    }).setOrigin(0.5).setDepth(10)

    // ── CHARACTER CARDS ────────────────────────────────────────────────────────
    this.cards = []
    const cardW = 175, cardH = 210
    const startX = W / 2 - (CHARACTERS.length * (cardW + 16)) / 2 + cardW / 2

    CHARACTERS.forEach((char, i) => {
      const cx = startX + i * (cardW + 16)
      const cy = 248

      const card = this.add.graphics().setDepth(5)
      this.cards.push(card)
      this.drawCard(card, cx, cy, cardW, cardH, i === 0, '#00FF41')

      const g = this.add.graphics().setDepth(6)
      this.drawCharSprite(g, cx - 38, cy - 82, char)

      this.add.text(cx, cy + 46, char.name, {
        fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: '#00FF41'
      }).setOrigin(0.5).setDepth(6)

      this.add.text(cx, cy + 66, char.desc, {
        fontFamily: "'Press Start 2P', monospace", fontSize: '7px', color: '#006611'
      }).setOrigin(0.5).setDepth(6)

      const zone = this.add.zone(cx, cy, cardW, cardH)
        .setInteractive({ useHandCursor: true }).setDepth(7)
      zone.on('pointerover', () => this.selectChar(i))
      zone.on('pointerdown', () => { this.selectChar(i); Audio.keyPress() })
    })

    this.charIndicator = this.add.text(W / 2, 375, `> ${CHARACTERS[0].name} <`, {
      fontFamily: "'Press Start 2P', monospace", fontSize: '11px', color: '#00FFFF'
    }).setOrigin(0.5).setDepth(10)
    this.tweens.add({ targets: this.charIndicator, alpha: 0, duration: 600, yoyo: true, repeat: -1 })

    // ── DIFFICULTY SECTION ────────────────────────────────────────────────────
    this.add.text(W / 2, 400, '── DIFFICULTY ──', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#005500'
    }).setOrigin(0.5).setDepth(10)

    this.diffCards = []
    this.diffDescText = this.add.text(W / 2, 560, '', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: '#888888'
    }).setOrigin(0.5).setDepth(10)

    const diffW = 186, diffH = 70
    const diffStartX = W / 2 - (DIFFICULTIES.length * (diffW + 10)) / 2 + diffW / 2

    DIFFICULTIES.forEach((diff, i) => {
      const dx = diffStartX + i * (diffW + 10)
      const dy = 488

      const card = this.add.graphics().setDepth(5)
      this.diffCards.push(card)
      this.drawDiffCard(card, dx, dy, diffW, diffH, diff, i === 1)

      const nameText = this.add.text(dx, dy - 14, diff.name, {
        fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: diff.color
      }).setOrigin(0.5).setDepth(6)

      const descText = this.add.text(dx, dy + 10, diff.desc, {
        fontFamily: "'Press Start 2P', monospace", fontSize: '7px', color: '#666666'
      }).setOrigin(0.5).setDepth(6)

      const scoreText = this.add.text(dx, dy + 26, `x${diff.scoreMult} SCORE`, {
        fontFamily: "'Press Start 2P', monospace", fontSize: '7px', color: diff.color
      }).setOrigin(0.5).setDepth(6)

      const zone = this.add.zone(dx, dy, diffW, diffH)
        .setInteractive({ useHandCursor: true }).setDepth(7)
      zone.on('pointerover', () => this.selectDiff(i))
      zone.on('pointerdown', () => { this.selectDiff(i); Audio.keyPress() })
    })

    this.diffDescText.setText(DIFFICULTIES[1].detail)

    // ── DEPLOY BUTTON ─────────────────────────────────────────────────────────
    this.deployBtn = this.add.text(W / 2, 610, '[ DEPLOY ]', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '16px',
      color: '#00FF41', backgroundColor: '#001100', padding: { x: 24, y: 10 }
    }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })

    this.deployBtn.on('pointerover', () => this.deployBtn.setStyle({ color: '#000000', backgroundColor: '#00FF41' }))
    this.deployBtn.on('pointerout',  () => this.deployBtn.setStyle({ color: '#00FF41', backgroundColor: '#001100' }))
    this.deployBtn.on('pointerdown', () => {
      Audio.levelComplete()
      this.time.delayedCall(400, () => {
        this.scene.start('GameScene', {
          level: 0, lives: 3, score: 0,
          character: this.selectedChar,
          difficulty: this.selectedDiff,
          endless: false
        })
      })
    })

    // Back
    const backBtn = this.add.text(80, 28, '< BACK', {
      fontFamily: "'Press Start 2P', monospace", fontSize: '9px', color: '#006611'
    }).setOrigin(0.5).setDepth(10).setInteractive({ useHandCursor: true })
    backBtn.on('pointerdown', () => { Audio.keyPress(); this.scene.start('MainMenuScene') })

    // Keyboard nav
    this.input.keyboard.on('keydown-LEFT',  () => this.selectChar(Math.max(0, this.selectedChar - 1)))
    this.input.keyboard.on('keydown-RIGHT', () => this.selectChar(Math.min(CHARACTERS.length - 1, this.selectedChar + 1)))
    this.input.keyboard.on('keydown-UP',    () => this.selectDiff(Math.max(0, this.selectedDiff - 1)))
    this.input.keyboard.on('keydown-DOWN',  () => this.selectDiff(Math.min(DIFFICULTIES.length - 1, this.selectedDiff + 1)))
    this.input.keyboard.on('keydown-ENTER', () => this.deployBtn.emit('pointerdown'))
  }

  // ── DRAW HELPERS ────────────────────────────────────────────────────────────
  drawCard(g, cx, cy, w, h, selected, colorHex) {
    g.clear()
    const color = Phaser.Display.Color.HexStringToColor(colorHex).color
    g.fillStyle(0x001100, 0.85)
    g.fillRect(cx - w / 2, cy - h / 2, w, h)
    g.lineStyle(selected ? 3 : 1, selected ? color : 0x003300, 1)
    g.strokeRect(cx - w / 2, cy - h / 2, w, h)
    if (selected) {
      const cs = 10
      g.lineStyle(3, 0x00FFFF, 1)
      const x0 = cx - w/2, x1 = cx + w/2, y0 = cy - h/2, y1 = cy + h/2
      g.lineBetween(x0, y0, x0 + cs, y0); g.lineBetween(x0, y0, x0, y0 + cs)
      g.lineBetween(x1, y0, x1 - cs, y0); g.lineBetween(x1, y0, x1, y0 + cs)
      g.lineBetween(x0, y1, x0 + cs, y1); g.lineBetween(x0, y1, x0, y1 - cs)
      g.lineBetween(x1, y1, x1 - cs, y1); g.lineBetween(x1, y1, x1, y1 - cs)
    }
  }

  drawDiffCard(g, cx, cy, w, h, diff, selected) {
    g.clear()
    const color = Phaser.Display.Color.HexStringToColor(diff.color).color
    const bg    = Phaser.Display.Color.HexStringToColor(diff.bgColor).color
    g.fillStyle(bg, selected ? 1 : 0.6)
    g.fillRect(cx - w / 2, cy - h / 2, w, h)
    g.lineStyle(selected ? 2 : 1, color, selected ? 1 : 0.4)
    g.strokeRect(cx - w / 2, cy - h / 2, w, h)
  }

  drawCharSprite(g, ox, oy, char) {
    g.clear()
    const s = 5
    g.fillStyle(char.hairColor); g.fillRect(ox + s,   oy,        6*s, 2*s)
    g.fillStyle(char.skinColor); g.fillRect(ox + s,   oy + 2*s,  6*s, 5*s)
    g.fillStyle(0x000000);       g.fillRect(ox + 2*s, oy + 3*s,  s, s); g.fillRect(ox + 5*s, oy + 3*s, s, s)
    g.fillStyle(0x222222);       g.fillRect(ox + 3*s, oy + 5*s,  2*s, s)
    g.fillStyle(char.bodyColor); g.fillRect(ox,       oy + 7*s,  8*s, 5*s)
    g.fillStyle(char.bodyColor); g.fillRect(ox - s,   oy + 8*s,  s,   4*s); g.fillRect(ox + 8*s, oy + 8*s, s, 4*s)
    g.fillStyle(char.skinColor); g.fillRect(ox - s,   oy + 11*s, s,   s);   g.fillRect(ox + 8*s, oy + 11*s, s, s)
    g.fillStyle(0x222233);       g.fillRect(ox + s,   oy + 12*s, 2*s, 4*s); g.fillRect(ox + 5*s, oy + 12*s, 2*s, 4*s)
    g.fillStyle(0x111111);       g.fillRect(ox,       oy + 16*s, 3*s, s);   g.fillRect(ox + 5*s, oy + 16*s, 3*s, s)
  }

  selectChar(index) {
    if (index === this.selectedChar) return
    Audio.keyPress()
    this.selectedChar = index
    const cardW = 175, cardH = 210
    const startX = 960 / 2 - (CHARACTERS.length * (cardW + 16)) / 2 + cardW / 2
    this.cards.forEach((card, i) => {
      this.drawCard(card, startX + i * (cardW + 16), 248, cardW, cardH, i === index, '#00FF41')
    })
    this.charIndicator.setText(`> ${CHARACTERS[index].name} <`)
  }

  selectDiff(index) {
    if (index === this.selectedDiff) return
    Audio.keyPress()
    this.selectedDiff = index
    const diffW = 186, diffH = 70
    const diffStartX = 960 / 2 - (DIFFICULTIES.length * (diffW + 10)) / 2 + diffW / 2
    this.diffCards.forEach((card, i) => {
      this.drawDiffCard(card, diffStartX + i * (diffW + 10), 488, diffW, diffH, DIFFICULTIES[i], i === index)
    })
    const diff = DIFFICULTIES[index]
    this.diffDescText.setText(diff.detail)
    this.deployBtn.setStyle({ color: diff.color, backgroundColor: '#001100' })
  }
}
