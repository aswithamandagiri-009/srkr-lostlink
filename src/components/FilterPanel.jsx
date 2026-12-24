// Chip-style filter controls for category and item status (Lost / Found).
// Each option is a toggleable pill; `value` is the currently selected one
// and the parent page re-filters when it changes.
export default function FilterPanel({
  title,
  icon: Icon,
  options,
  value,
  onChange,
}) {
  return (
    <div>
      {title && (
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-navy-700">
          {Icon && <Icon className="h-4 w-4 text-lavender-600" />}
          {title}
        </h3>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(selected ? '' : option.value)}
              aria-pressed={selected}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                selected
                  ? 'border-navy-900 bg-navy-900 text-white shadow-soft'
                  : 'border-navy-200 bg-white text-navy-700 hover:border-lavender-400 hover:bg-lavender-50'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
