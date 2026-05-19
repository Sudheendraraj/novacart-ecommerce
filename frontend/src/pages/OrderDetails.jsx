import React, { useEffect, useState, useContext } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { AuthContext } from '../contexts/AuthContext'

const statusEmoji = { pending: '⏳', paid: '💳', delivered: '✅', processing: '⚙️' }
const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  paid: 'bg-blue-100 text-blue-800',
  delivered: 'bg-green-100 text-green-800',
  processing: 'bg-purple-100 text-purple-800'
}

export default function OrderDetails(){
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    if(!user) return
    const fetch = async ()=>{
      try{
        const res = await api.get(`/api/orders/${id}`, { headers: { Authorization: `Bearer ${user.token}` } })
        setOrder(res.data)
      }catch(e){
        console.error(e)
      }
      setLoading(false)
    }
    fetch()
  }, [id, user])

  if(loading) return (
    <div className="text-center py-16">
      <div className="text-4xl mb-4">⏳</div>
      <p className="text-gray-600">Loading order details...</p>
    </div>
  )

  if(!order) return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">❌</div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Order not found</h2>
      <button onClick={() => navigate('/orders')} className="btn-primary">
        ← Back to Orders
      </button>
    </div>
  )

  const total = order.totalPrice || 0
  const itemsTotal = order.itemsPrice || 0
  const taxTotal = order.taxPrice || 0
  const shippingTotal = order.shippingPrice || 0

  return (
    <div className="animate-fade-in">
      {/* Breadcrumb */}
      <div className="mb-8">
        <button onClick={() => navigate('/orders')} className="text-purple-600 hover:text-purple-700 font-semibold">← Back to Orders</button>
      </div>

      {/* Order Header */}
      <div className="card p-8 mb-8 bg-gradient-to-r from-purple-50 to-pink-50">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="text-gray-600">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
          <span className={`px-6 py-3 rounded-lg text-lg font-bold w-fit ${statusColors[order.status] || 'bg-gray-100'}`}>
            {statusEmoji[order.status]} {order.status?.charAt(0).toUpperCase() + order.status?.slice(1) || 'Pending'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Order Items */}
          <div className="card p-8">
            <h2 className="text-2xl font-bold mb-6">📦 Order Items</h2>
            <div className="space-y-4">
              {order.orderItems && order.orderItems.length > 0 ? (
                order.orderItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 border-2 border-gray-200 rounded-lg hover:border-purple-600 transition-colors">
                    <div className="flex-grow">
                      <p className="font-bold text-gray-800">{item.name || item.product}</p>
                      <p className="text-sm text-gray-600">SKU: {item.product}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                        ${item.price?.toFixed(2) || '0.00'}
                      </p>
                      <p className="text-sm text-gray-600">Qty: {item.qty}</p>
                      <p className="text-sm font-semibold text-gray-800">Total: ${(item.price * item.qty)?.toFixed(2) || '0.00'}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-600">No items in this order</p>
              )}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="card p-8">
            <h2 className="text-2xl font-bold mb-6">📍 Shipping Address</h2>
            <div className="bg-gray-50 p-6 rounded-lg">
              {order.shippingAddress ? (
                <div className="space-y-2 text-gray-700">
                  <p className="font-bold text-lg">{order.shippingAddress.address}</p>
                  <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                  <p>{order.shippingAddress.country}</p>
                </div>
              ) : (
                <p className="text-gray-600">No shipping address provided</p>
              )}
            </div>
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-8 sticky top-24">
            <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6 pb-6 border-b-2">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span className="font-semibold">${itemsTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Tax:</span>
                <span className="font-semibold">${taxTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping:</span>
                <span className="font-semibold">${shippingTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">Total:</span>
                <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Order Details */}
            <div className="space-y-3 mb-6 pb-6 border-b-2 text-sm">
              <div>
                <p className="text-gray-600">Order ID</p>
                <p className="font-semibold text-gray-800">{order._id}</p>
              </div>
              <div>
                <p className="text-gray-600">Payment Method</p>
                <p className="font-semibold text-gray-800">{order.paymentMethod || 'Card'}</p>
              </div>
              <div>
                <p className="text-gray-600">Order Status</p>
                <p className="font-semibold text-gray-800">{order.status || 'Pending'}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <button onClick={() => navigate('/orders')} className="w-full btn-secondary py-3">
              View More Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
