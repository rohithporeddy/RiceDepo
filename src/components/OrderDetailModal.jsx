import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import StatusBadge from './StatusBadge'
import config from '../config'

const STATUSES = ['placed', 'confirmed', 'delivered', 'cancelled']

export default function OrderDetailModal({ order, onClose, onStatusChange }) {
  const [items, setItems]     = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus]   = useState(order.status)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)

  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin'

  useEffect(() => {
    async function fetchItems() {
      setLoading(true)
      const { data } = await supabase
        .from('order_items')
        .select('*, products(name, price_per_litre)')
        .eq('order_id', order.id)
      setItems(data || [])
      setLoading(false)
    }
    fetchItems()
  }, [order.id])

  async function handleSaveStatus() {
    setSaving(true)
    const { error } = await supabase.from('orders').update({ status }).eq('id', order.id)
    setSaving(false)
    if (!error) {
      setSaved(true)
      onStatusChange(order.id, status)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  const statusChanged = status !== order.status

  const INFO = [
    { label: 'Purchaser',    value: order.purchaser_name },
    { label: 'Phone',        value: order.phone },
    { label: 'Organisation', value: order.org_name || '—' },
    { label: 'Building',     value: order.building_name },
    { label: 'Address',      value: order.delivery_address },
    { label: 'Purpose',      value: order.purpose },
    { label: 'Ordered on',   value: new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) },
    { label: 'Order Total',  value: `${config.currency}${parseFloat(order.total_amount).toFixed(2)}` },
  ]

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(28,18,8,0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 200, padding: '16px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#FFFFFF',
          border: '1px solid #E4D8C4',
          borderRadius: '24px',
          padding: '32px',
          width: '100%', maxWidth: '560px',
          maxHeight: '90vh', overflowY: 'auto',
          boxShadow: '0 8px 40px rgba(28,18,8,0.16)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h2 style={{ color: '#1C1208', fontSize: '20px', fontWeight: '800', margin: '0 0 6px' }}>
              Order Details
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: '#C8791E', fontSize: '13px', fontFamily: 'monospace', fontWeight: '700' }}>
                #{order.id.slice(0, 8).toUpperCase()}
              </span>
              <StatusBadge status={order.status} />
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#9C8A6A', fontSize: '24px', cursor: 'pointer', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        {/* Delivery info grid */}
        <div style={{
          background: '#FDF9F3',
          border: '1px solid #EDE5D4',
          borderRadius: '14px', padding: '20px',
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px',
          marginBottom: '24px',
        }}>
          {INFO.map(row => (
            <div key={row.label} style={{ gridColumn: row.label === 'Address' ? 'span 2' : 'span 1' }}>
              <p style={{ color: '#9C8A6A', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 4px', fontWeight: '600' }}>
                {row.label}
              </p>
              <p style={{ color: '#1C1208', fontSize: '13px', fontWeight: '600', margin: 0, lineHeight: '1.4' }}>
                {row.value}
              </p>
            </div>
          ))}
        </div>

        {/* Order items */}
        <p style={{ color: '#9C8A6A', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 10px', fontWeight: '700' }}>
          Items Ordered
        </p>
        {loading ? (
          <div style={{ background: '#FDF9F3', border: '1px solid #EDE5D4', borderRadius: '10px', padding: '20px', textAlign: 'center' }}>
            <p style={{ color: '#9C8A6A', fontSize: '13px', margin: 0 }}>Loading items…</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
            {items.map(item => (
              <div
                key={item.id}
                style={{
                  background: '#FDF9F3',
                  border: '1px solid #EDE5D4',
                  borderRadius: '10px', padding: '12px 16px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}
              >
                <div>
                  <p style={{ color: '#1C1208', fontSize: '14px', fontWeight: '600', margin: '0 0 2px' }}>
                    {item.products?.name || 'Unknown Product'}
                  </p>
                  <p style={{ color: '#9C8A6A', fontSize: '12px', margin: 0 }}>
                    {item.litres} {config.unit.abbr} × {config.currency}{item.products?.price_per_litre}/{config.unit.abbr}
                  </p>
                </div>
                <span style={{ color: '#6038A0', fontWeight: '800', fontSize: '15px' }}>
                  {config.currency}{parseFloat(item.price).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Status change — admin only */}
        {isAdmin && (
          <div style={{ borderTop: '1px solid #E4D8C4', paddingTop: '20px' }}>
            <p style={{ color: '#9C8A6A', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 10px', fontWeight: '700' }}>
              Update Status
            </p>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <select
                value={status}
                onChange={e => { setStatus(e.target.value); setSaved(false) }}
                style={{
                  width: '100%',
                  background: '#FEFCF8',
                  border: '1px solid #E4D8C4',
                  borderRadius: '10px', color: '#1C1208', fontSize: '14px',
                  padding: '10px 14px', outline: 'none', cursor: 'pointer',
                }}
              >
                {STATUSES.map(s => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
              <button
                onClick={handleSaveStatus}
                disabled={!statusChanged || saving}
                style={{
                  padding: '10px 22px', flexShrink: 0,
                  background: saved
                    ? 'linear-gradient(135deg, #2A7A44, #1A5E30)'
                    : statusChanged
                    ? 'linear-gradient(135deg, #D4872A, #B06018)'
                    : '#F0E8DC',
                  border: 'none', borderRadius: '10px',
                  color: statusChanged || saved ? '#fff' : '#BCA882',
                  fontSize: '13px', fontWeight: '700',
                  cursor: statusChanged && !saving ? 'pointer' : 'default',
                  transition: 'all 0.2s', whiteSpace: 'nowrap',
                  boxShadow: (statusChanged && !saved) ? '0 3px 10px rgba(176,96,24,0.3)' : 'none',
                }}
              >
                {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
