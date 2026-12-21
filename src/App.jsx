import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import { products } from './data/products.js'
import './App.css'

const year = new Date().getFullYear()

function App() {
  const shopName = 'ТехноМаркет'

  const inStockCount = products.filter((product) => product.stock > 0).length

  return (
    <>
      <Header
        shopName={shopName}
        productCount={products.length}
        inStockCount={inStockCount}
      />
      <main>
        <ProductList products={products} />
      </main>
      <Footer shopName={shopName} year={year} />
    </>
  )
}

export default App
