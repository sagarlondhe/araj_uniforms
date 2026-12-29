import Header from '../components/Header'
import Footer from '../components/Footer'
import SchoolCard from '../components/SchoolCard'
import Link from 'next/link'
import useSWR from 'swr'
import { useTranslation } from 'react-i18next'
import Head from 'next/head'

const fetcher = (url)=>fetch(url).then(r=>r.json())

export default function Home(){
  const { t } = useTranslation()
  const {data:schools = [], isLoading: schoolsLoading} = useSWR('/api/schools', fetcher, {fallbackData:[]})
  const {data:productCount = {count: 0}} = useSWR('/api/products/count', fetcher, {fallbackData: {count: 0}})
  const availableSchools = Array.isArray(schools) ? schools : []
  const featuredSchools = availableSchools.slice(0, 3)
  const totalProducts = Number(productCount?.count) || 0

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <Head>
        <title>{`${t('home.hero.title')} ${t('home.hero.subtitle')} | ${t('common.appName')}`}</title>
        <meta name="description" content={t('home.hero.description')} />
      </Head>
      <main className="w-full px-4 sm:px-6 lg:px-8 flex-grow">
        {/* Hero Section */}
        <section className="brand-hero -mx-4 sm:-mx-6 lg:-mx-8">
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="text-center lg:text-left">
                <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
                  <span className="h-2 w-2 rounded-full bg-accent-500"></span>
                  {t('home.hero.eyebrow')}
                </span>
                <h1 className="mb-6 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
                  {t('home.hero.title')}
                  <span className="hero-highlight block">{t('home.hero.subtitle')}</span>
                </h1>
                <p className="mb-8 max-w-xl text-lg leading-relaxed text-blue-100 sm:text-xl">
                  {t('home.hero.description')}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link href="/schools" className="inline-flex items-center justify-center rounded-xl bg-accent-500 px-7 py-3.5 font-semibold text-gray-950 shadow-medium transition hover:-translate-y-0.5 hover:bg-accent-300">
                    {t('home.hero.findSchool')}
                  </Link>
                  <Link href="/products" className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-7 py-3.5 font-semibold text-white transition hover:bg-white/15">
                    {t('home.hero.browseProducts')}
                  </Link>
                </div>
                <p className="mt-5 text-sm text-blue-100/80">{t('home.hero.reassurance')}</p>
              </div>
              <div className="relative">
                <div className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-strong backdrop-blur-xl sm:p-7">
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-blue-100">{t('home.preview.eyebrow')}</p>
                      <h2 className="mt-1 text-xl font-semibold text-white sm:text-2xl">{t('home.preview.title')}</h2>
                    </div>
                    <div className="rounded-2xl bg-accent-500/15 p-3 text-accent-300">
                      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 014 16.5v-11zM4 16.5A2.5 2.5 0 016.5 14H20M8 7h8M8 10h5" />
                      </svg>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-white/10 bg-[#0d1a2e]/35 p-4">
                      <div className="text-3xl font-bold text-accent-300">{availableSchools.length}</div>
                      <div className="mt-1 text-sm text-blue-100">{t('home.stats.partnerSchools')}</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#0d1a2e]/35 p-4">
                      <div className="text-3xl font-bold text-accent-300">{totalProducts}</div>
                      <div className="mt-1 text-sm text-blue-100">{t('home.stats.products')}</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#0d1a2e]/35 p-4">
                      <div className="text-3xl font-bold text-accent-300">100%</div>
                      <div className="mt-1 text-sm text-blue-100">{t('home.stats.quality')}</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#0d1a2e]/35 p-4">
                      <div className="text-3xl font-bold text-accent-300">24/7</div>
                      <div className="text-sm text-blue-100">{t('home.stats.support')}</div>
                    </div>
                  </div>
                  <Link href="/schools" className="mt-5 flex items-center justify-between rounded-2xl bg-white px-4 py-3 font-semibold text-gray-900 transition hover:bg-accent-50">
                    <span>{t('home.preview.action')}</span>
                    <svg className="h-5 w-5 text-primary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">{t('home.featured.eyebrow')}</p>
                <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{t('home.featured.title')}</h2>
                <p className="mt-3 text-base leading-7 text-gray-600">{t('home.featured.description')}</p>
              </div>
              <Link href="/schools" className="inline-flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-primary-200 hover:text-primary-700 sm:self-auto">
                {t('home.featured.viewAll')}
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            {schoolsLoading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label={t('home.featured.loading')}>
                {[0, 1, 2].map((item) => <div key={item} className="h-72 animate-pulse rounded-3xl border border-gray-200 bg-white" />)}
              </div>
            ) : featuredSchools.length ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredSchools.map((school) => <SchoolCard key={school._id || school.id} school={school} />)}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                <h3 className="text-lg font-semibold text-gray-900">{t('home.featured.emptyTitle')}</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">{t('home.featured.emptyDescription')}</p>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white px-5 py-14 shadow-soft sm:px-10 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">{t('home.steps.eyebrow')}</p>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{t('home.steps.title')}</h2>
              <p className="mt-3 text-gray-600">{t('home.steps.description')}</p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {['chooseSchool', 'pickUniform', 'placeOrder'].map((step, index) => (
                <div key={step} className="rounded-2xl border border-gray-200 bg-gray-50/70 p-6 sm:p-7">
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-700 text-sm font-bold text-white">{`0${index + 1}`}</div>
                  <h3 className="text-lg font-semibold text-gray-900">{t(`home.steps.${step}.title`)}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600">{t(`home.steps.${step}.description`)}</p>
                </div>
              ))}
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
        <section className="brand-cta -mx-4 mt-16 px-4 py-16 text-white sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('home.trust.title')}</h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                  <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-semibold mb-1">{t('home.trust.qualityAssured')}</h3>
                  <p className="text-sm text-blue-100">{t('home.trust.premiumMaterials')}</p>
                </div>
              </div>
              
              <div className="text-center">
                <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                  <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-semibold mb-1">{t('home.trust.bestPrices')}</h3>
                  <p className="text-sm text-blue-100">{t('home.trust.affordableQuality')}</p>
                </div>
              </div>
              
              <div className="text-center">
                <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                  <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <h3 className="font-semibold mb-1">{t('home.trust.fastDelivery')}</h3>
                  <p className="text-sm text-blue-100">{t('home.trust.quickShipping')}</p>
                </div>
              </div>
              
              <div className="text-center">
                <div className="bg-white bg-opacity-20 backdrop-blur rounded-lg p-6">
                  <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                  </svg>
                  <h3 className="font-semibold mb-1">{t('home.trust.support')}</h3>
                  <p className="text-sm text-blue-100">{t('home.trust.alwaysHereToHelp')}</p>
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
