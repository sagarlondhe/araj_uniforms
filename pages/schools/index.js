import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import SchoolCard from '../../components/SchoolCard'

export default function Schools() {
  const { t } = useTranslation()
  const [schools, setSchools] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('all')
  const [selectedClass, setSelectedClass] = useState('all')
  const [sortBy, setSortBy] = useState('name')

  useEffect(() => {
    fetchSchools()
  }, [])

  const fetchSchools = async () => {
    try {
      const response = await fetch('/api/schools')
      const data = await response.json()
      // Ensure data is an array
      setSchools(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching schools:', error)
      setSchools([]) // Set to empty array on error
    } finally {
      setLoading(false)
    }
  }

  const filteredSchools = (Array.isArray(schools) ? schools : []).filter(school => {
    const matchesSearch = school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         school.address?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLocation = selectedLocation === 'all' || 
                           school.address?.toLowerCase().includes(selectedLocation.toLowerCase())
    const matchesClass = selectedClass === 'all' || 
                        (school.classes && school.classes.some(cls => cls.toString() === selectedClass))
    return matchesSearch && matchesLocation && matchesClass
  }).sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'address') return (a.address || '').localeCompare(b.address || '')
    return 0
  })

  const locations = ['all', ...new Set((Array.isArray(schools) ? schools : []).map(school => {
    const address = school.address || ''
    const parts = address.split(',')
    return parts[parts.length - 2]?.trim() || parts[parts.length - 1]?.trim() || 'Unknown'
  }).filter(location => location !== 'Unknown'))]

  const classes = ['all', ...new Set((Array.isArray(schools) ? schools : []).flatMap(school => school.classes || []))].sort((a, b) => {
    if (a === 'all') return -1
    if (b === 'all') return 1
    return parseInt(a) - parseInt(b)
  })

  return (
    <>
      <Head>
        <title>{`${t('schoolsPage.pageTitle')} | ${t('common.appName')}`}</title>
        <meta name="description" content={t('schoolsPage.metaDescription')} />
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        
        {/* Hero Section */}
        <section className="brand-hero">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                {t('schoolsPage.heroTitle')}
                <span className="hero-highlight block">{t('schoolsPage.heroHighlight')}</span>
              </h1>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                {t('schoolsPage.heroDescription')}
              </p>
              
              {/* Enhanced Search Bar */}
              <div className="max-w-2xl mx-auto mb-8">
                <div className="relative">
                  <div className="flex items-center bg-white bg-opacity-20 backdrop-blur border border-white border-opacity-30 rounded-xl focus-within:bg-opacity-30 focus-within:border-opacity-50">
                    <svg className="w-6 h-6 text-blue-100 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="text"
                      placeholder={t('schoolsPage.searchPlaceholder')}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1 px-4 py-4 bg-transparent text-white placeholder-blue-200 focus:outline-none text-lg"
                    />
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="mr-4 text-blue-200 hover:text-white transition-colors"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="flex items-center justify-center space-x-12 text-lg">
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">{filteredSchools.length}</div>
                  <div className="text-blue-100">{t('schoolsPage.schoolsFoundLabel')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">{locations.length - 1}</div>
                  <div className="text-blue-100">{t('schoolsPage.locationsLabel')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">
                    {classes.length > 1 ? `${Math.min(...classes.filter(c => c !== 'all'))}-${Math.max(...classes.filter(c => c !== 'all'))}` : t('schoolsPage.notAvailable')}
                  </div>
                  <div className="text-blue-100">{t('schoolsPage.classesLabel')}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced Filters Section */}
        <section className="py-8 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{t('schoolsPage.filterSchools')}</h2>
              <div className="text-sm text-gray-600">
                {t('schoolsPage.showingSchools', { count: filteredSchools.length, total: schools.length })}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Location Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('schoolsPage.locationLabel')}</label>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {locations.map(location => (
                    <option key={location} value={location}>
                      {location === 'all' ? t('schoolsPage.allLocations') : location}
                    </option>
                  ))}
                </select>
              </div>

              {/* Class Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('schoolsPage.classLabel')}</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {classes.map(cls => (
                    <option key={cls} value={cls}>
                      {cls === 'all' ? t('schoolsPage.allClasses') : t('schoolsPage.classOption', { class: cls })}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('schoolsPage.sortBy')}</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  <option value="name">{t('schoolsPage.schoolName')}</option>
                  <option value="address">{t('schoolsPage.locationLabel')}</option>
                </select>
              </div>
              
              {/* Clear Filters */}
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedLocation('all')
                    setSelectedClass('all')
                  }}
                  className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  {t('schoolsPage.clearAllFilters')}
                </button>
              </div>
            </div>

            {/* Active Filters */}
            {(searchTerm || selectedLocation !== 'all' || selectedClass !== 'all') && (
              <div className="mt-6 flex items-center flex-wrap gap-3">
                <span className="text-sm font-medium text-gray-700">{t('schoolsPage.activeFilters')}</span>
                {searchTerm && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {t('schoolsPage.searchFilter')}: {searchTerm}
                    <button
                      onClick={() => setSearchTerm('')}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedLocation !== 'all' && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {t('schoolsPage.locationLabel')}: {selectedLocation}
                    <button
                      onClick={() => setSelectedLocation('all')}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedClass !== 'all' && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {t('schoolsPage.classLabel')}: {selectedClass}
                    <button
                      onClick={() => setSelectedClass('all')}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Schools Grid */}
        <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="flex justify-center items-center py-32">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 text-lg font-medium">{t('schoolsPage.loadingSchools')}</p>
                </div>
              </div>
            ) : filteredSchools.length === 0 ? (
              <div className="text-center py-32">
                <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-soft">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-3">{t('schoolsPage.noSchoolsFound')}</h3>
                <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto leading-relaxed">
                  {searchTerm || selectedLocation !== 'all' || selectedClass !== 'all'
                    ? t('schoolsPage.adjustSearch')
                    : t('schoolsPage.noSchoolsAvailable')
                  }
                </p>
                {(searchTerm || selectedLocation !== 'all' || selectedClass !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchTerm('')
                      setSelectedLocation('all')
                      setSelectedClass('all')
                    }}
                    className="rounded-xl bg-primary-700 px-8 py-3 text-lg font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-primary-800 hover:shadow-medium"
                  >
                    {t('schoolsPage.clearAllFilters')}
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-10 flex items-center justify-between border-b border-gray-200 pb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      {t('schoolsPage.schoolCount', { count: filteredSchools.length })}
                    </h2>
                    <p className="text-gray-600">
                      {t('schoolsPage.totalSchools', { count: filteredSchools.length, total: schools.length })}
                    </p>
                  </div>
                  <div className="hidden sm:block">
                    <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
                      <span className="text-sm font-medium text-blue-700">
                        {t('schoolsPage.results', { count: filteredSchools.length })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
                  {filteredSchools.map((school, index) => (
                    <div 
                      key={school._id} 
                      className="transform hover:scale-[1.02] transition-all duration-300 ease-out animate-fade-in"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <SchoolCard school={school} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Enhanced Help Section */}
        <section className="brand-cta py-20 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                {t('schoolsPage.cantFindSchool')}
              </h2>
              <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                {t('schoolsPage.helpDescription')}
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link href="/contact" className="px-8 py-4 bg-yellow-400 text-gray-900 rounded-lg hover:bg-yellow-300 transition-colors font-semibold text-lg inline-block text-center transform hover:scale-105">
                  {t('schoolsPage.contactSupport')}
                </Link>
                <Link href="/request-school" className="px-8 py-4 bg-white bg-opacity-20 backdrop-blur text-white rounded-lg hover:bg-opacity-30 transition-colors font-semibold text-lg border border-white border-opacity-30 transform hover:scale-105">
                  {t('schoolsPage.requestSchool')}
                </Link>
              </div>
              
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="font-semibold mb-2">{t('schoolsPage.quickResponse')}</h3>
                    <p className="text-sm text-blue-100">{t('schoolsPage.responseTime')}</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="font-semibold mb-2">{t('schoolsPage.freeAddition')}</h3>
                    <p className="text-sm text-blue-100">{t('schoolsPage.noCost')}</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h3 className="font-semibold mb-2">{t('schoolsPage.fastSetup')}</h3>
                    <p className="text-sm text-blue-100">{t('schoolsPage.integrationProcess')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    </>
  )
}
