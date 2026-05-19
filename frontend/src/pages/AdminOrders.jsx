import React, { useContext, useEffect, useState } from 'react'
import api from '../utils/api'
import { AuthContext } from '../contexts/AuthContext'

const statuses = ['pending', 'paid', 'delivered']
const statusColors = { pending: 'bg-yellow-100 text-yellow-800', paid: 'bg-blue-100 text-blue-800', delivered: 'bg-green-100 text-green-800' }

export default function AdminOrders(){
  const { user } = useContext(AuthContext)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updating, setUpdating] = useState(false)

  useEffect(()=>{
    if(!user || user.role !== 'admin') return
    const fetch = async ()=>{
      try{
        const res = await api.get('/api/orders', { headers: { Authorization: `Bearer ${user.token}` } })
        setOrders(res.data)
      }catch(err){
        console.error(err)
        setError('Unable to load orders')
      }
      setLoading(false)
    }
    fetch()
  }, [user])

  const updateStatus = async (orderId, newStatus) => {
    setUpdating(true)
    try{
      const res = await api.put(`/api/orders/${orderId}/status`, { status: newStatus }, { headers: { Authorization: `Bearer ${user.token}` } })
      setOrders(prev => prev.map(order => order._id === res.data._id ? res.data : order))
    }catch(err){
      console.error(err)
      alert('Failed to update status')
    }
    setUpdating(false)
  }

  if(!user) return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">🔐</div>
      <p className="text-lg text-gray-600">Please login to access this page</p>
    </div>
  )

  if(user.role !== 'admin') return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">❌</div>
      <p className="text-lg text-gray-600">Admin access required</p>
    </div>
  )

  if(loading) return (
    <div className="text-center py-16">
      <div className="text-4xl mb-4">⏳</div>
      <p className="text-gray-600">Loading orders...</p>
    </div>
  )

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">📋 Order Management</h1>
        <p className="text-gray-600 mt-2">Total orders: {orders.length}</p>
      </div>

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-8 rounded">
          {error}
        </div>
      )}

      {/* Orders Table */}
      {orders.length === 0 ? (
        <div className="text-center py-16 card">
          <div className="text-6xl mb-4">📭</div>
          <p className="text-gray-600 text-lg">No orders found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start mb-4">
                {/* Order ID */}
                <div>
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Order ID</p>
                  <p className="font-bold text-gray-800">#{order._id.slice(-8).toUpperCase()}</p>
                </div>

                {/* Customer */}
                <div>
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Customer</p>
                  <p className="font-bold text-gray-800">{order.user?.name || 'Unknown'}</p>
                  <p className="text-sm text-gray-600">{order.user?.email}</p>
                </div>

                {/* Total & Date */}
                <div>
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                    ${order.totalPrice?.toFixed(2) || '0.00'}
                  </p>
                  <p className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>

                {/* Status */}
                <div>
                  <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${statusColors[order.status] || 'bg-gray-100'}`}>
                    {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                  </span>
                </div>
              </div>

              {/* Status Update */}
              <div className="pt-4 border-t-2 flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex-1 w-full sm:w-auto">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Update Status:</label>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                    disabled={updating}
                    className="input-primary"
                  >
                    {statuses.map(status => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <button className="btn-outline whitespace-nowrap">
                  View Details →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
