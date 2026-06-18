import { useEffect, useState } from 'react'
import API, { assetUrl } from '../api'

function IframeEventPage({ eventId }) {
  const [event, setEvent] = useState(null)
  const [seats, setSeats] = useState([])
  const [occupiedSeatIds, setOccupiedSeatIds] = useState([])
  const [selected, setSelected] = useState(null)
  const [preview, setPreview] = useState(null)
  const [form, setForm] = useState({ buyerName: '', buyerEmail: '', buyerPhone: '' })
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    if (!eventId) {
      setLoadError('Lipseste ID-ul evenimentului.')
      return undefined
    }

    setLoadError('')
    API.get(`/events/${eventId}`)
      .then(res => {
        if (cancelled) return
        if (!res.data) {
          setLoadError('Evenimentul nu a fost gasit.')
          return
        }
        setEvent(res.data)
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Evenimentul nu poate fi incarcat momentan.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [eventId])

  useEffect(() => {
    if (event?.hallId) {
      API.get(`/halls/${event.hallId}/seats`)
        .then(res => setSeats(res.data))
        .catch(() => setLoadError('Locurile nu pot fi incarcate momentan.'))
    }
    if (event?.id) {
      API.get(`/bookings/event/${event.id}`)
        .then(res => {
          const occupied = res.data
            .filter(booking => ['paid', 'pending'].includes(booking.status))
            .map(booking => booking.seatId)
          setOccupiedSeatIds(occupied)
        })
        .catch(() => setLoadError('Rezervarile nu pot fi incarcate momentan.'))
    }
  }, [event])

  const selectedSeat = seats.find(seat => seat.id === selected)

  const handleBook = async () => {
    if (!selectedSeat) return
    setLoading(true)
    setError('')
    try {
      const bookingRes = await API.post('/bookings', {
        eventId,
        buyerName: form.buyerName,
        buyerEmail: form.buyerEmail,
        buyerPhone: form.buyerPhone,
        seatId: selectedSeat.id,
      })
      const confirmRes = await API.patch(`/bookings/${bookingRes.data.id}/confirm`)
      setOccupiedSeatIds(prev => [...prev, selectedSeat.id])
      setTicket(confirmRes.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Eroare la rezervare')
    }
    setLoading(false)
  }

  const rows = [...new Set(seats.map(seat => seat.rowLabel))].sort()
  const selectedPriceCategory = event?.prices?.find(price => price.zone === selectedSeat?.zone)
  const selectedPrice = selectedPriceCategory ? Number(selectedPriceCategory.price) : 150
  const selectedCurrency = selectedPriceCategory?.currency || 'MDL'

  const eventDate = event
    ? new Date(event.eventDate).toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : ''
  const eventTime = event
    ? new Date(event.eventDate).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
    : ''

  if (!event) {
    return (
      <div className="dt-iframe-shell">
        <div className="dt-iframe-loading">
          {loadError || 'Se incarca evenimentul...'}
        </div>
      </div>
    )
  }

  if (ticket) {
    return (
      <div className="dt-iframe-shell">
        <div className="dt-iframe-confirmation">
          <div className="dt-iframe-ok">OK</div>
          <h2>Bilet confirmat</h2>
          <p>Multumim, {ticket.booking.buyerName}. Prezinta codul QR la intrare.</p>
          <img src={ticket.qrImage} alt="QR Code" />
        </div>
      </div>
    )
  }

  return (
    <div className="dt-iframe-shell">
      <div className="dt-iframe-frame">
        <header className="dt-iframe-hero">
          <div>
            <p className="dt-iframe-kicker">Spectacol</p>
            <h1>{event.title}</h1>
            <p className="dt-iframe-date">{eventDate} / {eventTime}</p>
          </div>
          {event.posterUrl && (
            <img src={assetUrl(event.posterUrl)} alt={event.title} />
          )}
        </header>

        <div className="dt-iframe-layout">
          <section className="dt-iframe-seat-section">
            <p className="dt-iframe-kicker">Alege locul</p>
            <div className="dt-iframe-seat-map">
              <div className="dt-iframe-seat-inner">
                <div className="dt-iframe-stage-wrap">
                  <div className="dt-iframe-stage" />
                  <span>Scena</span>
                </div>

                {rows.map(row => (
                  <div key={row} className="dt-iframe-seat-row">
                    <span>{row}</span>
                    {seats.filter(seat => seat.rowLabel === row).map(seat => (
                      <button
                        key={seat.id}
                        onClick={() => {
                          if (occupiedSeatIds.includes(seat.id)) return
                          setSelected(seat.id)
                          setPreview(seat.previewUrl ? assetUrl(seat.previewUrl) : null)
                        }}
                        className={[
                          'dt-iframe-seat',
                          selected === seat.id ? 'selected' : '',
                          seat.zone === 'VIP' ? 'vip' : '',
                          occupiedSeatIds.includes(seat.id) ? 'occupied' : '',
                        ].filter(Boolean).join(' ')}
                        disabled={occupiedSeatIds.includes(seat.id)}
                      >
                        {seat.seatNumber}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {preview && (
              <div className="dt-iframe-preview">
                <p className="dt-iframe-kicker">Vedere de la locul selectat</p>
                <img src={preview} alt="Vedere din sala" />
              </div>
            )}
          </section>

          <aside className="dt-iframe-reservation">
            <p className="dt-iframe-kicker">Rezervare</p>
            {selectedSeat ? (
              <>
                <h3>Rand {selectedSeat.rowLabel}, loc {selectedSeat.seatNumber}</h3>
                <p className="dt-iframe-zone">Zona {selectedSeat.zone}</p>
                <p className="dt-iframe-price">{selectedPrice} {selectedCurrency}</p>

                {error && <div className="dt-iframe-error">{error}</div>}

                {[
                  { placeholder: 'Nume complet', key: 'buyerName', type: 'text' },
                  { placeholder: 'Email', key: 'buyerEmail', type: 'email' },
                  { placeholder: 'Telefon optional', key: 'buyerPhone', type: 'tel' },
                ].map(({ placeholder, key, type }) => (
                  <input
                    key={key}
                    type={type}
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    className="dt-iframe-input"
                  />
                ))}
                <button
                  onClick={handleBook}
                  disabled={loading || !form.buyerName || !form.buyerEmail}
                  className="dt-iframe-submit"
                >
                  {loading ? 'Se proceseaza...' : 'Confirma biletul'}
                </button>
              </>
            ) : (
              <p className="dt-iframe-muted">
                Selecteaza un loc pentru a vedea pretul si formularul.
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}

export default IframeEventPage
