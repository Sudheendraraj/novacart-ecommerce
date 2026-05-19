import React, { createContext, useState, useEffect } from 'react'

export const WishlistContext = createContext()

export function WishlistProvider({ children }){
  const [items, setItems] = useState(()=>{
    try{ return JSON.parse(localStorage.getItem('wishlist')) || [] }catch(e){ return [] }
  })
  useEffect(()=>{ localStorage.setItem('wishlist', JSON.stringify(items)) }, [items])

  const add = (product) => setItems(prev => prev.find(p=>p._id===product._id)? prev : [...prev, product])
  const remove = (id) => setItems(prev => prev.filter(p=>p._id !== id))
  const clear = () => setItems([])

  return <WishlistContext.Provider value={{ items, add, remove, clear }}>{children}</WishlistContext.Provider>
}
