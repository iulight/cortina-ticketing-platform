import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import AudienceTab from '../components/admin/AudienceTab'
import CampaignsTab from '../components/admin/CampaignsTab'
import DashboardTab from '../components/admin/DashboardTab'
import EventsTab from '../components/admin/EventsTab'
import HallRequestsTab from '../components/admin/HallRequestsTab'
import HallsTab from '../components/admin/HallsTab'
import IntegrationsTab from '../components/admin/IntegrationsTab'
import OrdersTab from '../components/admin/OrdersTab'
import PortalTabs from '../components/admin/PortalTabs'
import SeatsPreviewTab from '../components/admin/SeatsPreviewTab'
import SettingsTab from '../components/admin/SettingsTab'
import API_CLIENT, { assetUrl } from '../api'

const API = API_CLIENT.defaults.baseURL

const ADMIN_ROUTE_TO_TAB = {
  '/admin': 'dashboard',
  '/admin/events': 'events',
  '/admin/orders': 'orders',
  '/admin/settings': 'settings',
  '/admin/venues': 'halls',
  '/admin/audience': 'audience',
}

const ADMIN_PAGE_COPY = {
  dashboard: ['Dashboard', 'Prezentare generala a platformei tale.'],
  events: ['Evenimente', 'Creeaza si gestioneaza spectacolele publicate.'],
  halls: ['Sali si locuri', 'Configureaza layout-ul salilor si imaginile pentru locuri.'],
  orders: ['Comenzi', 'Urmareste rezervarile si biletele vandute.'],
  audience: ['Spectatori', 'Vezi publicul care a cumparat bilete.'],
  settings: ['Setari', 'Configureaza datele institutiei si pagina publica.'],
  integrations: ['Integrari', 'Linkuri publice si widgeturi pentru vanzare.'],
  campaigns: ['Campanii', 'Trimite mesaje catre spectatorii tai.'],
  hallRequests: ['Solicitari sali', 'Discuta configurarea salilor si a hartilor de locuri.'],
  seats: ['Preview locuri', 'Administreaza imaginile asociate locurilor.'],
}

function AdminPage() {
  const [theater, setTheater] = useState(null)
  const [settingsForm, setSettingsForm] = useState({ name: '', email: '', websiteUrl: '' })
  const [events, setEvents] = useState([])
  const [allBookings, setAllBookings] = useState([])
  const [bookings, setBookings] = useState({})
  const [campaigns, setCampaigns] = useState([])
  const [halls, setHalls] = useState([])
  const [form, setForm] = useState({
    title: '',
    description: '',
    eventDate: '',
    posterUrl: '',
    hallId: '',
    vipPrice: '250',
    parterPrice: '150',
  })
  const [creating, setCreating] = useState(false)
  const [uploadingPoster, setUploadingPoster] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedHallId, setSelectedHallId] = useState('')
  const [seats, setSeats] = useState([])
  const [uploadingSeats, setUploadingSeats] = useState({})
  const [hallRequests, setHallRequests] = useState([])
  const [hallRequestForm, setHallRequestForm] = useState({ title: '', details: '' })
  const [campaignForm, setCampaignForm] = useState({
    subject: '',
    bodyHtml: '',
    segmentFilter: '',
  })
  const [sendingCampaign, setSendingCampaign] = useState(false)
  const [requestMessages, setRequestMessages] = useState({})
  const navigate = useNavigate()
  const location = useLocation()
  const theaterId = localStorage.getItem('theaterId')

  useEffect(() => {
    if (!theaterId) {
      navigate('/login')
      return
    }

    axios.get(`${API}/theaters/${theaterId}`).then(res => {
      setTheater(res.data)
      setSettingsForm({
        name: res.data?.name || '',
        email: res.data?.email || '',
        websiteUrl: res.data?.websiteUrl || '',
      })
      localStorage.setItem('theaterSlug', res.data?.slug || '')
    })
    axios.get(`${API}/events/theater/${theaterId}`).then(res => setEvents(res.data))
    axios.get(`${API}/halls/theater/${theaterId}`).then(res => setHalls(res.data))
    axios.get(`${API}/hall-requests/theater/${theaterId}`).then(res => setHallRequests(res.data))
    axios.get(`${API}/bookings/theater/${theaterId}`).then(res => setAllBookings(res.data))
    axios.get(`${API}/campaigns/theater/${theaterId}`).then(res => setCampaigns(res.data))
  }, [navigate, theaterId])

  useEffect(() => {
    const pathname = location.pathname.replace(/\/$/, '') || '/admin'
    setActiveTab(ADMIN_ROUTE_TO_TAB[pathname] || 'dashboard')
  }, [location.pathname])

  const openAdminTab = (tab) => {
    setActiveTab(tab.id)
    navigate(tab.path)
  }

  const openInternalAdminTab = (tabId) => {
    setActiveTab(tabId)
  }

  const loadSeats = async (hallId) => {
    if (!hallId) return
    setSelectedHallId(hallId)
    const res = await axios.get(`${API}/halls/${hallId}/seats`)
    setSeats(res.data)
  }

  const handleSeatImageUpload = async (seatId, file) => {
    if (!file) return
    setUploadingSeats(prev => ({ ...prev, [seatId]: true }))
    try {
      const formData = new FormData()
      formData.append('image', file)
      const res = await axios.post(`${API}/halls/seats/${seatId}/upload-preview`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setSeats(prev => prev.map(s => s.id === seatId ? { ...s, previewUrl: res.data.previewUrl } : s))
    } catch (err) {
      alert(`Eroare la upload: ${err.response?.data?.message || err.message}`)
    }
    setUploadingSeats(prev => ({ ...prev, [seatId]: false }))
  }

  const handlePosterUpload = async (file) => {
    if (!file) return
    setUploadingPoster(true)
    try {
      const token = localStorage.getItem('token')
      const formData = new FormData()
      formData.append('image', file)
      const res = await axios.post(`${API}/events/upload-poster`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      })
      setForm(prev => ({ ...prev, posterUrl: res.data.posterUrl }))
    } catch (err) {
      alert(err.response?.data?.message || 'Eroare la upload poster')
    } finally {
      setUploadingPoster(false)
    }
  }

  const loadBookings = async (eventId) => {
    if (bookings[eventId]) {
      setBookings(prev => ({ ...prev, [eventId]: null }))
      return
    }
    const res = await axios.get(`${API}/bookings/event/${eventId}`)
    setBookings(prev => ({ ...prev, [eventId]: res.data }))
  }

  const createEvent = async () => {
    if (!form.title || !form.eventDate || !form.hallId || uploadingPoster) return false
    setCreating(true)
    try {
      const token = localStorage.getItem('token')
      const prices = [
        { zone: 'VIP', price: Number(form.vipPrice), currency: 'MDL' },
        { zone: 'Parter', price: Number(form.parterPrice), currency: 'MDL' },
      ].filter(price => price.price > 0)
      const { vipPrice, parterPrice, ...eventData } = form
      const res = await axios.post(`${API}/events`, { ...eventData, theaterId, prices }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setEvents(prev => [...prev, res.data])
      setForm({
        title: '',
        description: '',
        eventDate: '',
        posterUrl: '',
        hallId: '',
        vipPrice: '250',
        parterPrice: '150',
      })
      setCreating(false)
      return true
    } catch (err) {
      alert(err.response?.data?.message || 'Evenimentul nu a putut fi creat.')
    }
    setCreating(false)
    return false
  }

  const updateEventStatus = async (event) => {
    const token = localStorage.getItem('token')
    const nextStatus = event.status === 'live' ? 'draft' : 'live'
    const res = await axios.patch(`${API}/events/${event.id}`, { status: nextStatus }, {
      headers: { Authorization: `Bearer ${token}` }
    })
    setEvents(prev => prev.map(item => item.id === event.id ? res.data : item))
  }

  const updateEventDetails = async (eventId) => {
    if (!form.title || !form.eventDate || !form.hallId) return false
    setCreating(true)
    try {
      const token = localStorage.getItem('token')
      const prices = [
        { zone: 'VIP', price: Number(form.vipPrice), currency: 'MDL' },
        { zone: 'Parter', price: Number(form.parterPrice), currency: 'MDL' },
      ].filter(price => price.price > 0)
      const { vipPrice, parterPrice, ...eventData } = form
      const res = await axios.patch(`${API}/events/${eventId}`, { ...eventData, prices }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setEvents(prev => prev.map(event => event.id === eventId ? res.data : event))
      setCreating(false)
      return true
    } catch (err) {
      alert(err.response?.data?.message || 'Evenimentul nu a putut fi salvat.')
    }
    setCreating(false)
    return false
  }

  const deleteEvent = async (eventId) => {
    if (!confirm('Stergi evenimentul si toate rezervarile asociate?')) return
    const token = localStorage.getItem('token')
    try {
      await axios.delete(`${API}/events/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setEvents(prev => prev.filter(event => event.id !== eventId))
    } catch (err) {
      alert(err.response?.data?.message || 'Evenimentul nu a putut fi sters.')
    }
  }

  const createHallRequest = async (requestData = hallRequestForm) => {
    if (!requestData.title) return
    const res = await axios.post(`${API}/hall-requests`, { ...requestData, theaterId })
    setHallRequests(prev => [res.data, ...prev])
    setHallRequestForm({ title: '', details: '' })
  }

  const createHall = async (hallData) => {
    const res = await axios.post(`${API}/halls`, {
      ...hallData,
      theaterId,
      rows: Number(hallData.rows),
      seatsPerRow: Number(hallData.seatsPerRow),
    })
    const createdHall = res.data.hall || res.data
    setHalls(prev => [...prev, createdHall])
    return createdHall
  }

  const deleteHall = async (hallId) => {
    try {
      await axios.delete(`${API}/halls/${hallId}`)
      setHalls(prev => prev.filter(hall => hall.id !== hallId))
      if (selectedHallId === hallId) {
        setSelectedHallId('')
        setSeats([])
      }
      return true
    } catch (err) {
      alert(err.response?.data?.message || 'Sala nu poate fi stearsa momentan.')
      return false
    }
  }

  const addHallRequestMessage = async (requestId) => {
    const body = requestMessages[requestId]
    if (!body) return
    const res = await axios.post(`${API}/hall-requests/${requestId}/messages`, {
      sender: 'theater',
      body,
    })
    setHallRequests(prev => prev.map(request => request.id === requestId
      ? { ...request, messages: [...request.messages, res.data] }
      : request
    ))
    setRequestMessages(prev => ({ ...prev, [requestId]: '' }))
  }

  const updateCampaignForm = (updates) => {
    setCampaignForm(prev => ({ ...prev, ...updates }))
  }

  const updateHallRequestForm = (updates) => {
    setHallRequestForm(prev => ({ ...prev, ...updates }))
  }

  const updateRequestMessage = (requestId, body) => {
    setRequestMessages(prev => ({ ...prev, [requestId]: body }))
  }

  const updateSettingsForm = (updates) => {
    setSettingsForm(prev => ({ ...prev, ...updates }))
  }

  const updateTheaterSettings = async () => {
    if (!settingsForm.name || !settingsForm.email) return
    setSavingSettings(true)
    try {
      const res = await axios.patch(`${API}/theaters/${theaterId}`, {
        name: settingsForm.name,
        email: settingsForm.email,
        websiteUrl: settingsForm.websiteUrl || null,
      })
      setTheater(res.data)
      localStorage.setItem('theaterSlug', res.data?.slug || localStorage.getItem('theaterSlug') || '')
    } catch (err) {
      alert(err.response?.data?.message || 'Setarile institutiei nu au putut fi salvate.')
    }
    setSavingSettings(false)
  }

  const sendCampaign = async () => {
    if (!campaignForm.subject || !campaignForm.bodyHtml) return
    setSendingCampaign(true)
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post(`${API}/campaigns/send`, {
        theaterId,
        subject: campaignForm.subject,
        bodyHtml: campaignForm.bodyHtml,
        segmentFilter: campaignForm.segmentFilter || undefined,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setCampaigns(prev => [res.data.campaign, ...prev])
      setCampaignForm({ subject: '', bodyHtml: '', segmentFilter: '' })
      alert(`Campanie trimisa catre ${res.data.sentTo} spectatori.`)
    } catch (err) {
      alert(err.response?.data?.message || 'Campania nu a putut fi trimisa.')
    }
    setSendingCampaign(false)
  }

  const paidBookings = allBookings.filter(booking => booking.status === 'paid')
  const pendingBookings = allBookings.filter(booking => booking.status === 'pending')
  const liveEvents = events.filter(event => event.status === 'live')
  const audience = Array.from(
    allBookings.reduce((map, booking) => {
      if (!booking.buyerEmail) return map
      const current = map.get(booking.buyerEmail) || {
        name: booking.buyerName,
        email: booking.buyerEmail,
        phone: booking.buyerPhone,
        tickets: 0,
        lastEvent: booking.event?.title,
      }
      current.tickets += booking.status === 'paid' ? 1 : 0
      current.lastEvent = booking.event?.title || current.lastEvent
      map.set(booking.buyerEmail, current)
      return map
    }, new Map()).values()
  )
  const [pageTitle, pageDescription] = ADMIN_PAGE_COPY[activeTab] || ADMIN_PAGE_COPY.dashboard

  return (
    <div className="admin-shell">
      <aside className="admin-portal-header">
        <div>
          <div className="admin-portal-bar">
          <div className="dt-brand compact">
            <span className="dt-brand-title">Cortina</span>
          </div>
            <p>
              Portal institutie
            </p>
          </div>
          <PortalTabs activeTab={activeTab} onChange={openAdminTab} />
        </div>

        <div className="admin-sidebar-user">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Admin</strong>
            <span>{localStorage.getItem('adminEmail') || 'Administrator'}</span>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('token')
              localStorage.removeItem('theaterId')
              localStorage.removeItem('theaterSlug')
              localStorage.removeItem('adminEmail')
              navigate('/login')
            }}
            className="admin-logout-button"
          >
            Iesire
          </button>
        </div>
      </aside>

      <main className="admin-content">
        <div className="admin-page-head">
          <div>
            <h1>{pageTitle}</h1>
            <p>{pageDescription}</p>
          </div>
          <span>{theater?.name || 'Cortina'}</span>
        </div>
        {activeTab === 'dashboard' && (
          <DashboardTab
            liveEventsCount={liveEvents.length}
            paidBookingsCount={paidBookings.length}
            pendingBookingsCount={pendingBookings.length}
            audienceCount={audience.length}
            recentBookings={allBookings.slice(0, 6)}
            onOpenIntegrations={() => openInternalAdminTab('integrations')}
          />
        )}

        {activeTab === 'events' && (
          <EventsTab
            events={events}
            halls={halls}
            allBookings={allBookings}
            bookings={bookings}
            form={form}
            creating={creating}
            uploadingPoster={uploadingPoster}
            onChangeForm={setForm}
            onPosterUpload={handlePosterUpload}
            onCreateEvent={createEvent}
            onUpdateEvent={updateEventDetails}
            onLoadBookings={loadBookings}
            onDeleteEvent={deleteEvent}
            assetUrl={assetUrl}
          />
        )}

        {false && activeTab === 'events' && (
          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ width: '320px', flexShrink: 0 }}>
              <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: '8px', padding: '28px', marginBottom: '16px' }}>
                <p style={{ fontSize: '11px', letterSpacing: '2px', color: 'var(--cortina-blue)', textTransform: 'uppercase', marginBottom: '20px', fontFamily: 'Space Grotesk, sans-serif' }}>
                  Eveniment nou
                </p>
                {[
                  { placeholder: 'Titlu spectacol', key: 'title', type: 'text' },
                  { placeholder: 'Descriere', key: 'description', type: 'text' },
                ].map(({ placeholder, key, type }) => (
                  <input
                    key={key}
                    type={type}
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 14px', marginBottom: '10px',
                      border: '1px solid var(--border)', borderRadius: '4px',
                      fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif',
                      background: 'var(--white)', outline: 'none',
                    }}
                  />
                ))}
                <label style={{
                  display: 'block', padding: '9px 12px', background: 'var(--white)',
                  color: 'var(--ink)', border: '1px solid var(--border)',
                  borderRadius: '4px', fontSize: '13px', fontFamily: 'Space Grotesk, sans-serif',
                  cursor: 'pointer', marginBottom: '10px', textAlign: 'center',
                }}>
                  Încarcă poster JPG/PNG/WebP
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={e => handlePosterUpload(e.target.files?.[0])}
                    style={{ display: 'none' }}
                  />
                </label>
                {form.posterUrl && (
                  <img
                    src={assetUrl(form.posterUrl)}
                    alt="Poster eveniment"
                    style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '4px', marginBottom: '10px' }}
                  />
                )}
                <input
                  type="datetime-local"
                  value={form.eventDate}
                  onChange={e => setForm({ ...form, eventDate: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', marginBottom: '10px',
                    border: '1px solid var(--border)', borderRadius: '4px',
                    fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif',
                    background: 'var(--white)', outline: 'none',
                  }}
                />
                <select
                  value={form.hallId}
                  onChange={e => setForm({ ...form, hallId: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', marginBottom: '16px',
                    border: '1px solid var(--border)', borderRadius: '4px',
                    fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif',
                    background: 'var(--white)', outline: 'none',
                  }}
                >
                  <option value="">Selectează sala</option>
                  {halls.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
                  <label style={{ width: '100%', fontSize: '12px', color: 'var(--ink-soft)', fontFamily: 'Space Grotesk, sans-serif' }}>
                    Preț VIP (MDL)
                    <input
                      type="number"
                      min="0"
                      placeholder="ex: 250"
                      value={form.vipPrice}
                      onChange={e => setForm({ ...form, vipPrice: e.target.value })}
                      style={{
                        width: '100%', padding: '10px 14px', marginTop: '6px',
                        border: '1px solid var(--border)', borderRadius: '4px',
                        fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif',
                        background: 'var(--white)', outline: 'none',
                      }}
                    />
                  </label>
                  <label style={{ width: '100%', fontSize: '12px', color: 'var(--ink-soft)', fontFamily: 'Space Grotesk, sans-serif' }}>
                    Preț Parter (MDL)
                    <input
                      type="number"
                      min="0"
                      placeholder="ex: 150"
                      value={form.parterPrice}
                      onChange={e => setForm({ ...form, parterPrice: e.target.value })}
                      style={{
                        width: '100%', padding: '10px 14px', marginTop: '6px',
                        border: '1px solid var(--border)', borderRadius: '4px',
                        fontSize: '14px', fontFamily: 'Space Grotesk, sans-serif',
                        background: 'var(--white)', outline: 'none',
                      }}
                    />
                  </label>
                </div>
                <button
                  onClick={createEvent}
                  disabled={creating}
                  style={{
                    width: '100%', background: 'var(--ink)', color: 'var(--white)',
                    border: 'none', padding: '12px', borderRadius: '4px',
                    fontSize: '14px',
                  }}
                >
                  {creating ? 'Se creează...' : 'Creează eveniment'}
                </button>
              </div>

              <button
                onClick={() => openInternalAdminTab('hallRequests')}
                style={{
                  width: '100%', background: 'var(--white)', color: 'var(--ink)',
                  border: '1px solid var(--border)', padding: '12px', borderRadius: '4px',
                  fontSize: '13px', fontFamily: 'Space Grotesk, sans-serif',
                }}
              >
                Solicită sală nouă →
              </button>
            </div>

            <div style={{ flex: 1, minWidth: '300px' }}>
              <p style={{ fontSize: '11px', letterSpacing: '2px', color: 'var(--cortina-blue)', textTransform: 'uppercase', marginBottom: '20px', fontFamily: 'Space Grotesk, sans-serif' }}>
                evenimente ({events.length})
              </p>

              {events.map(event => (
                <div key={event.id} style={{
                  background: 'var(--white)', border: '1px solid var(--border)',
                  borderRadius: '8px', padding: '20px', marginBottom: '12px'
                }}>
                  {event.posterUrl && (
                    <img
                      src={assetUrl(event.posterUrl)}
                      alt={event.title}
                      style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '4px', marginBottom: '14px' }}
                    />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: bookings[event.id] ? '16px' : '0' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '400', marginBottom: '4px' }}>{event.title}</h3>
                      <p style={{ fontSize: '13px', color: 'var(--ink-soft)', fontFamily: 'Space Grotesk, sans-serif' }}>
                        {new Date(event.eventDate).toLocaleDateString('ro-RO', { dateStyle: 'full' })}
                      </p>
                    </div>
                    <button
                      onClick={() => loadBookings(event.id)}
                      style={{
                        background: 'transparent', border: '1px solid var(--border)',
                        padding: '7px 16px', borderRadius: '4px', fontSize: '12px',
                        fontFamily: 'Space Grotesk, sans-serif', color: 'var(--ink)',
                      }}
                    >
                      {bookings[event.id] ? 'Ascunde' : 'Rezervări'}
                    </button>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', marginTop: '14px', marginBottom: bookings[event.id] ? '16px' : '0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      <span style={{ fontSize: '12px', color: event.status === 'live' ? '#1A6E32' : 'var(--cortina-blue)', fontFamily: 'Space Grotesk, sans-serif' }}>
                        Status: {event.status}
                      </span>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => updateEventStatus(event)}
                          style={{
                            background: 'transparent', border: '1px solid var(--border)',
                            padding: '7px 12px', borderRadius: '4px', fontSize: '12px',
                            fontFamily: 'Space Grotesk, sans-serif', color: 'var(--ink)',
                          }}
                        >
                          {event.status === 'live' ? 'Draft' : 'Live'}
                        </button>
                        <button
                          onClick={() => deleteEvent(event.id)}
                          style={{
                            background: 'transparent', border: '1px solid rgba(139,31,47,0.3)',
                            padding: '7px 12px', borderRadius: '4px', fontSize: '12px',
                            fontFamily: 'Space Grotesk, sans-serif', color: 'var(--theatre-red)',
                          }}
                        >
                          Șterge
                        </button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
                      <p style={{ fontSize: '11px', letterSpacing: '1px', color: 'var(--cortina-blue)', textTransform: 'uppercase', fontFamily: 'Space Grotesk, sans-serif' }}>
                        Verificare vanzare
                      </p>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => window.open(`/event/${event.id}`, '_blank', 'noopener,noreferrer')}
                          style={{
                            background: 'var(--ink)', color: 'white', border: 'none',
                            padding: '7px 12px', borderRadius: '4px', fontSize: '12px',
                            fontFamily: 'Space Grotesk, sans-serif',
                          }}
                        >
                          Deschide pagina
                        </button>
                        <button
                          onClick={() => window.open(`/iframe?eventId=${event.id}`, '_blank', 'noopener,noreferrer')}
                          style={{
                            background: 'transparent', border: '1px solid var(--border)',
                            padding: '7px 12px', borderRadius: '4px', fontSize: '12px',
                            fontFamily: 'Space Grotesk, sans-serif', color: 'var(--ink)',
                          }}
                        >
                          Previzualizeaza iframe
                        </button>
                      </div>
                    </div>
                  </div>

                  {bookings[event.id] && (
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                      <p style={{ fontSize: '12px', color: 'var(--ink-soft)', marginBottom: '12px', fontFamily: 'Space Grotesk, sans-serif' }}>
                        Total: {bookings[event.id].length} rezervări
                      </p>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', fontFamily: 'Space Grotesk, sans-serif' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border)' }}>
                            {['Nume', 'Email', 'Loc', 'Status'].map(h => (
                              <th key={h} style={{ padding: '8px', textAlign: 'left', fontSize: '11px', letterSpacing: '1px', color: 'var(--cortina-blue)', textTransform: 'uppercase', fontWeight: '500' }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {bookings[event.id].map(b => (
                            <tr key={b.id} style={{ borderBottom: '1px solid var(--border)' }}>
                              <td style={{ padding: '10px 8px' }}>{b.buyerName}</td>
                              <td style={{ padding: '10px 8px', color: 'var(--ink-soft)' }}>{b.buyerEmail}</td>
                              <td style={{ padding: '10px 8px' }}>{b.seat?.rowLabel}{b.seat?.seatNumber}</td>
                              <td style={{ padding: '10px 8px' }}>
                                <span style={{
                                  padding: '2px 8px', borderRadius: '3px', fontSize: '11px',
                                  background: b.status === 'paid' ? 'rgba(26,110,50,0.1)' : 'rgba(184,149,58,0.1)',
                                  color: b.status === 'paid' ? '#1A6E32' : 'var(--cortina-blue)',
                                }}>
                                  {b.status === 'paid' ? 'Plătit' : 'În așteptare'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <OrdersTab bookings={allBookings} />
        )}

        {activeTab === 'audience' && (
          <AudienceTab audience={audience} />
        )}

        {activeTab === 'campaigns' && (
          <CampaignsTab
            campaigns={campaigns}
            campaignForm={campaignForm}
            sendingCampaign={sendingCampaign}
            onChangeCampaign={updateCampaignForm}
            onSendCampaign={sendCampaign}
          />
        )}

        {activeTab === 'integrations' && (
          <IntegrationsTab
            publicUrl={`${window.location.origin}/${localStorage.getItem('theaterSlug') || 'slug-institutie'}`}
            onOpenEvents={() => navigate('/admin/events')}
          />
        )}

        {activeTab === 'halls' && (
          <HallsTab
            halls={halls}
            onPreviewHall={(hallId) => {
              openInternalAdminTab('seats')
              loadSeats(hallId)
            }}
            requestForm={hallRequestForm}
            onChangeRequestForm={setHallRequestForm}
            onCreateRequest={createHallRequest}
            onCreateHall={createHall}
            onDeleteHall={deleteHall}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            theater={theater}
            settingsForm={settingsForm}
            savingSettings={savingSettings}
            onChangeSettings={updateSettingsForm}
            onSaveSettings={updateTheaterSettings}
          />
        )}

        {activeTab === 'hallRequests' && (
          <HallRequestsTab
            requests={hallRequests}
            form={hallRequestForm}
            messages={requestMessages}
            onChangeForm={updateHallRequestForm}
            onCreateRequest={createHallRequest}
            onChangeMessage={updateRequestMessage}
            onSendMessage={addHallRequestMessage}
          />
        )}

        {activeTab === 'seats' && (
          <SeatsPreviewTab
            halls={halls}
            selectedHallId={selectedHallId}
            seats={seats}
            uploadingSeats={uploadingSeats}
            onSelectHall={loadSeats}
            onUploadSeatImage={handleSeatImageUpload}
          />
        )}
      </main>
    </div>
  )
}

export default AdminPage
