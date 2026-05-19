import React, { createContext, useState, useEffect } from 'react'

export const CartContext = createContext()

export function CartProvider({ children }){
  const [cart, setCart] = useState(() => {
    try{ return JSON.parse(localStorage.getItem('cart')) || [] }catch(e){ return [] }
  })

  useEffect(()=>{ localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])

  const add = (product, qty=1) => {
    setCart(prev=>{
      const ex = prev.find(i=>i.product._id === product._id)
      if(ex) return prev.map(i=> i.product._id===product._id ? {...i, qty: i.qty+qty} : i)
      return [...prev, { product, qty }]
    })
  }

  const remove = (productId) => setCart(prev => prev.filter(i=>i.product._id !== productId))
  const updateQty = (productId, qty) => setCart(prev=> prev.map(i=> i.product._id===productId? {...i, qty}: i))
  const clear = ()=> setCart([])

  return <CartContext.Provider value={{ cart, add, remove, updateQty, clear }}>{children}</CartContext.Provider>
}
