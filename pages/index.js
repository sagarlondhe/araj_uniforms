import Header from '../components/Header'
import Footer from '../components/Footer'
import SchoolCard from '../components/SchoolCard'
import ProductCard from '../components/ProductCard'
import Link from 'next/link'
import useSWR from 'swr'

const fetcher = (url)=>fetch(url).then(r=>r.json())

export default function Home(){
  const {data:schools} = useSWR('/api/schools', fetcher, {fallbackData:[]})
  const {data:productCount} = useSWR('/api/products/count', fetcher, {fallbackData: {count: 0}})
  const {data:featuredProducts} = useSWR('/api/products?featured=true&limit=8', fetcher, {fallbackData: []})

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="w-full px-4 sm:px-6 lg:px-8 flex-grow">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="text-center lg:text-left">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                  Quality School
                  <span className="block text-yellow-300">Uniforms for Every Student</span>
                </h1>
                <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                  Premium quality school uniforms at affordable prices. Find your school and shop with confidence.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link href="/schools" className="px-8 py-4 bg-yellow-400 text-gray-900 font-semibold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-200 shadow-lg">
                    Find Your School
                  </Link>
                  <Link href="/products" className="px-8 py-4 bg-white bg-opacity-20 backdrop-blur text-white font-semibold rounded-lg hover:bg-opacity-30 transform hover:scale-105 transition-all duration-200 border border-white border-opacity-30">
                    Browse Products
                  </Link>
                </div>
              </div>
              <div className="relative">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="bg-white bg-opacity-10 backdrop-blur rounded-lg p-4 transform hover:scale-105 transition-transform">
                      <div className="text-3xl font-bold text-yellow-300">{schools.length}+</div>
                      <div className="text-sm text-blue-100">Partner Schools</div>
                    </div>
                    <div className="bg-white bg-opacity-10 backdrop-blur rounded-lg p-4 transform hover:scale-105 transition-transform">
                      <div className="text-3xl font-bold text-yellow-300">{productCount.count}+</div>
                      <div className="text-sm text-blue-100">Products</div>
                    </div>
                  </div>
                  <div className="space-y-4 mt-8">
                    <div className="bg-white bg-opacity-10 backdrop-blur rounded-lg p-4 transform hover:scale-105 transition-transform">
                      <div className="text-3xl font-bold text-yellow-300">100%</div>
                      <div className="text-sm text-blue-100">Quality</div>
                    </div>
                    <div className="bg-white bg-opacity-10 backdrop-blur rounded-lg p-4 transform hover:scale-105 transition-transform">
                      <div className="text-3xl font-bold text-yellow-300">24/7</div>
                      <div className="text-sm text-blue-100">Support</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Products Section */}
        {/* <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Featured Products</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Discover our most popular school uniform items, crafted with quality and comfort in mind.
              </p>
            </div>
            
            {featuredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Featured Products</h3>
                <p className="text-gray-600 mb-4">Check back soon for our featured uniform items.</p>
                <Link href="/products" className="inline-flex items-center px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                  View All Products
                </Link>
              </div>
            )}
            
            <div className="text-center mt-12">
              <Link href="/products" className="inline-flex items-center px-8 py-3 bg-gray-900 text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors">
                View All Products
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </section> */}

        {/* Categories Section */}
        {/* <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Shop by Category</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Find exactly what you need with our organized uniform categories.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Link href="/products?category=shirts" className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden">
                <div className="aspect-square bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-8">
                  <svg className="w-16 h-16 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h10v10H7z" />
                  </svg>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Shirts</h3>
                  <p className="text-gray-600 text-sm">Formal and casual shirts for all seasons</p>
                  <div className="mt-4 text-blue-600 font-medium text-sm group-hover:text-blue-700">
                    Shop Now →
                  </div>
                </div>
              </Link>
              
              <Link href="/products?category=pants" className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden">
                <div className="aspect-square bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-8">
                  <svg className="w-16 h-16 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h10v10H7z" />
                  </svg>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Pants</h3>
                  <p className="text-gray-600 text-sm">Comfortable trousers and shorts</p>
                  <div className="mt-4 text-green-600 font-medium text-sm group-hover:text-green-700">
                    Shop Now →
                  </div>
                </div>
              </Link>
              
              <Link href="/products?category=dresses" className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden">
                <div className="aspect-square bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center p-8">
                  <svg className="w-16 h-16 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h10v10H7z" />
                  </svg>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Dresses</h3>
                  <p className="text-gray-600 text-sm">Elegant dresses and skirts</p>
                  <div className="mt-4 text-purple-600 font-medium text-sm group-hover:text-purple-700">
                    Shop Now →
                  </div>
                </div>
              </Link>
              
              <Link href="/products?category=accessories" className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden">
                <div className="aspect-square bg-gradient-to-br from-yellow-50 to-yellow-100 flex items-center justify-center p-8">
                  <svg className="w-16 h-16 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Accessories</h3>
                  <p className="text-gray-600 text-sm">Belts, ties, badges and more</p>
                  <div className="mt-4 text-yellow-600 font-medium text-sm group-hover:text-yellow-700">
                    Shop Now →
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section> */}

        {/* Testimonials Section */}
        {/* <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What Parents Say</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Trusted by thousands of parents across multiple schools
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center mb-4">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 mb-4">
                  "Excellent quality uniforms at reasonable prices. The delivery was fast and the customer service is outstanding. Highly recommend!"
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                    SP
                  </div>
                  <div className="ml-3">
                    <div className="font-semibold text-gray-900">Sarah Patel</div>
                    <div className="text-sm text-gray-600">Parent at DPS School</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center mb-4">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 mb-4">
                  "Perfect fit and great quality! The uniforms last the entire school year. Easy ordering process and excellent customer support."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
                    RK
                  </div>
                  <div className="ml-3">
                    <div className="font-semibold text-gray-900">Rahul Kumar</div>
                    <div className="text-sm text-gray-600">Parent at Holy Angels</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center mb-4">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 mb-4">
                  "Best uniform service in town! Quality products, reasonable prices, and amazing customer service. Makes back-to-school shopping so easy."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                    MG
                  </div>
                  <div className="ml-3">
                    <div className="font-semibold text-gray-900">Meera Gupta</div>
                    <div className="text-sm text-gray-600">Parent at Shree Ganesh</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section> */}

        {/* Trust Badges Section */}
        <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Parents Trust Araj Uniforms</h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                  <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-semibold mb-1">Quality Assured</h3>
                  <p className="text-sm text-blue-100">Premium materials</p>
                </div>
              </div>
              
              <div className="text-center">
                <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                  <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-semibold mb-1">Best Prices</h3>
                  <p className="text-sm text-blue-100">Affordable quality</p>
                </div>
              </div>
              
              <div className="text-center">
                <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                  <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <h3 className="font-semibold mb-1">Fast Delivery</h3>
                  <p className="text-sm text-blue-100">Quick shipping</p>
                </div>
              </div>
              
              <div className="text-center">
                <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                  <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                  </svg>
                  <h3 className="font-semibold mb-1">24/7 Support</h3>
                  <p className="text-sm text-blue-100">Always here to help</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
