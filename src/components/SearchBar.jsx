import { Search, X } from 'lucide-react'

// Controlled text input used on the Browse page.
// The parent owns the value so it can re-run its filtering on every keystroke.
export default function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? 'Search items...'}
        className="w-full rounded-full border border-navy-200 bg-white py-3 pl-12 pr-12 text-sm text-navy-900 shadow-soft outline-none transition-colors placeholder:text-navy-400 focus:border-lavender-400 focus:ring-2 focus:ring-lavender-200"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-navy-400 transition-colors hover:bg-navy-50 hover:text-navy-700"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
