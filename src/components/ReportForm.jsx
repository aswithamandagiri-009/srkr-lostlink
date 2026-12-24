import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Camera,
  GraduationCap,
  Hash,
  UploadCloud,
  X,
  CheckCircle2,
  User,
  Phone,
  MapPin,
  Tag,
} from 'lucide-react'
import { useItems } from '../context/ItemsContext'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES } from '../data/sampleItems'
import CameraCapture from './CameraCapture'

const buildInitialForm = (user) => ({
  title: '',
  category: '',
  description: '',
  location: '',
  date: '',
  image: null,
  contactName: user?.name ?? '',
  contactPhone: user?.phone ?? '',
  contactBranch: user?.branch ?? '',
  contactRegNo: user?.regNo ?? '',
})

// Shared by the Report Lost and Report Found pages.
// `type` is 'lost' or 'found' and only changes the wording, the badge
// colour, and the status saved with the item.
export default function ReportForm({ type }) {
  const isLost = type === 'lost'
  const navigate = useNavigate()
  const { user } = useAuth()

  const [form, setForm] = useState(() => buildInitialForm(user))
  const [imagePreview, setImagePreview] = useState(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)

  const { addItem } = useItems()

  const labels = {
    dateLabel: isLost ? 'Date Lost' : 'Date Found',
    locationLabel: isLost ? 'Last Seen Location' : 'Found Location',
    title: isLost ? 'Report a Lost Item' : 'Report a Found Item',
    subtitle: isLost
      ? 'Fill in the details below so the community can help you look for it.'
      : 'Fill in the details below so the owner can find and claim it.',
  }

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleImage = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const ALLOWED_TYPES = ['image/png', 'image/jpeg']
    const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: 'Only PNG or JPG images are allowed.' }))
      e.target.value = ''
      return
    }
    if (file.size > MAX_SIZE_BYTES) {
      setErrors((prev) => ({ ...prev, image: 'Image must be 5 MB or smaller.' }))
      e.target.value = ''
      return
    }
    // Read the chosen file as a data URL so we can show a preview now;
    // real upload to storage comes in a later stage.
    const reader = new FileReader()
    reader.onload = () => {
      setImagePreview(reader.result)
      setForm((prev) => ({ ...prev, image: file }))
      setErrors((prev) => ({ ...prev, image: undefined }))
    }
    reader.readAsDataURL(file)
  }

  const clearImage = () => {
    setImagePreview(null)
    setForm((prev) => ({ ...prev, image: null }))
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (cameraInputRef.current) cameraInputRef.current.value = ''
  }

  const handleCameraCapture = (file, dataUrl) => {
    const ALLOWED_TYPES = ['image/png', 'image/jpeg']
    const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: 'Only PNG or JPG images are allowed.' }))
      setCameraOpen(false)
      return
    }
    if (file.size > MAX_SIZE_BYTES) {
      setErrors((prev) => ({ ...prev, image: 'Image must be 5 MB or smaller.' }))
      setCameraOpen(false)
      return
    }
    setImagePreview(dataUrl)
    setForm((prev) => ({ ...prev, image: file }))
    setErrors((prev) => ({ ...prev, image: undefined }))
    setCameraOpen(false)
  }

  const validate = () => {
    const next = {}
    if (!form.title.trim()) next.title = 'Item name is required.'
    if (!form.category) next.category = 'Please choose a category.'
    if (!form.description.trim()) next.description = 'Please describe the item.'
    if (!form.location.trim()) next.location = `${labels.locationLabel} is required.`
    if (!form.date) next.date = 'Please pick a date.'
    if (!form.contactName.trim()) next.contactName = 'Your name is required.'
    if (!form.contactPhone.trim()) {
      next.contactPhone = 'Phone number is required.'
    } else if (!/^[+\d][\d\s-]{6,}$/.test(form.contactPhone.trim())) {
      next.contactPhone = 'Enter a valid phone number.'
    }
    if (!form.contactBranch.trim()) next.contactBranch = 'Branch is required.'
    if (!form.contactRegNo.trim()) next.contactRegNo = 'Registration number is required.'
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    const result = await addItem({
      type,
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      location: form.location.trim(),
      date: form.date,
      imageFile: form.image,
      contactName: form.contactName.trim(),
      contactPhone: form.contactPhone.trim(),
      contactBranch: form.contactBranch.trim(),
      contactRegNo: form.contactRegNo.trim().toUpperCase(),
    })
    setSubmitting(false)

    if (!result.ok) {
      setSubmitError(result.error)
      return
    }
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancel = () => navigate('/browse')

  if (submitted) {
    return (
      <section className="container-app py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-soft ring-1 ring-navy-100/60">
          <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-500" />
          <h1 className="text-2xl font-extrabold text-navy-900">
            Report Submitted!
          </h1>
          <p className="mt-3 text-navy-600">
            Your {isLost ? 'lost item' : 'found item'} report is now live. It
            already appears on the Browse Items page and in Recently Reported on
            the home page.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/browse"
              className="rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-700"
            >
              View on Browse Page
            </Link>
            <button
              type="button"
              onClick={() => {
                setForm(buildInitialForm(user))
                setImagePreview(null)
                setErrors({})
                setSubmitted(false)
              }}
              className="rounded-full border border-navy-200 px-6 py-3 text-sm font-bold text-navy-800 transition-colors hover:bg-navy-50"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      </section>
    )
  }

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-navy-900 outline-none transition-colors placeholder:text-navy-400 focus:ring-2 ${
      hasError
        ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-100'
        : 'border-navy-200 focus:border-lavender-400 focus:ring-lavender-100'
    }`

  const ErrorText = ({ children }) =>
    children ? <p className="mt-1.5 text-xs font-medium text-rose-600">{children}</p> : null

  const labelClass = 'mb-1.5 block text-sm font-semibold text-navy-800'

  return (
    <section className="container-app py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            {labels.title}
          </h1>
          <p className="mt-3 text-navy-600">{labels.subtitle}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-2xl bg-white p-6 shadow-soft ring-1 ring-navy-100/60 sm:p-10"
        >
          {submitError && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
              {submitError}
            </div>
          )}
          <div>
            <label htmlFor="title" className={labelClass}>Item Name</label>
            <div className="relative">
              <Tag className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g. Black leather wallet"
                className={`${inputClass(errors.title)} pl-11`}
              />
            </div>
            <ErrorText>{errors.title}</ErrorText>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className={labelClass}>Category</label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                className={inputClass(errors.category)}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <ErrorText>{errors.category}</ErrorText>
            </div>
            <div>
              <label htmlFor="date" className={labelClass}>{labels.dateLabel}</label>
              <input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setField('date', e.target.value)}
                max={new Date().toISOString().slice(0, 10)}
                className={inputClass(errors.date)}
              />
              <ErrorText>{errors.date}</ErrorText>
            </div>
          </div>

          <div>
            <label htmlFor="description" className={labelClass}>
              Detailed Description
            </label>
            <textarea
              id="description"
              rows={4}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Colour, brand, markings, contents — anything that identifies it."
              className={`${inputClass(errors.description)} resize-y`}
            />
            <ErrorText>{errors.description}</ErrorText>
          </div>

          <div>
            <label htmlFor="location" className={labelClass}>{labels.locationLabel}</label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                id="location"
                type="text"
                value={form.location}
                onChange={(e) => setField('location', e.target.value)}
                placeholder="e.g. Main Cafeteria, near the entrance"
                className={`${inputClass(errors.location)} pl-11`}
              />
            </div>
            <ErrorText>{errors.location}</ErrorText>
          </div>

          <div>
            <span className={labelClass}>Item Image</span>
            {imagePreview ? (
              <div className="relative w-fit">
                <img
                  src={imagePreview}
                  alt="Item preview"
                  className="h-40 w-auto rounded-xl object-cover ring-1 ring-navy-100"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Remove image"
                  className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-rose-500 text-white shadow-soft transition-colors hover:bg-rose-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-navy-200 bg-navy-50/50 px-6 py-8 text-center">
                <div className="flex flex-col items-center gap-1">
                  <UploadCloud className="h-8 w-8 text-lavender-600" />
                  <span className="text-sm font-semibold text-navy-700">
                    Add a photo of the item
                  </span>
                  <span className="text-xs text-navy-500">PNG or JPG, up to 5 MB</span>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-800 shadow-soft transition-colors hover:border-lavender-400 hover:bg-lavender-50"
                  >
                    <UploadCloud className="h-4 w-4 text-lavender-600" />
                    Choose from Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-full bg-lavender-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-lavender-700 sm:hidden"
                  >
                    <Camera className="h-4 w-4" />
                    Take Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCameraOpen(true)}
                    className="hidden items-center gap-2 rounded-full bg-lavender-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-lavender-700 sm:inline-flex"
                  >
                    <Camera className="h-4 w-4" />
                    Take Photo
                  </button>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              id="image"
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleImage}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              id="camera-image"
              type="file"
              accept="image/png,image/jpeg"
              capture="environment"
              onChange={handleImage}
              className="hidden"
            />
            {cameraOpen && (
              <CameraCapture
                onCapture={handleCameraCapture}
                onClose={() => setCameraOpen(false)}
              />
            )}
            <ErrorText>{errors.image}</ErrorText>
          </div>

          <div className="rounded-xl bg-navy-50/60 p-5 ring-1 ring-navy-100/60">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-navy-700">
                Contact Information
              </h2>
              {user && (
                <span className="text-xs font-medium text-navy-500">
                  Auto-filled from your account
                </span>
              )}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contactName" className={labelClass}>Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    id="contactName"
                    type="text"
                    value={form.contactName}
                    onChange={(e) => setField('contactName', e.target.value)}
                    placeholder="Your name"
                    className={`${inputClass(errors.contactName)} pl-11`}
                  />
                </div>
                <ErrorText>{errors.contactName}</ErrorText>
              </div>
              <div>
                <label htmlFor="contactPhone" className={labelClass}>Phone Number</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    id="contactPhone"
                    type="tel"
                    value={form.contactPhone}
                    onChange={(e) => setField('contactPhone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className={`${inputClass(errors.contactPhone)} pl-11`}
                  />
                </div>
                <ErrorText>{errors.contactPhone}</ErrorText>
              </div>
              <div>
                <label htmlFor="contactBranch" className={labelClass}>Branch</label>
                <div className="relative">
                  <GraduationCap className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    id="contactBranch"
                    type="text"
                    value={form.contactBranch}
                    onChange={(e) => setField('contactBranch', e.target.value)}
                    placeholder="e.g. CSE, ECE"
                    className={`${inputClass(errors.contactBranch)} pl-11`}
                  />
                </div>
                <ErrorText>{errors.contactBranch}</ErrorText>
              </div>
              <div>
                <label htmlFor="contactRegNo" className={labelClass}>Registration Number</label>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    id="contactRegNo"
                    type="text"
                    value={form.contactRegNo}
                    onChange={(e) => setField('contactRegNo', e.target.value)}
                    placeholder="e.g. 22CS001"
                    className={`${inputClass(errors.contactRegNo)} pl-11 uppercase placeholder:normal-case`}
                  />
                </div>
                <ErrorText>{errors.contactRegNo}</ErrorText>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-navy-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-full border border-navy-200 px-8 py-3 text-sm font-bold text-navy-800 transition-colors hover:bg-navy-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-lavender-600 px-8 py-3 text-sm font-bold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-lavender-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Submitting...'
                : isLost
                  ? 'Submit Lost Report'
                  : 'Submit Found Report'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
