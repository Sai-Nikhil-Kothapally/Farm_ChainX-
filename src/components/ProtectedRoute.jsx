import React from 'react'
import { Navigate } from 'react-router-dom'
import { getCurrentUser } from '../utils/storage.js'

const ProtectedRoute = ({ children }) => {
  const currentUser = getCurrentUser()
  
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

export default ProtectedRoute