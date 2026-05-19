import React, { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { CartContext } from '../contexts/CartContext'

export default function ProductCard({ product }){
  const [isWishlisted, setIsWishlisted] = useState(false)
  const { add } = useContext(CartContext)

  const handleAddToCart = (e) => {
    e.preventDefault()
    add(product, 1)
  }

  const toggleWishlist = (e) => {
    e.preventDefault()
    setIsWishlisted(!isWishlisted)
  }

  const rating = product.rating || 4.5
  const reviews = product.reviews || Math.floor(Math.random() * 100) + 10

  return (
    <Link to={`/products/${product._id}`}>
      <div className="card card-hover h-full flex flex-col">
        {/* Product Image */}
        <div className="relative bg-gradient-to-br from-purple-100 to-pink-100 h-48 flex items-center justify-center overflow-hidden">
          {product.image ? (
            <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
          ) : (
            <div className="text-6xl">📦</div>
          )}
          
          {/* Wishlist Button */}
          <button
            onClick={toggleWishlist}
            className="absolute top-3 right-3 text-2xl hover:scale-110 transition-transform"
          >
            {isWishlisted ? '❤️' : '🤍'}
          </button>

          {/* Discount Badge */}
          {product.discount && (
            <span className="absolute top-3 left-3 badge-warning">
              -{product.discount}%
            </span>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4 flex-grow flex flex-col">
          {/* Category */}
          {product.category && (
            <span className="text-xs text-purple-600 font-semibold mb-2">{product.category}</span>
          )}

          {/* Product Title */}
          <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2 hover:text-purple-600 transition-colors">
            {product.title}
          </h3>

          {/* Rating */}
          <div className="flex items-center mb-2">
            <span className="text-yellow-400">
              {'⭐'.repeat(Math.floor(rating))}
            </span>
            <span className="text-sm text-gray-600 ml-2">
              {rating} ({reviews} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between mb-4 flex-grow items-end">
            <div>
              <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                ${product.price}
              </p>
              {product.originalPrice && (
                <p className="text-sm text-gray-500 line-through">
                  ${product.originalPrice}
                </p>
              )}
            </div>
            {product.stock > 0 ? (
              <span className="badge-success">In Stock</span>
            ) : (
              <span className="badge-warning">Out of Stock</span>
            )}
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🛒 Add to Cart
          </button>
        </div>
      </div>
    </Link>
  )
}
