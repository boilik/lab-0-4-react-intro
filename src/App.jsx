import { useEffect, useState } from 'react'
import Footer from './components/Footer.jsx'
import { getDiscount } from './utils/pricing.js'
import Header from './components/Header.jsx'
import Filters from './components/Filters.jsx'
import ProductSkeleton from './components/ProductSkeleton.jsx'
import ProductList from './components/ProductList.jsx'
import ProductDetails from './components/ProductDetails.jsx'
import Cart from './components/Cart.jsx'
import CheckoutForm from './components/CheckoutForm.jsx'
import { createOrder, fetchProducts } from './api.js'
import { filterProducts, sortProducts } from './utils/catalog.js'
import { initialFilters, loadFilters, saveFilters } from './utils/filterStorage.js'
import { loadCart, saveCart } from './utils/cartStorage.js'
import { formatPrice } from './utils/format.js'
import './App.css'

const year = new Date().getFullYear()
const shopName = 'ТехноМаркет'

function App() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const [cartItems, setCartItems] = useState(loadCart)
  const [filters, setFilters] = useState(loadFilters)
  const [selectedId, setSelectedId] = useState(null)
  const [isCheckout, setIsCheckout] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lastOrder, setLastOrder] = useState(null)

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await fetchProducts()
        if (!ignore) {
          setProducts(data)
          setStatus('success')
        }
      } catch (error) {
        if (!ignore) {
          setLoadError(error.message)
          setStatus('error')
        }
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [attempt])

  useEffect(() => {
    saveCart(cartItems)
  }, [cartItems])

  useEffect(() => {
    saveFilters(filters)
  }, [filters])

  const inStockCount = products.filter((product) => product.stock > 0).length
  const categories = [...new Set(products.map((product) => product.category))].toSorted()
  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  const cartLines = cartItems
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((line) => line.product !== undefined)
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  )

  useEffect(() => {
    document.title = cartCount > 0 ? `(${cartCount}) ТехноМаркет` : 'ТехноМаркет'
  }, [cartCount])

  function retryLoad() {
    setStatus('loading')
    setAttempt((prev) => prev + 1)
  }

  function getQuantity(productId) {
    const item = cartItems.find((item) => item.productId === productId)
    return item ? item.quantity : 0
  }

  function resetFilters() {
    setFilters(initialFilters)
  }

  function updateFilter(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  function addToCart(productId) {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId)
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }
      return [...prev, { productId, quantity: 1 }]
    })
    setLastOrder(null)
  }

  function setQuantity(productId, quantity) {
    const product = products.find((entry) => entry.id === productId)
    const value = Number.isFinite(quantity) ? Math.trunc(quantity) : 1
    const next = Math.min(product.stock, Math.max(1, value))
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: next } : item,
      ),
    )
  }

  function changeQuantity(productId, delta) {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function removeFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId))
  }

  function clearCart() {
    setCartItems([])
    setIsCheckout(false)
  }

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const catalog = await fetchProducts()
      const shortages = []
      for (const line of cartLines) {
        const current = catalog.find((product) => product.id === line.productId)
        const stock = current?.stock ?? 0
        if (stock < line.quantity) {
          shortages.push(line.product.title + ': осталось ' + stock + ' шт.')
        }
      }
      if (shortages.length) {
        setSubmitError(shortages.join('; '))
        return
      }
      const discount = getDiscount(cartTotal, customer.promo)
      const order = await createOrder({
        customer,
        items: cartLines.map((line) => ({
          productId: line.productId,
          title: line.product.title,
          price: line.product.price,
          quantity: line.quantity,
        })),
        discount,
        total: cartTotal - discount,
        createdAt: new Date().toISOString(),
      })
      setLastOrder(order)
      setCartItems([])
      setIsCheckout(false)
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Header
        shopName={shopName}
        inStockCount={inStockCount}
        productCount={products.length}
        cartCount={cartCount}
        cartTotal={cartTotal}
      />
      <main className="layout">
        <div>
          {status === 'loading' && <ProductSkeleton />}

          {status === 'error' && (
            <div className="load-error">
              <p>Не удалось загрузить каталог. {loadError}</p>
              <button type="button" onClick={retryLoad}>
                Повторить
              </button>
            </div>
          )}

          {status === 'success' && (
            <>
              {selectedId !== null && (
                <ProductDetails
                  productId={selectedId}
                  inCart={getQuantity(selectedId)}
                  onAdd={addToCart}
                  onSelect={setSelectedId}
                  onClose={() => setSelectedId(null)}
                />
              )}
              <Filters
                filters={filters}
                categories={categories}
                onChange={updateFilter}
                onReset={resetFilters}
              />
              <p>Найдено {visibleProducts.length} из {products.length}</p>
              <ProductList
                onReset={resetFilters}
                products={visibleProducts}
                cartItems={cartItems}
                onAdd={addToCart}
                onSelect={setSelectedId}
              />
            </>
          )}
        </div>
        <aside>
          {lastOrder && (
            <p className="success">
              Спасибо, {lastOrder.customer.name}! Заказ №{lastOrder.id} на{' '}
              {formatPrice(lastOrder.total)} оформлен.
            </p>
          )}
          {isCheckout && cartLines.length > 0 ? (
            <CheckoutForm
              total={cartTotal}
              isSubmitting={isSubmitting}
              submitError={submitError}
              onSubmit={placeOrder}
              onCancel={() => setIsCheckout(false)}
            />
          ) : (
            <Cart
              lines={cartLines}
              total={cartTotal}
              onChangeQuantity={changeQuantity}
              onSetQuantity={setQuantity}
              onRemove={removeFromCart}
              onClear={clearCart}
              onCheckout={() => setIsCheckout(true)}
            />
          )}
        </aside>
      </main>
      <Footer shopName={shopName} year={year} />
    </>
  )
}

export default App
