import { useState } from 'react'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import { products } from './data/products.js'
import './App.css'

const year = new Date().getFullYear()
const shopName = 'ТехноМаркет'

function App() {
  const inStockCount = products.filter((product) => product.stock > 0).length
  const [cartItems, setCartItems] = useState([])

  const cartLines = cartItems.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId),
  }))
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  )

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
      <main>
        <ProductList products={products} cartItems={cartItems} onAdd={addToCart} />
      </main>
      <Footer shopName={shopName} year={year} />
    </>
  )
}

export default App
