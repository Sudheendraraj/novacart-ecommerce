import React, { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../contexts/AuthContext'
import { CartContext } from '../contexts/CartContext'

export default function Navbar(){
  const { user, logout } = useContext(AuthContext)
  const { cart } = useContext(CartContext)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`)
      setSearchQuery('')
      setIsSearchOpen(false)
    }
  }

  const handleLogout = () => {
    logout()
    setIsDropdownOpen(false)
  }

  return (
    <nav className="gradient-primary text-white shadow-xl sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="font-bold text-3xl hover:text-gray-100 transition-colors">
            🛍️ E-Comm
          </Link>

          {/* Search Bar */}
          <div className="flex-1 mx-8">
            {isSearchOpen ? (
              <form onSubmit={handleSearch} className="flex">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-l-lg text-gray-800 focus:outline-none"
                  autoFocus
                />
                <button type="submit" className="bg-pink-500 px-4 py-2 rounded-r-lg hover:bg-pink-600 transition-colors">
                  🔍
                </button>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="ml-2 px-3 py-2 hover:bg-purple-500 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </form>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="px-4 py-2 rounded-lg hover:bg-purple-500 transition-colors w-full text-left"
              >
                🔍 Search products...
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-6">
            {/* Products Link */}
            <Link to="/products" className="hover:text-gray-100 transition-colors font-semibold">
              Products
            </Link>

            {/* Wishlist Icon */}
            <Link to="/wishlist" className="relative hover:text-gray-100 transition-colors text-xl">
              ❤️
            </Link>

            {/* Cart Link */}
            <Link to="/cart" className="relative hover:text-gray-100 transition-colors font-semibold">
              🛒 Cart
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-3 bg-pink-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 hover:text-gray-100 transition-colors font-semibold"
                >
                  <span>👤 {user.name}</span>
                  <span>{isDropdownOpen ? '▲' : '▼'}</span>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-lg shadow-lg py-2 animate-fade-in">
                    <Link
                      to="/dashboard"
                      className="block px-4 py-2 hover:bg-purple-100 transition-colors"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      👤 Dashboard
                    </Link>
                    <Link
                      to="/orders"
                      className="block px-4 py-2 hover:bg-purple-100 transition-colors"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      📦 My Orders
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin/dashboard"
                        className="block px-4 py-2 hover:bg-purple-100 transition-colors font-semibold text-purple-600"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        ⚙️ Admin Panel
                      </Link>
                    )}
                    <hr className="my-2" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 hover:bg-red-100 text-red-600 transition-colors font-semibold"
                    >
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex space-x-3">
                <Link to="/login" className="px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 transition-colors font-semibold">
                  Login
                </Link>
                <Link to="/register" className="px-4 py-2 rounded-lg border-2 border-white hover:bg-white hover:text-purple-600 transition-colors font-semibold">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
