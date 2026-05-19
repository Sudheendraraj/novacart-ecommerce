import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import { AuthContext } from '../contexts/AuthContext'
import { WishlistContext } from '../contexts/WishlistContext'

export default function UserDashboard(){
  const { user } = useContext(AuthContext)
  const { items: wishlistItems } = useContext(WishlistContext)
  const [ordersCount, setOrdersCount] = useState(0)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if(!user) return
    const loadOrders = async () => {
      try {
        const res = await api.get('/api/orders/my-orders', { headers: { Authorization: `Bearer ${user.token}` } })
        setOrdersCount(res.data.length)
        setRecentOrders(res.data.slice(0, 3))
      } catch (err) {
        console.error(err)
      }
      setLoading(false)
    }
    loadOrders()
  }, [user])

  if(!user) return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">🔐</div>
      <p className="text-lg text-gray-600">Please login to view your dashboard</p>
    </div>
  )

  if(loading) return (
    <div className="text-center py-16">
      <div className="text-4xl mb-4">⏳</div>
      <p className="text-gray-600">Loading dashboard...</p>
    </div>
  )

  return (
    <div className="animate-fade-in">
      {/* Welcome Header */}
      <div className="mb-8 pb-6 border-b-2">
        <h1 className="text-4xl font-bold mb-2">👤 Welcome back, {user.name}!</h1>
        <p className="text-gray-600">Here's your personal dashboard with orders, wishlist, and account info.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3 mb-12">
        {/* Orders Card */}
        <div className="card p-8 hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-gray-600 text-sm font-semibold uppercase">📦 Total Orders</p>
              <p className="text-5xl font-bold mt-2">{ordersCount}</p>
            </div>
          </div>
          <Link to="/orders" className="btn-outline inline-block mt-4">
            View All →
          </Link>
        </div>

        {/* Wishlist Card */}
        <div className="card p-8 hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-gray-600 text-sm font-semibold uppercase">❤️ Wishlist Items</p>
              <p className="text-5xl font-bold mt-2">{wishlistItems.length}</p>
            </div>
          </div>
          <Link to="/wishlist" className="btn-outline inline-block mt-4">
            View Wishlist →
          </Link>
        </div>

        {/* Account Card */}
        <div className="card p-8 hover:shadow-lg transition-shadow gradient-primary text-white">
          <p className="text-sm font-semibold uppercase opacity-90">👤 Account</p>
          <p className="text-3xl font-bold mt-2">{user.name}</p>
          <div className="mt-4 space-y-1 text-sm">
            <p>📧 {user.email}</p>
            <p className="badge-primary w-fit mt-3 bg-white bg-opacity-20 text-white border-0">
              {user.role === 'admin' ? '⚙️ Admin' : '👤 Customer'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="card p-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">📦 Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 text-lg">No orders yet</p>
              <Link to="/products" className="btn-primary inline-block mt-4">
                Start Shopping →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map(order => (
                <div key={order._id} className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-600 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-gray-800">Order #{order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                      order.status === 'paid' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-gray-700">Total: <span className="font-bold text-lg">${order.totalPrice?.toFixed(2) || '0.00'}</span></span>
                    <Link to={`/orders/${order._id}`} className="text-purple-600 hover:text-purple-700 font-semibold">View →</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          {/* Wishlist Preview */}
          <div className="card p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">❤️ Wishlist Preview</h2>
            {wishlistItems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600 text-lg">Your wishlist is empty</p>
                <Link to="/products" className="btn-primary inline-block mt-4">
                  Browse Products →
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {wishlistItems.slice(0, 3).map(item => (
                  <div key={item._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-gray-800 line-clamp-1">{item.title}</p>
                    <p className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                      ${item.price}
                    </p>
                  </div>
                ))}
                <Link to="/wishlist" className="w-full btn-outline block text-center mt-4">
                  View All Wishlist →
                </Link>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="card p-8 bg-gradient-to-br from-purple-50 to-pink-50">
            <h2 className="text-2xl font-bold mb-6">⚡ Quick Actions</h2>
            <div className="space-y-3">
              <Link to="/products" className="block p-3 bg-white rounded-lg hover:shadow-md transition-shadow font-semibold text-gray-800">
                🛍️ Continue Shopping
              </Link>
              <Link to="/orders" className="block p-3 bg-white rounded-lg hover:shadow-md transition-shadow font-semibold text-gray-800">
                📦 View All Orders
              </Link>
              <Link to="/wishlist" className="block p-3 bg-white rounded-lg hover:shadow-md transition-shadow font-semibold text-gray-800">
                ❤️ My Wishlist
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
