import React, { useEffect, useState, useContext } from 'react'
import api from '../utils/api'
import { AuthContext } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

export default function AdminDashboard(){
  const { user } = useContext(AuthContext)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if(!user || user.role !== 'admin') return
    const fetch = async () => {
      try {
        const res = await api.get('/api/orders/summary', { headers: { Authorization: `Bearer ${user.token}` } })
        setData(res.data)
      } catch (err) {
        console.error(err)
        setError('Unable to fetch admin summary')
      }
      setLoading(false)
    }
    fetch()
  }, [user])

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
      <p className="text-gray-600">Loading dashboard...</p>
    </div>
  )

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold">⚙️ Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Revenue and order performance overview</p>
        </div>
        <Link to="/admin/orders" className="btn-primary whitespace-nowrap">
          📋 Manage Orders →
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-8 rounded">
          {error}
        </div>
      )}

      {data ? (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {/* Total Revenue */}
            <div className="card p-8 bg-gradient-to-br from-green-50 to-emerald-50">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold uppercase">💰 Total Revenue</p>
                  <p className="text-4xl font-bold mt-2 text-green-600">${data.summary.totalRevenue.toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Total Orders */}
            <div className="card p-8 bg-gradient-to-br from-blue-50 to-cyan-50">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold uppercase">📦 Total Orders</p>
                  <p className="text-4xl font-bold mt-2 text-blue-600">{data.summary.ordersCount}</p>
                </div>
              </div>
            </div>

            {/* Paid Orders */}
            <div className="card p-8 bg-gradient-to-br from-purple-50 to-pink-50">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold uppercase">💳 Paid Orders</p>
                  <p className="text-4xl font-bold mt-2 text-purple-600">{data.summary.paidOrders}</p>
                </div>
              </div>
            </div>

            {/* Delivered Orders */}
            <div className="card p-8 bg-gradient-to-br from-orange-50 to-red-50">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold uppercase">✅ Delivered</p>
                  <p className="text-4xl font-bold mt-2 text-orange-600">{data.summary.deliveredOrders}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Section */}
          <div className="grid gap-8 lg:grid-cols-2 mb-12">
            {/* Revenue by Status */}
            <div className="card p-8">
              <h2 className="text-2xl font-bold mb-6">📊 Revenue by Status</h2>
              <div className="space-y-4">
                {data.revenueByStatus && data.revenueByStatus.map(entry => (
                  <div key={entry._id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-800">{entry._id || 'Unknown'}</span>
                      <div className="text-right">
                        <p className="font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                          ${entry.revenue.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-600">{entry.count} order{entry.count !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="mt-2 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
                        style={{
                          width: `${(entry.revenue / Math.max(...data.revenueByStatus.map(e => e.revenue))) * 100}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Daily Sales */}
            <div className="card p-8">
              <h2 className="text-2xl font-bold mb-6">📈 Recent Daily Sales</h2>
              <div className="space-y-4">
                {data.dailySales && data.dailySales.slice(0, 5).map(day => (
                  <div key={day._id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-800">{day._id}</span>
                      <div className="text-right">
                        <p className="font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600">
                          ${day.totalRevenue.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-600">{day.orders} order{day.orders !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="mt-2 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-600 to-cyan-600 h-2 rounded-full"
                        style={{
                          width: `${(day.totalRevenue / Math.max(...data.dailySales.map(d => d.totalRevenue))) * 100}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card p-8 bg-gradient-to-r from-purple-50 to-pink-50">
            <h2 className="text-2xl font-bold mb-6">⚡ Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/admin/orders" className="block p-4 bg-white rounded-lg hover:shadow-lg transition-shadow font-semibold text-gray-800 text-center">
                📋 Manage Orders
              </Link>
              <Link to="/products" className="block p-4 bg-white rounded-lg hover:shadow-lg transition-shadow font-semibold text-gray-800 text-center">
                📦 View Products
              </Link>
              <button className="block p-4 bg-white rounded-lg hover:shadow-lg transition-shadow font-semibold text-gray-800 text-center">
                📊 Generate Report
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-600">No data available</p>
        </div>
      )}
    </div>
  )
}
