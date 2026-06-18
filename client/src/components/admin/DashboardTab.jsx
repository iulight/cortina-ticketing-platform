import StatCard from './StatCard'

function DashboardTab({
  liveEventsCount,
  paidBookingsCount,
  pendingBookingsCount,
  audienceCount,
  recentBookings,
  onOpenIntegrations,
}) {
  const stats = [
    { label: 'Evenimente live', value: liveEventsCount },
    { label: 'Bilete vandute', value: paidBookingsCount },
    { label: 'Rezervari active', value: pendingBookingsCount },
    { label: 'Spectatori', value: audienceCount },
  ]

  return (
    <div>
      <div className="admin-stat-grid">
        {stats.map(item => (
          <StatCard key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="admin-dashboard-grid">
        <div className="admin-panel">
          <p className="admin-kicker">Activitate recenta</p>
          {recentBookings.length === 0 ? (
            <p className="admin-muted">Nu exista comenzi inca.</p>
          ) : recentBookings.map(booking => (
            <div key={booking.id} className="admin-activity-row">
              <div>
                <strong>{booking.buyerName}</strong>
                <p>
                  {booking.event?.title} | {booking.seat?.rowLabel}{booking.seat?.seatNumber}
                </p>
              </div>
              <span className={booking.status === 'paid' ? 'admin-status paid' : 'admin-status'}>
                {booking.status}
              </span>
            </div>
          ))}
        </div>

        <div className="admin-dark-panel">
          <p className="admin-kicker light">Urmatorul pas</p>
          <h2>Construieste vitrina teatrului.</h2>
          <p>
            Publica evenimente live si foloseste linkul public al institutiei pentru vanzare.
          </p>
          <button onClick={onOpenIntegrations}>Vezi integrarile</button>
        </div>
      </div>
    </div>
  )
}

export default DashboardTab
