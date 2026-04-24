import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import SchoolCard from '../../components/SchoolCard'

export default function Schools() {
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
        <title>Select Your School - Araj Uniforms</title>
        <meta name="description" content="Find and select your school to browse available uniforms" />
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Find Your
                <span className="block text-yellow-300">Perfect School Uniform</span>
              </h1>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Search from our extensive network of schools to find the exact uniforms you need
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
                      placeholder="Search for your school by name or location..."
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
                  <div className="text-blue-100">Schools Found</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">{locations.length - 1}</div>
                  <div className="text-blue-100">Locations</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">
                    {classes.length > 1 ? `${Math.min(...classes.filter(c => c !== 'all'))}-${Math.max(...classes.filter(c => c !== 'all'))}` : 'N/A'}
                  </div>
                  <div className="text-blue-100">Classes</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced Filters Section */}
        <section className="py-8 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Filter Schools</h2>
              <div className="text-sm text-gray-600">
                Showing {filteredSchools.length} of {schools.length} schools
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Location Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {locations.map(location => (
                    <option key={location} value={location}>
                      {location === 'all' ? 'All Locations' : location}
                    </option>
                  ))}
                </select>
              </div>

              {/* Class Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {classes.map(cls => (
                    <option key={cls} value={cls}>
                      {cls === 'all' ? 'All Classes' : `Class ${cls}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  <option value="name">School Name</option>
                  <option value="address">Location</option>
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
                  Clear All Filters
                </button>
              </div>
            </div>

            {/* Active Filters */}
            {(searchTerm || selectedLocation !== 'all' || selectedClass !== 'all') && (
              <div className="mt-6 flex items-center flex-wrap gap-3">
                <span className="text-sm font-medium text-gray-700">Active Filters:</span>
                {searchTerm && (
                  <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Search: {searchTerm}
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
                    Location: {selectedLocation}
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
                    Class: {selectedClass}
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
                  <p className="text-gray-600 text-lg font-medium">Loading schools...</p>
                </div>
              </div>
            ) : filteredSchools.length === 0 ? (
              <div className="text-center py-32">
                <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-soft">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-3">No Schools Found</h3>
                <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto leading-relaxed">
                  {searchTerm || selectedLocation !== 'all' || selectedClass !== 'all'
                    ? 'Try adjusting your search or filters to find more schools'
                    : 'No schools are available at the moment. Please check back soon.'
                  }
                </p>
                {(searchTerm || selectedLocation !== 'all' || selectedClass !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchTerm('')
                      setSelectedLocation('all')
                      setSelectedClass('all')
                    }}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-medium text-lg shadow-soft hover:shadow-medium transform hover:-translate-y-0.5"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-10 flex items-center justify-between border-b border-gray-200 pb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      {filteredSchools.length} School{filteredSchools.length !== 1 ? 's' : ''} Found
                    </h2>
                    <p className="text-gray-600">
                      {filteredSchools.length} of {schools.length} total schools
                    </p>
                  </div>
                  <div className="hidden sm:block">
                    <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
                      <span className="text-sm font-medium text-blue-700">
                        {filteredSchools.length} results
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
        <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Can't Find Your School?
              </h2>
              <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                We're constantly adding new schools to our platform. Let us help you get the uniforms you need.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link href="/contact" className="px-8 py-4 bg-yellow-400 text-gray-900 rounded-lg hover:bg-yellow-300 transition-colors font-semibold text-lg inline-block text-center transform hover:scale-105">
                  Contact Support
                </Link>
                <Link href="/request-school" className="px-8 py-4 bg-white bg-opacity-20 backdrop-blur text-white rounded-lg hover:bg-opacity-30 transition-colors font-semibold text-lg border border-white border-opacity-30 transform hover:scale-105">
                  Request Your School
                </Link>
              </div>
              
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="font-semibold mb-2">Quick Response</h3>
                    <p className="text-sm text-blue-100">We'll respond within 24 hours</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="font-semibold mb-2">Free Addition</h3>
                    <p className="text-sm text-blue-100">No cost to add your school</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h3 className="font-semibold mb-2">Fast Setup</h3>
                    <p className="text-sm text-blue-100">Quick integration process</p>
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
