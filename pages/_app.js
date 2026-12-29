import { useEffect } from 'react'
import '../styles/globals.css'
import i18n, { languageStorageKey, supportedLanguages } from '../lib/i18n'
import Toast from '../components/Toast'
import { AuthProvider } from '../contexts/AuthContext'
import useCart from '../store/cartStore'

export default function MyApp({ Component, pageProps }){
  useEffect(() => {
    const storedLanguage = window.localStorage.getItem(languageStorageKey)
    const browserLanguage = window.navigator.language?.split('-')[0]
    const language = supportedLanguages.includes(storedLanguage)
      ? storedLanguage
      : supportedLanguages.includes(browserLanguage)
        ? browserLanguage
        : 'en'

    window.localStorage.setItem(languageStorageKey, language)
    if (i18n.language !== language) {
      i18n.changeLanguage(language)
    }

    let cart = { items: [], meta: { schoolName: '', className: '' } }
    try {
      const storedCart = window.localStorage.getItem('cart')
      if (storedCart) {
        const parsedCart = JSON.parse(storedCart)
        if (!Array.isArray(parsedCart.items)) {
          throw new Error('Stored cart items must be an array')
        }
        cart = {
          items: parsedCart.items,
          meta: parsedCart.meta || cart.meta
        }
      }
    } catch (error) {
      console.error('Failed to restore cart from local storage:', error)
    }

    useCart.getState().hydrate(cart)
    const unsubscribe = useCart.subscribe((state) => {
      try {
        window.localStorage.setItem('cart', JSON.stringify({
          items: state.items,
          meta: state.meta
        }))
      } catch (error) {
        console.error('Failed to save cart to local storage:', error)
      }
    })

    return unsubscribe
  }, [])

  return (
    <AuthProvider>
      <Component {...pageProps} />
      <Toast />
    </AuthProvider>
  )
}
