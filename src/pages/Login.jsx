import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authenticateUser, setCurrentUser } from '../utils/storage.js'

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: ''
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }
  
  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    
    if (!formData.email || !formData.password || !formData.role) {
      setError('All fields are required')
      return
    }
    
    const user = authenticateUser(formData.email, formData.password, formData.role)
    
    if (user) {
      setCurrentUser(user)
      navigate('/dashboard')
    } else {
      setError('Invalid credentials or role mismatch')
    }
  }
  
  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>FarmChainX</h1>
          <p>Sign in to your dashboard</p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="">Select your role</option>
              <option value="Farmer">Farmer</option>
              <option value="Distributor">Distributor</option>
              <option value="Retailer">Retailer</option>
              <option value="Consumer">Consumer</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          
          <button type="submit" className="btn btn-primary">
            Sign In
          </button>
        </form>
        
        <div className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  )
}

export default Login