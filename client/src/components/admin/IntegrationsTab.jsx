function IntegrationsTab({ publicUrl, onOpenEvents }) {
  return (
    <div className="admin-two-column">
      <div className="admin-panel">
        <p className="admin-kicker">Link public</p>
        <h2 className="admin-panel-title">Vitrina institutiei</h2>
        <p className="admin-muted spacious">
          Aceasta ruta este pagina publica pe care spectatorii vad programul institutiei.
        </p>
        <textarea className="admin-code-box" readOnly value={publicUrl} />
      </div>

      <div className="admin-dark-panel">
        <p className="admin-kicker light">Embed</p>
        <p>
          Pentru fiecare eveniment live exista pagina de vanzare si preview iframe in lista de evenimente.
        </p>
        <button onClick={onOpenEvents}>Vezi evenimentele</button>
      </div>
    </div>
  )
}

export default IntegrationsTab
