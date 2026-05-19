import React, { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../contexts/AuthContext'

export default function Register(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useContext(AuthContext)
  const nav = useNavigate()

  const submit = async (e)=>{
    e.preventDefault()
    setError('')

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      setError('All fields are required')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (!agreeTerms) {
      setError('Please agree to the terms and conditions')
      return
    }

    setIsLoading(true)
    try{
      await register(name, email, password)
      nav('/')
    }catch(e){ 
      setError('Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="card p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Join E-Comm</h2>
            <p className="text-gray-600">Create your account to get started</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={submit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
              <input
                value={name}
                onChange={e=>setName(e.target.value)}
                type="text"
                placeholder="John Doe"
                className="input-primary"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
              <input
                value={email}
                onChange={e=>setEmail(e.target.value)}
                type="email"
                placeholder="you@example.com"
                className="input-primary"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <input
                value={password}
                onChange={e=>setPassword(e.target.value)}
                type="password"
                placeholder="••••••••"
                className="input-primary"
              />
              <p className="text-xs text-gray-600 mt-1">At least 6 characters</p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
              <input
                value={confirmPassword}
                onChange={e=>setConfirmPassword(e.target.value)}
                type="password"
                placeholder="••••••••"
                className="input-primary"
              />
            </div>

            {/* Terms */}
            <label className="flex items-start">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={e=>setAgreeTerms(e.target.checked)}
                className="w-4 h-4 rounded mt-1"
              />
              <span className="ml-2 text-sm text-gray-700">
                I agree to the <a href="#" className="text-purple-600 hover:underline">Terms & Conditions</a> and <a href="#" className="text-purple-600 hover:underline">Privacy Policy</a>
              </span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? '🔄 Creating account...' : '✨ Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center">
            <div className="flex-1 border-t"></div>
            <span className="px-3 text-gray-500 text-sm">or</span>
            <div className="flex-1 border-t"></div>
          </div>

          {/* Social Sign Up */}
          <div className="space-y-3">
            <button type="button" className="w-full border-2 border-gray-300 hover:border-purple-600 text-gray-800 font-semibold py-2 rounded-lg transition-colors">
              📱 Sign up with Google
            </button>
            <button type="button" className="w-full border-2 border-gray-300 hover:border-purple-600 text-gray-800 font-semibold py-2 rounded-lg transition-colors">
              📘 Sign up with Facebook
            </button>
          </div>

          {/* Login Link */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">Already have an account?</p>
            <Link to="/login" className="text-purple-600 hover:text-purple-700 font-bold mt-2 inline-block">
              Sign in here →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
