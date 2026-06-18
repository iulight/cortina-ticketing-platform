import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API, { assetUrl } from '../api'
import Navbar from '../components/Navbar'
import { slugify } from '../utils/slug'

const CONFIGURED_THEATER_ID = import.meta.env.VITE_THEATER_ID
const DEMO_THEATER_SLUG = 'teatrul-national-chisinau'

function TheaterPage({ demoMode = false }) {
  const [events, setEvents] = useState([])
  const [theater, setTheater] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { slug } = useParams()

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true)
      try {
        let selectedTheater = null

        if (demoMode) {
          const theaterRes = await API.get(`/theaters/slug/${DEMO_THEATER_SLUG}`)
          selectedTheater = theaterRes.data
        } else if (slug) {
          const theaterRes = await API.get(`/theaters/slug/${slug}`)
          selectedTheater = theaterRes.data
        } else if (CONFIGURED_THEATER_ID) {
          const theaterRes = await API.get(`/theaters/${CONFIGURED_THEATER_ID}`)
          selectedTheater = theaterRes.data
        } else {
          const theaters = await API.get('/theaters')
          selectedTheater = theaters.data[0] || null
        }

        if (!selectedTheater?.id) {
          setEvents([])
          setTheater(null)
          return
        }

        const res = await API.get(`/events/theater/${selectedTheater.id}`)
        setTheater(selectedTheater)
        setEvents(res.data.filter(event => event.status === 'live'))
      } catch (err) {
        console.error(err)
        setEvents([])
        setTheater(null)
      } finally {
        setLoading(false)
      }
    }

    loadEvents()
  }, [slug, demoMode])

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('ro-RO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit',
    })

  const getStartingPrice = (event) => {
    if (!event.prices?.length) return 'de la 150 MDL'

    const prices = event.prices.map(price => Number(price.price))
    const minPrice = Math.min(...prices)
    const currency = event.prices[0]?.currency || 'MDL'

    return `de la ${minPrice} ${currency}`
  }

  const featuredEvent = events[0]
  const eventPath = (event) => {
    const eventSlug = slugify(event.title) || event.id
    if (demoMode) return `/demo/${eventSlug}`
    return slug ? `/${slug}/${eventSlug}` : `/event/${event.id}`
  }

  return (
    <div className="dt-shell dt-public-shell">
      <Navbar />

      <section className="dt-hero">
        <div className="dt-hero-grid">
          <div>
            <p className="dt-kicker">{theater?.name || 'Program cultural'}</p>
            <h1 className="dt-hero-title">Program de spectacole.</h1>
            <div className="dt-hero-actions">
              <button className="dt-primary-action" onClick={() => document.getElementById('program')?.scrollIntoView({ behavior: 'smooth' })}>
                Vezi programul
              </button>
              <button className="dt-secondary-action" onClick={() => navigate('/')}>
                Cortina
              </button>
            </div>
          </div>

          {featuredEvent && (
            <button className="dt-feature" onClick={() => navigate(eventPath(featuredEvent))}>
              {featuredEvent.posterUrl && (
                <img src={assetUrl(featuredEvent.posterUrl)} alt={featuredEvent.title} />
              )}
              <div className="dt-feature-body">
                <p className="dt-kicker">Urmatorul eveniment</p>
                <h2 className="dt-feature-title">{featuredEvent.title}</h2>
                <p className="dt-feature-meta">
                  {formatDate(featuredEvent.eventDate)} | {formatTime(featuredEvent.eventDate)}
                </p>
                <div className="dt-feature-footer">
                  <span>{getStartingPrice(featuredEvent)}</span>
                  <span>Alege locuri</span>
                </div>
              </div>
            </button>
          )}
        </div>
      </section>

      <section id="program" className="dt-band">
        <div className="dt-section-head">
          <div>
            <p className="dt-kicker">Bilete</p>
            <h2 className="dt-section-title">Alege spectacolul.</h2>
          </div>
          <p className="dt-count">{events.length} {events.length === 1 ? 'eveniment' : 'evenimente'}</p>
        </div>

        {loading ? (
          <div className="dt-empty">Se incarca programul...</div>
        ) : events.length === 0 ? (
          <div className="dt-empty">Programul nu este disponibil momentan.</div>
        ) : (
          <div className="dt-program-list">
            {events.map(event => (
              <button key={event.id} className="dt-event-row" onClick={() => navigate(eventPath(event))}>
                <span className="dt-event-date">
                  {formatDate(event.eventDate)}<br />{formatTime(event.eventDate)}
                </span>
                <span className="dt-event-title">{event.title}</span>
                <span className="dt-event-price">{getStartingPrice(event)}</span>
                <span className="dt-event-link">Alege locuri</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <footer className="dt-footer dt-public-footer">
        <div className="dt-footer-inner">
          <span>{theater?.name || 'Teatrul National Chisinau'}</span>
          <span>Bilete digitale prin Cortina</span>
        </div>
      </footer>
    </div>
  )
}

export default TheaterPage
