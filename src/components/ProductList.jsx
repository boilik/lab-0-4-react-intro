import ProductCard from './ProductCard.jsx'

function ProductList({ products, onSelect }) {
  if (products.length === 0) {
    return <p className="empty">Ничего не найдено. Измените условия поиска.</p>
  }

  return (
    <section className="product-list">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onSelect={onSelect} />
      ))}
    </section>
  )
}

export default ProductList
