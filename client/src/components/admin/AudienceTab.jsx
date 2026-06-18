function AudienceTab({ audience }) {
  return (
    <div className="admin-panel">
      <p className="admin-kicker">Spectatori ({audience.length})</p>
      {audience.length === 0 ? (
        <p className="admin-muted">Audienta va aparea dupa primele bilete vandute.</p>
      ) : (
        <div className="admin-card-grid">
          {audience.map(person => (
            <div key={person.email} className="admin-audience-card">
              <h3>{person.name}</h3>
              <p>{person.email}</p>
              <span>{person.tickets} bilete | {person.lastEvent}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AudienceTab
