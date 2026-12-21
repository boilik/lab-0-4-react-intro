import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import { products } from './data/products.js'
import './App.css'

function App() {
  const shopName = 'ТехноМаркет'

  return (
    <>
      <Header shopName={shopName} productCount={products.length} />
      <main>
        <ProductList products={products} />
      </main>
      <Footer shopName={shopName} year={new Date().getFullYear()} />
    </>
  )
}

export default App
