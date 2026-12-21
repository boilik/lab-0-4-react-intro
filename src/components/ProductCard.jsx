import { formatPrice } from '../utils/format.js'

function ProductCard({ product, inCart, onAdd }) {
  const available = product.stock - inCart

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null

  return (
    <article className="card">
      <span className="card-category">{product.category}</span>
      <h2>{product.title}</h2>
      <p className="card-price">{formatPrice(product.price)}</p>

      {discount !== null && (
        <p className="offer">
          <s>{formatPrice(product.oldPrice)}</s>
          <span>−{discount}%</span>
        </p>
      )}

      {product.stock > 0 ? (
        <p className="card-stock">Осталось: {available} шт.</p>
      ) : (
        <p className="card-stock out">Нет в наличии</p>
      )}

      <button
        type="button"
        disabled={available === 0}
        onClick={() => onAdd(product.id)}
      >
        В корзину
      </button>
      {inCart > 0 && <p className="card-incart">В корзине: {inCart}</p>}
    </article>
  )
}

export default ProductCard
