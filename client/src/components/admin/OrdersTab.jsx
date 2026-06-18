function OrdersTab({ bookings }) {
  return (
    <div className="admin-panel">
      <p className="admin-kicker">Comenzi ({bookings.length})</p>
      {bookings.length === 0 ? (
        <p className="admin-muted">Nu exista comenzi inca.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              {['Cumparator', 'Email', 'Eveniment', 'Loc', 'Status'].map(header => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bookings.map(booking => (
              <tr key={booking.id}>
                <td>{booking.buyerName}</td>
                <td className="muted">{booking.buyerEmail}</td>
                <td>{booking.event?.title}</td>
                <td>{booking.seat?.rowLabel}{booking.seat?.seatNumber}</td>
                <td className={booking.status === 'paid' ? 'paid' : 'pending'}>
                  {booking.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default OrdersTab
