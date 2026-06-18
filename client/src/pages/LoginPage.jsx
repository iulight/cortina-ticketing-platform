import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../api'

const DEMO_PUBLIC_PATH = '/demo'

function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await API.post('/auth/login', form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('theaterId', res.data.theaterId)
      localStorage.setItem('theaterSlug', res.data.theater?.slug || '')
      localStorage.setItem('adminEmail', form.email)
      navigate('/admin')
    } catch {
      setError('Email sau parola incorecta.')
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
          <button className="dt-auth-back" onClick={() => navigate(DEMO_PUBLIC_PATH)}>
            Demo public
          </button>
        </div>

        <h1>Autentificare</h1>
        <p className="dt-auth-copy">
          Acces pentru administrarea institutiei.
        </p>

        {error && <div className="dt-auth-error">{error}</div>}

        <input
          className="dt-auth-input"
          type="email"
          placeholder="Email administrator"
          value={form.email}
          onChange={event => setForm({ ...form, email: event.target.value })}
        />
        <input
          className="dt-auth-input"
          type="password"
          placeholder="Parola"
          value={form.password}
          onChange={event => setForm({ ...form, password: event.target.value })}
          onKeyDown={event => event.key === 'Enter' && handleLogin()}
        />

        <button
          className="dt-auth-submit"
          onClick={handleLogin}
          disabled={loading || !form.email || !form.password}
        >
          {loading ? 'Se conecteaza...' : 'Intra in portal'}
        </button>

        <div className="dt-auth-switch">
          <span>Nu ai cont?</span>
          <button onClick={() => navigate('/register')}>Inregistreaza institutia</button>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
