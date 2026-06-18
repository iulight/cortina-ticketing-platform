import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../api'

const DEMO_PUBLIC_PATH = '/demo'

function RegisterPage() {
  const [form, setForm] = useState({
    theaterName: '',
    email: '',
    password: '',
    websiteUrl: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const updateField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const handleRegister = async () => {
    setLoading(true)
    setError('')

    try {
      const payload = {
        theaterName: form.theaterName,
        email: form.email,
        password: form.password,
        websiteUrl: form.websiteUrl || undefined,
      }
      const res = await API.post('/auth/register', payload)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('theaterId', res.data.theaterId)
      localStorage.setItem('theaterSlug', res.data.theater?.slug || '')
      localStorage.setItem('adminEmail', form.email)
      navigate('/admin')
    } catch (err) {
      setError(err.response?.data?.message || 'Nu am putut crea contul institutiei.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dt-auth-screen">
      <div className="dt-auth-art" aria-hidden="true">
        <img src="/auth/1.jpg" alt="" />
        <img src="/auth/2.jpg" alt="" />
        <img src="/auth/3.jpg" alt="" />
      </div>

      <div className="dt-auth-panel">
        <div className="dt-auth-top">
          <button className="dt-auth-back" onClick={() => navigate('/')}>
            Inapoi
          </button>
          <button className="dt-auth-back" onClick={() => navigate('/login')}>
            Autentificare
          </button>
          <button className="dt-auth-back" onClick={() => navigate(DEMO_PUBLIC_PATH)}>
            Demo public
          </button>
        </div>

        <h1>Creeaza portalul</h1>
        <p className="dt-auth-copy">
          Inregistreaza institutia si continua configurarea in portal.
        </p>

        {error && <div className="dt-auth-error">{error}</div>}

        <input
          className="dt-auth-input"
          placeholder="Numele institutiei"
          value={form.theaterName}
          onChange={e => updateField('theaterName', e.target.value)}
        />
        <input
          className="dt-auth-input"
          type="email"
          placeholder="Email administrator"
          value={form.email}
          onChange={e => updateField('email', e.target.value)}
        />
        <input
          className="dt-auth-input"
          type="password"
          placeholder="Parola"
          value={form.password}
          onChange={e => updateField('password', e.target.value)}
        />
        <input
          className="dt-auth-input"
          placeholder="Website institutie (optional)"
          value={form.websiteUrl}
          onChange={e => updateField('websiteUrl', e.target.value)}
        />

        <button
          className="dt-auth-submit"
          onClick={handleRegister}
          disabled={loading || !form.theaterName || !form.email || form.password.length < 8}
        >
          {loading ? 'Se creeaza...' : 'Creeaza contul'}
        </button>

        <div className="dt-auth-switch">
          <span>Ai deja cont?</span>
          <button onClick={() => navigate('/login')}>Autentifica-te</button>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
