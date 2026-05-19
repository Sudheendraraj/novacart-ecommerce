import React, { useEffect, useState, useContext, useMemo } from 'react'
import api from '../utils/api'
import { AuthContext } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

const statuses = ['all', 'pending', 'paid', 'delivered']
const statusEmoji = { pending: '⏳', paid: '💳', delivered: '✅', all: '📦' }
const statusColors = { pending: 'bg-yellow-100 text-yellow-800', paid: 'bg-blue-100 text-blue-800', delivered: 'bg-green-100 text-green-800' }
const PAGE_SIZE = 5

export default function Orders(){
  const { user } = useContext(AuthContext)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  useEffect(()=>{
    if(!user) return
    const fetch = async ()=>{
      try{
        const res = await api.get('/api/orders/my-orders', { headers: { Authorization: `Bearer ${user.token}` } })
        setOrders(res.data)
      }catch(e){ console.error(e) }
      setLoading(false)
    }
    fetch()
  }, [user])

  const filteredOrders = useMemo(() => {
    return orders
      .filter(order => statusFilter === 'all' || order.status === statusFilter)
      .filter(order => order._id.toLowerCase().includes(searchTerm.toLowerCase()))
  }, [orders, statusFilter, searchTerm])

  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE))
  const currentOrders = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(()=>{ setPage(1) }, [statusFilter, searchTerm])

  if(!user) return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">🔐</div>
      <p className="text-lg text-gray-600">Please login to view your orders</p>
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
        <h1 className="text-4xl font-bold mb-2">📦 My Orders</h1>
        <p className="text-gray-600">Total orders: {orders.length}</p>
      </div>

      {/* Filters */}
      <div className="card p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Search Order ID</label>
            <input
              className="input-primary"
              placeholder="Enter order ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Status</label>
            <select
              className="input-primary"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              {statuses.map(status => (
                <option key={status} value={status}>
                  {statusEmoji[status]} {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Orders */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 card">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">No orders found</h3>
          <p className="text-gray-600">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-8">
            {currentOrders.map(order => (
              <div key={order._id} className="card p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-lg font-bold text-gray-800">Order #{order._id.slice(-8).toUpperCase()}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[order.status] || 'bg-gray-100'}`}>
                        {statusEmoji[order.status]} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Date</p>
                        <p className="font-semibold">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Items</p>
                        <p className="font-semibold">{order.orderItems?.length || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Amount</p>
                        <p className="font-semibold text-lg text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">${order.totalPrice?.toFixed(2) || '0.00'}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Items</p>
                        <p className="font-semibold">
                          {order.orderItems?.reduce((sum, item) => sum + item.qty, 0) || 0} items
                        </p>
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/orders/${order._id}`}
                    className="btn-primary text-center whitespace-nowrap"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pageCount > 1 && (
            <div className="flex justify-center items-center gap-2">
              {Array.from({ length: pageCount }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setPage(i + 1)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                    page === i + 1
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
