import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const inputStyle = {
  width: '100%',
  background: '#FEFCF8',
  border: '1px solid #E4D8C4',
  borderRadius: '12px',
  color: '#1C1208',
  fontSize: '14px',
  padding: '13px 16px',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
}

const labelStyle = {
  color: '#9C8A6A',
  fontSize: '12px',
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  marginBottom: '8px',
  display: 'block',
}

export default function Profile() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const [name, setName]       = useState(user.name || '')
  const [orgName, setOrgName] = useState(user.org_name || '')
  const [email, setEmail]     = useState(user.email || '')
  const [saved, setSaved]     = useState(false)
  const [error, setError]     = useState('')

  function handleSave() {
    if (!name.trim()) { setError('Name is required.'); return }
    const updated = { ...user, name: name.trim(), org_name: orgName.trim(), email: email.trim() }
    localStorage.setItem('user', JSON.stringify(updated))
    setSaved(true)
    setError('')
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F7F3EC' }}>
      <Navbar />

      <main style={{ maxWidth: '540px', margin: '0 auto', padding: '48px 24px' }}>

        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ color: '#1C1208', fontSize: '28px', fontWeight: '900', letterSpacing: '-0.5px', margin: '0 0 6px' }}>
            Profile
          </h1>
          <p style={{ color: '#9C8A6A', fontSize: '14px', margin: 0 }}>
            Update your details. These are used across the app.
          </p>
        </div>

        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E4D8C4',
          borderRadius: '20px',
          padding: '32px',
          boxShadow: '0 2px 12px rgba(28,18,8,0.07)',
        }}>

          {/* Phone — read only */}
          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Phone Number</label>
            <div style={{
              ...inputStyle,
              color: '#9C8A6A',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'default',
              background: '#F8F4EE',
            }}>
              <span style={{ color: '#BCA882' }}>+91</span>
              <span>{user.phone}</span>
              <span style={{
                marginLeft: 'auto',
                background: 'rgba(200,121,30,0.10)',
                border: '1px solid rgba(200,121,30,0.25)',
                color: '#A06018',
                fontSize: '10px', fontWeight: '700',
                textTransform: 'uppercase', letterSpacing: '1px',
                padding: '3px 10px', borderRadius: '999px',
              }}>
                {user.role}
              </span>
            </div>
            <p style={{ color: '#BCA882', fontSize: '11px', margin: '6px 0 0 4px' }}>
              Phone number cannot be changed.
            </p>
          </div>

          {/* Name */}
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Full Name *</label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError('') }}
              placeholder="e.g. Priya Sharma"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#C8791E'}
              onBlur={e => e.target.style.borderColor = '#E4D8C4'}
            />
          </div>

          {/* Organisation */}
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Organisation</label>
            <input
              type="text"
              value={orgName}
              onChange={e => setOrgName(e.target.value)}
              placeholder="e.g. Acme Pvt Ltd"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#C8791E'}
              onBlur={e => e.target.style.borderColor = '#E4D8C4'}
            />
          </div>

          {/* Email */}
          <div style={{ marginBottom: '28px' }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="e.g. priya@example.com"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#C8791E'}
              onBlur={e => e.target.style.borderColor = '#E4D8C4'}
            />
          </div>

          {error && (
            <p style={{ color: '#CC4433', fontSize: '13px', marginBottom: '16px' }}>{error}</p>
          )}

          <button
            onClick={handleSave}
            style={{
              width: '100%',
              padding: '14px',
              background: saved
                ? 'rgba(42,122,68,0.12)'
                : 'linear-gradient(135deg, #D4872A, #B06018)',
              border: saved ? '1px solid rgba(42,122,68,0.35)' : 'none',
              borderRadius: '12px',
              color: saved ? '#1A6030' : '#ffffff',
              fontSize: '14px', fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: saved ? 'none' : '0 3px 10px rgba(176,96,24,0.28)',
            }}
          >
            {saved ? '✓ Saved' : 'Save Changes'}
          </button>
        </div>

      </main>
    </div>
  )
}
