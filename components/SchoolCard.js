import Link from 'next/link'
import { useTranslation } from 'react-i18next'

export default function SchoolCard({school}) {
  const { t } = useTranslation()
  const id = school._id || school.id
  return (
    <Link href={`/schools/${id}`} className="block h-full">
      <div className="surface-card-interactive group h-full overflow-hidden">
        {/* Card Header with Logo */}
        <div className="p-6 pb-4">
          <div className="flex items-center justify-center mb-4">
            <div className="relative">
              {school.logo ? (
                <img 
                  src={school.logo} 
                  alt={`${school.name} logo`} 
                  className="h-20 w-20 rounded-2xl object-cover shadow-soft transition-shadow duration-300 group-hover:shadow-medium"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-primary-100 bg-primary-50 shadow-soft">
                  <svg className="h-10 w-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
              )}
              <div className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary-700 shadow-medium transition-transform duration-300 group-hover:scale-110">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>

          {/* School Name */}
          <h3 className="mb-3 text-center text-lg font-bold leading-tight text-gray-900 transition-colors duration-300 group-hover:text-primary-700 sm:text-xl">
            {school.name}
          </h3>
        </div>

        {/* Card Body */}
        <div className="px-6 pb-6">
          <div className="space-y-3">
            {/* Address */}
            <div className="flex items-center justify-center text-center">
              <div className="flex items-start space-x-2">
                <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-sm text-gray-600 leading-relaxed line-clamp-2 max-w-[200px]">
                  {school.address}
                </p>
              </div>
            </div>

            {/* Classes Information */}
            {school.classes && school.classes.length > 0 && (
              <div className="flex items-center justify-center">
                <div className="inline-flex items-center space-x-2 rounded-xl border border-primary-100 bg-primary-50 px-3 py-2">
                  <svg className="w-4 h-4 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs font-medium text-primary-800">
                      {t('schoolCard.class')} {Math.min(...school.classes)} - {Math.max(...school.classes)}
                    </span>
                    <span className="text-xs text-primary-700">({school.classes.length} {t('schoolCard.grades')})</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Button */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-center">
              <div className="inline-flex items-center space-x-2 text-sm font-semibold text-primary-700 transition-colors duration-300 group-hover:text-primary-900">
                <span>{t('schoolCard.viewUniforms')}</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
