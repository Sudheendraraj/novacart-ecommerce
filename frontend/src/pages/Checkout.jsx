import React, { useContext, useState } from 'react'
import { CartContext } from '../contexts/CartContext'
import { AuthContext } from '../contexts/AuthContext'
import api from '../utils/api'
import { useNavigate, Link } from 'react-router-dom'

export default function Checkout(){
  const { cart, clear } = useContext(CartContext)
  const { user } = useContext(AuthContext)
  const nav = useNavigate()
  const [address, setAddress] = useState({ address:'', city:'', postalCode:'', country:'' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const total = cart.reduce((s,i)=> s + i.product.price * i.qty, 0)
  const tax = total * 0.1
  const finalTotal = total + tax

  const submit = async ()=>{
    setError('')
    
    if(!cart.length) {
      setError('Your cart is empty')
      return
    }

    if(!address.address || !address.city || !address.postalCode || !address.country) {
      setError('Please fill in all address fields')
      return
    }

    setLoading(true)
    try{
      const orderItems = cart.map(i=> ({ product: i.product._id, qty: i.qty, price: i.product.price }))
      const itemsPrice = total
      const data = {
        orderItems,
        shippingAddress: address,
        paymentMethod: 'card',
        itemsPrice,
        taxPrice: tax,
        shippingPrice: 0,
        totalPrice: finalTotal
      }
      const res = await api.post('/api/orders', data, { headers: { Authorization: `Bearer ${user?.token}` } })
      clear()
      nav(`/orders/${res.data._id}`)
    }catch(e){
      console.error(e)
      setError('Order failed. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">🛒 Checkout</h1>
        <p className="text-gray-600">Complete your purchase</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Form */}
        <div className="lg:col-span-2">
          {/* Error Message */}
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
              {error}
            </div>
          )}

          {/* Shipping Information */}
          <div className="card p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              📍 Shipping Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Street Address</label>
                <input
                  className="input-primary"
                  placeholder="123 Main Street"
                  value={address.address}
                  onChange={e=>setAddress({...address, address: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                  <input
                    className="input-primary"
                    placeholder="New York"
                    value={address.city}
                    onChange={e=>setAddress({...address, city: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Postal Code</label>
                  <input
                    className="input-primary"
                    placeholder="10001"
                    value={address.postalCode}
                    onChange={e=>setAddress({...address, postalCode: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Country</label>
                <input
                  className="input-primary"
                  placeholder="United States"
                  value={address.country}
                  onChange={e=>setAddress({...address, country: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="card p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              💳 Payment Method
            </h2>
            <div className="space-y-3">
              <label className="flex items-center p-4 border-2 border-purple-600 rounded-lg bg-purple-50 cursor-pointer">
                <input type="radio" name="payment" className="w-4 h-4" defaultChecked />
                <span className="ml-3 font-semibold">Credit Card</span>
              </label>
              <label className="flex items-center p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-purple-600 transition-colors">
                <input type="radio" name="payment" className="w-4 h-4" />
                <span className="ml-3 font-semibold">PayPal</span>
              </label>
              <label className="flex items-center p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-purple-600 transition-colors">
                <input type="radio" name="payment" className="w-4 h-4" />
                <span className="ml-3 font-semibold">Google Pay</span>
              </label>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-8 sticky top-24">
            <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

            {/* Items List */}
            <div className="space-y-3 mb-6 pb-6 border-b-2 max-h-64 overflow-y-auto">
              {cart.map(item => (
                <div key={item.product._id} className="flex justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-800 line-clamp-1">{item.product.title}</p>
                    <p className="text-gray-600">x{item.qty}</p>
                  </div>
                  <p className="font-semibold text-gray-800">${(item.product.price * item.qty).toFixed(2)}</p>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-3 mb-6 pb-6 border-b-2">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span className="font-semibold">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Tax (10%):</span>
                <span className="font-semibold">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping:</span>
                <span className="font-semibold text-green-600">Free</span>
              </div>
            </div>

            {/* Total */}
            <div className="mb-6">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">Total:</span>
                <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  ${finalTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Buttons */}
            <button
              onClick={submit}
              disabled={loading || !cart.length}
              className="w-full btn-primary py-3 mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '⏳ Processing...' : '✅ Place Order'}
            </button>
            <Link to="/cart" className="w-full btn-secondary block text-center py-3">
              ← Back to Cart
            </Link>

            {/* Trust Badges */}
            <div className="mt-6 pt-6 border-t-2 space-y-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">🔒 Secure checkout with SSL</div>
              <div className="flex items-center gap-2">✅ Buyer protection</div>
              <div className="flex items-center gap-2">📦 Free shipping</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
