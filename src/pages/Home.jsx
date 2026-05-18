import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import config from '../config'

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E4D8C4',
      borderRadius: '20px',
      padding: '24px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      boxShadow: '0 2px 10px rgba(28,18,8,0.06)',
    }}>
      <p style={{ color: '#9C8A6A', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.2px', margin: 0, fontWeight: '600' }}>
        {label}
      </p>
      <p style={{ color: accent || '#1C1208', fontSize: '34px', fontWeight: '900', margin: 0, letterSpacing: '-1px', lineHeight: 1 }}>
        {value}
      </p>
      <p style={{ color: '#BCA882', fontSize: '12px', margin: 0 }}>{sub}</p>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  useEffect(() => { fetchOrders() }, [])

  async function fetchOrders() {
    setLoading(true)
    const { data } = await supabase
      .from('orders')
      .select('total_amount, status')
      .eq('phone', user.phone)
    setOrders(data || [])
    setLoading(false)
  }

  const total      = orders.length
  const pending    = orders.filter(o => o.status === 'placed' || o.status === 'confirmed').length
  const delivered  = orders.filter(o => o.status === 'delivered').length
  const totalSpent = orders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0)

  const stats = [
    { label: 'Total Orders',  value: loading ? '…' : total,     sub: 'All time',               accent: '#1C1208'  },
    { label: 'Pending',       value: loading ? '…' : pending,   sub: 'Placed or confirmed',    accent: '#C8791E'  },
    { label: 'Delivered',     value: loading ? '…' : delivered, sub: 'Successfully delivered', accent: '#2A7A44'  },
    { label: 'Total Spent',   value: loading ? '…' : `${config.currency}${totalSpent.toFixed(0)}`, sub: 'Across all orders', accent: '#6038A0' },
  ]

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  const displayName = user.name || (user.phone ? `+91 ${user.phone}` : '')

  return (
    <div style={{ minHeight: '100vh', background: '#F7F3EC' }}>
      <Navbar />

      {/* Hero banner */}
      <div style={{
        background: 'linear-gradient(135deg, #C4760C 0%, #A05810 50%, #7A4010 100%)',
        padding: '40px 24px',
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', margin: '0 0 4px', letterSpacing: '0.5px' }}>
              {greeting}
            </p>
            <h1 style={{ color: '#FFFFFF', fontSize: '28px', fontWeight: '900', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
              {displayName ? `Hello, ${displayName} 🌾` : 'Welcome to RiceDepo 🌾'}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '14px', margin: 0 }}>
              Premium rice, delivered fresh to your doorstep.
            </p>
          </div>
          {/* Rice bag illustration (inline SVG) */}
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" opacity="0.25">
            <path d="M14 30 C14 30 10 72 40 72 C70 72 66 30 66 30 Z" fill="white" />
            <path d="M26 30 C26 20 34 14 40 14 C46 14 54 20 54 30" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" />
            <ellipse cx="40" cy="13" rx="10" ry="6" fill="white" />
            <line x1="20" y1="42" x2="60" y2="42" stroke="rgba(180,120,40,0.6)" strokeWidth="1.5" />
            <line x1="18" y1="52" x2="62" y2="52" stroke="rgba(180,120,40,0.6)" strokeWidth="1.5" />
            <line x1="17" y1="62" x2="63" y2="62" stroke="rgba(180,120,40,0.6)" strokeWidth="1.5" />
            <ellipse cx="40" cy="50" rx="16" ry="10" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
          </svg>
        </div>
      </div>

      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '36px 24px' }}>

        {/* Role badge */}
        <div style={{ marginBottom: '24px' }}>
          <span style={{
            background: 'rgba(200,121,30,0.1)',
            border: '1px solid rgba(200,121,30,0.25)',
            color: '#A06018',
            fontSize: '11px', fontWeight: '700',
            textTransform: 'uppercase', letterSpacing: '1px',
            padding: '5px 12px', borderRadius: '999px',
          }}>
            {user.role}
          </span>
        </div>

        {/* Stats grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
          gap: '14px',
          marginBottom: '36px',
        }}>
          {stats.map(s => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* Quick actions card */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E4D8C4',
          borderRadius: '20px',
          padding: '28px 32px',
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 10px rgba(28,18,8,0.06)',
        }}>
          <div>
            <p style={{ color: '#1C1208', fontSize: '16px', fontWeight: '700', margin: '0 0 4px' }}>
              Ready to order?
            </p>
            <p style={{ color: '#9C8A6A', fontSize: '13px', margin: 0 }}>
              Browse our rice varieties or track your orders.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/products')}
              style={{
                background: 'linear-gradient(135deg, #D4872A, #B06018)',
                border: 'none', borderRadius: '10px', color: '#fff',
                fontSize: '13px', fontWeight: '700', padding: '11px 22px',
                cursor: 'pointer', letterSpacing: '0.3px',
                boxShadow: '0 3px 10px rgba(176,96,24,0.3)',
              }}
            >
              Browse Products
            </button>
            <button
              onClick={() => navigate('/orders')}
              style={{
                background: 'transparent',
                border: '1px solid #E4D8C4',
                borderRadius: '10px', color: '#5C4A2A',
                fontSize: '13px', fontWeight: '600', padding: '11px 22px',
                cursor: 'pointer',
              }}
            >
              View Orders
            </button>
          </div>
        </div>

      </main>
    </div>
  )
}
