const key = 'technomarket-recent'

export function loadRecent() {
  try {
    const ids = JSON.parse(localStorage.getItem(key))
    if (!Array.isArray(ids)) return []
    return [...new Set(ids.filter((id) => typeof id === 'string'))].slice(0, 4)
  } catch {
    return []
  }
}

export function rememberProduct(id) {
  const others = loadRecent().filter((item) => item !== id)
  try {
    localStorage.setItem(key, JSON.stringify([id, ...others].slice(0, 4)))
  } catch {
    // Просмотр товара доступен и без записи в браузер.
  }
}
