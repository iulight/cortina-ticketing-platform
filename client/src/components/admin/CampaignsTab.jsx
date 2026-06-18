function CampaignsTab({
  campaigns,
  campaignForm,
  sendingCampaign,
  onChangeCampaign,
  onSendCampaign,
}) {
  return (
    <div className="admin-two-column">
      <div className="admin-panel">
        <p className="admin-kicker">Campanie noua</p>
        <input
          className="admin-line-input"
          value={campaignForm.subject}
          onChange={event => onChangeCampaign({ subject: event.target.value })}
          placeholder="Subiect email"
        />
        <select
          className="admin-line-input"
          value={campaignForm.segmentFilter}
          onChange={event => onChangeCampaign({ segmentFilter: event.target.value })}
        >
          <option value="">Toti spectatorii cu bilete platite</option>
          <option value="VIP">Doar spectatori VIP</option>
        </select>
        <textarea
          className="admin-textarea"
          value={campaignForm.bodyHtml}
          onChange={event => onChangeCampaign({ bodyHtml: event.target.value })}
          placeholder="Mesajul campaniei. Poti folosi text simplu sau HTML de baza."
        />
        <button
          className="admin-primary-button full"
          onClick={onSendCampaign}
          disabled={sendingCampaign || !campaignForm.subject || !campaignForm.bodyHtml}
        >
          {sendingCampaign ? 'Se trimite...' : 'Trimite campania'}
        </button>
        <p className="admin-help">
          Campania foloseste aceeasi configurare SMTP ca biletele digitale.
        </p>
      </div>

      <div className="admin-panel">
        <p className="admin-kicker">Istoric campanii ({campaigns.length})</p>
        {campaigns.length === 0 ? (
          <p className="admin-muted">Nu exista campanii trimise.</p>
        ) : campaigns.map(campaign => (
          <div key={campaign.id} className="admin-list-row">
            <div>
              <h3>{campaign.subject}</h3>
              <p>Segment: {campaign.segmentFilter || 'toti spectatorii'} | Status: {campaign.status}</p>
            </div>
            <span>
              {campaign.sentAt ? new Date(campaign.sentAt).toLocaleDateString('ro-RO') : 'Draft'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CampaignsTab
