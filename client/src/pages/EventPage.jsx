import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import API, { assetUrl } from '../api'
import Navbar from '../components/Navbar'
import { slugify } from '../utils/slug'

const getEventAuthor = (title = '') => {
  const key = slugify(title)

  if (key.includes('hamlet')) return 'William Shakespeare'
  if (key.includes('faust')) return 'Johann Wolfgang von Goethe'
  if (key.includes('godot')) return 'Samuel Beckett'
  if (key.includes('romeo')) return 'William Shakespeare'

  return 'Echipa Cortina'
}

function EventPage(props) {
  const { id: routeId, slug, eventSlug } = useParams()
  const eventKey = props.widgetEventId || routeId || eventSlug
  const demoMode = Boolean(props.demoMode)

  const [event, setEvent] = useState(null)
  const [seats, setSeats] = useState([])
  const [occupiedSeatIds, setOccupiedSeatIds] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([])
  const [preview, setPreview] = useState(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [form, setForm] = useState({ buyerName: '', buyerEmail: '', buyerPhone: '' })
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (eventKey) {
      setEvent(null)
      setLoadError('')
      const eventRequest = demoMode && eventSlug
        ? API.get('/theaters/slug/teatrul-national-chisinau').then(async (theaterRes) => {
            const eventsRes = await API.get(`/events/theater/${theaterRes.data.id}`)
            const scopedEvent = eventsRes.data.find(item => (
              slugify(item.title) === eventSlug || item.id === eventSlug
            ))
            return { data: scopedEvent || null }
          })
        : !demoMode && slug && eventSlug
        ? API.get(`/theaters/slug/${slug}`).then(async (theaterRes) => {
            const eventsRes = await API.get(`/events/theater/${theaterRes.data.id}`)
            const scopedEvent = eventsRes.data.find(item => (
              slugify(item.title) === eventSlug || item.id === eventSlug
            ))
            return { data: scopedEvent || null }
          })
        : eventSlug && !props.widgetEventId
          ? API.get(`/events/slug/${eventSlug}`)
          : API.get(`/events/${eventKey}`)

      eventRequest
        .then((res) => {
          if (!res.data) {
            setLoadError('Spectacolul nu a fost gasit.')
            return
          }
          setEvent(res.data)
        })
        .catch(() => setLoadError('Spectacolul nu poate fi incarcat momentan.'))
    }
  }, [eventKey, eventSlug, slug, demoMode, props.widgetEventId])

  useEffect(() => {
    if (event?.hallId) {
      API.get(`/halls/${event.hallId}/seats`).then(res => setSeats(res.data)).catch(err => console.error(err))
    }
    if (event?.id && !demoMode) {
      API.get(`/bookings/event/${event.id}`)
        .then(res => {
          const occupied = res.data
            .filter(booking => ['paid', 'pending'].includes(booking.status))
            .map(booking => booking.seatId)
          setOccupiedSeatIds(occupied)
        })
        .catch(err => console.error(err))
    }
  }, [event, demoMode])

  const getSeatPrice = (seat) => {
    const priceCategory = event?.prices?.find(price => price.zone === seat?.zone)
    return priceCategory ? Number(priceCategory.price) : 150
  }

  const toggleSeat = (seat) => {
    if (!demoMode && occupiedSeatIds.includes(seat.id)) return

    setSelectedSeats(current => (
      current.includes(seat.id)
        ? current.filter(id => id !== seat.id)
        : [...current, seat.id]
    ))
    setPreview(seat.previewUrl ? assetUrl(seat.previewUrl) : null)
    setPreviewOpen(false)
  }

  const handleBook = async () => {
    setLoading(true)
    try {
      if (demoMode) {
        const res = await API.post('/bookings/demo-ticket', {
          eventId: event.id,
          eventTitle: event.title,
          buyerName: form.buyerName,
          seats: selectedSeatObjects.map(({ id, rowLabel, seatNumber, zone }) => ({
            id,
            rowLabel,
            seatNumber,
            zone,
          })),
        })
        setTickets(res.data)
      } else {
        const confirmedTickets = []
        for (const seat of selectedSeatObjects) {
          const bookingRes = await API.post('/bookings', {
            eventId: event.id,
            seatId: seat.id,
            buyerName: form.buyerName,
            buyerEmail: form.buyerEmail,
            buyerPhone: form.buyerPhone,
          })
          const confirmRes = await API.patch(`/bookings/${bookingRes.data.id}/confirm`)
          confirmedTickets.push(confirmRes.data)
        }
        setOccupiedSeatIds(prev => [...prev, ...selectedSeatObjects.map(seat => seat.id)])
        setTickets(confirmedTickets)
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Eroare la rezervare')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('ro-RO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit',
    })

  const rows = [...new Set(seats.map(s => s.rowLabel))].sort()
  const selectedSeatObjects = selectedSeats
    .map(seatId => seats.find(seat => seat.id === seatId))
    .filter(Boolean)
  const selectedTotal = selectedSeatObjects.reduce((sum, seat) => sum + getSeatPrice(seat), 0)
  const selectedCurrency = event?.prices?.[0]?.currency || 'MDL'

  if (!event) {
    return (
      <div className="dt-shell">
        <Navbar />
        <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
          {loadError || 'Se incarca evenimentul...'}
        </div>
      </div>
    )
  }

  const eventSynopsis = event.description || 'O seara de teatru construita pentru publicul care cauta emotie, tensiune si intalnire directa cu scena.'
  const eventAuthor = getEventAuthor(event.title)

  if (tickets.length > 0) {
    const firstTicket = tickets[0]
    return (
      <div className="dt-shell">
        <Navbar />
        <div style={{ maxWidth: '620px', margin: '82px auto', padding: '0 22px', textAlign: 'center' }}>
          <p className="dt-kicker">Bilet confirmat</p>
          <h1 style={{ fontSize: '72px', lineHeight: 0.92, margin: '18px 0 20px' }}>Ne vedem la intrare.</h1>
          <p style={{ color: 'var(--ink-soft)', lineHeight: 1.7, marginBottom: '28px' }}>
            Multumim, {firstTicket.booking.buyerName}. Prezinta codul QR la acces.
          </p>
          <div className="dt-ticket-confirmation">
            {tickets.map(ticket => (
              <div key={ticket.ticket.id} className="dt-ticket-qr">
                <img src={ticket.qrImage} alt="QR Code" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="dt-shell">
      <Navbar />

      <section className="dt-event-hero">
        <div className="dt-event-hero-grid">
          <div>
            <p className="dt-kicker">Spectacol</p>
            <h1 className="dt-event-hero-title">{event.title}</h1>
            <p className="dt-event-description">
              {eventAuthor}
            </p>
            <div className="dt-event-meta-list">
              <span>{formatDate(event.eventDate)}</span>
              <span>Ora {formatTime(event.eventDate)}</span>
              {event.hall?.name && (
                <span>{event.hall.name}</span>
              )}
            </div>
          </div>

          <aside className="dt-event-aside">
            {event.posterUrl && (
              <img className="dt-event-poster" src={assetUrl(event.posterUrl)} alt={event.title} />
            )}
            <div className="dt-event-synopsis">
              <p className="dt-kicker">Despre spectacol</p>
              <p>{eventSynopsis}</p>
            </div>
          </aside>
        </div>
      </section>

      <main className="dt-ticket-layout">
        <section>
          <p className="dt-kicker">Sala</p>
          <h2 className="dt-section-title dt-ticket-heading">Alege locurile.</h2>

          <div className="dt-seat-map">
            <div className="dt-seat-map-inner">
              <div className="dt-seat-stage-block">
                <div className="dt-stage" />
                <span className="dt-stage-label">Scena</span>
              </div>

              {rows.map(row => (
                <div key={row} className="dt-seat-row">
                  <span className="dt-row-label">{row}</span>
                  {seats.filter(s => s.rowLabel === row).map(seat => {
                    const isOccupied = !demoMode && occupiedSeatIds.includes(seat.id)
                    const className = [
                      'dt-seat',
                      seat.zone === 'VIP' ? 'vip' : '',
                      selectedSeats.includes(seat.id) ? 'selected' : '',
                      isOccupied ? 'occupied' : '',
                    ].filter(Boolean).join(' ')

                    return (
                      <button
                        key={seat.id}
                        className={className}
                        onClick={() => toggleSeat(seat)}
                        disabled={isOccupied}
                        title={`Rand ${seat.rowLabel}, loc ${seat.seatNumber}, zona ${seat.zone}`}
                      >
                        {seat.seatNumber}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {preview && (
            <div className="dt-seat-preview">
              <p className="dt-kicker" style={{ marginBottom: '12px' }}>Vedere de la loc</p>
              <button type="button" className="dt-seat-preview-frame" onClick={() => setPreviewOpen(true)}>
                <img className="dt-seat-preview-image" src={preview} alt="Vedere din sala" />
              </button>
            </div>
          )}
        </section>

        <aside className="dt-side-panel">
          <p className="dt-kicker">Rezervare</p>
          {selectedSeatObjects.length > 0 ? (
            <>
              <h3 style={{ fontSize: '38px', lineHeight: 0.95, margin: '18px 0 14px' }}>
                {selectedSeatObjects.length} {selectedSeatObjects.length === 1 ? 'loc selectat' : 'locuri selectate'}
              </h3>
              <div className="dt-selected-list">
                {selectedSeatObjects.map(seat => (
                  <div key={seat.id}>
                    <span>Rand {seat.rowLabel}, loc {seat.seatNumber}</span>
                    <strong>{getSeatPrice(seat)} {selectedCurrency}</strong>
                  </div>
                ))}
              </div>
              <p className="dt-ticket-total">
                {selectedTotal} {selectedCurrency}
              </p>

              {[
                { placeholder: 'Nume complet', key: 'buyerName', type: 'text' },
                { placeholder: 'Email pentru bilet', key: 'buyerEmail', type: 'email' },
                { placeholder: 'Telefon optional', key: 'buyerPhone', type: 'tel' },
              ].map(({ placeholder, key, type }) => (
                <input
                  key={key}
                  className="dt-input"
                  type={type}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                />
              ))}
              <button
                className="dt-primary-action"
                onClick={handleBook}
                disabled={loading || !form.buyerName || !form.buyerEmail}
                style={{ width: '100%', marginTop: '12px', opacity: loading ? 0.65 : 1 }}
              >
                {loading ? 'Se proceseaza' : demoMode ? 'Genereaza biletele' : 'Confirma biletele'}
              </button>
              <p style={{ marginTop: '14px', fontSize: '12px', color: 'var(--muted)', lineHeight: 1.55 }}>
                {demoMode
                  ? 'Plata este simulata pentru demo. Biletul QR se genereaza imediat.'
                  : 'Rezervarea este reala. Biletul QR se trimite pe email dupa confirmare.'}
              </p>
            </>
          ) : (
            <p style={{ marginTop: '18px', color: 'var(--ink-soft)', lineHeight: 1.7, fontSize: '14px' }}>
              Selecteaza un loc din schema salii pentru a vedea pretul si formularul de rezervare.
            </p>
          )}
        </aside>
      </main>

      {previewOpen && preview && (
        <div className="dt-image-viewer" role="dialog" aria-modal="true" aria-label="Vedere de la loc">
          <button type="button" className="dt-image-viewer-backdrop" onClick={() => setPreviewOpen(false)} aria-label="Inchide imaginea" />
          <div className="dt-image-viewer-content">
            <button type="button" className="dt-image-viewer-close" onClick={() => setPreviewOpen(false)}>
              ×
            </button>
            <img src={preview} alt="Vedere din sala" />
          </div>
        </div>
      )}
    </div>
  )
}

export default EventPage
