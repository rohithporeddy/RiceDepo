import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useCart } from '../context/CartContext'
import config from '../config'

const FIELDS = [
  { name: 'purchaser_name',   label: 'Purchaser Name',      placeholder: 'Full name of the person ordering', required: true  },
  { name: 'org_name',         label: 'Organisation Name',    placeholder: 'Company / institution name',       required: false },
  { name: 'building_name',    label: 'Building / Site Name', placeholder: 'e.g. Block A, Tower 2',            required: true  },
  { name: 'delivery_address', label: 'Delivery Address',     placeholder: 'Street, area, city, pincode',      required: true  },
  { name: 'purpose',          label: 'Purpose of Usage',     placeholder: 'e.g. Industrial, Lab, Domestic',   required: true  },
]

const EMPTY_FORM = Object.fromEntries(FIELDS.map(f => [f.name, '']))

export default function OrderModal({ total, onClose, onSuccess }) {
  const { cartItems, clearCart } = useCart()
  const [form, setForm]               = useState(EMPTY_FORM)
  const [errors, setErrors]           = useState({})
  const [loading, setLoading]         = useState(false)
  const [serverError, setServerError] = useState(null)

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }))
  }

  function validate() {
    const newErrors = {}
    FIELDS.forEach(f => {
      if (f.required && !form[f.name].trim()) newErrors[f.name] = `${f.label} is required`
    })
    return newErrors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }

    setLoading(true)
    setServerError(null)

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        total_amount:     parseFloat(total.toFixed(2)),
        status:           'placed',
        delivery_address: form.delivery_address.trim(),
        building_name:    form.building_name.trim(),
        org_name:         form.org_name.trim() || null,
        purpose:          form.purpose.trim(),
        purchaser_name:   form.purchaser_name.trim(),
        phone:            user.phone,
      })
      .select()
      .single()

    if (orderError) { setServerError(orderError.message); setLoading(false); return }

    const orderItems = cartItems.map(item => ({
      order_id:   order.id,
      product_id: item.product.id,
      litres:     item.litres,
      price:      parseFloat((item.product.price_per_litre * item.litres).toFixed(2)),
    }))

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
    if (itemsError) { setServerError(itemsError.message); setLoading(false); return }

    clearCart()
    setLoading(false)
    onSuccess(order)
  }

  const inputStyle = (hasError) => ({
    width: '100%',
    background: '#FEFCF8',
    border: `1px solid ${hasError ? 'rgba(204,68,51,0.5)' : '#E4D8C4'}`,
    borderRadius: '10px',
    color: '#1C1208',
    fontSize: '14px',
    padding: '11px 14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  })

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(28,18,8,0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 100, padding: '16px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#FFFFFF',
          border: '1px solid #E4D8C4',
          borderRadius: '24px',
          padding: '32px',
          width: '100%',
          maxWidth: '500px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 8px 40px rgba(28,18,8,0.16)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h2 style={{ color: '#1C1208', fontSize: '20px', fontWeight: '800', margin: '0 0 4px' }}>
              Delivery Details
            </h2>
            <p style={{ color: '#9C8A6A', fontSize: '13px', margin: 0 }}>
              Order total:{' '}
              <span style={{ color: '#C8791E', fontWeight: '700' }}>{config.currency}{total.toFixed(2)}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent', border: 'none',
              color: '#9C8A6A', fontSize: '24px', cursor: 'pointer',
              lineHeight: 1, padding: '0 4px',
            }}
          >
            ×
          </button>
        </div>

        {/* Server error */}
        {serverError && (
          <div style={{
            background: 'rgba(204,68,51,0.07)',
            border: '1px solid rgba(204,68,51,0.25)',
            borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
          }}>
            <p style={{ color: '#CC4433', fontSize: '13px', margin: 0 }}>{serverError}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {FIELDS.map(field => (
            <div key={field.name}>
              <label style={{
                display: 'block', color: '#9C8A6A', fontSize: '12px',
                textTransform: 'uppercase', letterSpacing: '0.8px',
                marginBottom: '6px', fontWeight: '600',
              }}>
                {field.label}{field.required && <span style={{ color: '#CC4433' }}> *</span>}
              </label>
              <input
                type="text"
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="phone-input"
                style={inputStyle(!!errors[field.name])}
                onFocus={e => !errors[field.name] && (e.target.style.borderColor = '#C8791E')}
                onBlur={e => !errors[field.name] && (e.target.style.borderColor = '#E4D8C4')}
              />
              {errors[field.name] && (
                <p style={{ color: '#CC4433', fontSize: '12px', margin: '5px 0 0' }}>
                  {errors[field.name]}
                </p>
              )}
            </div>
          ))}

          <div style={{ width: '100%', height: '1px', background: '#E4D8C4', margin: '4px 0' }} />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '15px',
              background: loading
                ? '#D4922A'
                : 'linear-gradient(135deg, #D4872A 0%, #B06018 100%)',
              border: 'none', borderRadius: '12px',
              color: '#ffffff', fontSize: '14px', fontWeight: '700',
              letterSpacing: '0.5px',
              cursor: loading ? 'default' : 'pointer',
              opacity: loading ? 0.8 : 1,
              transition: 'opacity 0.2s',
              boxShadow: loading ? 'none' : '0 4px 14px rgba(176,96,24,0.35)',
            }}
          >
            {loading ? 'Placing Order…' : 'Confirm Order'}
          </button>
        </form>

      </div>
    </div>
  )
}
