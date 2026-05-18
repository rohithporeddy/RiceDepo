import { useEffect, useState, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import config from '../config'

// ── helpers ──────────────────────────────────────────────────────────────────

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(0, 0, 0, 0)
  return d
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function groupByDay(orders) {
  const map = {}
  orders.forEach(o => {
    const day = o.created_at.slice(0, 10)
    if (!map[day]) map[day] = { day, revenue: 0, count: 0 }
    map[day].revenue += parseFloat(o.total_amount || 0)
    map[day].count++
  })
  return Object.values(map).sort((a, b) => a.day.localeCompare(b.day))
}

// ── sub-components ────────────────────────────────────────────────────────────

function KPICard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E4D8C4',
      borderRadius: '18px',
      padding: '24px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      boxShadow: '0 2px 10px rgba(28,18,8,0.06)',
    }}>
      <p style={{ color: '#9C8A6A', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.2px', margin: 0, fontWeight: '600' }}>
        {label}
      </p>
      <p style={{ color: accent || '#1C1208', fontSize: '32px', fontWeight: '900', margin: 0, letterSpacing: '-1px', lineHeight: 1 }}>
        {value}
      </p>
      <p style={{ color: '#BCA882', fontSize: '12px', margin: 0 }}>{sub}</p>
    </div>
  )
}

function BarChart({ rows, height = 160 }) {
  if (!rows.length) return <p style={{ color: '#9C8A6A', fontSize: '13px', padding: '20px 0' }}>No data</p>
  const max = Math.max(...rows.map(r => r.value), 1)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: `${height}px`, paddingTop: '8px' }}>
      {rows.map(r => (
        <div key={r.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', height: '100%', minWidth: 0 }}>
          <span style={{ color: '#9C8A6A', fontSize: '10px' }}>{r.value > 0 ? r.display : ''}</span>
          <div style={{
            width: '100%', borderRadius: '4px 4px 0 0',
            height: `${Math.max((r.value / max) * (height - 40), r.value > 0 ? 4 : 0)}px`,
            background: r.color || 'linear-gradient(180deg,#D4872A,#B06018)',
            transition: 'height 0.4s ease',
          }} />
          <span style={{ color: '#BCA882', fontSize: '10px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%', textAlign: 'center' }}>
            {r.label}
          </span>
        </div>
      ))}
    </div>
  )
}

function HBar({ label, value, max, color, display }) {
  const pct = max > 0 ? (value / max) * 100 : 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <span style={{ color: '#5C4A2A', fontSize: '13px', width: '120px', flexShrink: 0, textTransform: 'capitalize', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {label}
      </span>
      <div style={{ flex: 1, background: '#F0E8DC', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '999px', transition: 'width 0.5s ease' }} />
      </div>
      <span style={{ color: '#1C1208', fontSize: '13px', fontWeight: '700', width: '64px', textAlign: 'right', flexShrink: 0 }}>
        {display}
      </span>
    </div>
  )
}

// ── main page ─────────────────────────────────────────────────────────────────

const PRESETS = [
  { label: '7 days',  days: 7  },
  { label: '30 days', days: 30 },
  { label: '90 days', days: 90 },
]

const STATUS_COLORS = {
  placed:    '#C8791E',
  confirmed: '#6038A0',
  delivered: '#2A7A44',
  cancelled: '#CC4433',
}

const inputStyle = {
  background: '#FEFCF8',
  border: '1px solid #E4D8C4',
  borderRadius: '10px',
  color: '#1C1208',
  fontSize: '13px',
  padding: '8px 12px',
  outline: 'none',
  colorScheme: 'light',
}

export default function Analytics() {
  const [orders, setOrders]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [preset, setPreset]     = useState(30)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo]     = useState('')

  useEffect(() => { fetchData() }, [preset, dateFrom, dateTo])

  async function fetchData() {
    setLoading(true)
    const start = dateFrom ? new Date(dateFrom) : daysAgo(preset)
    const end   = dateTo   ? new Date(dateTo + 'T23:59:59') : new Date()

    const { data } = await supabase
      .from('orders')
      .select('id, total_amount, status, created_at, order_items(litres, products(name))')
      .gte('created_at', start.toISOString())
      .lte('created_at', end.toISOString())
      .order('created_at', { ascending: true })

    setOrders(data || [])
    setLoading(false)
  }

  // ── derived stats ─────────────────────────────────────────────────────────

  const stats = useMemo(() => {
    const revenue     = orders.reduce((s, o) => s + parseFloat(o.total_amount || 0), 0)
    const count       = orders.length
    const avgValue    = count > 0 ? revenue / count : 0
    const totalLitres = orders.flatMap(o => o.order_items || []).reduce((s, i) => s + parseFloat(i.litres || 0), 0)

    const byStatus = ['placed', 'confirmed', 'delivered', 'cancelled'].map(st => ({
      label: st, value: orders.filter(o => o.status === st).length,
    }))

    const productMap = {}
    orders.flatMap(o => o.order_items || []).forEach(item => {
      const name = item.products?.name || 'Unknown'
      productMap[name] = (productMap[name] || 0) + parseFloat(item.litres || 0)
    })
    const topProducts = Object.entries(productMap)
      .map(([name, litres]) => ({ name, litres }))
      .sort((a, b) => b.litres - a.litres)
      .slice(0, 5)

    const byDay = groupByDay(orders)

    return { revenue, count, avgValue, totalLitres, byStatus, topProducts, byDay }
  }, [orders])

  const revenueRows = stats.byDay.map(d => ({
    label:   fmtDate(d.day),
    value:   d.revenue,
    display: `${config.currency}${d.revenue.toFixed(0)}`,
    color:   'linear-gradient(180deg,#D4872A,#904C08)',
  }))

  const maxStatus = Math.max(...stats.byStatus.map(s => s.value), 1)
  const maxLitres = Math.max(...stats.topProducts.map(p => p.litres), 1)

  const isPresetActive = (days) => preset === days && !dateFrom

  return (
    <div style={{ minHeight: '100vh', background: '#F7F3EC' }}>
      <Navbar />

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '48px 24px' }}>

        {/* Heading + filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '36px' }}>
          <div>
            <h1 style={{ color: '#1C1208', fontSize: '30px', fontWeight: '900', letterSpacing: '-0.5px', margin: '0 0 6px' }}>
              Analytics
            </h1>
            <p style={{ color: '#9C8A6A', fontSize: '14px', margin: 0 }}>
              {loading ? 'Loading…' : `${stats.count} orders in selected period`}
            </p>
          </div>

          {/* Preset + custom date range */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {PRESETS.map(p => (
              <button
                key={p.days}
                onClick={() => { setPreset(p.days); setDateFrom(''); setDateTo('') }}
                style={{
                  background: isPresetActive(p.days) ? 'rgba(200,121,30,0.10)' : 'transparent',
                  border: `1px solid ${isPresetActive(p.days) ? 'rgba(200,121,30,0.35)' : '#E4D8C4'}`,
                  borderRadius: '8px',
                  color: isPresetActive(p.days) ? '#A06018' : '#9C8A6A',
                  fontSize: '13px', fontWeight: '600', padding: '7px 14px', cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                Last {p.label}
              </button>
            ))}
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={inputStyle} />
            <span style={{ color: '#BCA882', fontSize: '12px' }}>to</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={inputStyle} />
          </div>
        </div>

        {/* KPI cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: '16px', marginBottom: '28px' }}>
          <KPICard label="Total Revenue"             value={loading ? '…' : `${config.currency}${stats.revenue.toFixed(0)}`}             sub="Gross sales"           accent="#6038A0" />
          <KPICard label="Orders"                    value={loading ? '…' : stats.count}                                                   sub="In selected period"    accent="#C8791E" />
          <KPICard label="Avg Order Value"           value={loading ? '…' : `${config.currency}${stats.avgValue.toFixed(0)}`}              sub="Per order"             accent="#A06018" />
          <KPICard label={`Total ${config.unit.label}`} value={loading ? '…' : `${stats.totalLitres.toFixed(1)} ${config.unit.abbr}`}     sub="Across all products"   accent="#2A7A44" />
        </div>

        {/* Charts row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

          {/* Revenue over time */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E4D8C4', borderRadius: '18px', padding: '24px', boxShadow: '0 2px 10px rgba(28,18,8,0.06)' }}>
            <p style={{ color: '#1C1208', fontSize: '15px', fontWeight: '700', margin: '0 0 3px' }}>Revenue Over Time</p>
            <p style={{ color: '#9C8A6A', fontSize: '12px', margin: '0 0 20px' }}>Daily revenue in {config.currency}</p>
            {loading
              ? <div style={{ height: '160px', background: '#F0E8DC', borderRadius: '10px', animation: 'pulse 1.5s infinite' }} />
              : <BarChart rows={revenueRows} height={160} />
            }
          </div>

          {/* Orders by status */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E4D8C4', borderRadius: '18px', padding: '24px', boxShadow: '0 2px 10px rgba(28,18,8,0.06)' }}>
            <p style={{ color: '#1C1208', fontSize: '15px', fontWeight: '700', margin: '0 0 3px' }}>Orders by Status</p>
            <p style={{ color: '#9C8A6A', fontSize: '12px', margin: '0 0 20px' }}>Count per status</p>
            {loading
              ? <div style={{ height: '160px', background: '#F0E8DC', borderRadius: '10px', animation: 'pulse 1.5s infinite' }} />
              : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '8px' }}>
                  {stats.byStatus.map(s => (
                    <HBar key={s.label} label={s.label} value={s.value} max={maxStatus}
                      color={STATUS_COLORS[s.label]} display={String(s.value)} />
                  ))}
                </div>
              )
            }
          </div>
        </div>

        {/* Top products */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E4D8C4', borderRadius: '18px', padding: '24px', boxShadow: '0 2px 10px rgba(28,18,8,0.06)' }}>
          <p style={{ color: '#1C1208', fontSize: '15px', fontWeight: '700', margin: '0 0 3px' }}>
            Top Products by {config.unit.label}
          </p>
          <p style={{ color: '#9C8A6A', fontSize: '12px', margin: '0 0 20px' }}>
            Total {config.unit.label.toLowerCase()} ordered per variety
          </p>
          {loading
            ? <div style={{ height: '120px', background: '#F0E8DC', borderRadius: '10px', animation: 'pulse 1.5s infinite' }} />
            : stats.topProducts.length === 0
              ? <p style={{ color: '#9C8A6A', fontSize: '13px', margin: 0 }}>No data in this period.</p>
              : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {stats.topProducts.map(p => (
                    <HBar key={p.name} label={p.name} value={p.litres} max={maxLitres}
                      color="linear-gradient(90deg,#D4872A,#6038A0)" display={`${p.litres.toFixed(1)} ${config.unit.abbr}`} />
                  ))}
                </div>
              )
          }
        </div>

      </main>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </div>
  )
}
