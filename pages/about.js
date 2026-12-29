import Head from 'next/head'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useTranslation } from 'react-i18next'

export default function About() {
  const { t } = useTranslation()
  return (
    <>
      <Head>
        <title>{`${t('about.title')} | ${t('common.appName')}`}</title>
        <meta name="description" content={t('about.subtitle')} />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Header />

        {/* Hero Section */}
        <section className="brand-hero">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                {t('about.title')}
              </h1>
              <p className="text-xl md:text-2xl text-blue-100 mb-8">
                {t('about.subtitle')}
              </p>
            </div>
          </div>
        </section>

        {/* Our Story Section */}
        <section className="py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <h2 className="text-gradient mb-6 text-3xl font-bold lg:text-4xl">
                    {t('about.story.title')}
                  </h2>
                  <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                    {t('about.story.para1')}
                  </p>
                  <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                    {t('about.story.para2')}
                  </p>
                  <p className="text-lg text-gray-600 leading-relaxed">
                    {t('about.story.para3')}
                  </p>
                </div>
                <div className="relative">
                  <div className="aspect-square bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center">
                    <div className="text-center p-8">
                      <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <p className="text-blue-700 font-medium">{t('about.story.yearsOfExcellence')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Values */}
        <section className="py-16 lg:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-gradient mb-4 text-3xl font-bold lg:text-4xl">
                  {t('about.mission.title')}
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  {t('about.mission.subtitle')}
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center group transition-all duration-200 hover:shadow-md">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{t('about.mission.qualityFirst')}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {t('about.mission.qualityDesc')}
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center group transition-all duration-200 hover:shadow-md">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{t('about.mission.customerFocus')}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {t('about.mission.customerDesc')}
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center group transition-all duration-200 hover:shadow-md">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{t('about.mission.communityDriven')}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {t('about.mission.communityDesc')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 lg:py-24 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div>
                  <div className="text-4xl lg:text-5xl font-bold text-blue-600 mb-2">50+</div>
                  <p className="text-gray-600 font-medium">{t('about.stats.partnerSchools')}</p>
                </div>
                <div>
                  <div className="text-4xl lg:text-5xl font-bold text-blue-600 mb-2">10,000+</div>
                  <p className="text-gray-600 font-medium">{t('about.stats.happyStudents')}</p>
                </div>
                <div>
                  <div className="text-4xl lg:text-5xl font-bold text-blue-600 mb-2">100+</div>
                  <p className="text-gray-600 font-medium">{t('about.stats.uniformProducts')}</p>
                </div>
                <div>
                  <div className="text-4xl lg:text-5xl font-bold text-blue-600 mb-2">10+</div>
                  <p className="text-gray-600 font-medium">{t('about.stats.yearsExperience')}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        {/* <section className="section bg-white">
          <div className="container-custom">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 text-gradient">
                  Meet Our Team
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Dedicated professionals committed to serving your uniform needs
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-32 h-32 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full mx-auto mb-6 flex items-center justify-center">
                    <svg className="w-16 h-16 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Sarah Johnson</h3>
                  <p className="text-primary-600 font-medium mb-3">Store Manager</p>
                  <p className="text-gray-600 text-sm">
                    With over 8 years of experience, Sarah ensures smooth operations and exceptional customer service.
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-32 h-32 bg-gradient-to-br from-success-100 to-success-200 rounded-full mx-auto mb-6 flex items-center justify-center">
                    <svg className="w-16 h-16 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Michael Chen</h3>
                  <p className="text-primary-600 font-medium mb-3">Operations Head</p>
                  <p className="text-gray-600 text-sm">
                    Michael oversees our supply chain and inventory management, ensuring quality products are always available.
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-32 h-32 bg-gradient-to-br from-warning-100 to-warning-200 rounded-full mx-auto mb-6 flex items-center justify-center">
                    <svg className="w-16 h-16 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Emily Davis</h3>
                  <p className="text-primary-600 font-medium mb-3">Customer Relations</p>
                  <p className="text-gray-600 text-sm">
                    Emily leads our customer service team, ensuring every family receives personalized attention and support.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section> */}

        {/* CTA Section */}
        <section className="brand-cta py-16 text-white lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
                {t('about.cta.title')}
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                {t('about.cta.description')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="/schools"
                  className="px-4 py-2 rounded-lg font-medium transition-all duration-200 bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold shadow-md hover:shadow-lg"
                >
                  {t('about.cta.findSchool')}
                </a>
                <a
                  href="/contact"
                  className="px-4 py-2 rounded-lg font-medium transition-all duration-200 border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 text-lg font-semibold"
                >
                  {t('about.cta.contactUs')}
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </>
  )
}
