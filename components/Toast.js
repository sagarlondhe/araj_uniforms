import useToast from '../store/toastStore'

export default function Toast(){
  const { show, message } = useToast()
  if(!show) return null
  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-80 text-white px-4 py-2 rounded shadow-lg z-50">
      {message}
    </div>
  )
}
