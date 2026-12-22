import { useCatalog } from '../context/CatalogContext.js'
import { rememberProduct } from '../utils/recent.js'
import { defaultFilters, filtersToSearchParams } from '../utils/catalog.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { fetchProduct } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { formatPrice } from '../utils/format.js'

function ProductPage() {
  const { remember } = useCatalog()
  const { productId } = useParams()
  const { getQuantity, addToCart } = useCart()
  const [result, setResult] = useState({ productId: null, product: null, error: null })

  const current = result.productId === productId
  const errorTitle = result.error?.status === 404 ? 'Товар не найден' : 'Ошибка загрузки'
  useDocumentTitle(!current ? 'Загрузка…' : result.error ? errorTitle : result.product.title)

  useEffect(() => {
    let ignore = false

    fetchProduct(productId)
      .then((product) => {
        if (!ignore) {
          remember([product])
          rememberProduct(product.id)
          setResult({ productId, product, error: null })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ productId, product: null, error })
        }
      })

    return () => {
      ignore = true
    }
  }, [productId, remember])

  if (result.productId !== productId) {
    return <p className="empty">Загрузка…</p>
  }

  if (result.error) {
    return (
      <section className="details">
        <h2>{result.error.status === 404 ? 'Товар не найден' : 'Ошибка загрузки'}</h2>
        {result.error.status !== 404 && <p className="error">{result.error.message}</p>}
        <Link to="/">← Вернуться в каталог</Link>
      </section>
    )
  }

  const product = result.product
  const params = filtersToSearchParams({ ...defaultFilters, category: product.category })
  const categoryUrl = '/?' + new URLSearchParams(params).toString()
  const inCart = getQuantity(product.id)
  const available = product.stock - inCart

  return (
    <section className="details">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Каталог</Link> / <Link to={categoryUrl}>{product.category}</Link> /{' '}
        <span aria-current="page">{product.title}</span>
      </nav>
      <img className="product-image" src={product.image ?? '/no-image.svg'} alt={product.title} />
      <h2>{product.title}</h2>
      <p>{product.description}</p>
      <p className="card-price">{formatPrice(product.price)}</p>
      {product.stock > 0 ? (
        <p className="card-stock">Осталось: {available} шт.</p>
      ) : (
        <p className="card-stock out">Нет в наличии</p>
      )}
      <button
        type="button"
        disabled={available <= 0}
        onClick={() => addToCart(product.id)}
      >
        В корзину
      </button>
      {inCart > 0 && (
        <p className="card-incart">
          В корзине: {inCart}. <Link to="/cart">Перейти в корзину</Link>
        </p>
      )}
    </section>
  )
}

export default ProductPage
