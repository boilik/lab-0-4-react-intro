import { getDiscount } from './utils/pricing.js'
import { useEffect, useState } from 'react'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Filters from './components/Filters.jsx'
import ProductList from './components/ProductList.jsx'
import Cart from './components/Cart.jsx'
import CheckoutForm from './components/CheckoutForm.jsx'
import { products } from './data/products.js'
import { filterProducts, sortProducts } from './utils/catalog.js'
import { formatPrice } from './utils/format.js'
import './App.css'

const initialFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'default',
}

const categories = [...new Set(products.map((product) => product.category))].toSorted()

const year = new Date().getFullYear()
const shopName = 'ТехноМаркет'

function App() {
  const inStockCount = products.filter((product) => product.stock > 0).length
  const [cartItems, setCartItems] = useState([])
  const [filters, setFilters] = useState(initialFilters)
  const [isCheckout, setIsCheckout] = useState(false)
  const [lastOrder, setLastOrder] = useState(null)

  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  const cartLines = cartItems.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId),
  }))
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  )

  useEffect(() => {
    document.title = cartCount > 0 ? `(${cartCount}) ТехноМаркет` : 'ТехноМаркет'
  }, [cartCount])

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

  function placeOrder(customer) {
    const discount = getDiscount(cartTotal, customer.promo)
    const order = {
      number: Date.now() % 100000,
      customer,
      items: cartLines.map((line) => ({
        productId: line.productId,
        title: line.product.title,
        price: line.product.price,
        quantity: line.quantity,
      })),
      discount,
      total: cartTotal - discount,
    }
    console.log('Новый заказ:', order)
    setLastOrder(order)
    setCartItems([])
    setIsCheckout(false)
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
          />
        </div>
        <aside>
          {lastOrder && (
            <p className="success">
              Спасибо, {lastOrder.customer.name}! Заказ №{lastOrder.number} на{' '}
              {formatPrice(lastOrder.total)} оформлен.
            </p>
          )}
          {isCheckout && cartLines.length > 0 ? (
            <CheckoutForm
              total={cartTotal}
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
