import { useEffect, useState } from 'react'
import { fetchProducts } from '../api.js'
import RecentProducts from '../components/RecentProducts.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useSearchParams } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import Filters from '../components/Filters.jsx'
import ProductList from '../components/ProductList.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import {
  filtersFromSearchParams,
  filtersToSearchParams,
} from '../utils/catalog.js'

const pageSize = 8

function CatalogPage() {
  useDocumentTitle('Каталог')
  const { products, categories, status, remember } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = filtersFromSearchParams(searchParams)
  const requested = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1
  const params = new URLSearchParams(filtersToSearchParams(filters))
  params.delete('q')
  if (filters.query.trim()) params.set('search', filters.query.trim())
  params.set('page', String(page))
  const query = params.toString()
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const data = await fetchProducts(new URLSearchParams(query))
        if (ignore) return
        remember(data.results)
        setResult({ query, data })
      } catch (error) {
        if (ignore) return
        if (error.status === 404 && page > 1) {
          const first = new URLSearchParams(query)
          first.delete('page')
          const data = await fetchProducts(first)
          if (ignore) return
          const last = Math.max(1, Math.ceil(data.count / pageSize))
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            if (last > 1) next.set('page', String(last))
            else next.delete('page')
            return next
          }, { replace: true })
          return
        }
        setResult({ query, error: error.message })
      }
    }

    load().catch((error) => {
      if (!ignore) setResult({ query, error: error.message })
    })
    return () => { ignore = true }
  }, [query, page, attempt, remember, setSearchParams])

  const current = result?.query === query ? result : null
  const pages = Math.ceil((current?.data?.count ?? 0) / pageSize)

  function selectPage(number) {
    const params = filtersToSearchParams(filters)
    if (number > 1) params.page = String(number)
    setSearchParams(params)
  }

  function updateFilter(name, value) {
    const nextFilters = { ...filters, [name]: value }
    setSearchParams(filtersToSearchParams(nextFilters), { replace: name === 'query' })
  }

  if (status !== 'success') {
    return <CatalogStatus />
  }

  return (
    <>
      <Filters
        filters={filters}
        categories={categories}
        onChange={updateFilter}
        onReset={() => setSearchParams({})}
      />
      <RecentProducts products={products} />
      {!current && <p className="empty">Загрузка товаров…</p>}
      {current?.error && (
        <div className="load-error">
          <p>{current.error}</p>
          <button type="button" onClick={() => {
            setResult(null)
            setAttempt((value) => value + 1)
          }}>Повторить</button>
        </div>
      )}
      {current?.data && <ProductList products={current.data.results} />}
      {pages > 1 && (
        <nav className="pagination" aria-label="Страницы каталога">
          {Array.from({ length: pages }, (_, i) => (
            <button
              type="button"
              key={i + 1}
              aria-current={page === i + 1 ? 'page' : undefined}
              disabled={page === i + 1}
              onClick={() => selectPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
        </nav>
      )}
    </>
  )
}

export default CatalogPage
