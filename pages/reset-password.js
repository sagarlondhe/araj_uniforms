import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useTranslation } from 'react-i18next'

export default function ResetPassword() {
  const { t } = useTranslation()
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [tokenValid, setTokenValid] = useState(true)
  const router = useRouter()

  useEffect(() => {
    if (router.isReady && !router.query.token) {
      setTokenValid(false)
      setError(t('resetPassword.invalidLinkTitle'))
    }
  }, [router.isReady, router.query])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    if (formData.password !== formData.confirmPassword) {
      setError(t('resetPassword.passwordMismatch'))
      setLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError(t('resetPassword.passwordTooShort'))
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token: router.query.token,
          newPassword: formData.password
        })
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(t('resetPassword.success'))
        
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      } else {
        setError(data.message || t('resetPassword.failed'))
      }
    } catch (err) {
      setError(t('resetPassword.networkError'))
    } finally {
      setLoading(false)
    }
  }

  if (!tokenValid) {
    return (
      <>
        <Head>
          <title>{`${t('resetPassword.invalidLinkTitle')} - ${t('common.appName')}`}</title>
        </Head>
        <div className="flex min-h-screen flex-col bg-gray-50">
          <Header />
          <main className="flex flex-1 items-center px-4 py-12">
            <div className="mx-auto w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-medium sm:p-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v3m0 4h.01M10.3 3.9L2.7 17a2 2 0 001.7 3h15.2a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
                </svg>
              </div>
              <h1 className="mt-5 text-2xl font-bold text-gray-900">{t('resetPassword.invalidLinkTitle')}</h1>
              <p className="mt-2 text-sm leading-6 text-gray-600">{t('resetPassword.invalidLinkDescription')}</p>
              <a href="/forgot-password" className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-primary-700 px-5 py-3 font-semibold text-white transition hover:bg-primary-800">
                {t('resetPassword.requestNewLink')}
              </a>
            </div>
          </main>
          <Footer />
        </div>
      </>
    )
  }

  return (
    <>
      <Head>
        <title>{`${t('resetPassword.pageTitle')} - ${t('common.appName')}`}</title>
        <meta name="description" content={t('resetPassword.description')} />
      </Head>

      <div className="flex min-h-screen flex-col bg-gray-50">
        <Header />
        <main className="flex flex-1 flex-col">
          <section className="brand-hero px-4 py-12 sm:py-16">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-3xl font-bold sm:text-4xl">{t('resetPassword.pageTitle')}</h1>
              <p className="mt-3 text-blue-100">{t('resetPassword.description')}</p>
            </div>
          </section>
          <div className="mx-auto w-full max-w-lg flex-1 px-4 pb-14">
            <form className="-mt-5 space-y-5 rounded-3xl border border-gray-200 bg-white p-6 shadow-medium sm:p-8" onSubmit={handleSubmit}>
              {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              {success && <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>}

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-gray-700">{t('resetPassword.newPassword')}</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
                  placeholder={t('resetPassword.newPasswordPlaceholder')}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-gray-700">{t('resetPassword.confirmPassword')}</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
                  placeholder={t('resetPassword.confirmPasswordPlaceholder')}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center rounded-xl bg-primary-700 px-4 py-3 font-semibold text-white shadow-soft transition hover:bg-primary-800 hover:shadow-medium disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? t('resetPassword.submitting') : t('resetPassword.submit')}
              </button>
              <div className="border-t border-gray-100 pt-4 text-center">
                <a href="/login" className="text-sm font-semibold text-primary-700 hover:text-primary-900">
                  {t('resetPassword.backToSignIn')}
                </a>
              </div>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}
