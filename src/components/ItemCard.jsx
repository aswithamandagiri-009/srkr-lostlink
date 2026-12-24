import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, CalendarDays, ArrowRight, ImageOff } from 'lucide-react'
import StatusBadge from './StatusBadge'

// A single item preview card, reused on the Home and Browse pages.
export default function ItemCard({ item }) {
  const [imgError, setImgError] = useState(false)
  const showImage = Boolean(item.imageUrl) && !imgError

  return (
    <Link
      to={`/item/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-navy-100/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-lifted"
    >
      <div className="relative h-48 overflow-hidden bg-navy-50">
        {showImage ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-navy-400">
            <ImageOff className="h-8 w-8" />
            <span className="text-xs font-medium">No photo</span>
          </div>
        )}
        <div className="absolute left-3 top-3">
          <StatusBadge type={item.status ?? item.type} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-base font-bold text-navy-900 group-hover:text-navy-600">
          {item.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-navy-600">
          {item.description}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-xs font-medium text-navy-500">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-lavender-600" />
            {item.location}
          </span>
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5 text-lavender-600" />
            {item.date}
          </span>
        </div>
        <span className="mt-2 flex items-center gap-1 text-sm font-semibold text-lavender-700">
          View details
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
