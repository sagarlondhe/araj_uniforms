import { useTranslation } from 'react-i18next'
import { languageStorageKey } from '../lib/i18n'

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()

  const languages = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी' }
  ]

  const handleLanguageChange = (langCode) => {
    window.localStorage.setItem(languageStorageKey, langCode)
    i18n.changeLanguage(langCode)
  }

  return (
    <div className="language-switcher relative group">
      <button
        className="flex items-center space-x-2 rounded-xl px-3 py-2.5 transition-colors hover:bg-gray-100"
        aria-label={i18n.language === 'mr' ? 'भाषा निवडा' : i18n.language === 'hi' ? 'भाषा चुनें' : 'Choose language'}
        aria-haspopup="true"
      >
        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
        </svg>
        <span className="text-sm font-medium text-gray-700">
          {languages.find(lang => lang.code === i18n.language)?.nativeName || 'English'}
        </span>
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div className="language-menu absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-gray-200 bg-white p-1.5 opacity-0 shadow-xl invisible transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className={`w-full rounded-xl px-4 py-3 text-left text-sm transition-colors ${
              i18n.language === lang.code
                ? 'bg-blue-50 text-blue-600 font-medium'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            {lang.nativeName}
          </button>
        ))}
      </div>
    </div>
  )
}
