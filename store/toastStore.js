import { create } from 'zustand'

const useToast = create((set)=>({
  show: false,
  message: '',
  type: 'info',
  timeoutId: null,
  showToast: (message, type = 'info', ms = 2000) => set((state)=>{
    if(state.timeoutId) clearTimeout(state.timeoutId)
    const id = setTimeout(()=> set({ show:false, message:'', type:'info', timeoutId:null }), ms)
    return { show:true, message, type, timeoutId: id }
  }),
  hideToast: ()=> set((state)=>{
    if(state.timeoutId) clearTimeout(state.timeoutId)
    return { show:false, message:'', type:'info', timeoutId:null }
  })
}))

export default useToast
