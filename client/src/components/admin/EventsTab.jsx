import { useState } from 'react'

function EventsTab({
  events,
  halls,
  allBookings,
  bookings,
  form,
  creating,
  uploadingPoster,
  onChangeForm,
  onPosterUpload,
  onCreateEvent,
  onUpdateEvent,
  onLoadBookings,
  onDeleteEvent,
  assetUrl,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEventId, setEditingEventId] = useState(null)
  const [openMenuId, setOpenMenuId] = useState(null)

  const emptyForm = {
    title: '',
    description: '',
    eventDate: '',
    posterUrl: '',
    hallId: '',
    vipPrice: '250',
    parterPrice: '150',
  }

  const priceForBooking = (event, booking) => {
    const zone = booking.seat?.zone
    const price = event.prices?.find(item => item.zone === zone) || event.prices?.[0]
    return Number(price?.price || 0)
  }

  const eventStats = (event) => {
    const eventBookings = allBookings.filter(booking => booking.eventId === event.id)
    const paid = eventBookings.filter(booking => booking.status === 'paid')
    const capacity = (event.hall?.rows || 0) * (event.hall?.seatsPerRow || 0)
    const revenue = paid.reduce((sum, booking) => sum + priceForBooking(event, booking), 0)
    const progress = capacity ? Math.min(100, Math.round((paid.length / capacity) * 100)) : 0

    return { capacity, paidCount: paid.length, revenue, progress }
  }

  const toDateTimeInput = (value) => {
    if (!value) return ''
    const date = new Date(value)
    const offset = date.getTimezoneOffset()
    const localDate = new Date(date.getTime() - offset * 60000)
    return localDate.toISOString().slice(0, 16)
  }

  const openCreateModal = () => {
    setEditingEventId(null)
    onChangeForm(emptyForm)
    setIsModalOpen(true)
  }

  const openEditModal = (event) => {
    const vipPrice = event.prices?.find(item => item.zone === 'VIP')?.price
    const parterPrice = event.prices?.find(item => item.zone === 'Parter')?.price

    setEditingEventId(event.id)
    setOpenMenuId(null)
    onChangeForm({
      title: event.title || '',
      description: event.description || '',
      eventDate: toDateTimeInput(event.eventDate),
      posterUrl: event.posterUrl || '',
      hallId: event.hallId || '',
      vipPrice: vipPrice ? String(vipPrice) : '250',
      parterPrice: parterPrice ? String(parterPrice) : '150',
    })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingEventId(null)
  }

  const saveEvent = async () => {
    const saved = editingEventId
      ? await onUpdateEvent(editingEventId)
      : await onCreateEvent()
    if (saved) closeModal()
  }

  return (
    <div className="admin-events-page">
      <div className="admin-section-toolbar">
        <div>
          <p className="admin-muted">Gestioneaza evenimentele tale</p>
        </div>
        <button className="admin-new-event-button" onClick={openCreateModal}>
          <span>+</span>
          Eveniment nou
        </button>
      </div>

      {events.length === 0 ? (
        <div className="admin-empty-card">
          <p className="admin-kicker">Niciun eveniment</p>
          <h3>Creeaza primul spectacol.</h3>
          <p className="admin-muted">Evenimentele publicate vor aparea aici ca in lista publica.</p>
          <button className="admin-primary-button" onClick={openCreateModal}>
            Eveniment nou
          </button>
        </div>
      ) : (
        <div className="admin-events-grid">
          {events.map(event => {
            const stats = eventStats(event)
            const eventBookings = bookings[event.id]

            return (
              <article
                key={event.id}
                className="admin-event-card"
                onMouseLeave={() => {
                  if (openMenuId === event.id) setOpenMenuId(null)
                }}
              >
                <div className="admin-event-card-top">
                  <span className={`admin-event-status ${event.status === 'live' ? 'live' : 'draft'}`}>
                    {event.status === 'live' ? 'Live' : 'Draft'}
                  </span>
                  <div className="admin-event-menu-wrap">
                    <button
                      className="admin-event-menu-button"
                      onClick={() => setOpenMenuId(openMenuId === event.id ? null : event.id)}
                      aria-label="Actiuni eveniment"
                    >
                      ...
                    </button>
                    {openMenuId === event.id && (
                      <div className="admin-event-menu">
                        <button onClick={() => {
                          setOpenMenuId(null)
                          window.open(`/event/${event.id}`, '_blank', 'noopener,noreferrer')
                        }}>
                          <i className="fi fi-rr-eye admin-menu-icon" aria-hidden="true" />
                          Vezi
                        </button>
                        <button onClick={() => openEditModal(event)}>
                          <i className="fi fi-rr-pencil admin-menu-icon" aria-hidden="true" />
                          Editeaza
                        </button>
                        <button className="danger" onClick={() => {
                          setOpenMenuId(null)
                          onDeleteEvent(event.id)
                        }}>
                          <i className="fi fi-rr-trash admin-menu-icon" aria-hidden="true" />
                          Sterge
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {event.posterUrl && (
                  <img className="admin-event-thumb" src={assetUrl(event.posterUrl)} alt={event.title} />
                )}

                <h3>{event.title}</h3>
                <div className="admin-event-meta">
                  <span>{new Date(event.eventDate).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span>{event.hall?.name || 'Sala nesetata'}</span>
                </div>

                <div className="admin-event-sales">
                  <div>
                    <span>Bilete vandute</span>
                    <strong>{stats.paidCount} / {stats.capacity || 0}</strong>
                  </div>
                  <div className="admin-event-progress">
                    <i style={{ width: `${stats.progress}%` }} />
                  </div>
                  <b>{stats.revenue.toLocaleString('ro-RO')} MDL</b>
                </div>

                <div className="admin-event-actions secondary">
                  <button onClick={() => onLoadBookings(event.id)}>
                    {eventBookings ? 'Ascunde' : 'Rezervari'}
                  </button>
                  <button onClick={() => window.open(`/iframe?eventId=${event.id}`, '_blank', 'noopener,noreferrer')}>
                    Iframe
                  </button>
                </div>

                {eventBookings && (
                  <div className="admin-event-bookings">
                    <p>Total: {eventBookings.length} rezervari</p>
                    <table className="admin-table compact">
                      <tbody>
                        {eventBookings.map(booking => (
                          <tr key={booking.id}>
                            <td>{booking.buyerName}</td>
                            <td className="muted">{booking.seat?.rowLabel}{booking.seat?.seatNumber}</td>
                            <td className={booking.status === 'paid' ? 'paid' : 'pending'}>{booking.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={closeModal}>
          <div className="admin-modal" onClick={event => event.stopPropagation()}>
            <button className="admin-modal-close" onClick={closeModal} aria-label="Inchide">
              x
            </button>
            <p className="admin-kicker">{editingEventId ? 'Editare eveniment' : 'Eveniment nou'}</p>
            <h2>{editingEventId ? 'Editeaza eveniment' : 'Creeaza eveniment'}</h2>

            <div className="admin-form-grid">
              <input
                className="admin-line-input boxed"
                placeholder="Titlu spectacol"
                value={form.title}
                onChange={event => onChangeForm({ ...form, title: event.target.value })}
              />
              <input
                className="admin-line-input boxed"
                placeholder="Descriere"
                value={form.description}
                onChange={event => onChangeForm({ ...form, description: event.target.value })}
              />
              <input
                className="admin-line-input boxed"
                type="datetime-local"
                value={form.eventDate}
                onChange={event => onChangeForm({ ...form, eventDate: event.target.value })}
              />
              <select
                className="admin-line-input boxed"
                value={form.hallId}
                onChange={event => onChangeForm({ ...form, hallId: event.target.value })}
              >
                <option value="">Selecteaza sala</option>
                {halls.map(hall => <option key={hall.id} value={hall.id}>{hall.name}</option>)}
              </select>
              <label className="admin-upload-button">
                {uploadingPoster ? 'Se incarca posterul...' : 'Incarca poster JPG/PNG/WebP'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingPoster}
                  onChange={event => onPosterUpload(event.target.files?.[0])}
                />
              </label>
              {form.posterUrl && (
                <img className="admin-modal-poster" src={assetUrl(form.posterUrl)} alt="Poster eveniment" />
              )}
              <label>
                Pret VIP (MDL)
                <input
                  className="admin-line-input boxed"
                  type="number"
                  min="0"
                  value={form.vipPrice}
                  onChange={event => onChangeForm({ ...form, vipPrice: event.target.value })}
                />
              </label>
              <label>
                Pret Parter (MDL)
                <input
                  className="admin-line-input boxed"
                  type="number"
                  min="0"
                  value={form.parterPrice}
                  onChange={event => onChangeForm({ ...form, parterPrice: event.target.value })}
                />
              </label>
            </div>

            <button className="admin-primary-button full" onClick={saveEvent} disabled={creating || uploadingPoster}>
              {uploadingPoster
                ? 'Se incarca posterul...'
                : creating
                  ? 'Se salveaza...'
                  : editingEventId
                    ? 'Salveaza modificarile'
                    : 'Creeaza eveniment'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default EventsTab
