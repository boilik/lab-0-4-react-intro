import { useState } from 'react'
import { Link } from 'react-router'
import { loadRecent } from '../utils/recent.js'

function RecentProducts({ products }) {
  const [ids] = useState(loadRecent)
  const recent = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean)
  if (!recent.length) return null

  return (
    <section className="recent">
      <h2>Вы смотрели</h2>
      <ul>
        {recent.map((product) => (
          <li key={product.id}>
            <Link to={'/products/' + product.id}>{product.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default RecentProducts
