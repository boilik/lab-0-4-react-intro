function ProductSkeleton() {
  return (
    <section className="product-list" role="status" aria-label="Загрузка каталога">
      {Array.from({ length: 6 }, (_, index) => (
        <div className="card skeleton" key={index} aria-hidden="true" />
      ))}
    </section>
  )
}

export default ProductSkeleton
