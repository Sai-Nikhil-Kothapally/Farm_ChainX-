import React, { useState, useEffect } from 'react'
import { getCurrentUser, getCrops, getShipments, getRetailEntries, saveRetailEntry, updateRetailEntry } from '../../utils/storage.js'

const RetailerDashboard = () => {
  const currentUser = getCurrentUser()
  const [retailEntries, setRetailEntries] = useState([])
  const [crops, setCrops] = useState([])
  const [shipments, setShipments] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [formData, setFormData] = useState({
    cropId: '',
    storeName: '',
    storeLocation: '',
    receivedQuantity: '',
    inventoryStatus: 'In Stock',
    storageConditions: '',
    displayDate: '',
    shelfLife: '',
    packagingType: '',
    retailPrice: '',
    returnedGoods: '',
    wastage: '',
    notes: ''
  })
  
  useEffect(() => {
    loadData()
  }, [])
  
  const loadData = () => {
    const allRetail = getRetailEntries()
    const userRetail = allRetail.filter(entry => entry.retailerId === currentUser.id)
    setRetailEntries(userRetail)
    setCrops(getCrops())
    setShipments(getShipments())
  }
  
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }
  
  const handleSubmit = (e) => {
    e.preventDefault()
    
    const retailData = {
      ...formData,
      retailerId: currentUser.id,
      retailerName: currentUser.fullName
    }
    
    if (selectedEntry) {
      updateRetailEntry(selectedEntry.id, retailData)
    } else {
      saveRetailEntry(retailData)
    }
    
    resetForm()
    loadData()
  }
  
  const resetForm = () => {
    setFormData({
      cropId: '',
      storeName: '',
      storeLocation: '',
      receivedQuantity: '',
      inventoryStatus: 'In Stock',
      storageConditions: '',
      displayDate: '',
      shelfLife: '',
      packagingType: '',
      retailPrice: '',
      returnedGoods: '',
      wastage: '',
      notes: ''
    })
    setSelectedEntry(null)
    setShowForm(false)
  }
  
  const handleEdit = (entry) => {
    setSelectedEntry(entry)
    setFormData({ ...entry })
    setShowForm(true)
  }
  
  const updateInventoryStatus = (entryId, newStatus) => {
    updateRetailEntry(entryId, { inventoryStatus: newStatus })
    loadData()
  }
  
  const filteredEntries = retailEntries.filter(entry => {
    const crop = crops.find(c => c.id === entry.cropId)
    const cropName = crop ? crop.cropName : ''
    const matchesSearch = entry.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.storeLocation.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = statusFilter === '' || entry.inventoryStatus === statusFilter
    return matchesSearch && matchesFilter
  })
  
  const getInventoryStatusColor = (status) => {
    const colors = {
      'In Stock': '#38a169',
      'Out of Stock': '#e53e3e',
      'Low Stock': '#ed8936',
      'Expired': '#9ca3af'
    }
    return colors[status] || '#718096'
  }
  
  return (
    <div className="page-content fade-in">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#2d3748', marginBottom: '8px' }}>
          Retail Management
        </h2>
        <p style={{ color: '#718096', fontSize: '16px' }}>
          Manage store inventory and track product availability
        </p>
      </div>
      
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Products</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)' }}>
              📦
            </div>
          </div>
          <div className="stat-card-value">{retailEntries.length}</div>
          <div className="stat-card-change positive">+15% this month</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">In Stock</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)' }}>
              ✅
            </div>
          </div>
          <div className="stat-card-value">
            {retailEntries.filter(e => e.inventoryStatus === 'In Stock').length}
          </div>
          <div className="stat-card-change positive">Available now</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Low Stock</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)' }}>
              ⚠️
            </div>
          </div>
          <div className="stat-card-value">
            {retailEntries.filter(e => e.inventoryStatus === 'Low Stock').length}
          </div>
          <div className="stat-card-change negative">Needs restock</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Average Price</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #9f7aea 0%, #805ad5 100%)' }}>
              💰
            </div>
          </div>
          <div className="stat-card-value">
            $
            {retailEntries.length > 0 ? 
              (retailEntries.reduce((sum, e) => sum + (parseFloat(e.retailPrice) || 0), 0) / retailEntries.length).toFixed(2) :
              '0.00'
            }
          </div>
          <div className="stat-card-change positive">Per unit</div>
        </div>
      </div>
      
      {/* Action Button */}
      <div style={{ marginBottom: '32px' }}>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          + Add Store Entry
        </button>
      </div>
      
      {/* Form Modal */}
      {showForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '800px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div className="form-header">
              <h3>{selectedEntry ? 'Update Store Entry' : 'Add Store Entry'}</h3>
              <p>Manage retail inventory and product information</p>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Select Crop *</label>
                  <select
                    name="cropId"
                    value={formData.cropId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Choose a crop</option>
                    {crops.map(crop => (
                      <option key={crop.id} value={crop.id}>
                        {crop.id} - {crop.cropName} ({crop.farmerName})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Store Name *</label>
                  <input
                    type="text"
                    name="storeName"
                    value={formData.storeName}
                    onChange={handleInputChange}
                    required
                    placeholder="Your store name"
                  />
                </div>
                
                <div className="form-group">
                  <label>Store Location *</label>
                  <input
                    type="text"
                    name="storeLocation"
                    value={formData.storeLocation}
                    onChange={handleInputChange}
                    required
                    placeholder="Store address"
                  />
                </div>
                
                <div className="form-group">
                  <label>Received Quantity</label>
                  <input
                    type="number"
                    name="receivedQuantity"
                    value={formData.receivedQuantity}
                    onChange={handleInputChange}
                    placeholder="Quantity in stock"
                  />
                </div>
                
                <div className="form-group">
                  <label>Inventory Status</label>
                  <select
                    name="inventoryStatus"
                    value={formData.inventoryStatus}
                    onChange={handleInputChange}
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Storage Conditions</label>
                  <input
                    type="text"
                    name="storageConditions"
                    value={formData.storageConditions}
                    onChange={handleInputChange}
                    placeholder="e.g., Refrigerated, Room temperature"
                  />
                </div>
                
                <div className="form-group">
                  <label>Display Date</label>
                  <input
                    type="date"
                    name="displayDate"
                    value={formData.displayDate}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Shelf Life (days)</label>
                  <input
                    type="number"
                    name="shelfLife"
                    value={formData.shelfLife}
                    onChange={handleInputChange}
                    placeholder="Days until expiry"
                  />
                </div>
                
                <div className="form-group">
                  <label>Packaging Type</label>
                  <select
                    name="packagingType"
                    value={formData.packagingType}
                    onChange={handleInputChange}
                  >
                    <option value="">Select packaging</option>
                    <option value="Plastic Bag">Plastic Bag</option>
                    <option value="Paper Bag">Paper Bag</option>
                    <option value="Cardboard Box">Cardboard Box</option>
                    <option value="Mesh Bag">Mesh Bag</option>
                    <option value="Plastic Container">Plastic Container</option>
                    <option value="Vacuum Sealed">Vacuum Sealed</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Retail Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="retailPrice"
                    value={formData.retailPrice}
                    onChange={handleInputChange}
                    placeholder="0.00"
                  />
                </div>
                
                <div className="form-group">
                  <label>Returned Goods</label>
                  <input
                    type="text"
                    name="returnedGoods"
                    value={formData.returnedGoods}
                    onChange={handleInputChange}
                    placeholder="Quantity and reason for returns"
                  />
                </div>
                
                <div className="form-group">
                  <label>Wastage</label>
                  <input
                    type="text"
                    name="wastage"
                    value={formData.wastage}
                    onChange={handleInputChange}
                    placeholder="Spoiled or damaged quantity"
                  />
                </div>
                
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="3"
                    style={{ 
                      width: '100%', 
                      padding: '12px 16px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '12px',
                      resize: 'vertical'
                    }}
                    placeholder="Additional notes about the product..."
                  />
                </div>
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn-secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {selectedEntry ? 'Update Entry' : 'Add Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Retail Entries Table */}
      <div className="data-table-container">
        <div className="table-header">
          <h3 className="table-title">Store Inventory ({filteredEntries.length})</h3>
          <div className="table-filters">
            <input
              type="text"
              placeholder="Search inventory..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>
        
        {filteredEntries.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Entry ID</th>
                <th>Product</th>
                <th>Store</th>
                <th>Status</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Shelf Life</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map(entry => {
                const crop = crops.find(c => c.id === entry.cropId)
                return (
                  <tr key={entry.id}>
                    <td style={{ fontWeight: '600', color: '#2d3748' }}>
                      {entry.id}
                    </td>
                    <td>
                      {crop ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {crop.previewImage && (
                            <img
                              src={crop.previewImage}
                              alt={crop.cropName}
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '8px',
                                objectFit: 'cover'
                              }}
                            />
                          )}
                          <div>
                            <div style={{ fontWeight: '600' }}>{crop.cropName}</div>
                            <div style={{ fontSize: '12px', color: '#718096' }}>
                              {crop.id}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: '#e53e3e' }}>Product not found</span>
                      )}
                    </td>
                    <td>
                      <div>
                        <div style={{ fontWeight: '600' }}>{entry.storeName}</div>
                        <div style={{ fontSize: '12px', color: '#718096' }}>
                          {entry.storeLocation}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span 
                        className="status-badge"
                        style={{ 
                          background: `${getInventoryStatusColor(entry.inventoryStatus)}20`,
                          color: getInventoryStatusColor(entry.inventoryStatus)
                        }}
                      >
                        {entry.inventoryStatus}
                      </span>
                    </td>
                    <td>{entry.receivedQuantity || 'N/A'}</td>
                    <td>
                      {entry.retailPrice ? `$${parseFloat(entry.retailPrice).toFixed(2)}` : 'N/A'}
                    </td>
                    <td>
                      {entry.shelfLife ? `${entry.shelfLife} days` : 'N/A'}
                    </td>
                    <td>
                      <div className="action-buttons">
                        {entry.inventoryStatus === 'In Stock' && (
                          <button
                            className="btn-sm"
                            style={{ background: '#ed8936', color: 'white' }}
                            onClick={() => updateInventoryStatus(entry.id, 'Low Stock')}
                          >
                            Low
                          </button>
                        )}
                        {entry.inventoryStatus === 'Low Stock' && (
                          <button
                            className="btn-sm"
                            style={{ background: '#e53e3e', color: 'white' }}
                            onClick={() => updateInventoryStatus(entry.id, 'Out of Stock')}
                          >
                            Out
                          </button>
                        )}
                        <button
                          className="btn-sm btn-edit"
                          onClick={() => handleEdit(entry)}
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <div style={{ 
            padding: '60px 20px', 
            textAlign: 'center', 
            color: '#718096' 
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏬</div>
            <h3 style={{ marginBottom: '8px', color: '#2d3748' }}>No inventory found</h3>
            <p>Add your first store entry to start managing inventory</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default RetailerDashboard