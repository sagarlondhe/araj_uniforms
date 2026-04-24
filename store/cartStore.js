import create from 'zustand'

const useCart = create((set)=>({
  items: [],
  meta: { schoolName: '', className: '' },
  error: null,
  addItem: (item)=>set((s)=>{
    // Check if cart is empty or item is from same school
    if (s.items.length > 0 && s.items[0].schoolId !== item.schoolId) {
      // Return error state - different school
      return { 
        ...s, 
        error: `Cannot add items from different schools. Current cart has items from ${s.items[0].schoolName}. Please clear cart first.`
      }
    }
    
    // Check if item exists with same school, product, and size
    const exists = s.items.find(i=> 
      i.id===item.id && 
      i.size===item.size && 
      i.schoolId===item.schoolId
    )
    if(exists){
      // Update quantity if item exists
      return { 
        items: s.items.map(i=> 
          i.id===item.id && 
          i.size===item.size && 
          i.schoolId===item.schoolId 
            ? {...i, qty: i.qty+1} 
            : i
        ),
        error: null // Clear any previous errors
      }
    }
    // Add new item with quantity
    return { 
      items: [...s.items, {...item, qty: item.qty||1}], 
      error: null // Clear any previous errors
    }
  }),
  removeItem: (itemId, size, schoolId)=>set((s)=>({
    items: s.items.filter(i=> !(i.id===itemId && i.size===size && i.schoolId===schoolId))
  })),
  updateQuantity: (itemId, size, schoolId, qty)=>set((s)=>({
    items: s.items.map(i=> 
      i.id===itemId && 
      i.size===size && 
      i.schoolId===schoolId 
        ? {...i, qty} 
        : i
    ).filter(i=> i.qty > 0)
  })),
  clearSchool: (schoolId)=>set((s)=>({
    items: s.items.filter(i=> i.schoolId !== schoolId),
    error: null
  })),
  clearError: ()=>set({ error: null }),
  setMeta: (meta)=>set({ meta }),
  clear: ()=>set({items:[], meta: { schoolName: '', className: '' }, error: null}),
  hydrate: (state)=>set(state)
}))

// persist to localStorage
if(typeof window !== 'undefined'){
  const stored = localStorage.getItem('cart')
  if(stored) {
    try{ useCart.getState().hydrate(JSON.parse(stored)) }catch(e){}
  }
  useCart.subscribe((s)=> localStorage.setItem('cart', JSON.stringify({ items: s.items, meta: s.meta })))
}

export default useCart
