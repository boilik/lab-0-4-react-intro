import { useCallback, useEffect, useState } from 'react'
import { fetchCategories, fetchProduct } from '../api.js'
import { loadCart } from '../utils/cartStorage.js'
import { loadRecent } from '../utils/recent.js'
import { CatalogContext } from './CatalogContext.js'

function CatalogProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const remember = useCallback((items) => {
    setProducts((old) => {
      const byId = new Map(old.map((item) => [item.id, item]))
      for (const item of items) byId.set(item.id, item)
      return [...byId.values()]
    })
  }, [])

  useEffect(() => {
    let ignore = false

    async function load() {
      const ids = [...loadCart().map((line) => line.productId), ...loadRecent()]
      const unique = [...new Set(ids.filter(Number.isInteger))]
      try {
        const [groups, ...saved] = await Promise.all([
          fetchCategories(),
          ...unique.map((id) => fetchProduct(id).catch((err) => {
            if (err.status !== 404) throw err
            return null
          })),
        ])
        if (!ignore) {
          remember(saved.filter(Boolean))
          setCategories(groups.map((group) => group.name))
          setStatus('success')
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message)
          setStatus('error')
        }
      }
    }

    load()
    return () => { ignore = true }
  }, [attempt, remember])

  function retry() {
    setStatus('loading')
    setAttempt((prev) => prev + 1)
  }

  const value = { products, categories, status, error, retry, remember }
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export default CatalogProvider
