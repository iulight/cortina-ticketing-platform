import { assetUrl } from '../../api'

function SeatsPreviewTab({
  halls,
  selectedHallId,
  seats,
  uploadingSeats,
  onSelectHall,
  onUploadSeatImage,
}) {
  return (
    <div>
      <div className="admin-section-head">
        <p className="admin-kicker">Preview per loc</p>
        <label>
          Selecteaza sala
          <select value={selectedHallId} onChange={event => onSelectHall(event.target.value)}>
            <option value="">Alege o sala...</option>
            {halls.map(hall => (
              <option key={hall.id} value={hall.id}>{hall.name}</option>
            ))}
          </select>
        </label>
      </div>

      {selectedHallId && seats.length === 0 && (
        <div className="admin-panel">
          <p className="admin-muted">Sala selectata nu are locuri disponibile pentru preview.</p>
        </div>
      )}

      {selectedHallId && seats.length > 0 && (
        <div>
          <p className="admin-kicker">Locuri ({seats.length})</p>
          <div className="admin-seat-grid">
            {seats.map(seat => (
              <div key={seat.id} className="admin-seat-card">
                <div>
                  <strong>{seat.rowLabel}{seat.seatNumber}</strong>
                  <p>{seat.zone}</p>
                </div>

                {seat.previewUrl && (
                  <img src={assetUrl(seat.previewUrl)} alt={`Preview ${seat.rowLabel}${seat.seatNumber}`} />
                )}

                <label>
                  {uploadingSeats[seat.id] ? 'Se incarca...' : 'Alege imagine'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={event => onUploadSeatImage(seat.id, event.target.files?.[0])}
                    disabled={uploadingSeats[seat.id]}
                  />
                </label>

                {seat.previewUrl && <span>Incarcata</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default SeatsPreviewTab
