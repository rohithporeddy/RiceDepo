import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Navbar from '../components/Navbar'
import OrderModal from '../components/OrderModal'
import config from '../config'

export default function Cart() {
  const navigate = useNavigate()
  const { cartItems, removeFromCart, clearCart } = useCart()
  const [showModal, setShowModal] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)

  const total = cartItems.reduce(
    (sum, item) => sum + item.product.price_per_litre * item.litres,
    0
  )

  function handleOrderSuccess(order) {
    setShowModal(false)
    setPlacedOrder(order)
  }

  // --- Success screen ---
  if (placedOrder) {
    return (
      <div style={{ minHeight: '100vh', background: '#F7F3EC' }}>
        <Navbar />
        <main style={{ maxWidth: '500px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
          <div style={{
            background: '#FFFFFF',
            border: '1px solid rgba(42,122,68,0.25)',
            borderRadius: '24px',
            padding: '48px 32px',
            boxShadow: '0 4px 24px rgba(28,18,8,0.09)',
          }}>
            <div style={{ fontSize: '52px', margin: '0 0 16px', lineHeight: 1 }}>🌾</div>
            <h2 style={{ color: '#1C1208', fontSize: '22px', fontWeight: '800', margin: '0 0 8px' }}>
              Order Placed!
            </h2>
            <p style={{ color: '#9C8A6A', fontSize: '14px', margin: '0 0 6px' }}>
              Your order has been received.
            </p>
            <p style={{ color: '#5C4A2A', fontSize: '14px', margin: '0 0 28px' }}>
              Order ID:{' '}
              <span style={{ color: '#C8791E', fontWeight: '700', fontFamily: 'monospace' }}>
                #{placedOrder.id.slice(0, 8).toUpperCase()}
              </span>
            </p>
            <button
              onClick={() => navigate('/home')}
              style={{
                background: 'linear-gradient(135deg, #D4872A, #B06018)',
                border: 'none', borderRadius: '12px', color: '#fff',
                fontSize: '14px', fontWeight: '700', padding: '13px 32px',
                cursor: 'pointer', boxShadow: '0 4px 12px rgba(176,96,24,0.3)',
              }}
            >
              Back to Home
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F7F3EC' }}>
      <Navbar />

      <main style={{ maxWidth: '700px', margin: '0 auto', padding: '48px 24px' }}>

        <h1 style={{ color: '#1C1208', fontSize: '30px', fontWeight: '900', letterSpacing: '-0.5px', margin: '0 0 6px' }}>
          Your Cart
        </h1>
        <p style={{ color: '#9C8A6A', fontSize: '14px', margin: '0 0 36px' }}>
          {cartItems.length === 0
            ? 'Your cart is empty.'
            : `${cartItems.length} item${cartItems.length > 1 ? 's' : ''} ready to order`}
        </p>

        {/* Empty state */}
        {cartItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <p style={{ fontSize: '52px', margin: '0 0 16px', lineHeight: 1 }}>🛒</p>
            <p style={{ color: '#9C8A6A', fontSize: '15px', margin: '0 0 24px' }}>No items added yet</p>
            <button
              onClick={() => navigate('/products')}
              style={{
                background: 'linear-gradient(135deg, #D4872A, #B06018)',
                border: 'none', borderRadius: '12px', color: '#fff',
                fontSize: '14px', fontWeight: '700', padding: '12px 28px',
                cursor: 'pointer', boxShadow: '0 4px 12px rgba(176,96,24,0.3)',
              }}
            >
              Browse Products
            </button>
          </div>
        )}

        {/* Cart items */}
        {cartItems.length > 0 && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {cartItems.map(({ product, litres }) => (
                <div
                  key={product.id}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #E4D8C4',
                    borderRadius: '16px',
                    padding: '18px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    boxShadow: '0 1px 4px rgba(28,18,8,0.05)',
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <p style={{ color: '#1C1208', fontSize: '15px', fontWeight: '700', margin: '0 0 3px' }}>
                      {product.name}
                    </p>
                    <p style={{ color: '#9C8A6A', fontSize: '13px', margin: 0 }}>
                      {config.currency}{product.price_per_litre}/{config.unit.abbr} × {litres} {config.unit.abbr}
                    </p>
                  </div>
                  <span style={{ color: '#6038A0', fontSize: '16px', fontWeight: '800', flexShrink: 0 }}>
                    {config.currency}{(product.price_per_litre * litres).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeFromCart(product.id)}
                    title="Remove"
                    style={{
                      background: 'rgba(204,68,51,0.08)',
                      border: '1px solid rgba(204,68,51,0.2)',
                      borderRadius: '8px', color: '#CC4433', fontSize: '18px',
                      width: '34px', height: '34px', cursor: 'pointer', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {/* Total section */}
            <div style={{
              background: '#FFFFFF',
              border: '1px solid #E4D8C4',
              borderRadius: '16px',
              padding: '20px 24px',
              marginBottom: '14px',
              boxShadow: '0 1px 4px rgba(28,18,8,0.05)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ color: '#9C8A6A', fontSize: '14px' }}>Subtotal</span>
                <span style={{ color: '#1C1208', fontSize: '14px' }}>{config.currency}{total.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ color: '#9C8A6A', fontSize: '14px' }}>Delivery</span>
                <span style={{ color: '#BCA882', fontSize: '14px' }}>TBD</span>
              </div>
              <div style={{ width: '100%', height: '1px', background: '#E4D8C4', margin: '12px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#1C1208', fontSize: '16px', fontWeight: '700' }}>Total</span>
                <span style={{ color: '#C8791E', fontSize: '22px', fontWeight: '900' }}>{config.currency}{total.toFixed(2)}</span>
              </div>
            </div>

            <p style={{ textAlign: 'right', margin: '0 0 18px' }}>
              <span
                onClick={clearCart}
                style={{ color: '#BCA882', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Clear cart
              </span>
            </p>

            <button
              onClick={() => setShowModal(true)}
              style={{
                width: '100%', padding: '16px',
                background: 'linear-gradient(135deg, #D4872A 0%, #B06018 100%)',
                border: 'none', borderRadius: '14px', color: '#ffffff',
                fontSize: '15px', fontWeight: '700', letterSpacing: '0.5px',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(176,96,24,0.35)',
              }}
            >
              Place Order
            </button>
          </>
        )}

      </main>

      {showModal && (
        <OrderModal
          total={total}
          onClose={() => setShowModal(false)}
          onSuccess={handleOrderSuccess}
        />
      )}
    </div>
  )
}
