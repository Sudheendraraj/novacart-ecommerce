import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import ProductCard from '../components/ProductCard'

export default function Home(){
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load featured products
        const productsRes = await axios.get(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/products`)
        setProducts((productsRes.data.products || productsRes.data).slice(0, 6))
        
        // Load categories
        const categoriesRes = await axios.get(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/categories`)
        setCategories((categoriesRes.data.categories || categoriesRes.data).slice(0, 6))
      } catch(e) {
        console.error('Error loading data:', e)
      }
    }
    loadData()
  }, [])

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="gradient-primary text-white section-py mb-12 rounded-2xl overflow-hidden">
        <div className="container mx-auto section-px">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
                Shop Your <span className="text-pink-300">Favorites</span>
              </h1>
              <p className="text-lg text-gray-100 mb-6">
                Discover amazing products at unbeatable prices. Welcome to the ultimate shopping destination!
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/products" className="btn-primary inline-block text-center">
                  Start Shopping 🛍️
                </Link>
                <a href="#categories" className="btn-outline inline-block text-center text-white border-white hover:bg-white hover:text-purple-600">
                  Browse Categories 📂
                </a>
              </div>
            </div>
            <div className="md:w-1/2 text-center">
              <div className="text-8xl md:text-9xl">🛒</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="mb-12">
        <div className="container mx-auto section-px">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card text-center p-8 hover:shadow-xl transition-shadow">
              <div className="text-5xl mb-4">🚚</div>
              <h3 className="text-2xl font-bold mb-2">Free Shipping</h3>
              <p className="text-gray-600">On orders over $50</p>
            </div>
            <div className="card text-center p-8 hover:shadow-xl transition-shadow">
              <div className="text-5xl mb-4">🛡️</div>
              <h3 className="text-2xl font-bold mb-2">Secure Payment</h3>
              <p className="text-gray-600">100% secure transactions</p>
            </div>
            <div className="card text-center p-8 hover:shadow-xl transition-shadow">
              <div className="text-5xl mb-4">↩️</div>
              <h3 className="text-2xl font-bold mb-2">Easy Returns</h3>
              <p className="text-gray-600">30-day return guarantee</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      {categories.length > 0 && (
        <section className="mb-12" id="categories">
          <div className="container mx-auto section-px">
            <h2 className="text-4xl font-bold mb-8 text-center">
              Shop by <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">Category</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/products?category=${category._id}`}
                  className="card card-hover p-6 text-center hover:gradient-accent transition-all"
                >
                  <div className="text-4xl mb-3">
                    {category.icon || '📦'}
                  </div>
                  <h4 className="font-bold text-gray-800 hover:text-purple-600 transition-colors">
                    {category.name}
                  </h4>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products Section */}
      {products.length > 0 && (
        <section className="mb-12">
          <div className="container mx-auto section-px">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-4xl font-bold">
                Featured <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">Products</span>
              </h2>
              <Link to="/products" className="btn-outline">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter Section */}
      <section className="gradient-dark text-white section-py rounded-2xl mb-12">
        <div className="container mx-auto section-px text-center">
          <h2 className="text-4xl font-bold mb-4">Subscribe to Our Newsletter</h2>
          <p className="text-lg text-gray-200 mb-8">Get exclusive deals and updates delivered to your inbox</p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email..."
              className="flex-1 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <button type="submit" className="btn-primary whitespace-nowrap">
              Subscribe 📧
            </button>
          </form>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mb-12">
        <div className="container mx-auto section-px">
          <h2 className="text-4xl font-bold mb-8 text-center">
            Why Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">E-Comm?</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card p-6">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-3">Lightning Fast</h3>
              <p className="text-gray-600">Quick checkout and instant order confirmation</p>
            </div>
            <div className="card p-6">
              <div className="text-4xl mb-4">💎</div>
              <h3 className="text-xl font-bold mb-3">Premium Quality</h3>
              <p className="text-gray-600">Only the best products from trusted brands</p>
            </div>
            <div className="card p-6">
              <div className="text-4xl mb-4">🎁</div>
              <h3 className="text-xl font-bold mb-3">Great Deals</h3>
              <p className="text-gray-600">Amazing discounts and exclusive offers</p>
            </div>
            <div className="card p-6">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-xl font-bold mb-3">24/7 Support</h3>
              <p className="text-gray-600">Our dedicated team is always here to help</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
