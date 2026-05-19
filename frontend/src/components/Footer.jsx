import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer(){
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-900 text-white mt-16">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div>
            <h3 className="text-2xl font-bold mb-4">🛍️ E-Comm</h3>
            <p className="text-gray-400 text-sm mb-4">
              Your one-stop shop for quality products at great prices
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-pink-500 transition-colors text-lg">f</a>
              <a href="#" className="text-gray-400 hover:text-pink-500 transition-colors text-lg">𝕏</a>
              <a href="#" className="text-gray-400 hover:text-pink-500 transition-colors text-lg">📷</a>
              <a href="#" className="text-gray-400 hover:text-pink-500 transition-colors text-lg">in</a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-400 hover:text-pink-500 transition-colors">Home</Link></li>
              <li><Link to="/products" className="text-gray-400 hover:text-pink-500 transition-colors">Products</Link></li>
              <li><Link to="/wishlist" className="text-gray-400 hover:text-pink-500 transition-colors">Wishlist</Link></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">About Us</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-lg font-bold mb-4">Support</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">Contact Us</a></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">FAQs</a></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">Shipping Info</a></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">Returns</a></li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="text-lg font-bold mb-4">Policies</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">Terms & Conditions</a></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">Cookie Policy</a></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">Security</a></li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-gray-700 mb-8" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center text-gray-400 text-sm">
          <p>&copy; {currentYear} E-Comm. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span>💳 Visa</span>
            <span>💳 MasterCard</span>
            <span>💳 PayPal</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
