import '../styles/globals.css'
import Toast from '../components/Toast'
import { AuthProvider } from '../contexts/AuthContext'

export default function MyApp({ Component, pageProps }){
  return (
    <AuthProvider>
      <Component {...pageProps} />
      <Toast />
    </AuthProvider>
  )
}
