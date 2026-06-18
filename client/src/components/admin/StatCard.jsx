function StatCard({ label, value }) {
  return (
    <div className="admin-stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  )
}

export default StatCard
