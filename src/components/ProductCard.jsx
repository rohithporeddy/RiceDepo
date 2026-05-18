import { useState } from 'react'
import { useCart } from '../context/CartContext'
import config from '../config'

function RiceBagIcon() {
  return (
    <svg width="56" height="60" viewBox="0 0 56 60" fill="none">
      <path d="M6 22 C6 22 3 56 28 56 C53 56 50 22 50 22 Z" fill="#FEF0CC" stroke="#E4C060" strokeWidth="1.2" />
      <path d="M18 22 C18 14 22 10 28 10 C34 10 38 14 38 22" stroke="#D4A030" strokeWidth="2" strokeLinecap="round" fill="none" />
      <ellipse cx="28" cy="9" rx="8" ry="5" fill="#D4A030" />
      <path d="M22 9 C20 5 17 3 19 1 C21 -1 24 4 28 3 C32 4 35 -1 37 1 C39 3 36 5 34 9" fill="#C49020" />
      <line x1="12" y1="32" x2="44" y2="32" stroke="#D4A840" strokeWidth="0.8" opacity="0.6" />
      <line x1="10" y1="40" x2="46" y2="40" stroke="#D4A840" strokeWidth="0.8" opacity="0.6" />
      <line x1="9" y1="48" x2="47" y2="48" stroke="#D4A840" strokeWidth="0.8" opacity="0.6" />
      <ellipse cx="28" cy="40" rx="13" ry="9" fill="white" opacity="0.55" stroke="#D4A840" strokeWidth="0.8" />
    </svg>
  )
}

export default function ProductCard({ product }) {
  const [litres, setLitres] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()

  function handleLitresChange(e) {
    const val = parseFloat(e.target.value)
    setLitres(val < 1 ? 1 : val)
  }

  function handleAddToCart() {
    if (added) return
    addToCart(product, litres)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  const subtotal = (product.price_per_litre * litres).toFixed(2)

  return (
    <div style={{
      background: '#FFFFFF',
      border: `1px solid ${added ? 'rgba(42,122,68,0.35)' : '#E4D8C4'}`,
      borderRadius: '20px',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: added
        ? '0 4px 16px rgba(42,122,68,0.12)'
        : '0 2px 10px rgba(28,18,8,0.07)',
      transition: 'border-color 0.3s, box-shadow 0.3s',
    }}>

      {/* Product image banner */}
      <div style={{
        background: 'linear-gradient(135deg, #FEF5E4 0%, #FDE8C0 100%)',
        padding: '24px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderBottom: '1px solid #F0E4C8',
        minHeight: '100px',
      }}>
        <RiceBagIcon />
      </div>

      {/* Card body */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>

        {/* Product name */}
        <h2 style={{ color: '#1C1208', fontSize: '17px', fontWeight: '800', margin: 0, letterSpacing: '-0.2px' }}>
          {product.name}
        </h2>

        {/* Description */}
        <p style={{ color: '#9C8A6A', fontSize: '13px', margin: 0, lineHeight: '1.5' }}>
          {product.description}
        </p>

        {/* Price */}
        <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: '4px' }}>
          <span style={{ color: '#C8791E', fontSize: '22px', fontWeight: '800' }}>
            {config.currency}{product.price_per_litre}
          </span>
          <span style={{ color: '#BCA882', fontSize: '13px' }}>{config.unit.priceLabel}</span>
        </div>

        {/* Quantity input */}
        <div>
          <label style={{ display: 'block', color: '#9C8A6A', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px', fontWeight: '600' }}>
            {config.unit.label}
          </label>
          <input
            type="number"
            min="1"
            step="0.5"
            value={litres}
            onChange={handleLitresChange}
            className="phone-input"
            style={{
              width: '100%',
              background: '#FEFCF8',
              border: '1px solid #E4D8C4',
              borderRadius: '10px',
              color: '#1C1208',
              fontSize: '15px',
              padding: '10px 14px',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = '#C8791E'}
            onBlur={e => e.target.style.borderColor = '#E4D8C4'}
          />
        </div>

        {/* Total preview */}
        <p style={{ color: '#9C8A6A', fontSize: '13px', margin: 0 }}>
          Total:{' '}
          <span style={{ color: '#6038A0', fontWeight: '700' }}>{config.currency}{subtotal}</span>
        </p>

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          className={added ? 'btn-added' : 'btn-cart'}
          style={{
            width: '100%',
            padding: '13px',
            border: 'none',
            borderRadius: '12px',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: '700',
            letterSpacing: '0.5px',
            cursor: added ? 'default' : 'pointer',
            marginTop: 'auto',
            background: added
              ? 'linear-gradient(135deg, #2A7A44 0%, #1A5E30 100%)'
              : 'linear-gradient(135deg, #D4872A 0%, #B06018 100%)',
            boxShadow: added
              ? '0 3px 10px rgba(42,122,68,0.3)'
              : '0 3px 10px rgba(176,96,24,0.3)',
            transition: 'background 0.3s, box-shadow 0.3s',
          }}
        >
          {added ? '✓ Added to Cart' : 'Add to Cart'}
        </button>
      </div>
    </div>
  )
}
