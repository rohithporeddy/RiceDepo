import { useNavigate, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import config from '../config'

const USER_TABS  = [
  { label: 'Home',     path: '/home'     },
  { label: 'Products', path: '/products' },
  { label: 'Orders',   path: '/orders'   },
  { label: 'Cart',     path: '/cart'     },
  { label: 'Profile',  path: '/profile'  },
]

const ADMIN_TABS = [
  { label: 'Home',      path: '/home'      },
  { label: 'Products',  path: '/products'  },
  { label: 'Orders',    path: '/orders'    },
  { label: 'Analytics', path: '/analytics' },
  { label: 'Cart',      path: '/cart'      },
  { label: 'Profile',   path: '/profile'   },
]

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { cartItems } = useCart()

  const cartCount = cartItems.length
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const tabs = user.role === 'admin' ? ADMIN_TABS : USER_TABS

  function handleLogout() {
    localStorage.removeItem('user')
    navigate('/login', { replace: true })
  }

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      borderBottom: '1px solid #E4D8C4',
      background: '#FFFFFF',
      boxShadow: '0 1px 4px rgba(28,18,8,0.06)',
      position: 'sticky',
      top: 0,
      zIndex: 10,
      height: '60px',
    }}>

      {/* Brand */}
      <div
        onClick={() => navigate('/home')}
        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
      >
        {/* Small rice grain icon */}
        <svg width="26" height="26" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="47" fill="#FEF5E4" />
          <circle cx="50" cy="50" r="47" fill="none" stroke="#E8BE50" strokeWidth="2" />
          <defs>
            <linearGradient id="nb_gc" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAD860" />
              <stop offset="100%" stopColor="#C4760C" />
            </linearGradient>
          </defs>
          <line x1="50" y1="84" x2="50" y2="38" stroke="#5A9820" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M50 55 C44 48 34 42 20 33" stroke="#5A9820" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M50 55 C56 48 66 42 80 33" stroke="#5A9820" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <ellipse cx="50" cy="28" rx="7" ry="12" fill="url(#nb_gc)" />
          <g transform="rotate(-20 41 37)"><ellipse cx="41" cy="37" rx="6" ry="11" fill="url(#nb_gc)" /></g>
          <g transform="rotate(20 59 37)"><ellipse cx="59" cy="37" rx="6" ry="11" fill="url(#nb_gc)" /></g>
          <g transform="rotate(-40 17 24)"><ellipse cx="17" cy="24" rx="5.5" ry="10" fill="url(#nb_gc)" /></g>
          <g transform="rotate(40 83 24)"><ellipse cx="83" cy="24" rx="5.5" ry="10" fill="url(#nb_gc)" /></g>
        </svg>
        <span style={{ color: '#1C1208', fontWeight: '800', fontSize: '17px', letterSpacing: '-0.3px' }}>
          {config.name}
        </span>
      </div>

      {/* Navigation tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '100%' }}>
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path
          const isCart = tab.path === '/cart'
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              style={{
                background: 'transparent',
                border: 'none',
                borderBottom: isActive ? '2px solid #C8791E' : '2px solid transparent',
                color: isActive ? '#1C1208' : '#9C8A6A',
                fontSize: '14px',
                fontWeight: isActive ? '700' : '500',
                padding: '0 14px',
                height: '100%',
                cursor: 'pointer',
                transition: 'color 0.15s, border-color 0.15s',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              {tab.label}
              {isCart && cartCount > 0 && (
                <span style={{
                  background: '#C8791E',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: '700',
                  borderRadius: '999px',
                  padding: '1px 6px',
                  lineHeight: '16px',
                  minWidth: '16px',
                  textAlign: 'center',
                }}>
                  {cartCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        style={{
          background: 'transparent',
          border: '1px solid #E4D8C4',
          borderRadius: '10px',
          color: '#5C4A2A',
          fontSize: '13px',
          fontWeight: '600',
          padding: '8px 16px',
          cursor: 'pointer',
          transition: 'border-color 0.15s, color 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#C8791E'; e.currentTarget.style.color = '#C8791E' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = '#E4D8C4'; e.currentTarget.style.color = '#5C4A2A' }}
      >
        Logout
      </button>
    </nav>
  )
}
