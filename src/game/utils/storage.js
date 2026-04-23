const KEY = 'cybertype_save'

const defaults = {
  highScore: 0,
  trophies: [],
  cosmetics: [],
  abilities: [],
  endlessUnlocked: false,
  endlessHighScore: 0
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults }
  } catch {
    return { ...defaults }
  }
}

export function writeSave(data) {
  try {
    const current = loadSave()
    localStorage.setItem(KEY, JSON.stringify({ ...current, ...data }))
  } catch {}
}

export function updateHighScore(score) {
  const save = loadSave()
  if (score > save.highScore) {
    writeSave({ highScore: score })
    return true
  }
  return false
}

export function updateEndlessHighScore(score) {
  const save = loadSave()
  if (score > save.endlessHighScore) {
    writeSave({ endlessHighScore: score })
    return true
  }
  return false
}

export function addTrophy(name) {
  const save = loadSave()
  if (!save.trophies.includes(name)) {
    writeSave({ trophies: [...save.trophies, name] })
  }
}

export function addCosmetic(name) {
  const save = loadSave()
  if (!save.cosmetics.includes(name)) {
    writeSave({ cosmetics: [...save.cosmetics, name] })
  }
}

export function addAbility(name) {
  const save = loadSave()
  if (!save.abilities.includes(name)) {
    writeSave({ abilities: [...save.abilities, name] })
  }
}

export function unlockEndless() {
  writeSave({ endlessUnlocked: true })
}
