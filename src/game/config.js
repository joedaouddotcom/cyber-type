import Phaser from 'phaser'
import BootScene from './scenes/BootScene'
import MainMenuScene from './scenes/MainMenuScene'
import CharacterSelectScene from './scenes/CharacterSelectScene'
import GameScene from './scenes/GameScene'
import LevelCompleteScene from './scenes/LevelCompleteScene'
import GameOverScene from './scenes/GameOverScene'

export function createPhaserConfig(parent) {
  return {
    type: Phaser.CANVAS,
    width: 960,
    height: 640,
    parent,
    backgroundColor: '#000000',
    pixelArt: true,
    scene: [
      BootScene,
      MainMenuScene,
      CharacterSelectScene,
      GameScene,
      LevelCompleteScene,
      GameOverScene
    ],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    }
  }
}
