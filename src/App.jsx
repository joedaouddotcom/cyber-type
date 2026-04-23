import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { createPhaserConfig } from './game/config'

export default function App() {
  const gameRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (gameRef.current) return
    const config = createPhaserConfig(containerRef.current)
    gameRef.current = new Phaser.Game(config)
    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true)
        gameRef.current = null
      }
    }
  }, [])

  return <div ref={containerRef} />
}
