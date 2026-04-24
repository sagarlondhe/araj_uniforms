import create from 'zustand'

const useToast = create((set)=>({
  show: false,
  message: '',
  timeoutId: null,
  showToast: (message, ms = 2000) => set((state, _)=>{
    if(state.timeoutId) clearTimeout(state.timeoutId)
    const id = setTimeout(()=> set({ show:false, message:'', timeoutId:null }), ms)
    return { show:true, message, timeoutId: id }
  }),
  hideToast: ()=> set({ show:false, message:'' })
}))

export default useToast
