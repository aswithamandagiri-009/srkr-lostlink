import { useId } from 'react'

// Custom interlocking-link emblem for LostLink — two linked rings
// representing lost items reunited with their owners, plus a glowing center dot.
export default function LostLinkLogo({ className = 'h-10 w-10' }) {
  const uid = useId()
  const linkGradId = `ll-link-${uid}`
  const bgGradId = `ll-bg-${uid}`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={linkGradId} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c6bdf1" />
          <stop offset="50%" stopColor="#8d74dd" />
          <stop offset="100%" stopColor="#6843b6" />
        </linearGradient>
        <linearGradient id={bgGradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#172b52" />
          <stop offset="100%" stopColor="#0a152b" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${bgGradId})`} />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        stroke="#c6bdf1"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <g transform="rotate(-35 32 32)">
        <rect
          x="14"
          y="23"
          width="22"
          height="18"
          rx="9"
          stroke={`url(#${linkGradId})`}
          strokeWidth="4.5"
        />
        <rect
          x="28"
          y="23"
          width="22"
          height="18"
          rx="9"
          stroke="#ffffff"
          strokeWidth="4.5"
        />
      </g>
      <circle cx="32" cy="32" r="4" fill="#34d399" />
      <circle
        cx="32"
        cy="32"
        r="6.5"
        stroke="#34d399"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
    </svg>
  )
}
