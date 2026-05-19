import React, { useContext } from 'react'
import { WishlistContext } from '../contexts/WishlistContext'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'

export default function Wishlist(){
  const { items, remove, clear } = useContext(WishlistContext)

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">❤️ My Wishlist</h1>
        <p className="text-gray-600">{items.length} item{items.length !== 1 ? 's' : ''} saved</p>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🤍</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Your wishlist is empty</h2>
          <p className="text-gray-600 mb-8">Start adding products you love!</p>
          <Link to="/products" className="btn-primary inline-block">
            Browse Products →
          </Link>
        </div>
      ) : (
        <>
          {/* Wishlist Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {items.map(product => (
              <div key={product._id} className="relative">
                <ProductCard product={product} />
                <button
                  onClick={() => remove(product._id)}
                  className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors z-10"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="card p-6 bg-purple-50">
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/products" className="btn-outline flex-1 text-center">
                ← Continue Shopping
              </Link>
              <button
                onClick={clear}
                className="btn-secondary flex-1"
              >
                Clear Wishlist
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
