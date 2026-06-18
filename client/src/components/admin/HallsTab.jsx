import { useState } from 'react'

function HallsTab({
  halls,
  onPreviewHall,
  requestForm,
  onChangeRequestForm,
  onCreateRequest,
  onCreateHall,
  onDeleteHall,
}) {
  const [selectedHallId, setSelectedHallId] = useState('')
  const [configFileName, setConfigFileName] = useState('')
  const [sketchFileName, setSketchFileName] = useState('')
  const [sketchPreviewUrl, setSketchPreviewUrl] = useState('')
  const [isSketchDeleted, setIsSketchDeleted] = useState(false)
  const [isSketchOpen, setIsSketchOpen] = useState(false)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [hallForm, setHallForm] = useState({
    name: '',
    address: '',
    rows: 4,
    seatsPerRow: 14,
    vipRows: 2,
  })
  const selectedHall = halls.find(hall => hall.id === selectedHallId)

  const selectHall = (hallId) => {
    setSelectedHallId(hallId)
    setConfigFileName('')
    setSketchFileName('')
    setSketchPreviewUrl('')
    setIsSketchDeleted(false)
    setIsSketchOpen(false)
    onChangeRequestForm({ title: '', details: '' })
  }

  const submitConfigRequest = () => {
    const uploadedFile = configFileName || sketchFileName
    const details = [
      requestForm.details,
      selectedHall ? `Sala de referinta: ${selectedHall.name}` : '',
      uploadedFile ? `Fisier incarcat pentru configurare: ${uploadedFile}` : '',
    ].filter(Boolean).join('\n\n')

    onCreateRequest({
      title: requestForm.title || `Configurare sala ${selectedHall?.name || ''}`.trim(),
      details,
    })
    setConfigFileName('')
    setSketchFileName('')
    setSketchPreviewUrl('')
    setIsSketchDeleted(false)
    setIsSketchOpen(false)
  }

  const clearSketch = () => {
    setSketchFileName('')
    setSketchPreviewUrl('')
    setIsSketchDeleted(true)
  }

  const uploadSketch = (file) => {
    if (!file) return

    setSketchFileName(file.name)
    setIsSketchDeleted(false)
    setSketchPreviewUrl(file.type.startsWith('image/') ? URL.createObjectURL(file) : '')
    setIsSketchOpen(true)
  }

  const updateHallForm = (updates) => {
    setHallForm(prev => ({ ...prev, ...updates }))
  }

  const submitHall = async () => {
    if (!hallForm.name.trim()) return

    const rows = Number(hallForm.rows)
    const seatsPerRow = Number(hallForm.seatsPerRow)
    const vipRows = Math.min(Number(hallForm.vipRows), rows)
    const canvasData = {
      seatsData: Array.from({ length: rows }, (_, row) =>
        Array.from({ length: seatsPerRow }, (_, seat) => ({
          row,
          seat,
          zone: row < vipRows ? 'VIP' : 'Parter',
        })),
      ).flat(),
    }

    const createdHall = await onCreateHall({
      name: hallForm.name.trim(),
      address: hallForm.address.trim(),
      rows,
      seatsPerRow,
      canvasData,
    })

    if (createdHall) {
      setHallForm({
        name: '',
        address: '',
        rows: 4,
        seatsPerRow: 14,
        vipRows: 2,
      })
      setSelectedHallId(createdHall.id)
      setIsCreateOpen(false)
    }
  }

  const deleteSelectedHall = async () => {
    if (!selectedHall) return
    if (!confirm(`Stergi sala "${selectedHall.name}"?`)) return

    const deleted = await onDeleteHall(selectedHall.id)
    if (deleted) {
      setSelectedHallId('')
      setSketchFileName('')
      setSketchPreviewUrl('')
      setIsSketchDeleted(false)
      setIsSketchOpen(false)
    }
  }

  const renderHallSketch = () => {
    if (!selectedHall) return null

    const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const rows = Array.from({ length: selectedHall.rows }, (_, rowIndex) => ({
      label: rowLabels[rowIndex] || `${rowIndex + 1}`,
      seats: Array.from({ length: selectedHall.seatsPerRow }, (_, seatIndex) => seatIndex + 1),
    }))

    return (
      <div className="admin-hall-sketch">
        {isSketchDeleted ? (
          <div className="admin-hall-sketch-empty">
            <p>Schita a fost stearsa din previzualizare.</p>
            <span>Incarca o alta schita sau inchide fereastra.</span>
          </div>
        ) : sketchPreviewUrl ? (
          <img className="admin-hall-sketch-image" src={sketchPreviewUrl} alt="Schita sala" />
        ) : (
          <>
            <div className="admin-hall-sketch-stage">
              <div />
              <span>Scena</span>
            </div>
            <div className="admin-hall-sketch-grid">
              {rows.map((row, rowIndex) => (
                <div className="admin-hall-sketch-row" key={row.label}>
                  <strong>{row.label}</strong>
                  {row.seats.map(seat => (
                    <i className={rowIndex < 2 ? 'vip' : ''} key={`${row.label}-${seat}`}>
                      {seat}
                    </i>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
        {sketchFileName && (
          <p className="admin-sketch-file-note">Schita selectata: {sketchFileName}</p>
        )}
        <div className="admin-hall-sketch-actions">
          <button className="admin-danger-button" type="button" onClick={clearSketch}>
            Sterge schita
          </button>
          <label className="admin-secondary-button">
            Inlocuieste schita
            <input
              type="file"
              accept="image/*,.pdf,.zip"
              onChange={event => uploadSketch(event.target.files?.[0])}
            />
          </label>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="admin-two-column reverse">
        <div className="admin-panel">
          <div className="admin-section-heading">
            <p className="admin-kicker">Sali configurate ({halls.length})</p>
            <button className="admin-primary-button" type="button" onClick={() => setIsCreateOpen(true)}>
              Adauga sala
            </button>
          </div>
          {halls.length === 0 ? (
            <p className="admin-muted">
              Institutia nu are inca o sala configurata. Trimite o cerere cu schita sau detaliile salii,
              iar echipa DirectTicketing o poate transforma intr-o harta de locuri.
            </p>
          ) : (
            <div className="admin-card-grid">
              {halls.map(hall => (
                <div
                  key={hall.id}
                  className={`admin-hall-card ${selectedHall?.id === hall.id ? 'active' : ''}`}
                  onClick={() => selectHall(hall.id)}
                >
                  <h3>{hall.name}</h3>
                  <p>{hall.address || 'Adresa nu este setata'}</p>
                  <span>{hall.rows} randuri | {hall.seatsPerRow} locuri/rand</span>
                  <button
                    onClick={(event) => {
                      event.stopPropagation()
                      onPreviewHall(hall.id)
                    }}
                  >
                    Preview locuri
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedHall && (
          <div className="admin-panel admin-hall-config-panel">
            <p className="admin-kicker">Configurare sala</p>
            <div className="admin-hall-config-summary">
              <h2>{selectedHall.name}</h2>
              <p>{selectedHall.address || 'Adresa nu este setata'}</p>
              <div>
                <span>{selectedHall.rows} randuri</span>
                <span>{selectedHall.seatsPerRow} locuri/rand</span>
                <span>{selectedHall.rows * selectedHall.seatsPerRow} locuri total</span>
              </div>
              <button className="admin-primary-button" onClick={() => setIsSketchOpen(true)}>
                Vezi configurarea
              </button>
              <button className="admin-danger-button" type="button" onClick={deleteSelectedHall}>
                Sterge sala
              </button>
            </div>

            <div className="admin-hall-config-form">
              <p className="admin-kicker">Incarca o configurare noua</p>
              <input
                className="admin-line-input boxed"
                placeholder="Nume configurare / sala"
                value={requestForm.title}
                onChange={event => onChangeRequestForm({ ...requestForm, title: event.target.value })}
              />
              <textarea
                className="admin-textarea"
                placeholder="Descrie ce trebuie schimbat: randuri, zone, locuri blocate, imagini sau observatii pentru echipa Cortina."
                value={requestForm.details}
                onChange={event => onChangeRequestForm({ ...requestForm, details: event.target.value })}
              />
              <label className="admin-upload-button">
                {configFileName || 'Alege fisier pentru echipa Cortina'}
                <input
                  type="file"
                  accept="image/*,.pdf,.zip"
                  onChange={event => setConfigFileName(event.target.files?.[0]?.name || '')}
                />
              </label>
              <button className="admin-primary-button full" onClick={submitConfigRequest}>
                Trimite catre Cortina
              </button>
            </div>
          </div>
        )}
      </div>

      {isSketchOpen && selectedHall && (
        <div className="admin-sketch-modal-backdrop" role="presentation" onClick={() => setIsSketchOpen(false)}>
          <div className="admin-sketch-modal" role="dialog" aria-modal="true" onClick={event => event.stopPropagation()}>
            <button className="admin-sketch-modal-close" type="button" onClick={() => setIsSketchOpen(false)}>
              x
            </button>
            <div className="admin-sketch-modal-header">
              <p className="admin-kicker">Schita sala</p>
              <h2>{selectedHall.name}</h2>
              <span>{selectedHall.rows} randuri | {selectedHall.seatsPerRow} locuri/rand</span>
            </div>
            {renderHallSketch()}
          </div>
        </div>
      )}

      {isCreateOpen && (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setIsCreateOpen(false)}>
          <div className="admin-modal" role="dialog" aria-modal="true" onClick={event => event.stopPropagation()}>
            <button className="admin-modal-close" type="button" onClick={() => setIsCreateOpen(false)}>
              x
            </button>
            <h2>Adauga sala</h2>
            <div className="admin-form-grid">
              <label>
                Nume sala
                <input
                  className="admin-line-input boxed"
                  value={hallForm.name}
                  onChange={event => updateHallForm({ name: event.target.value })}
                  placeholder="Sala Mare"
                />
              </label>
              <label>
                Adresa
                <input
                  className="admin-line-input boxed"
                  value={hallForm.address}
                  onChange={event => updateHallForm({ address: event.target.value })}
                  placeholder="bd. Stefan cel Mare si Sfant 79"
                />
              </label>
              <div className="admin-form-grid compact">
                <label>
                  Randuri
                  <input
                    className="admin-line-input boxed"
                    type="number"
                    min="1"
                    max="26"
                    value={hallForm.rows}
                    onChange={event => updateHallForm({ rows: event.target.value })}
                  />
                </label>
                <label>
                  Locuri/rand
                  <input
                    className="admin-line-input boxed"
                    type="number"
                    min="1"
                    max="40"
                    value={hallForm.seatsPerRow}
                    onChange={event => updateHallForm({ seatsPerRow: event.target.value })}
                  />
                </label>
                <label>
                  Randuri VIP
                  <input
                    className="admin-line-input boxed"
                    type="number"
                    min="0"
                    max={hallForm.rows}
                    value={hallForm.vipRows}
                    onChange={event => updateHallForm({ vipRows: event.target.value })}
                  />
                </label>
              </div>
            </div>
            <button className="admin-primary-button full" type="button" onClick={submitHall}>
              Creeaza sala
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default HallsTab
