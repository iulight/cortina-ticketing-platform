function SettingsTab({
  theater,
  settingsForm,
  savingSettings,
  onChangeSettings,
  onSaveSettings,
}) {
  return (
    <div className="admin-two-column settings">
      <div className="admin-panel">
        <p className="admin-kicker">Profil institutie</p>
        <input
          className="admin-line-input"
          value={settingsForm.name}
          onChange={event => onChangeSettings({ name: event.target.value })}
          placeholder="Numele institutiei"
        />
        <input
          className="admin-line-input"
          value={settingsForm.email}
          onChange={event => onChangeSettings({ email: event.target.value })}
          placeholder="Email institutie"
        />
        <input
          className="admin-line-input"
          value={settingsForm.websiteUrl}
          onChange={event => onChangeSettings({ websiteUrl: event.target.value })}
          placeholder="Website"
        />
        <button
          className="admin-primary-button"
          onClick={onSaveSettings}
          disabled={savingSettings}
        >
          {savingSettings ? 'Se salveaza...' : 'Salveaza profilul'}
        </button>
      </div>

      <div className="admin-panel">
        <p className="admin-kicker">Identitate publica</p>
        <h2 className="admin-panel-title">{theater?.name || 'Institutia ta'}</h2>
        <p className="admin-muted spacious">
          Slug: <strong>{theater?.slug || localStorage.getItem('theaterSlug') || '-'}</strong>
        </p>
        <p className="admin-muted">
          Acest slug construieste ruta publica a teatrului si codurile de integrare.
        </p>
      </div>
    </div>
  )
}

export default SettingsTab
