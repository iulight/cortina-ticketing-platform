const PORTAL_TABS = [
  { id: 'dashboard', label: 'Dashboard', path: '/admin' },
  { id: 'events', label: 'Evenimente', path: '/admin/events' },
  { id: 'halls', label: 'Sali si locuri', path: '/admin/venues' },
  { id: 'orders', label: 'Comenzi', path: '/admin/orders' },
  { id: 'audience', label: 'Spectatori', path: '/admin/audience' },
  { id: 'settings', label: 'Setari', path: '/admin/settings' },
]

function PortalTabs({ activeTab, onChange }) {
  return (
    <div className="admin-tabs">
      {PORTAL_TABS.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab)}
          className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export default PortalTabs
