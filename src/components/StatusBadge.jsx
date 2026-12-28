const STATUS_STYLES = {
  Active: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  'Strike Off': {
    container: 'border-rose-200 bg-rose-50 text-rose-700',
    dot: 'bg-rose-500',
  },
  Amalgamated: {
    container: 'border-sky-200 bg-sky-50 text-sky-700',
    dot: 'bg-sky-500',
  },
  'Under Liquidation': {
    container: 'border-amber-200 bg-amber-50 text-amber-800',
    dot: 'bg-amber-500',
  },
}

const DEFAULT_STYLE = {
  container: 'border-slate-200 bg-slate-100 text-slate-700',
  dot: 'bg-slate-400',
}

function StatusBadge({ status }) {
  const label = status?.trim() || 'Unknown'
  const style = STATUS_STYLES[label] ?? DEFAULT_STYLE

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.container}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {label}
    </span>
  )
}

export default StatusBadge
