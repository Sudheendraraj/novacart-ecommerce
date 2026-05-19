import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { CartContext } from '../contexts/CartContext'

export default function Cart(){
  const { cart, remove, updateQty, clear } = useContext(CartContext)
  const total = cart.reduce((s,i)=> s + i.product.price * i.qty, 0)
  const itemCount = cart.length

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Shopping Cart</h1>
        <p className="text-gray-600">{itemCount} item{itemCount !== 1 ? 's' : ''} in cart</p>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">Add some products to get started!</p>
          <Link to="/products" className="btn-primary inline-block">
            Continue Shopping →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.product._id} className="card p-6 flex gap-6">
                  {/* Product Image */}
                  <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    {item.product.image ? (
                      <img src={item.product.image} alt={item.product.title} className="w-full h-full object-contain" />
                    ) : (
                      <div className="text-3xl">📦</div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-grow">
                    <Link
                      to={`/products/${item.product._id}`}
                      className="font-bold text-lg hover:text-purple-600 transition-colors"
                    >
                      {item.product.title}
                    </Link>
                    <p className="text-sm text-gray-600 mt-1">{item.product.category}</p>
                    <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mt-2">
                      ${item.product.price}
                    </p>
                  </div>

                  {/* Quantity Control */}
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => remove(item.product._id)}
                      className="text-red-600 hover:text-red-700 font-semibold text-lg transition-colors"
                    >
                      ✕
                    </button>
                    <div className="flex items-center border-2 border-gray-300 rounded-lg">
                      <button
                        onClick={() => updateQty(item.product._id, Math.max(1, item.qty - 1))}
                        className="px-3 py-1 hover:bg-gray-100 transition-colors"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={item.qty}
                        min={1}
                        onChange={(e) => updateQty(item.product._id, Math.max(1, Number(e.target.value) || 1))}
                        className="w-12 text-center border-0 focus:outline-none"
                      />
                      <button
                        onClick={() => updateQty(item.product._id, item.qty + 1)}
                        className="px-3 py-1 hover:bg-gray-100 transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <p className="font-semibold text-gray-800">
                      ${(item.product.price * item.qty).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="mt-8">
              <Link to="/products" className="btn-outline inline-block">
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card p-8 sticky top-24">
              <h3 className="text-2xl font-bold mb-6">Order Summary</h3>
              
              <div className="space-y-4 mb-6 pb-6 border-b-2">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span className="font-semibold">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping:</span>
                  <span className="font-semibold text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax:</span>
                  <span className="font-semibold">${(total * 0.1).toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-6">
                <span className="text-xl font-bold">Total:</span>
                <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                  ${(total * 1.1).toFixed(2)}
                </span>
              </div>

              <Link to="/checkout" className="w-full btn-primary block text-center mb-4 py-3">
                Proceed to Checkout →
              </Link>

              <button
                onClick={clear}
                className="w-full btn-secondary py-3"
              >
                Clear Cart
              </button>

              {/* Trust Badges */}
              <div className="mt-6 pt-6 border-t-2 space-y-3 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🔒</span>
                  <span>Secure checkout</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">🚚</span>
                  <span>Free shipping on orders over $50</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">↩️</span>
                  <span>30-day returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
