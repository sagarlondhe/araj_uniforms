import { useState } from 'react'
import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import useToast from '../store/toastStore'

async function fetchJSON(url, opts = {}){
  const res = await fetch(url, opts)
  return res.json()
}

export default function RequestSchool() {
  const [formData, setFormData] = useState({
    schoolName: '',
    address: '',
    classes: '',
    logo: '',
    contactName: '',
    contactPhone: '',
    contactEmail: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const showToast = useToast(s => s.showToast)

  const uploadImageFile = async (file) => {
    if (!file) return null
    const reader = new FileReader()
    return await new Promise((res, rej) => {
      reader.onload = async () => {
        const dataUrl = reader.result
        const out = await fetchJSON('/api/upload', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify({ image: dataUrl }) 
        })
        res(out.url)
      }
      reader.onerror = rej
      reader.readAsDataURL(file)
    })
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/school-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setShowSuccess(true)
        setFormData({
          schoolName: '',
          address: '',
          classes: '',
          logo: '',
          contactName: '',
          contactPhone: '',
          contactEmail: ''
        })
      } else {
        const error = await response.json()
        showToast(error.error || 'Failed to submit request', 'error')
      }
    } catch (error) {
      showToast('Failed to submit request. Please try again.', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Head>
        <title>Request Your School - Araj Uniforms</title>
        <meta name="description" content="Request your school to be added to our uniform catalog" />
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />

        {/* Hero Section */}
        <section className="relative bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Request Your
                <span className="block text-yellow-300">School</span>
              </h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                Don't see your school? Submit a request and we'll add it to our catalog
              </p>
            </div>
          </div>
        </section>

        <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            {showSuccess ? (
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Request Submitted Successfully!</h2>
                <p className="text-lg text-gray-600 mb-6">
                  Thank you for your interest. Our team will contact you within 24-48 hours to confirm the details.
                </p>
                <button
                  onClick={() => setShowSuccess(false)}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">School Information</h2>
                  <p className="text-gray-600">Please provide your school details below</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                {/* School Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    School Name *
                  </label>
                  <input
                    type="text"
                    name="schoolName"
                    value={formData.schoolName}
                    onChange={handleChange}
                    onInput={(e) => {
                      e.target.value = e.target.value.replace(/[^a-zA-Z0-9\s]/g, '')
                    }}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter school name"
                    pattern="[a-zA-Z0-9\s]{3,}"
                  />
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    School Address *
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="Enter complete school address"
                  />
                </div>

                {/* Classes */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Classes (comma-separated) *
                  </label>
                  <input
                    type="text"
                    name="classes"
                    value={formData.classes}
                    onChange={handleChange}
                    onInput={(e) => {
                      e.target.value = e.target.value.replace(/[^0-9,\s]/g, '')
                    }}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 1, 2, 3, 4, 5, 6, 7, 8, 9, 10"
                    pattern="[0-9,\s]+"
                  />
                  <p className="mt-1 text-sm text-gray-500">Enter class numbers separated by commas</p>
                </div>

                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    School Logo (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      setIsUploading(true)
                      try {
                        const url = await uploadImageFile(file)
                        setFormData({ ...formData, logo: url })
                        showToast('Logo uploaded successfully', 'success')
                      } catch (error) {
                        showToast('Failed to upload logo', 'error')
                      } finally {
                        setIsUploading(false)
                      }
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isUploading}
                  />
                  {isUploading && (
                    <p className="mt-2 text-sm text-blue-600">Uploading logo...</p>
                  )}
                  {formData.logo && (
                    <div className="mt-3">
                      <img src={formData.logo} alt="School Logo Preview" className="w-24 h-24 object-cover rounded-lg border border-gray-200" />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, logo: '' })}
                        className="mt-2 text-sm text-red-600 hover:text-red-700"
                      >
                        Remove Logo
                      </button>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h3>
                </div>

                {/* Contact Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Contact Person Name *
                  </label>
                  <input
                    type="text"
                    name="contactName"
                    value={formData.contactName}
                    onChange={handleChange}
                    onInput={(e) => {
                      e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, '')
                    }}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Your name"
                    pattern="[a-zA-Z\s]{3,}"
                  />
                </div>

                {/* Contact Phone */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Contact Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    onInput={(e) => {
                      e.target.value = e.target.value.replace(/[^0-9]/g, '')
                    }}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Your 10-digit mobile number"
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    inputMode="numeric"
                  />
                </div>

                {/* Contact Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Contact Email (optional)
                  </label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    onInput={(e) => {
                      e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9@._-]/g, '')
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="your.email@example.com"
                    pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition transform hover:scale-105 ${
                      isSubmitting
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                        Submitting...
                      </>
                    ) : (
                      'Submit School Request'
                    )}
                  </button>
                </div>
              </form>

              {/* Info Box */}
              <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <svg className="w-6 h-6 text-blue-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h4 className="font-semibold text-blue-900 mb-1">What happens next?</h4>
                    <p className="text-sm text-blue-800">
                      Our team will review your request and contact you at the provided phone number to confirm the details before adding your school to our catalog.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Back to Schools */}
            <div className="mt-8 text-center">
              <a
                href="/schools"
                className="inline-flex items-center px-6 py-3 bg-white text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Schools
              </a>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  )
}
