import { useEffect, useRef, useState } from 'react'
import { Camera, X, AlertCircle } from 'lucide-react'

// Live camera modal used by ReportForm.
// Requests the back camera on phones (`facingMode: { ideal: 'environment' }`)
// and falls back smoothly to the default webcam on laptops/desktops.
export default function CameraCapture({ onCapture, onClose }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const fallbackInputRef = useRef(null)

  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [capturing, setCapturing] = useState(false)

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  useEffect(() => {
    let cancelled = false

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          'Live camera is not available in this browser or connection. Use the button below to open your device camera or choose from gallery.',
        )
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        })

        // If the modal closed while waiting for permission (or StrictMode cleanup ran),
        // stop the stream immediately so the camera light turns off.
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      } catch {
        if (!cancelled) {
          setError(
            'Could not access the camera. Please allow camera permission, or use the button below to open your device camera.',
          )
        }
      }
    }

    startCamera()

    return () => {
      cancelled = true
      stopStream()
    }
  }, [])

  const handleClose = () => {
    stopStream()
    onClose()
  }

  const handleCapture = () => {
    const video = videoRef.current
    if (!video || !ready || capturing) return

    setCapturing(true)
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    canvas.toBlob(
      (blob) => {
        stopStream()
        if (!blob) {
          setCapturing(false)
          setError('Failed to capture photo. Please try again.')
          return
        }
        const file = new File([blob], `camera-photo-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        })
        onCapture(file, dataUrl)
      },
      'image/jpeg',
      0.85,
    )
  }

  const handleFallbackChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      stopStream()
      onCapture(file, reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Take a photo"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-lifted ring-1 ring-navy-100">
        <div className="flex items-center justify-between border-b border-navy-100 px-5 py-4">
          <div className="flex items-center gap-2 text-navy-900">
            <Camera className="h-5 w-5 text-lavender-600" />
            <h2 className="text-base font-bold">Take a Photo</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close camera"
            className="rounded-lg p-1.5 text-navy-500 transition-colors hover:bg-navy-50 hover:text-navy-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative bg-navy-950">
          {error ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 px-6 py-10 text-center text-navy-100">
              <AlertCircle className="h-10 w-10 text-lavender-300" />
              <p className="max-w-sm text-sm leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={() => fallbackInputRef.current?.click()}
                className="mt-2 rounded-full bg-lavender-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-lavender-700"
              >
                Open Device Camera
              </button>
              <input
                ref={fallbackInputRef}
                type="file"
                accept="image/jpeg,image/png"
                capture="environment"
                onChange={handleFallbackChange}
                className="hidden"
              />
            </div>
          ) : (
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={() => setReady(true)}
                className="h-full w-full object-cover"
              />
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-navy-100">
                  Starting camera...
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-navy-100 px-5 py-4">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full border border-navy-200 px-6 py-2.5 text-sm font-bold text-navy-800 transition-colors hover:bg-navy-50"
          >
            Cancel
          </button>
          {!error && (
            <button
              type="button"
              onClick={handleCapture}
              disabled={!ready || capturing}
              className="flex items-center gap-2 rounded-full bg-lavender-600 px-6 py-2.5 text-sm font-bold text-white shadow-soft transition-colors hover:bg-lavender-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Camera className="h-4 w-4" />
              {capturing ? 'Capturing...' : 'Capture Photo'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
