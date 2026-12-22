import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { getDiscount } from '../utils/pricing.js'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { createOrder, fetchProducts } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'

function CheckoutPage() {
  useDocumentTitle('Оформление заказа')
  const { lines, total, clearCart } = useCart()
  const { status } = useCatalog()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [placedOrderId, setPlacedOrderId] = useState(null)

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const catalog = await fetchProducts()
      const shortages = []
      for (const line of lines) {
        const current = catalog.find((product) => product.id === line.productId)
        const stock = current?.stock ?? 0
        if (stock < line.quantity) {
          shortages.push(line.product.title + ': осталось ' + stock + ' шт.')
        }
      }
      if (shortages.length) {
        setSubmitError(shortages.join('; '))
        setIsSubmitting(false)
        return
      }
      const order = await createOrder({
        customer,
        items: lines.map((line) => ({
          productId: line.productId,
          title: line.product.title,
          price: line.product.price,
          quantity: line.quantity,
        })),
        total: total - getDiscount(total, customer.promo),
        createdAt: new Date().toISOString(),
      })
      setPlacedOrderId(order.id)
      clearCart()
    } catch (error) {
      setSubmitError(error.message)
      setIsSubmitting(false)
    }
  }

  if (placedOrderId !== null) {
    return <Navigate to={`/orders/${placedOrderId}`} replace />
  }

  if (status !== 'success') {
    return <CatalogStatus />
  }

  if (lines.length === 0) {
    return <Navigate to="/cart" replace />
  }

  return (
    <div className="narrow">
      <CheckoutForm
        total={total}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={placeOrder}
        onCancel={() => navigate('/cart')}
      />
    </div>
  )
}

export default CheckoutPage
