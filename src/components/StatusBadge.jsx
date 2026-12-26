// type: 'lost' | 'found' | 'pending' | 'claimed'
const styles = {
  lost: 'bg-rose-50 text-rose-700 ring-rose-200',
  found: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  claimed: 'bg-lavender-50 text-lavender-700 ring-lavender-200',
}

const labels = {
  lost: 'Lost',
  found: 'Found',
  pending: 'Pending',
  claimed: 'Claimed',
}

export default function StatusBadge({ type }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${styles[type] ?? styles.claimed}`}
    >
      {labels[type] ?? 'Claimed'}
    </span>
  )
}
