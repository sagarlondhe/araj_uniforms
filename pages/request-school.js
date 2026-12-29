import { useState } from 'react'
import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import useToast from '../store/toastStore'
import { useTranslation } from 'react-i18next'

async function fetchJSON(url, opts = {}){
  const res = await fetch(url, opts)
  return res.json()
}

export default function RequestSchool() {
  const { t } = useTranslation()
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
        try {
          const dataUrl = reader.result
          const out = await fetchJSON('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: dataUrl })
          })
          if (!out.url) {
            throw new Error(out.error || 'Image upload failed')
          }
          res(out.url)
        } catch (error) {
          rej(error)
        }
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
        showToast(error.error || t('requestSchool.submitFailed'), 'error')
      }
    } catch (error) {
      showToast(t('requestSchool.submitError'), 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Head>
        <title>{`${t('requestSchool.hero.title')} ${t('requestSchool.hero.subtitle')} | ${t('common.appName')}`}</title>
        <meta name="description" content={t('requestSchool.hero.description')} />
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />

        {/* Hero Section */}
        <section className="brand-hero py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {t('requestSchool.hero.title')}
                <span className="hero-highlight block">{t('requestSchool.hero.subtitle')}</span>
              </h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                {t('requestSchool.hero.description')}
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
                <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('requestSchool.successTitle')}</h2>
                <p className="text-lg text-gray-600 mb-6">
                  {t('requestSchool.successDescription')}
                </p>
                <button
                  onClick={() => setShowSuccess(false)}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  {t('requestSchool.submitAnother')}
                </button>
              </div>
            ) : (
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-medium sm:p-8">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('requestSchool.schoolInfo.title')}</h2>
                  <p className="text-gray-600">{t('requestSchool.schoolInfo.description')}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                {/* School Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {t('requestSchool.schoolName')}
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
                    placeholder={t('requestSchool.schoolNamePlaceholder')}
                    pattern="[a-zA-Z0-9\s]{3,}"
                  />
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {t('requestSchool.schoolAddress')}
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder={t('requestSchool.schoolAddressPlaceholder')}
                  />
                </div>

                {/* Classes */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {t('requestSchool.classes')}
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
                    placeholder={t('requestSchool.classesPlaceholder')}
                    pattern="[0-9,\s]+"
                  />
                  <p className="mt-1 text-sm text-gray-500">{t('requestSchool.classesHelp')}</p>
                </div>

                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {t('requestSchool.schoolLogo')}
                  </label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/gif,image/webp"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      setIsUploading(true)
                      try {
                        const url = await uploadImageFile(file)
                        setFormData(current => ({ ...current, logo: url }))
                        showToast(t('requestSchool.logoSuccess'), 'success')
                      } catch (error) {
                        showToast(t('requestSchool.logoFailed'), 'error')
                      } finally {
                        setIsUploading(false)
                      }
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isUploading}
                  />
                  {isUploading && (
                    <p className="mt-2 text-sm text-blue-600">{t('requestSchool.uploadingLogo')}</p>
                  )}
                  {formData.logo && (
                    <div className="mt-3">
                      <img src={formData.logo} alt={t('requestSchool.logoAlt')} className="w-24 h-24 object-cover rounded-lg border border-gray-200" />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, logo: '' })}
                        className="mt-2 text-sm text-red-600 hover:text-red-700"
                      >
                        {t('requestSchool.removeLogo')}
                      </button>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{t('requestSchool.contactInfo.title')}</h3>
                </div>

                {/* Contact Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {t('requestSchool.contactName')}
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
                    placeholder={t('requestSchool.contactNamePlaceholder')}
                    pattern="[a-zA-Z\s]{3,}"
                  />
                </div>

                {/* Contact Phone */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {t('requestSchool.contactPhone')}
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
                    placeholder={t('requestSchool.contactPhonePlaceholder')}
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    inputMode="numeric"
                  />
                </div>

                {/* Contact Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {t('requestSchool.contactEmail')}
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
                    placeholder={t('requestSchool.contactEmailPlaceholder')}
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
                        {t('requestSchool.submitting')}
                      </>
                    ) : (
                      t('requestSchool.submit')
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
                    <h4 className="font-semibold text-blue-900 mb-1">{t('requestSchool.infoBox.title')}</h4>
                    <p className="text-sm text-blue-800">
                      {t('requestSchool.infoBox.description')}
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
                {t('requestSchool.backToSchools')}
              </a>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  )
}
