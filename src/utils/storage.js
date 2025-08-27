// localStorage utility functions for FarmChainX

// User Authentication
export const saveUser = (userData) => {
  const users = getUsers()
  const newUser = {
    id: Date.now().toString(),
    ...userData,
    createdAt: new Date().toISOString()
  }
  users.push(newUser)
  localStorage.setItem('farmchainx_users', JSON.stringify(users))
  return newUser
}

export const getUsers = () => {
  return JSON.parse(localStorage.getItem('farmchainx_users') || '[]')
}

export const authenticateUser = (email, password, role) => {
  const users = getUsers()
  return users.find(user => 
    user.email === email && 
    user.password === password && 
    user.role === role
  )
}

export const setCurrentUser = (user) => {
  localStorage.setItem('farmchainx_current_user', JSON.stringify(user))
}

export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem('farmchainx_current_user') || 'null')
}

export const logout = () => {
  localStorage.removeItem('farmchainx_current_user')
}

// Crop Management
export const saveCrop = (cropData) => {
  const crops = getCrops()
  const newCrop = {
    id: `CROP-${Date.now()}`,
    ...cropData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  crops.push(newCrop)
  localStorage.setItem('farmchainx_crops', JSON.stringify(crops))
  return newCrop
}

export const getCrops = () => {
  return JSON.parse(localStorage.getItem('farmchainx_crops') || '[]')
}

export const getCropById = (id) => {
  const crops = getCrops()
  return crops.find(crop => crop.id === id)
}

export const updateCrop = (id, updateData) => {
  const crops = getCrops()
  const index = crops.findIndex(crop => crop.id === id)
  if (index !== -1) {
    crops[index] = {
      ...crops[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem('farmchainx_crops', JSON.stringify(crops))
    return crops[index]
  }
  return null
}

export const deleteCrop = (id) => {
  const crops = getCrops()
  const filteredCrops = crops.filter(crop => crop.id !== id)
  localStorage.setItem('farmchainx_crops', JSON.stringify(filteredCrops))
  return true
}

// Shipment Management
export const saveShipment = (shipmentData) => {
  const shipments = getShipments()
  const newShipment = {
    id: `SHIP-${Date.now()}`,
    ...shipmentData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  shipments.push(newShipment)
  localStorage.setItem('farmchainx_shipments', JSON.stringify(shipments))
  return newShipment
}

export const getShipments = () => {
  return JSON.parse(localStorage.getItem('farmchainx_shipments') || '[]')
}

export const getShipmentById = (id) => {
  const shipments = getShipments()
  return shipments.find(shipment => shipment.id === id)
}

export const updateShipment = (id, updateData) => {
  const shipments = getShipments()
  const index = shipments.findIndex(shipment => shipment.id === id)
  if (index !== -1) {
    shipments[index] = {
      ...shipments[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem('farmchainx_shipments', JSON.stringify(shipments))
    return shipments[index]
  }
  return null
}

// Retail Management
export const saveRetailEntry = (retailData) => {
  const retail = getRetailEntries()
  const newEntry = {
    id: `RETAIL-${Date.now()}`,
    ...retailData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  retail.push(newEntry)
  localStorage.setItem('farmchainx_retail', JSON.stringify(retail))
  return newEntry
}

export const getRetailEntries = () => {
  return JSON.parse(localStorage.getItem('farmchainx_retail') || '[]')
}

export const updateRetailEntry = (id, updateData) => {
  const retail = getRetailEntries()
  const index = retail.findIndex(entry => entry.id === id)
  if (index !== -1) {
    retail[index] = {
      ...retail[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    }
    localStorage.setItem('farmchainx_retail', JSON.stringify(retail))
    return retail[index]
  }
  return null
}

// Utility functions
export const generateQRCodeData = (cropId) => {
  return {
    cropId,
    url: `https://farmchainx.com/trace/${cropId}`,
    timestamp: new Date().toISOString()
  }
}

export const getTraceabilityData = (cropId) => {
  const crop = getCropById(cropId)
  if (!crop) return null

  const shipments = getShipments().filter(s => s.cropId === cropId)
  const retailEntries = getRetailEntries().filter(r => r.cropId === cropId)
  
  return {
    crop,
    shipments,
    retail: retailEntries
  }
}

// Analytics
export const getAnalytics = () => {
  const crops = getCrops()
  const shipments = getShipments()
  const retail = getRetailEntries()
  const users = getUsers()
  
  const today = new Date().toISOString().split('T')[0]
  
  return {
    totalProducts: crops.length,
    activeDeliveries: shipments.filter(s => s.status === 'In Transit').length,
    todayTransactions: shipments.filter(s => 
      s.createdAt.startsWith(today)
    ).length,
    expiredCrops: crops.filter(c => 
      new Date(c.expiryDate) < new Date()
    ).length,
    usersByRole: {
      Farmer: users.filter(u => u.role === 'Farmer').length,
      Distributor: users.filter(u => u.role === 'Distributor').length,
      Retailer: users.filter(u => u.role === 'Retailer').length,
      Consumer: users.filter(u => u.role === 'Consumer').length,
      Admin: users.filter(u => u.role === 'Admin').length,
    }
  }
}