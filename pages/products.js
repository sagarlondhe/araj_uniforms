import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Header from '../components/Header'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import useCart from '../store/cartStore'
import { useTranslation } from 'react-i18next'

export default function Products() {
  const { t } = useTranslation()
  const [products, setProducts] = useState([])
  const [schoolsData, setSchoolsData] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSchool, setSelectedSchool] = useState('all')
  const [selectedClass, setSelectedClass] = useState('all')
  const [selectedGender, setSelectedGender] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  
  const add = useCart(s=>s.addItem)
  const setMeta = useCart(s=>s.setMeta)

  useEffect(() => {
    fetchProducts()
    fetchSchools()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products')
      const data = await response.json()
      // Ensure data is an array
      setProducts(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching products:', error)
      setProducts([]) // Set to empty array on error
    } finally {
      setLoading(false)
    }
  }

  const fetchSchools = async () => {
    try {
      const response = await fetch('/api/schools')
      const data = await response.json()
      // Ensure data is an array
      setSchoolsData(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching schools:', error)
      setSchoolsData([]) // Set to empty array on error
    }
  }

  const onAdd = (item) => {
    if (selectedSchool === 'all') {
      alert(t('products.selectSchoolFirst'))
      return false
    }
    
    // ProductCard already sets the size, so we just add the item with school info
    const itemWithSchoolInfo = {
      ...item,
      schoolId: item.schoolId || selectedSchool,
      schoolName: item.schoolName || schoolNameMap?.[selectedSchool] || '',
      schoolAddress: item.schoolAddress || schoolsData.find(s => s._id === selectedSchool)?.address || '',
      className: item.className || (selectedClass !== 'all' ? selectedClass : '')
    }
    add(itemWithSchoolInfo)
    // set cart meta so cart page shows school/class by default
    setMeta({ schoolName: itemWithSchoolInfo.schoolName, className: itemWithSchoolInfo.className })
    return true
  }

  const filteredProducts = (Array.isArray(products) ? products : []).filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSchool = selectedSchool === 'all' || product.schoolId === selectedSchool
    const matchesClass = selectedClass === 'all' || Number(product.class) === Number(selectedClass)
    const matchesGender = selectedGender === 'all' || product.gender === selectedGender
    return matchesSearch && matchesSchool && matchesClass && matchesGender
  }).sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'price-low') return a.price - b.price
    if (sortBy === 'price-high') return b.price - a.price
    return 0
  })

  const schools = ['all', ...schoolsData.map(school => school._id)]
  const genders = ['all', 'boys', 'girls', 'unisex']

  // Create a mapping of school IDs to school names
  const schoolNameMap = schoolsData.reduce((acc, school) => {
    acc[school._id] = school.name
    return acc
  }, {})

  const schoolInfo = {
    schoolId: selectedSchool !== 'all' ? selectedSchool : '',
    schoolName: selectedSchool !== 'all' ? schoolNameMap[selectedSchool] : '',
    schoolAddress: selectedSchool !== 'all' ? schoolsData.find(s => s._id === selectedSchool)?.address || '' : '',
    className: selectedClass !== 'all' ? selectedClass : ''
  }

  return (
    <>
      <Head>
        <title>{`${t('products.hero.title')} ${t('products.hero.subtitle')} | ${t('common.appName')}`}</title>
        <meta name="description" content={t('products.hero.description')} />
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        
        {/* Hero Section */}
        <section className="brand-hero">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                {t('products.hero.title')}
                <span className="hero-highlight block">{t('products.hero.subtitle')}</span>
              </h1>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                {t('products.hero.description')}
              </p>
              
              {/* Quick Stats */}
              <div className="flex items-center justify-center space-x-12 text-lg">
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">{products.length}+</div>
                  <div className="text-blue-100">{t('products.stats.products')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">{schoolsData.length}+</div>
                  <div className="text-blue-100">{t('products.stats.schools')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">100%</div>
                  <div className="text-blue-100">{t('products.stats.quality')}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Filters Section */}
        <section className="py-8 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{t('products.browseProducts')}</h2>
              <div className="text-sm text-gray-600">
                {t('products.showing', { current: filteredProducts.length, total: products.length })}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {/* Search */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('products.search')}</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder={t('products.searchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* School Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('products.school')}</label>
                <select
                  value={selectedSchool}
                  onChange={(e) => {
                    setSelectedSchool(e.target.value)
                    setSelectedClass('all')
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {schools.map(school => (
                    <option key={school} value={school}>
                      {school === 'all' ? t('products.allSchools') : schoolNameMap[school] || school}
                    </option>
                  ))}
                </select>
              </div>

              {/* Class Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('products.class')}</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  disabled={selectedSchool === 'all'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="all">{t('products.allClasses')}</option>
                  {selectedSchool !== 'all' && schoolsData.find(s => s._id === selectedSchool)?.classes?.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>

              {/* Gender Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('products.gender')}</label>
                <select
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {genders.map(gender => (
                    <option key={gender} value={gender}>
                      {gender === 'all' ? t('products.allGenders') : gender.charAt(0).toUpperCase() + gender.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('products.sortBy')}</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="name">{t('products.sortName')}</option>
                  <option value="price-low">{t('products.sortPriceLow')}</option>
                  <option value="price-high">{t('products.sortPriceHigh')}</option>
                </select>
              </div>
            </div>

            {/* Active Filters */}
            {(searchTerm || selectedSchool !== 'all' || selectedClass !== 'all' || selectedGender !== 'all') && (
              <div className="mt-6 flex items-center flex-wrap gap-3">
                <span className="text-sm font-medium text-gray-700">{t('products.activeFilters')}:</span>
                {searchTerm && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {t('products.searchLabel')}: {searchTerm}
                    <button
                      onClick={() => setSearchTerm('')}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedSchool !== 'all' && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {t('products.schoolLabel')}: {schoolNameMap[selectedSchool] || selectedSchool}
                    <button
                      onClick={() => {
                        setSelectedSchool('all')
                        setSelectedClass('all')
                      }}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedClass !== 'all' && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {t('products.classLabel')}: {selectedClass}
                    <button
                      onClick={() => setSelectedClass('all')}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedGender !== 'all' && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {t('products.genderLabel')}: {selectedGender}
                    <button
                      onClick={() => setSelectedGender('all')}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedSchool('all')
                    setSelectedClass('all')
                    setSelectedGender('all')
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  {t('products.clearAllFilters')}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Products Grid */}
        <section className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="flex justify-center items-center py-32">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 text-lg">{t('products.loading')}</p>
                </div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-32">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m0 0l-8-4m16 0l-8 4m0 0v10a2 2 0 002 2H4a2 2 0 01-2-2V7m8 4v10m0 0v10a2 2 0 002 2h3m-6 0h6" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{t('products.noProductsFound')}</h3>
                <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                  {searchTerm || selectedSchool !== 'all' || selectedClass !== 'all' || selectedGender !== 'all'
                    ? t('products.tryAdjustingFilters')
                    : t('products.noProductsAvailable')
                  }
                </p>
                {(searchTerm || selectedSchool !== 'all' || selectedClass !== 'all' || selectedGender !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchTerm('')
                      setSelectedSchool('all')
                      setSelectedClass('all')
                      setSelectedGender('all')
                    }}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
                  >
                    {t('products.clearAllFilters')}
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-8 flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {filteredProducts.length} {t('products.product', { count: filteredProducts.length })} {t('products.found')}
                  </h2>
                  <div className="text-sm text-gray-600">
                    {filteredProducts.length} {t('products.of')} {products.length} {t('products.totalProducts')}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                  {filteredProducts.map((product, index) => (
                    <div 
                      key={product._id} 
                      className="transform hover:scale-105 transition-all duration-200"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <ProductCard product={product} onAdd={onAdd} schoolInfo={schoolInfo} schoolNameMap={schoolNameMap} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="brand-cta py-20 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                {t('products.cta.title')}
              </h2>
              <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                {t('products.cta.description')}
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link href="/schools" className="px-8 py-4 bg-yellow-400 text-gray-900 rounded-lg hover:bg-yellow-300 transition-colors font-semibold text-lg inline-block text-center transform hover:scale-105">
                  {t('products.cta.browseBySchool')}
                </Link>
                <Link href="/contact" className="px-8 py-4 bg-white bg-opacity-20 backdrop-blur text-white rounded-lg hover:bg-opacity-30 transition-colors font-semibold text-lg border border-white border-opacity-30 transform hover:scale-105">
                  {t('products.cta.contactSupport')}
                </Link>
              </div>
              
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h3 className="font-semibold mb-2">{t('products.cta.expertHelp')}</h3>
                    <p className="text-sm text-blue-100">{t('products.cta.teamReady')}</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="font-semibold mb-2">{t('products.cta.customOrders')}</h3>
                    <p className="text-sm text-blue-100">{t('products.cta.specialRequests')}</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="font-semibold mb-2">{t('products.cta.fastDelivery')}</h3>
                    <p className="text-sm text-blue-100">{t('products.cta.quickShipping')}</p>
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
