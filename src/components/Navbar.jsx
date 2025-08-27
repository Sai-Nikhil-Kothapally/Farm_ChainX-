import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getCurrentUser, logout } from '../utils/storage.js'

const Navbar = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate()
  const currentUser = getCurrentUser()
  
  const handleLogout = () => {
    logout()
    navigate('/login')
  }
  
  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }
  
  return (
    <div className="topbar">
      <div className="topbar-left">
        <button 
          className="mobile-menu-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          ☰
        </button>
        <h3>FarmChainX Dashboard</h3>
      </div>
      
      <div className="topbar-right">
        <div className="user-info">
          <div className="user-avatar">
            {getInitials(currentUser?.fullName || 'User')}
          </div>
          <div>
            <div style={{ fontWeight: '600', color: '#2d3748' }}>
              {currentUser?.fullName}
            </div>
            <div style={{ fontSize: '12px', color: '#718096' }}>
              {currentUser?.role}
            </div>
          </div>
        </div>
        
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  )
}

export default Navbar