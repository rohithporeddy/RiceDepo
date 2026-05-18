import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import Navbar from '../components/Navbar'

export default function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => { fetchProducts() }, [])

  async function fetchProducts() {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
    if (error) setError(error.message)
    else setProducts(data || [])
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F7F3EC' }}>
      <Navbar />

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>

        {/* Heading */}
        <div style={{ marginBottom: '36px' }}>
          <h1 style={{ color: '#1C1208', fontSize: '30px', fontWeight: '900', letterSpacing: '-0.5px', margin: '0 0 6px' }}>
            Our Products
          </h1>
          <p style={{ color: '#9C8A6A', fontSize: '14px', margin: 0 }}>
            Select a variety and quantity to add to your cart
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{
              width: '40px', height: '40px',
              border: '3px solid #E4D8C4',
              borderTop: '3px solid #C8791E',
              borderRadius: '50%',
              margin: '0 auto 16px',
              animation: 'spin 0.8s linear infinite',
            }} />
            <p style={{ color: '#9C8A6A', fontSize: '14px' }}>Loading products…</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div style={{
            background: 'rgba(204,68,51,0.06)',
            border: '1px solid rgba(204,68,51,0.25)',
            borderRadius: '14px', padding: '20px 24px', textAlign: 'center',
          }}>
            <p style={{ color: '#CC4433', fontSize: '14px', margin: '0 0 12px' }}>
              Failed to load products: {error}
            </p>
            <button
              onClick={fetchProducts}
              style={{
                background: 'transparent', border: '1px solid #E4D8C4',
                borderRadius: '8px', color: '#5C4A2A',
                fontSize: '13px', padding: '8px 16px', cursor: 'pointer',
              }}
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && products.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ color: '#9C8A6A', fontSize: '16px' }}>No products available</p>
          </div>
        )}

        {/* Grid */}
        {!loading && !error && products.length > 0 && (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '20px',
              marginBottom: '40px',
            }}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => navigate('/cart')}
                style={{
                  padding: '14px 36px',
                  background: 'linear-gradient(135deg, #D4872A 0%, #B06018 100%)',
                  border: 'none', borderRadius: '14px', color: '#ffffff',
                  fontSize: '15px', fontWeight: '700', letterSpacing: '0.5px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(176,96,24,0.35)',
                }}
              >
                Proceed to Buy →
              </button>
            </div>
          </>
        )}

      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
