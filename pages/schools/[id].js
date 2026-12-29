import Header from '../../components/Header'
import Footer from '../../components/Footer'
import ProductCard from '../../components/ProductCard'
import useSWR from 'swr'
import { useState } from 'react'
import useCart from '../../store/cartStore'
import Link from 'next/link'

const fetcher = (url)=>fetch(url).then(r=>r.json())

export default function SchoolPage({query}){
  const {data:school} = useSWR('/api/schools/'+query.id, fetcher)
  const {data:products} = useSWR(`/api/products?schoolId=${query.id}`, fetcher, {fallbackData:[]})
  const add = useCart(s=>s.addItem)
  const setMeta = useCart(s=>s.setMeta)
  const [selectedClass, setSelectedClass] = useState(null)
  const [selectedGender, setSelectedGender] = useState('')

  const onAdd = (item)=>{
    // ProductCard already sets the size, so we just add the item with school info
    const itemWithSchoolInfo = {
      ...item,
      schoolId: item.schoolId || query.id,
      schoolName: item.schoolName || school?.name || '',
      schoolAddress: item.schoolAddress || school?.address || '',
      className: item.className || selectedClass || (school?.classes && school.classes[0]) || ''
    }
    add(itemWithSchoolInfo)
    // set cart meta so cart page shows school/class by default
    setMeta({ schoolName: itemWithSchoolInfo.schoolName, className: itemWithSchoolInfo.className })
    return true
  }

  const schoolInfo = {
    schoolId: query.id,
    schoolName: school?.name || '',
    schoolAddress: school?.address || '',
    className: selectedClass || (school?.classes && school.classes[0]) || ''
  }

  const activeClass = selectedClass || school?.classes?.[0]
  const filteredProducts = (Array.isArray(products) ? products : []).filter((product) => {
    const matchesClass = !activeClass || Number(product.class) === Number(activeClass)
    const matchesGender = !selectedGender || product.gender === selectedGender
    return matchesClass && matchesGender
  })
  const productCount = filteredProducts.length

  if(!school) return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-grow">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <svg className="w-10 h-10 text-blue-600 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Loading School Information</h3>
            <p className="text-gray-600 text-lg">Please wait while we fetch the details...</p>
          </div>
        </div>
      </main>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      {/* Hero Section */}
      <section className="brand-hero">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex flex-col lg:flex-row items-center gap-8">
              {school.logo && (
                <div className="flex-shrink-0">
                  <img 
                    src={school.logo} 
                    alt={`${school.name} logo`}
                    className="w-32 h-32 object-cover rounded-2xl shadow-2xl border-4 border-white border-opacity-30"
                  />
                </div>
              )}
              <div className="flex-1 text-center lg:text-left">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                  {school.name}
                  <span className="hero-highlight block">Uniforms</span>
                </h1>
                <div className="flex items-center justify-center lg:justify-start space-x-3 text-xl text-blue-100">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{school.address}</span>
                </div>
                {school.classes && school.classes.length > 0 && (
                  <div className="mt-4 flex items-center justify-center lg:justify-start space-x-3">
                    <div className="bg-white bg-opacity-20 backdrop-blur rounded-full px-6 py-2">
                      <span className="text-lg font-semibold">
                        Classes {Math.min(...school.classes)} - {Math.max(...school.classes)}
                      </span>
                    </div>
                    <span className="text-lg text-blue-100">({school.classes.length} grades available)</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        </section>

        {/* Enhanced Filters Section */}
        <section className="py-8 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Filter Products</h2>
              <div className="text-sm text-gray-600">
                Showing {productCount} products
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Class</label>
                <select 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                  value={selectedClass|| (school.classes?.[0]||'')} 
                  onChange={e=>setSelectedClass(e.target.value)}
                >
                  {(school.classes||[]).map(c=> (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
                <select 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                  value={selectedGender} 
                  onChange={e=>setSelectedGender(e.target.value)}
                >
                  <option value="">All Genders</option>
                  <option value="boys">Boys</option>
                  <option value="girls">Girls</option>
                </select>
              </div>
            </div>
            
            {/* Active Filters Display */}
            {(selectedClass || selectedGender) && (
              <div className="mt-6 flex items-center flex-wrap gap-3">
                <span className="text-sm font-medium text-gray-700">Active Filters:</span>
                {selectedClass && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Class: {selectedClass}
                    <button 
                      onClick={() => setSelectedClass(null)}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedGender && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Gender: {selectedGender.charAt(0).toUpperCase() + selectedGender.slice(1)}
                    <button 
                      onClick={() => setSelectedGender('')}
                      className="ml-2 text-blue-600 hover:text-blue-800 font-bold"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button 
                  onClick={() => {
                    setSelectedClass(null)
                    setSelectedGender('')
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Products Section */}
        <section className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {productCount === 0 ? (
              <div className="text-center py-32">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">No Products Found</h3>
                <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                  {selectedClass || selectedGender
                    ? 'Try adjusting your filters to see more products'
                    : 'No products are available for this school at the moment.'
                  }
                </p>
                {(selectedClass || selectedGender) && (
                  <button 
                    onClick={() => {
                      setSelectedClass(null)
                      setSelectedGender('')
                    }}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-8 flex items-center justify-between">
                  <h2 className="text-3xl font-bold text-gray-900">
                    Available Products
                    <span className="text-lg font-normal text-gray-600 ml-3">({productCount} items)</span>
                  </h2>
                  {(selectedClass || selectedGender) && (
                    <button 
                      onClick={() => {
                        setSelectedClass(null)
                        setSelectedGender('')
                      }}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {filteredProducts.map((product, index) => (
                    <div 
                      key={product._id || product.id} 
                      className="transform hover:scale-105 transition-all duration-200"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <ProductCard product={product} onAdd={onAdd} schoolInfo={schoolInfo} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
        
        {/* Back to Schools CTA */}
        <section className="brand-cta py-16 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Looking for Different School?
              </h2>
              <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                Browse our complete list of partner schools
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link href="/schools" className="px-8 py-4 bg-yellow-400 text-gray-900 rounded-lg hover:bg-yellow-300 transition-colors font-semibold text-lg inline-block text-center transform hover:scale-105">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Browse All Schools
                </Link>
                <Link href="/" className="px-8 py-4 bg-white bg-opacity-20 backdrop-blur text-white rounded-lg hover:bg-opacity-30 transition-colors font-semibold text-lg border border-white border-opacity-30 transform hover:scale-105">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </section>
        
      <Footer />
    </div>
  )
}

export async function getServerSideProps({params}){
  return {props:{query:params}}
}
