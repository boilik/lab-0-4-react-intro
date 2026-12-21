import { useEffect, useState } from 'react'
import { fetchProduct, fetchCategory } from '../api.js'
import { formatPrice } from '../utils/format.js'

function RelatedProducts({ product, onSelect }) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    let ignore = false
    fetchCategory(product.category)
      .then((items) => {
        if (!ignore) {
          const others = items.filter((item) => item.id !== product.id).slice(0, 3)
          setResult({ id: product.id, items: others })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ id: product.id, error: error.message })
        }
      })
    return () => {
      ignore = true
    }
  }, [product.category, product.id])

  if (result?.id !== product.id) {
    return <p className="empty">Загрузка похожих товаров…</p>
  }
  if (result.error) {
    return <p className="error">Не удалось загрузить похожие товары: {result.error}</p>
  }
  if (result.items.length === 0) return null

  return (
    <section className="related">
      <h3>Похожие товары</h3>
      {result.items.map((item) => (
        <button
          key={item.id}
          className="title-link"
          type="button"
          onClick={() => onSelect(item.id)}
        >
          {item.title}
        </button>
      ))}
    </section>
  )
}

function ProductDetails({ productId, inCart, onAdd, onSelect, onClose }) {
  const [result, setResult] = useState({ productId: null, product: null, error: null })

  useEffect(() => {
    let ignore = false

    fetchProduct(productId)
      .then((product) => {
        if (!ignore) {
          setResult({ productId, product, error: null })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ productId, product: null, error: error.message })
        }
      })

    return () => {
      ignore = true
    }
  }, [productId])

  let content
  if (result.productId !== productId) {
    content = <p className="empty">Загрузка…</p>
  } else if (result.error) {
    content = <p className="error">Не удалось загрузить товар: {result.error}</p>
  } else {
    const product = result.product
    const available = product.stock - inCart
    content = (
      <>
        <span className="card-category">{product.category}</span>
        <h2>{product.title}</h2>
        <p>{product.description}</p>
        <RelatedProducts product={product} onSelect={onSelect} />
        <p className="card-price">{formatPrice(product.price)}</p>
        {product.stock > 0 ? (
          <p className="card-stock">Осталось: {available} шт.</p>
        ) : (
          <p className="card-stock out">Нет в наличии</p>
        )}
        <button
          type="button"
          disabled={available <= 0}
          onClick={() => onAdd(product.id)}
        >
          В корзину
        </button>
        {inCart > 0 && <p className="card-incart">В корзине: {inCart}</p>}
      </>
    )
  }

  return (
    <section className="details">
      <button type="button" className="secondary details-close" onClick={onClose}>
        Закрыть
      </button>
      {content}
    </section>
  )
}

export default ProductDetails
