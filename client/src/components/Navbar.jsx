import { useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()

  return (
    <nav className="dt-nav">
      <div className="dt-brand" onClick={() => navigate('/')}>
        <div>
          <span className="dt-brand-title">Cortina</span>
          <span className="dt-brand-subtitle">Ticketing cultural</span>
        </div>
      </div>

      <div className="dt-nav-actions">
        <button className="dt-text-button" onClick={() => navigate('/')}>
          Acasa
        </button>
        <button className="dt-outline-button" onClick={() => navigate('/demo')}>
          Demo public
        </button>
        <button className="dt-solid-button" onClick={() => navigate('/login')}>
          Portal institutie
        </button>
      </div>
    </nav>
  )
}

export default Navbar
