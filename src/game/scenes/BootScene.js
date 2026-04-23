import Phaser from 'phaser'

export default class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }) }

  create() {
    // Initialize global registry defaults
    this.registry.set('score', 0)
    this.registry.set('level', 0)
    this.registry.set('lives', 3)
    this.registry.set('character', 0)
    this.registry.set('sessionAbilities', {})
    this.registry.set('combo', 0)

    // Brief boot flash
    const text = this.add.text(480, 320, 'CYBER.TYPE', {
      fontFamily: "'Press Start 2P', monospace",
      fontSize: '32px',
      color: '#00FF41'
    }).setOrigin(0.5)

    this.tweens.add({
      targets: text,
      alpha: { from: 0, to: 1 },
      duration: 400,
      onComplete: () => {
        this.time.delayedCall(300, () => {
          this.scene.start('MainMenuScene')
        })
      }
    })
  }
}
