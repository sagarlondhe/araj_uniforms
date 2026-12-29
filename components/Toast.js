import useToast from '../store/toastStore'

export default function Toast(){
  const { show, message, type } = useToast()
  if(!show) return null
  const colorClass = {
    success: 'border-emerald-500',
    error: 'border-red-500',
    warning: 'border-amber-500',
    info: 'border-blue-500'
  }[type] || 'border-blue-500'

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={`fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border-l-4 bg-gray-900 px-5 py-4 text-sm font-medium text-white shadow-strong ${colorClass}`}
    >
      {message}
    </div>
  )
}
