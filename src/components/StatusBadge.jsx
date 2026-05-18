const STYLES = {
  placed:    { bg: 'rgba(200,121,30,0.10)',  border: 'rgba(200,121,30,0.28)',  color: '#A06018' },
  confirmed: { bg: 'rgba(100,60,160,0.08)',  border: 'rgba(100,60,160,0.22)',  color: '#6038A0' },
  delivered: { bg: 'rgba(42,122,68,0.10)',   border: 'rgba(42,122,68,0.28)',   color: '#1A6030' },
  cancelled: { bg: 'rgba(204,68,51,0.10)',   border: 'rgba(204,68,51,0.28)',   color: '#AA3020' },
}

export default function StatusBadge({ status }) {
  const s = STYLES[status] || STYLES.placed
  return (
    <span style={{
      background: s.bg, border: `1px solid ${s.border}`, color: s.color,
      fontSize: '11px', fontWeight: '700', textTransform: 'uppercase',
      letterSpacing: '1px', padding: '3px 10px', borderRadius: '999px',
      whiteSpace: 'nowrap',
    }}>
      {status}
    </span>
  )
}
