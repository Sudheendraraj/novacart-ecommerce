import React, { useEffect, useState, useContext } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { CartContext } from '../contexts/CartContext'

export default function ProductDetail(){
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const { add } = useContext(CartContext)

  useEffect(()=>{
    const load = async ()=>{
      try{
        const res = await api.get(`/api/products/${id}`)
        setProduct(res.data)
      }catch(e){
        console.error(e)
      }
    }
    load()
  },[id])

  if(!product) return (
    <div className="flex justify-center items-center h-96">
      <div className="text-center">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-gray-600">Loading product details...</p>
      </div>
    </div>
  )

  const handleAddToCart = () => {
    add(product, quantity)
    navigate('/cart')
  }

  const rating = product.rating || 4.5
  const reviews = product.reviews || 25

  return (
    <div className="animate-fade-in">
      {/* Breadcrumb */}
      <div className="mb-8 text-sm text-gray-600">
        <button onClick={() => navigate('/products')} className="hover:text-purple-600">Products</button>
        <span className="mx-2">/</span>
        <span className="text-gray-800 font-semibold">{product.title}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Product Image */}
        <div className="card p-8 bg-gradient-to-br from-purple-100 to-pink-100">
          <div className="w-full h-96 flex items-center justify-center">
            {product.image ? (
              <img src={product.image} alt={product.title} className="w-full h-full object-contain" />
            ) : (
              <div className="text-8xl">📦</div>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-start">
          {/* Category Badge */}
          {product.category && (
            <span className="badge-primary w-fit mb-4">{product.category}</span>
          )}

          {/* Title */}
          <h1 className="text-4xl font-bold mb-4 text-gray-800">{product.title}</h1>

          {/* Rating */}
          <div className="flex items-center mb-6">
            <span className="text-2xl">
              {'⭐'.repeat(Math.floor(rating))}
            </span>
            <span className="ml-3 text-lg font-semibold text-gray-700">
              {rating} ({reviews} reviews)
            </span>
          </div>

          {/* Price Section */}
          <div className="mb-6 pb-6 border-b-2">
            <div className="flex items-baseline gap-4 mb-2">
              <span className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                ${product.price}
              </span>
              {product.originalPrice && (
                <span className="text-xl text-gray-500 line-through">
                  ${product.originalPrice}
                </span>
              )}
              {product.discount && (
                <span className="badge-warning">
                  Save {product.discount}%
                </span>
              )}
            </div>
            {product.stock > 0 ? (
              <span className="badge-success text-lg py-2">✓ In Stock</span>
            ) : (
              <span className="badge-warning text-lg py-2">Out of Stock</span>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-600 text-lg mb-8 leading-relaxed">
            {product.description}
          </p>

          {/* Quantity Selector */}
          <div className="mb-6 flex items-center gap-4">
            <label className="font-semibold text-gray-700">Quantity:</label>
            <div className="flex items-center border-2 border-gray-300 rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 hover:bg-gray-100 transition-colors"
              >
                −
              </button>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-16 text-center border-0 focus:outline-none"
              />
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2 hover:bg-gray-100 transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed text-lg py-3"
            >
              🛒 Add to Cart
            </button>
            <button
              onClick={() => setIsWishlisted(!isWishlisted)}
              className="btn-outline text-lg py-3 px-8"
            >
              {isWishlisted ? '❤️' : '🤍'} Wishlist
            </button>
          </div>

          {/* Product Details */}
          <div className="card p-6 bg-purple-50">
            <h3 className="font-bold text-lg mb-4 text-gray-800">Product Details</h3>
            <div className="space-y-3 text-gray-700">
              <div className="flex justify-between">
                <span>SKU:</span>
                <span className="font-semibold">{product.sku || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span>Brand:</span>
                <span className="font-semibold">{product.brand || 'E-Comm Brand'}</span>
              </div>
              <div className="flex justify-between">
                <span>Availability:</span>
                <span className="font-semibold">
                  {product.stock > 0 ? `${product.stock} items in stock` : 'Out of stock'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping:</span>
                <span className="font-semibold">Free worldwide shipping</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      {product.reviews && product.reviews.length > 0 && (
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6">Customer Reviews</h2>
          <div className="space-y-4">
            {product.reviews.map((review, idx) => (
              <div key={idx} className="card p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-gray-800">{review.author}</h4>
                    <span className="text-sm text-yellow-500">
                      {'⭐'.repeat(review.rating)}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500">{review.date}</span>
                </div>
                <p className="text-gray-600">{review.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      <section className="pt-12 border-t-2">
        <h2 className="text-3xl font-bold mb-6">Related Products</h2>
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">More related products coming soon...</p>
        </div>
      </section>
    </div>
  )
}
