import RecentProducts from '../components/RecentProducts.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useSearchParams } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import Filters from '../components/Filters.jsx'
import ProductList from '../components/ProductList.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import {
  filterProducts,
  filtersFromSearchParams,
  filtersToSearchParams,
  sortProducts,
} from '../utils/catalog.js'

const pageSize = 4

function CatalogPage() {
  useDocumentTitle('Каталог')
  const { products, status } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = filtersFromSearchParams(searchParams)
  const categories = [...new Set(products.map((product) => product.category))].toSorted()
  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  const pages = Math.ceil(visibleProducts.length / pageSize)
  const requested = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(requested) && requested > 0
    ? Math.min(requested, Math.max(1, pages))
    : 1
  const start = (page - 1) * pageSize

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
      <ProductList products={visibleProducts.slice(start, start + pageSize)} />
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
