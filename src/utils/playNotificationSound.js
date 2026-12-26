// Generates a soft, pleasant two-tone notification chime using the built-in
// Web Audio API — no external MP3 files needed.

let sharedAudioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx()
  }
  return sharedAudioCtx
}

// Call once on a user click/tap so browsers allow sound playback later.
export function unlockNotificationSound() {
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {
      // Ignore if browser still blocks audio
    })
  }
}

export function playNotificationSound() {
  const ctx = getAudioContext()
  if (!ctx) return

  const playChime = () => {
    const now = ctx.currentTime
    const notes = [
      { freq: 659.25, start: 0, duration: 0.18 }, // E5
      { freq: 880.0, start: 0.12, duration: 0.28 }, // A5
    ]

    for (const note of notes) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(note.freq, now + note.start)

      gain.gain.setValueAtTime(0.0001, now + note.start)
      gain.gain.exponentialRampToValueAtTime(0.18, now + note.start + 0.02)
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration,
      )

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now + note.start)
      osc.stop(now + note.start + note.duration + 0.02)
    }
  }

  try {
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(playChime)
        .catch(() => {
          // Ignore autoplay restriction until user interacts with page
        })
    } else {
      playChime()
    }
  } catch {
    // Ignore audio errors on unsupported devices
  }
}
