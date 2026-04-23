// Procedural chiptune audio via Web Audio API
let ctx = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

function playTone(freq, type, duration, volume = 0.15, startTime = 0) {
  try {
    const ac = getCtx()
    const t = ac.currentTime + startTime
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    gain.gain.setValueAtTime(volume, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
    osc.start(t)
    osc.stop(t + duration)
  } catch {}
}

export const Audio = {
  keyPress() {
    playTone(880, 'square', 0.04, 0.08)
  },
  keyError() {
    playTone(120, 'sawtooth', 0.12, 0.12)
  },
  wordComplete() {
    playTone(440, 'square', 0.05, 0.15)
    playTone(660, 'square', 0.05, 0.15, 0.06)
    playTone(880, 'square', 0.1,  0.15, 0.12)
  },
  enemyDestroy() {
    // Descending explosion
    const ac = getCtx()
    const now = ac.currentTime
    for (let i = 0; i < 6; i++) {
      playTone(300 - i * 40, 'sawtooth', 0.06, 0.12, i * 0.03)
    }
  },
  bossHit() {
    playTone(200, 'square', 0.15, 0.2)
    playTone(150, 'square', 0.15, 0.2, 0.08)
  },
  bossDefeat() {
    const notes = [262, 330, 392, 523, 659, 784]
    notes.forEach((n, i) => playTone(n, 'square', 0.15, 0.2, i * 0.08))
  },
  playerHit() {
    playTone(80, 'sawtooth', 0.3, 0.25)
    playTone(60, 'sawtooth', 0.3, 0.25, 0.1)
  },
  levelComplete() {
    const melody = [523, 659, 784, 1047]
    melody.forEach((n, i) => playTone(n, 'square', 0.2, 0.2, i * 0.1))
  },
  gameOver() {
    const notes = [440, 330, 220, 110]
    notes.forEach((n, i) => playTone(n, 'sawtooth', 0.25, 0.25, i * 0.15))
  },
  nukeAbility() {
    for (let i = 0; i < 10; i++) {
      playTone(1000 - i * 80, 'square', 0.08, 0.2, i * 0.04)
    }
  },
  shieldAbility() {
    playTone(660, 'square', 0.1, 0.15)
    playTone(880, 'square', 0.1, 0.15, 0.1)
  },
  slowAbility() {
    playTone(220, 'triangle', 0.3, 0.15)
    playTone(165, 'triangle', 0.3, 0.15, 0.15)
  },
  burstAbility() {
    [440, 550, 660].forEach((n, i) => playTone(n, 'square', 0.1, 0.2, i * 0.05))
  },
  combo(count) {
    const base = 440 + count * 50
    playTone(base, 'square', 0.06, 0.12)
  },

  // BGM: looping chiptune per palette
  _bgmNodes: [],
  _bgmRunning: false,

  startBGM(palette) {
    this.stopBGM()
    this._bgmRunning = true
    const patterns = {
      green:  [262, 294, 330, 262, 262, 294, 330, 262, 330, 349, 392, 330, 349, 392],
      amber:  [196, 220, 247, 196, 247, 294, 262, 247, 220, 196, 247, 294, 330, 247],
      neon:   [330, 392, 440, 494, 523, 494, 440, 392, 440, 523, 587, 659, 587, 523]
    }
    const seq = patterns[palette] || patterns.green
    const bpm = palette === 'neon' ? 160 : palette === 'amber' ? 140 : 120
    const step = 60 / bpm

    let i = 0
    const schedule = () => {
      if (!this._bgmRunning) return
      const note = seq[i % seq.length]
      playTone(note, 'square', step * 0.8, 0.06)
      // Bass note every 4 steps
      if (i % 4 === 0) playTone(note / 2, 'square', step * 0.9, 0.08)
      i++
      this._bgmTimer = setTimeout(schedule, step * 1000)
    }
    schedule()
  },

  stopBGM() {
    this._bgmRunning = false
    clearTimeout(this._bgmTimer)
  }
}
