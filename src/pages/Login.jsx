import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GrainLogo from '../components/GrainLogo'
import config from '../config'

export default function Login() {
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function handlePhoneChange(e) {
    const val = e.target.value.replace(/\D/g, '').slice(0, 10)
    setPhone(val)
    if (error) setError('')
  }

  async function handleContinue() {
    if (phone.length < 10) {
      setError('Please enter a valid 10-digit phone number')
      return
    }
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))

    const user = {
      phone,
      role: config.adminPhones.includes(phone) ? 'admin' : 'user',
    }
    localStorage.setItem('user', JSON.stringify(user))
    const redirect = sessionStorage.getItem('login_redirect')
    sessionStorage.removeItem('login_redirect')
    navigate(redirect || '/home')
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 60% 0%, #FEF0D0 0%, #F4EDE0 55%, #EDE5D4 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
    }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>

        {/* Card */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '28px',
          padding: '40px 36px 36px',
          boxShadow: '0 8px 40px rgba(28,18,8,0.12), 0 2px 8px rgba(28,18,8,0.06)',
          border: '1px solid #EDE5D4',
        }}>

          <GrainLogo size={90} />

          {/* Title */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h1 style={{
              color: '#1C1208',
              fontSize: '26px',
              fontWeight: '900',
              letterSpacing: '-0.3px',
              lineHeight: '1.2',
              margin: '0 0 8px',
            }}>
              Welcome to {config.name}
            </h1>
            <p style={{ color: '#9C8A6A', fontSize: '14px', margin: 0 }}>
              {config.tagline}
            </p>
          </div>

          {/* Phone input */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              color: '#5C4A2A',
              fontSize: '12px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '8px',
            }}>
              Phone Number
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#FEFCF8',
              border: `1px solid ${error ? 'rgba(204,68,51,0.5)' : '#E4D8C4'}`,
              borderRadius: '14px',
              padding: '0 16px',
              transition: 'border-color 0.2s',
            }}
              onFocusCapture={e => e.currentTarget.style.borderColor = '#C8791E'}
              onBlurCapture={e => e.currentTarget.style.borderColor = error ? 'rgba(204,68,51,0.5)' : '#E4D8C4'}
            >
              <svg width="16" height="16" fill="none" stroke="#BCA882" strokeWidth="1.5" viewBox="0 0 24 24" style={{ flexShrink: 0, marginRight: '8px' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
              </svg>
              <span style={{ color: '#9C8A6A', fontSize: '14px', marginRight: '6px', userSelect: 'none' }}>+91</span>
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={handlePhoneChange}
                onKeyDown={e => e.key === 'Enter' && handleContinue()}
                placeholder="9876543210"
                className="phone-input"
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#1C1208',
                  fontSize: '15px',
                  padding: '14px 0',
                }}
              />
            </div>
            {error && (
              <p style={{ color: '#CC4433', fontSize: '12px', marginTop: '8px', marginLeft: '4px' }}>
                {error}
              </p>
            )}
          </div>

          {/* Continue button */}
          <button
            onClick={handleContinue}
            disabled={loading}
            style={{
              width: '100%',
              padding: '15px',
              background: loading
                ? '#D4922A'
                : 'linear-gradient(135deg, #D4872A 0%, #B06018 100%)',
              border: 'none',
              borderRadius: '14px',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '700',
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              cursor: loading ? 'default' : 'pointer',
              opacity: loading ? 0.8 : 1,
              transition: 'opacity 0.2s, transform 0.1s',
              boxShadow: loading ? 'none' : '0 4px 14px rgba(176,96,24,0.35)',
            }}
          >
            {loading ? 'Please wait…' : 'Continue →'}
          </button>

        </div>

        {/* Footer brand */}
        <p style={{ textAlign: 'center', color: '#BCA882', fontSize: '12px', margin: '20px 0 0' }}>
          {config.name} · Fresh rice, delivered to you
        </p>

      </div>
    </div>
  )
}
