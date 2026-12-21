const FILTER_KEY = 'technomarket-filters'

export const initialFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'default',
}

export function loadFilters() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(FILTER_KEY))
    if (saved && typeof saved.query === 'string' &&
        typeof saved.category === 'string' && typeof saved.onlyInStock === 'boolean' &&
        ['default', 'price-asc', 'price-desc', 'title'].includes(saved.sort)) {
      return saved
    }
  } catch {
    return initialFilters
  }
  return initialFilters
}

export function saveFilters(filters) {
  sessionStorage.setItem(FILTER_KEY, JSON.stringify(filters))
}
