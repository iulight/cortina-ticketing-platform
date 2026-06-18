function HallRequestsTab({
  requests,
  form,
  messages,
  onChangeForm,
  onCreateRequest,
  onChangeMessage,
  onSendMessage,
}) {
  return (
    <div className="admin-two-column compact">
      <div className="admin-panel">
        <p className="admin-kicker">Solicitare sala</p>
        <input
          className="admin-line-input boxed"
          placeholder="Nume sala / scop"
          value={form.title}
          onChange={event => onChangeForm({ title: event.target.value })}
        />
        <textarea
          className="admin-textarea"
          placeholder="Descrie sala, numarul de randuri, zonele, pozele sau linkurile disponibile"
          value={form.details}
          onChange={event => onChangeForm({ details: event.target.value })}
        />
        <button className="admin-primary-button full" onClick={onCreateRequest}>
          Trimite cererea
        </button>
      </div>

      <div>
        <p className="admin-kicker">Cereri ({requests.length})</p>
        {requests.length === 0 ? (
          <div className="admin-panel">
            <p className="admin-muted">Nu exista cereri de sala.</p>
          </div>
        ) : requests.map(request => (
          <div key={request.id} className="admin-request-card">
            <div className="admin-request-head">
              <div>
                <h3>{request.title}</h3>
                <p>{request.details || 'Fara detalii.'}</p>
              </div>
              <span>{request.status}</span>
            </div>

            <div className="admin-request-thread">
              {(request.messages || []).map(message => (
                <div key={message.id} className="admin-message">
                  <strong>{message.sender}:</strong> {message.body}
                </div>
              ))}
              <div className="admin-message-form">
                <input
                  placeholder="Scrie un mesaj..."
                  value={messages[request.id] || ''}
                  onChange={event => onChangeMessage(request.id, event.target.value)}
                />
                <button onClick={() => onSendMessage(request.id)}>Trimite</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default HallRequestsTab
