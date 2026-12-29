import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Header from '../../components/Header'
import Footer from '../../components/Footer'

async function fetchJSON(url, opts = {}){
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null
  const headers = opts.headers ? {...opts.headers} : {}
  if(token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(url, {...opts, headers})
  if(res.status === 401 || res.status === 403) {
    // Token expired or invalid
    if(typeof window !== 'undefined') {
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      window.location.href = '/login?redirect=/admin'
    }
    return null
  }
  if (!res.ok) {
    throw new Error(`Admin request failed with status ${res.status}`)
  }
  return res.json()
}

export default function Admin(){
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const [schools,setSchools] = useState([])
  const [products,setProducts] = useState([])
  const [schoolRequests, setSchoolRequests] = useState([])

  const [schoolForm,setSchoolForm] = useState({ _id:'', name:'', address:'', logo:'', classes:'1,2,3' })
  const [productForm,setProductForm] = useState({ _id:'', schoolId:'', class:'1', gender:'boys', name:'', sizes:'S,M,L', price:0, image:'', description:'' })

  const [activeTab, setActiveTab] = useState('schools')
  const [showSchoolModal, setShowSchoolModal] = useState(false)
  const [showProductModal, setShowProductModal] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Pagination state
  const [schoolPage, setSchoolPage] = useState(1)
  const [productPage, setProductPage] = useState(1)
  const [itemsPerPage] = useState(5)
  const [schoolSearch, setSchoolSearch] = useState('')
  const [productSearch, setProductSearch] = useState('')

  // Multi-select state
  const [schoolClassDropdown, setSchoolClassDropdown] = useState(false)
  const [productClassDropdown, setProductClassDropdown] = useState(false)
  const [productSizesDropdown, setProductSizesDropdown] = useState(false)
  const [availableClasses] = useState(['All', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'])
  const [availableSizes] = useState(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'])

  // Logout function
  const logout = async () => {
    try {
      await fetchJSON('/api/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Clear local storage regardless of API call success
      if(typeof window !== 'undefined') {
        localStorage.removeItem('authToken')
        localStorage.removeItem('user')
      }
      router.push('/')
    }
  }

  // Check authentication on mount
  useEffect(()=>{
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null
    const userData = typeof window !== 'undefined' ? localStorage.getItem('user') : null
    
    if (!token || !userData) {
      router.push('/login?redirect=/admin')
      return
    }
    
    try {
      const parsedUser = JSON.parse(userData)
      if (parsedUser.role !== 'admin') {
        router.replace('/')
        return
      }
      setUser(parsedUser)
      setLoading(false)
    } catch (error) {
      router.push('/login?redirect=/admin')
      return
    }
  }, [])

  useEffect(()=>{
    if(!user) return
    loadData()
  },[user])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (schoolClassDropdown && !event.target.closest('.school-class-dropdown')) {
        setSchoolClassDropdown(false)
      }
      if (productClassDropdown && !event.target.closest('.product-class-dropdown')) {
        setProductClassDropdown(false)
      }
      if (productSizesDropdown && !event.target.closest('.product-sizes-dropdown')) {
        setProductSizesDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [schoolClassDropdown, productClassDropdown, productSizesDropdown])

  async function loadData(){
    try {
      const s = await fetchJSON('/api/admin/schools')
      const p = await fetchJSON('/api/admin/products')
      const sr = await fetchJSON('/api/school-requests')
      setSchools(Array.isArray(s) ? s : [])
      setProducts(Array.isArray(p) ? p : [])
      setSchoolRequests(Array.isArray(sr) ? sr : [])
    } catch (error) {
      console.error('Failed to load admin data:', error)
    }
  }

  async function uploadImageFile(file){
    if(!file) return null
    const reader = new FileReader()
    return await new Promise((res, rej)=>{
      reader.onload = async ()=>{
        try {
          const dataUrl = reader.result
          const out = await fetchJSON('/api/admin/upload', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ image: dataUrl }) })
          if (!out.url) throw new Error(out.error || 'Image upload failed')
          res(out.url)
        } catch (error) {
          rej(error)
        }
      }
      reader.onerror = rej
      reader.readAsDataURL(file)
    })
  }

  async function submitSchool(e){
    e.preventDefault()
    const payload = {...schoolForm, classes: schoolForm.classes.split(',').map(s=>Number(s.trim()))}
    const method = payload._id ? 'PUT' : 'POST'
    let body
    if(method==='PUT'){
      body = payload
    } else {
      const postBody = {...payload}
      delete postBody._id // let MongoDB create ObjectId
      body = postBody
    }
    const res = await fetchJSON('/api/admin/schools', { method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
    await loadData()
    setSchoolForm({ _id:'', name:'', address:'', logo:'', classes:'1,2,3' })
    setShowSchoolModal(false)
    setSuccessMessage(payload._id ? 'School updated successfully!' : 'School added successfully!')
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  async function submitProduct(e){
    e.preventDefault()
    const payload = { ...productForm, sizes: productForm.sizes.split(',').map(s=>s.trim()), class: Number(productForm.class) }
    const method = payload._id ? 'PUT' : 'POST'
    // Let MongoDB generate ObjectId for new products
    const body = method==='PUT' ? payload : payload
    const res = await fetchJSON('/api/admin/products', { method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
    await loadData()
    setProductForm({ _id:'', schoolId:'', class:'1', gender:'boys', name:'', sizes:'S,M,L', price:0, image:'', description:'' })
    setShowProductModal(false)
    setSuccessMessage(payload._id ? 'Product updated successfully!' : 'Product added successfully!')
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  async function removeSchool(id){
    if(!confirm('Delete school?')) return
    await fetchJSON(`/api/admin/schools?id=${id}`, { method:'DELETE' })
    await loadData()
  }

  async function removeProduct(id){
    if(!confirm('Delete product?')) return
    await fetchJSON(`/api/admin/products?id=${id}`, { method:'DELETE' })
    await loadData()
  }

  async function updateSchoolRequestStatus(id, status, notes = ''){
    const response = await fetchJSON('/api/school-requests', { 
      method:'PATCH', 
      headers:{'Content-Type':'application/json'}, 
      body: JSON.stringify({ id, status, notes }) 
    })
    await loadData()
    
    // Open WhatsApp link if provided
    if (response && response.whatsappLink && (status === 'confirmed' || status === 'rejected')) {
      window.open(response.whatsappLink, '_blank')
    }
  }

  async function deleteSchoolRequest(id){
    if(!confirm('Delete this school request?')) return
    await fetchJSON(`/api/school-requests?id=${id}`, { method:'DELETE' })
    await loadData()
  }

  async function confirmSchoolRequest(request){
    if(!confirm(`Confirm and add ${request.schoolName} as a new school?`)) return
    
    // Create school from request
    const schoolPayload = {
      name: request.schoolName,
      address: request.address,
      logo: request.logo,
      classes: request.classes
    }
    
    await fetchJSON('/api/admin/schools', { 
      method:'POST', 
      headers:{'Content-Type':'application/json'}, 
      body: JSON.stringify(schoolPayload) 
    })
    
    // Update request status to confirmed
    await updateSchoolRequestStatus(request._id, 'confirmed', 'School added to catalog')
    setSuccessMessage(`"${request.schoolName}" has been added to the school catalog successfully!`)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  // Helper functions for multi-select classes
  const toggleSchoolClass = (classValue) => {
    const currentClasses = schoolForm.classes.split(',').map(c => c.trim()).filter(c => c)
    
    if (classValue === 'All') {
      // If "All" is selected, either select all or deselect all
      const allClasses = availableClasses.filter(c => c !== 'All')
      const newClasses = currentClasses.includes('All') ? [] : allClasses
      setSchoolForm({...schoolForm, classes: newClasses.join(',')})
    } else {
      // Handle individual class selection
      const newClasses = currentClasses.includes(classValue) 
        ? currentClasses.filter(c => c !== classValue)
        : [...currentClasses, classValue]
      setSchoolForm({...schoolForm, classes: newClasses.join(',')})
    }
  }

  const toggleProductClass = (classValue) => {
    const currentClass = productForm.class
    setProductForm({...productForm, class: currentClass === classValue ? '' : classValue})
  }

  const isSchoolClassSelected = (classValue) => {
    const currentClasses = schoolForm.classes.split(',').map(c => c.trim()).filter(c => c)
    
    if (classValue === 'All') {
      // "All" is selected if all individual classes are selected
      const allIndividualClasses = availableClasses.filter(c => c !== 'All')
      return allIndividualClasses.every(cls => currentClasses.includes(cls))
    }
    
    return currentClasses.includes(classValue)
  }

  const isProductClassSelected = (classValue) => {
    return productForm.class === classValue
  }

  const toggleProductSize = (sizeValue) => {
    const currentSizes = productForm.sizes.split(',').map(s => s.trim()).filter(s => s)
    const newSizes = currentSizes.includes(sizeValue) 
      ? currentSizes.filter(s => s !== sizeValue)
      : [...currentSizes, sizeValue]
    setProductForm({...productForm, sizes: newSizes.join(',')})
  }

  const isProductSizeSelected = (sizeValue) => {
    return productForm.sizes.split(',').map(s => s.trim()).filter(s => s).includes(sizeValue)
  }

  // Computed variables for filtering and pagination
  const filteredSchools = schools.filter(school => 
    school.name.toLowerCase().includes(schoolSearch.toLowerCase()) ||
    school.address?.toLowerCase().includes(schoolSearch.toLowerCase()) ||
    (school.classes || []).some(cls => cls.toString().includes(schoolSearch))
  )

  const filteredProducts = products.filter(product => {
    const school = schools.find(s => s._id === product.schoolId)
    return (
      product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      product.gender.toLowerCase().includes(productSearch.toLowerCase()) ||
      product.class.toString().includes(productSearch) ||
      (product.sizes || []).some(size => size.toLowerCase().includes(productSearch.toLowerCase())) ||
      school?.name.toLowerCase().includes(productSearch.toLowerCase())
    )
  })

  const totalSchoolPages = Math.ceil(filteredSchools.length / itemsPerPage)
  const totalProductPages = Math.ceil(filteredProducts.length / itemsPerPage)

  const paginatedSchools = filteredSchools.slice(
    (schoolPage - 1) * itemsPerPage,
    schoolPage * itemsPerPage
  )

  const paginatedProducts = filteredProducts.slice(
    (productPage - 1) * itemsPerPage,
    productPage * itemsPerPage
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      {/* Hero Section */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">Workspace</p>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Admin dashboard</h1>
            <p className="mt-2 text-sm text-gray-600">Welcome back, {user?.name}. Manage your schools, products, and requests.</p>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 md:self-auto"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </section>
      
      <main className="mx-auto w-full max-w-7xl flex-grow px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Dashboard overview">
          {[
            { label: 'Schools', value: schools.length, description: 'Active school profiles', icon: 'M3 21h18M5 21V7l8-4v18M19 21V11l-6-4' },
            { label: 'Products', value: products.length, description: 'Uniform items in your catalog', icon: 'M4 7l8-4 8 4-8 4-8-4zm0 0v10l8 4 8-4V7m-8 4v10' },
            { label: 'Pending requests', value: schoolRequests.filter(request => request.status === 'pending').length, description: 'School requests to review', icon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' }
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900">{stat.value}</p>
                  <p className="mt-1 text-xs text-gray-500">{stat.description}</p>
                </div>
                <div className="rounded-xl bg-primary-50 p-3 text-primary-700">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={stat.icon} />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Enhanced Tab Navigation */}
        <div className="mb-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-soft">
          <div className="overflow-x-auto border-b border-gray-200">
            <nav className="flex min-w-max gap-2 px-4 sm:px-6" aria-label="Dashboard sections">
              <button
                onClick={() => setActiveTab('schools')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'schools'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Schools
                  <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-semibold">{schools.length}</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'products'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Products
                  <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-semibold">{products.length}</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'requests'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  School Requests
                  <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-full text-xs font-semibold">{schoolRequests.filter(r => r.status === 'pending').length}</span>
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Schools Tab */}
        {activeTab === 'schools' && (
          <div>
            {/* Enhanced Success Message */}
            {successMessage && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-lg flex items-center gap-3 animate-pulse">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{successMessage}</span>
              </div>
            )}

            {/* Enhanced Schools List */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-soft">
              <div className="border-b border-gray-200 bg-gray-50/80 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Schools Management</h3>
                    <p className="text-sm text-gray-600 mt-1">Total: {schools.length} schools registered</p>
                  </div>
                  <button
                    onClick={() => setShowSchoolModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 flex items-center gap-2 shadow-lg"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add New School
                  </button>
                </div>
              </div>
              
              <div className="p-4">
                {/* Enhanced Search and Controls */}
                <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      placeholder="Search schools by name, address or class..."
                      value={schoolSearch}
                      onChange={(e) => {
                        setSchoolSearch(e.target.value)
                        setSchoolPage(1)
                      }}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-full">
                      Showing {Math.min((schoolPage - 1) * itemsPerPage + 1, filteredSchools.length)} - {Math.min(schoolPage * itemsPerPage, filteredSchools.length)} of {filteredSchools.length}
                    </div>
                  </div>
                </div>

                {/* Enhanced Responsive Table */}
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">School Name</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Address</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Classes</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedSchools.map((s, index) => (
                        <tr key={s._id} className={`border-b border-gray-100 hover:bg-blue-50 transition-all duration-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/20'}`}>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              {s.logo && (
                                <img src={s.logo} className="w-10 h-10 object-cover rounded-lg shadow-sm" alt="logo" />
                              )}
                              <div>
                                <div className="font-semibold text-gray-900">{s.name}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-sm text-gray-600">{s.address || <span className="text-gray-400 italic">No address</span>}</td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1">
                              {(s.classes||[]).map(cls => (
                                <span key={cls} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                                  Class {cls}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button 
                                onClick={()=>{setSchoolForm({ _id:s._id, name:s.name, address:s.address, logo:s.logo, classes:(s.classes||[]).join(',') }); setShowSchoolModal(true);}} 
                                className="w-9 h-9 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded-lg transition-all duration-200 flex items-center justify-center hover:scale-105"
                                title="Edit School"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button 
                                onClick={()=>removeSchool(s._id)} 
                                className="w-9 h-9 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition-all duration-200 flex items-center justify-center hover:scale-105"
                                title="Delete School"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {paginatedSchools.length === 0 && (
                    <div className="text-center py-16">
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {schoolSearch ? 'No Schools Found' : 'No Schools Yet'}
                      </h3>
                      <p className="text-gray-600 mb-6">
                        {schoolSearch ? 'Try adjusting your search terms' : 'Click "Add New School" to get started'}
                      </p>
                      {!schoolSearch && (
                        <button
                          onClick={() => setShowSchoolModal(true)}
                          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                          Add Your First School
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Enhanced Pagination Controls */}
                {totalSchoolPages > 1 && (
                  <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSchoolPage(Math.max(1, schoolPage - 1))}
                        disabled={schoolPage === 1}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                      >
                        {/* <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg> */}
                        Previous
                      </button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalSchoolPages) }, (_, i) => {
                          let pageNum
                          if (totalSchoolPages <= 5) {
                            pageNum = i + 1
                          } else if (schoolPage <= 3) {
                            pageNum = i + 1
                          } else if (schoolPage >= totalSchoolPages - 2) {
                            pageNum = totalSchoolPages - 4 + i
                          } else {
                            pageNum = schoolPage - 2 + i
                          }
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setSchoolPage(pageNum)}
                              className={`w-10 h-10 rounded-lg font-medium transition-all duration-200 ${schoolPage === pageNum ? 'bg-blue-600 text-white shadow-lg' : 'border border-gray-300 hover:bg-gray-50'}`}
                            >
                              {pageNum}
                            </button>
                          )
                        })}
                      </div>
                      <button
                        onClick={() => setSchoolPage(Math.min(totalSchoolPages, schoolPage + 1))}
                        disabled={schoolPage === totalSchoolPages}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm flex items-center"
                      >
                        Next
                        {/* <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg> */}
                      </button>
                    </div>
                    <div className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-full">
                      Page {schoolPage} of {totalSchoolPages}
                    </div>
                  </div>
                )}

                {/* Add New School Button */}
                {/* <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => setShowSchoolModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    <span className="text-xl">+</span>
                    Add New School
                  </button>
                </div> */}
              </div>
            </div>

            {/* School Modal */}
            {showSchoolModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
                  <div className="p-6 border-b">
                    <h3 className="text-lg font-semibold">{schoolForm._id ? 'Edit School' : 'Add New School'}</h3>
                  </div>
                  
                  <form onSubmit={submitSchool}>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">School Name *</label>
                          <input 
                            required
                            placeholder="Enter school name" 
                            value={schoolForm.name} 
                            onChange={e=>setSchoolForm({...schoolForm,name:e.target.value})} 
                            className="w-full border-2 border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                          <input 
                            placeholder="Street, City, State" 
                            value={schoolForm.address} 
                            onChange={e=>setSchoolForm({...schoolForm,address:e.target.value})} 
                            className="w-full border-2 border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                          />
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Classes *</label>
                          <div className="relative school-class-dropdown">
                            <button
                              type="button"
                              onClick={() => setSchoolClassDropdown(!schoolClassDropdown)}
                              className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-left bg-white flex justify-between items-center"
                            >
                              <span className={schoolForm.classes ? 'text-gray-900' : 'text-gray-400'}>
                                {schoolForm.classes ? `${schoolForm.classes.split(',').filter(c => c.trim()).length} classes selected` : 'Select classes...'}
                              </span>
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                            
                            {schoolClassDropdown && (
                              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg max-h-48 overflow-y-auto">
                                {availableClasses.map(classValue => (
                                  <label
                                    key={classValue}
                                    className={`flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer ${
                                      classValue === 'All' ? 'border-b font-semibold' : ''
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isSchoolClassSelected(classValue)}
                                      onChange={() => toggleSchoolClass(classValue)}
                                      className="mr-2"
                                    />
                                    <span className="text-sm">
                                      {classValue === 'All' ? 'All Classes' : `Class ${classValue}`}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                          
                          {/* Selected classes display */}
                          {schoolForm.classes && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {schoolForm.classes.split(',').map(c => c.trim()).filter(c => c).map(cls => (
                                <span key={cls} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded flex items-center gap-1">
                                  Class {cls}
                                  <button
                                    type="button"
                                    onClick={() => toggleSchoolClass(cls)}
                                    className="text-blue-500 hover:text-blue-700"
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Logo</label>
                          <input 
                            type="file" 
                            accept="image/png,image/jpeg,image/gif,image/webp"
                            onChange={async e=>{
                              const file = e.target.files?.[0]
                              if(!file) return
                              try {
                                const url = await uploadImageFile(file)
                                setSchoolForm(sf=>({...sf, logo: url}))
                              } catch (error) {
                                console.error('School logo upload failed:', error)
                                alert(error.message || 'School logo upload failed')
                              }
                            }} 
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                          {schoolForm.logo && <div className="mt-2"><img src={schoolForm.logo} className="w-20 h-20 object-cover rounded" alt="logo" /></div>}
                        </div>
                      </div>
                    </div>

                    <div className="p-6 border-t flex justify-end gap-3">
                      <button 
                        type="button" 
                        onClick={()=>{setSchoolForm({ _id:'', name:'', address:'', logo:'', classes:'1,2,3' }); setShowSchoolModal(false);}} 
                        className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      >
                        {schoolForm._id ? 'Update' : 'Submit'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div>
            {/* Enhanced Success Message */}
            {successMessage && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-lg flex items-center gap-3 animate-pulse">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{successMessage}</span>
              </div>
            )}

            {/* Enhanced Products List */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-soft">
              <div className="border-b border-gray-200 bg-gray-50/80 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Products Management</h3>
                    <p className="text-sm text-gray-600 mt-1">Total: {products.length} products listed</p>
                  </div>
                  <button
                    onClick={() => setShowProductModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 flex items-center gap-2 shadow-lg"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add New Product
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                {/* Enhanced Search and Controls */}
                <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      placeholder="Search products by name, school, class or gender..."
                      value={productSearch}
                      onChange={(e) => {
                        setProductSearch(e.target.value)
                        setProductPage(1)
                      }}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-full">
                      Showing {Math.min((productPage - 1) * itemsPerPage + 1, filteredProducts.length)} - {Math.min(productPage * itemsPerPage, filteredProducts.length)} of {filteredProducts.length}
                    </div>
                  </div>
                </div>

                {/* Enhanced Responsive Table */}
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Image</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Product Name</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">School</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Class</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Gender</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Sizes</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Price</th>
                        <th className="text-left p-4 font-semibold text-sm text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedProducts.map((p, index) => {
                        const school = schools.find(s => s._id === p.schoolId)
                        return (
                          <tr key={p._id} className={`border-b border-gray-100 hover:bg-blue-50 transition-all duration-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/20'}`}>
                            <td className="p-4">
                              <img src={p.image||'/placeholder.png'} className="w-14 h-14 object-cover rounded-lg shadow-sm border border-gray-200" alt="product" />
                            </td>
                            <td className="p-4">
                              <div className="font-semibold text-gray-900">{p.name}</div>
                              {p.description && (
                                <div className="text-xs text-gray-500 mt-1 line-clamp-2">{p.description}</div>
                              )}
                            </td>
                            <td className="p-4 text-sm text-gray-600 font-medium">{school?.name || <span className="text-gray-400 italic">Unknown School</span>}</td>
                            <td className="p-4">
                              <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                                {p.class}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                                p.gender === 'boys' ? 'bg-blue-100 text-blue-700' :
                                p.gender === 'girls' ? 'bg-pink-100 text-pink-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {p.gender.charAt(0).toUpperCase() + p.gender.slice(1)}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-wrap gap-1">
                                {(p.sizes||[]).map(size => (
                                  <span key={size} className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                    {size}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="font-bold text-green-600 text-lg">Rs. {p.price}</div>
                            </td>
                            <td className="p-4">
                              <div className="flex gap-2">
                                <button 
                                  onClick={()=>{setProductForm({ _id:p._id, schoolId:p.schoolId, class:String(p.class), gender:p.gender, name:p.name, sizes:(p.sizes||[]).join(','), price:p.price, image:p.image, description:p.description }); setShowProductModal(true);}} 
                                  className="w-9 h-9 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded-lg transition-all duration-200 flex items-center justify-center hover:scale-105"
                                  title="Edit Product"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                </button>
                                <button 
                                  onClick={()=>removeProduct(p._id)} 
                                  className="w-9 h-9 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition-all duration-200 flex items-center justify-center hover:scale-105"
                                  title="Delete Product"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  
                  {paginatedProducts.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      {productSearch ? 'No products found matching your search.' : 'No products found. Click "Add New Product" to get started.'}
                    </div>
                  )}
                </div>

                {/* Pagination Controls */}
                {totalProductPages > 1 && (
                  <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setProductPage(Math.max(1, productPage - 1))}
                        disabled={productPage === 1}
                        className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalProductPages) }, (_, i) => {
                          let pageNum
                          if (totalProductPages <= 5) {
                            pageNum = i + 1
                          } else if (productPage <= 3) {
                            pageNum = i + 1
                          } else if (productPage >= totalProductPages - 2) {
                            pageNum = totalProductPages - 4 + i
                          } else {
                            pageNum = productPage - 2 + i
                          }
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setProductPage(pageNum)}
                              className={`w-8 h-8 rounded ${productPage === pageNum ? 'bg-blue-600 text-white' : 'border hover:bg-gray-50'}`}
                            >
                              {pageNum}
                            </button>
                          )
                        })}
                      </div>
                      <button
                        onClick={() => setProductPage(Math.min(totalProductPages, productPage + 1))}
                        disabled={productPage === totalProductPages}
                        className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                    <div className="text-sm text-gray-600">
                      Page {productPage} of {totalProductPages}
                    </div>
                  </div>
                )}

                {/* Add New Product Button */}
                {/* <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => setShowProductModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    <span className="text-xl">+</span>
                    Add New Product
                  </button>
                </div> */}
              </div>
            </div>

            {/* Product Modal */}
            {showProductModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b">
                    <h3 className="text-lg font-semibold">{productForm._id ? 'Edit Product' : 'Add New Product'}</h3>
                  </div>
                  
                  <form onSubmit={submitProduct}>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">School *</label>
                          <select 
                            required
                            value={productForm.schoolId} 
                            onChange={e=>setProductForm({...productForm, schoolId:e.target.value})} 
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Select school</option>
                            {schools.map(s=> <option key={s._id} value={s._id}>{s.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Product Name *</label>
                          <input 
                            required
                            placeholder="e.g. Summer Shirt / Blazer" 
                            value={productForm.name} 
                            onChange={e=>setProductForm({...productForm,name:e.target.value})} 
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Class *</label>
                          <div className="relative product-class-dropdown">
                            <button
                              type="button"
                              onClick={() => setProductClassDropdown(!productClassDropdown)}
                              className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-left bg-white flex justify-between items-center"
                            >
                              <span className={productForm.class ? 'text-gray-900' : 'text-gray-400'}>
                                {productForm.class ? `Class ${productForm.class}` : 'Select class...'}
                              </span>
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                            
                            {productClassDropdown && (
                              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg max-h-48 overflow-y-auto">
                                {availableClasses.map(classValue => (
                                  <label
                                    key={classValue}
                                    className={`flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer ${
                                      classValue === 'All' ? 'border-b font-semibold' : ''
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name="productClass"
                                      checked={isProductClassSelected(classValue)}
                                      onChange={() => toggleProductClass(classValue)}
                                      className="mr-2"
                                    />
                                    <span className="text-sm">
                                      {classValue === 'All' ? 'All Classes' : `Class ${classValue}`}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Gender *</label>
                          <select 
                            required
                            value={productForm.gender} 
                            onChange={e=>setProductForm({...productForm,gender:e.target.value})} 
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Select gender</option>
                            <option value="boys">Boys</option>
                            <option value="girls">Girls</option>
                            <option value="unisex">Unisex</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Available Sizes *</label>
                          <div className="relative product-sizes-dropdown">
                            <button
                              type="button"
                              onClick={() => setProductSizesDropdown(!productSizesDropdown)}
                              className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-left bg-white flex justify-between items-center"
                            >
                              <span className={productForm.sizes ? 'text-gray-900' : 'text-gray-400'}>
                                {productForm.sizes ? `${productForm.sizes.split(',').filter(s => s.trim()).length} sizes selected` : 'Select sizes...'}
                              </span>
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                            
                            {productSizesDropdown && (
                              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg max-h-48 overflow-y-auto">
                                {availableSizes.map(sizeValue => (
                                  <label
                                    key={sizeValue}
                                    className="flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isProductSizeSelected(sizeValue)}
                                      onChange={() => toggleProductSize(sizeValue)}
                                      className="mr-2"
                                    />
                                    <span className="text-sm">Size {sizeValue}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                          
                          {/* Selected sizes display */}
                          {productForm.sizes && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {productForm.sizes.split(',').map(s => s.trim()).filter(s => s).map(size => (
                                <span key={size} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded flex items-center gap-1">
                                  Size {size}
                                  <button
                                    type="button"
                                    onClick={() => toggleProductSize(size)}
                                    className="text-green-500 hover:text-green-700"
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Price (INR) *</label>
                          <input 
                            required
                            placeholder="e.g. 299" 
                            type="number" 
                            value={productForm.price} 
                            onChange={e=>setProductForm({...productForm,price:Number(e.target.value)})} 
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Image</label>
                          <input 
                            type="file" 
                            accept="image/png,image/jpeg,image/gif,image/webp"
                            onChange={async e=>{
                              const file = e.target.files?.[0]
                              if(!file) return
                              try {
                                const url = await uploadImageFile(file)
                                setProductForm(pf=>({...pf, image: url}))
                              } catch (error) {
                                console.error('Product image upload failed:', error)
                                alert(error.message || 'Product image upload failed')
                              }
                            }} 
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                          {productForm.image && <div className="mt-2"><img src={productForm.image} className="w-20 h-20 object-cover rounded" alt="product" /></div>}
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium mb-2">Description</label>
                          <textarea 
                            placeholder="Short description: fabric, set contents, notes" 
                            value={productForm.description} 
                            onChange={e=>setProductForm({...productForm,description:e.target.value})} 
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                            rows="3"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-6 border-t flex justify-end gap-3">
                      <button 
                        type="button" 
                        onClick={()=>{setProductForm({ _id:'', schoolId:'', class:'1', gender:'boys', name:'', sizes:'S,M,L', price:0, image:'', description:'' }); setShowProductModal(false);}} 
                        className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      >
                        {productForm._id ? 'Update' : 'Submit'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* School Requests Tab */}
        {activeTab === 'requests' && (
          <div>
            {successMessage && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-lg flex items-center gap-3 animate-pulse">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{successMessage}</span>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-soft">
              <div className="border-b border-gray-200 bg-gray-50/80 p-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">School Requests</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Pending: {schoolRequests.filter(r => r.status === 'pending').length} | 
                    Confirmed: {schoolRequests.filter(r => r.status === 'confirmed').length} | 
                    Rejected: {schoolRequests.filter(r => r.status === 'rejected').length}
                  </p>
                </div>
              </div>

              <div className="p-6">
                {schoolRequests.length === 0 ? (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-500">No school requests yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {schoolRequests.map((request) => (
                      <div key={request._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex flex-col lg:flex-row gap-6">
                          {/* Logo */}
                          {request.logo && (
                            <div className="flex-shrink-0">
                              <img src={request.logo} alt={request.schoolName} className="w-24 h-24 object-cover rounded-lg border border-gray-200" />
                            </div>
                          )}

                          {/* Details */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h4 className="text-lg font-bold text-gray-900">{request.schoolName}</h4>
                                <p className="text-sm text-gray-600">{request.address}</p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                request.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div>
                                <span className="text-sm text-gray-500">Classes:</span>
                                <p className="text-sm font-medium text-gray-900">{request.classes.join(', ')}</p>
                              </div>
                              <div>
                                <span className="text-sm text-gray-500">Contact:</span>
                                <p className="text-sm font-medium text-gray-900">{request.contactName}</p>
                                <p className="text-sm text-gray-600">{request.contactPhone}</p>
                                {request.contactEmail && <p className="text-sm text-gray-600">{request.contactEmail}</p>}
                              </div>
                            </div>

                            {request.notes && (
                              <div className="mb-4">
                                <span className="text-sm text-gray-500">Notes:</span>
                                <p className="text-sm text-gray-700">{request.notes}</p>
                              </div>
                            )}

                            <div className="text-xs text-gray-400">
                              Requested: {new Date(request.createdAt).toLocaleDateString()}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col gap-2 lg:w-48">
                            {request.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => confirmSchoolRequest(request)}
                                  className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                                >
                                  Confirm & Add School
                                </button>
                                <button
                                  onClick={() => {
                                    const notes = prompt('Add rejection notes (optional):')
                                    updateSchoolRequestStatus(request._id, 'rejected', notes || '')
                                  }}
                                  className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {request.status === 'confirmed' && (
                              <button
                                onClick={() => {
                                  const notes = prompt('Add notes:')
                                  if (notes !== null) updateSchoolRequestStatus(request._id, request.status, notes)
                                }}
                                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                              >
                                Add Notes
                              </button>
                            )}
                            <button
                              onClick={() => deleteSchoolRequest(request._id)}
                              className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
