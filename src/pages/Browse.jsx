import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Layers, Scale, FilterX, SearchX } from 'lucide-react'
import { useItems } from '../context/ItemsContext'
import { CATEGORIES } from '../data/sampleItems'
import ItemCard from '../components/ItemCard'
import SearchBar from '../components/SearchBar'
import FilterPanel from '../components/FilterPanel'

const statusOptions = [
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
  { value: 'pending', label: 'Pending' },
  { value: 'claimed', label: 'Claimed' },
]

const categoryOptions = CATEGORIES.map((category) => ({
  value: category,
  label: category,
}))

export default function Browse() {
  const { items, loading, error } = useItems()
  // Read `?type=lost` / `?type=found` so links from Home and the footer
  // can open this page pre-filtered.
  const [searchParams] = useSearchParams()
  const initialStatus = searchParams.get('type') ?? ''

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState(initialStatus)

  // Filtering is a pure calculation on top of the current state,
  // recomputed only when the list or any filter changes.
  const filteredItems = useMemo(() => {
    const text = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchesStatus = !status || (item.status ?? item.type) === status
      const matchesCategory = !category || item.category === category
      const matchesText =
        !text ||
        [item.title, item.description, item.location].some((field) =>
          field.toLowerCase().includes(text),
        )
      return matchesStatus && matchesCategory && matchesText
    })
  }, [items, query, category, status])

  const hasFilters = query || category || status

  return (
    <section className="container-app py-12">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
          Browse Items
        </h1>
        <p className="mt-3 text-navy-600">
          Search through everything reported lost or found on campus.
        </p>
      </div>

      <div className="mb-8 space-y-6 rounded-2xl bg-white p-6 shadow-soft ring-1 ring-navy-100/60">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by name, description or location..."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <FilterPanel
            title="Status"
            icon={Scale}
            options={statusOptions}
            value={status}
            onChange={setStatus}
          />
          <FilterPanel
            title="Category"
            icon={Layers}
            options={categoryOptions}
            value={category}
            onChange={setCategory}
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-navy-600">
          Showing <span className="font-bold text-navy-900">{filteredItems.length}</span>{' '}
          {filteredItems.length === 1 ? 'item' : 'items'}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('')
              setStatus('')
            }}
            className="flex items-center gap-2 rounded-full border border-navy-200 px-4 py-2 text-sm font-semibold text-navy-700 transition-colors hover:border-lavender-400 hover:bg-lavender-50"
          >
            <FilterX className="h-4 w-4" />
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          Could not load items: {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white p-16 text-center shadow-soft ring-1 ring-navy-100/60">
          <span className="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-4 border-lavender-200 border-t-lavender-600" />
          <p className="text-sm font-medium text-navy-600">Loading items...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-white p-16 text-center shadow-soft ring-1 ring-navy-100/60">
          <SearchX className="mx-auto mb-4 h-10 w-10 text-lavender-400" />
          <h3 className="text-lg font-bold text-navy-900">No items found</h3>
          <p className="mt-2 text-sm text-navy-600">
            Nothing matches your search. Try clearing the filters or a different keyword.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  )
}
