import React, { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { getCurrentUser } from '../utils/storage.js'
import Navbar from '../components/Navbar.jsx'
import FarmerDashboard from './dashboards/FarmerDashboard.jsx'
import DistributorDashboard from './dashboards/DistributorDashboard.jsx'
import RetailerDashboard from './dashboards/RetailerDashboard.jsx'
import ConsumerDashboard from './dashboards/ConsumerDashboard.jsx'
import AdminDashboard from './dashboards/AdminDashboard.jsx'

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const currentUser = getCurrentUser()
  
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }
  
  const getDashboardComponent = () => {
    switch (currentUser.role) {
      case 'Farmer':
        return <FarmerDashboard />
      case 'Distributor':
        return <DistributorDashboard />
      case 'Retailer':
        return <RetailerDashboard />
      case 'Consumer':
        return <ConsumerDashboard />
      case 'Admin':
        return <AdminDashboard />
      default:
        return <div>Invalid role</div>
    }
  }
  
  return (
    <div className="dashboard-container">
      <div className="main-content">
        <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <Routes>
          <Route path="/" element={getDashboardComponent()} />
          <Route path="*" element={getDashboardComponent()} />
        </Routes>
      </div>
    </div>
  )
}

export default Dashboard