import React, { useState, useEffect } from 'react'
import { getCurrentUser, getCrops, saveCrop, updateCrop, deleteCrop } from '../../utils/storage.js'
import QRCodeGenerator from '../../components/QRCodeGenerator.jsx'

const FarmerDashboard = () => {
  const currentUser = getCurrentUser()
  const [crops, setCrops] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selectedCrop, setSelectedCrop] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('')
  const [formData, setFormData] = useState({
    cropName: '',
    cropType: '',
    seedType: '',
    soilType: '',
    fertilizersUsed: '',
    pesticidesUsed: '',
    irrigationMethod: '',
    plantingDate: '',
    harvestDate: '',
    expiryDate: '',
    expectedYield: '',
    actualYield: '',
    location: '',
    previewImage: '',
    organicCertified: false
  })
  
  useEffect(() => {
    loadCrops()
  }, [])
  
  const loadCrops = () => {
    const allCrops = getCrops()
    const userCrops = allCrops.filter(crop => crop.farmerId === currentUser.id)
    setCrops(userCrops)
  }
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }
  
  const handleSubmit = (e) => {
    e.preventDefault()
    
    const cropData = {
      ...formData,
      farmerId: currentUser.id,
      farmerName: currentUser.fullName
    }
    
    if (selectedCrop) {
      updateCrop(selectedCrop.id, cropData)
    } else {
      saveCrop(cropData)
    }
    
    resetForm()
    loadCrops()
  }
  
  const resetForm = () => {
    setFormData({
      cropName: '',
      cropType: '',
      seedType: '',
      soilType: '',
      fertilizersUsed: '',
      pesticidesUsed: '',
      irrigationMethod: '',
      plantingDate: '',
      harvestDate: '',
      expiryDate: '',
      expectedYield: '',
      actualYield: '',
      location: '',
      previewImage: '',
      organicCertified: false
    })
    setSelectedCrop(null)
    setShowForm(false)
  }
  
  const handleEdit = (crop) => {
    setSelectedCrop(crop)
    setFormData({ ...crop })
    setShowForm(true)
  }
  
  const handleDelete = (cropId) => {
    if (window.confirm('Are you sure you want to delete this crop?')) {
      deleteCrop(cropId)
      loadCrops()
    }
  }
  
  const filteredCrops = crops.filter(crop => {
    const matchesSearch = crop.cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         crop.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterType === '' || crop.cropType === filterType
    return matchesSearch && matchesFilter
  })
  
  const getCropTypes = () => {
    const types = [...new Set(crops.map(crop => crop.cropType))]
    return types
  }
  
  return (
    <div className="page-content fade-in">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#2d3748', marginBottom: '8px' }}>
          Welcome, {currentUser.fullName}
        </h2>
        <p style={{ color: '#718096', fontSize: '16px' }}>
          Manage your crops and track their journey through the supply chain
        </p>
      </div>
      
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Crops</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)' }}>
              🌾
            </div>
          </div>
          <div className="stat-card-value">{crops.length}</div>
          <div className="stat-card-change positive">+12% from last month</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Active Crops</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)' }}>
              🌱
            </div>
          </div>
          <div className="stat-card-value">
            {crops.filter(c => new Date(c.expiryDate) > new Date()).length}
          </div>
          <div className="stat-card-change positive">Fresh inventory</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Organic Certified</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)' }}>
              ♻️
            </div>
          </div>
          <div className="stat-card-value">
            {crops.filter(c => c.organicCertified).length}
          </div>
          <div className="stat-card-change positive">Premium quality</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Expected Yield</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #9f7aea 0%, #805ad5 100%)' }}>
              📊
            </div>
          </div>
          <div className="stat-card-value">
            {crops.reduce((sum, c) => sum + (parseFloat(c.expectedYield) || 0), 0).toFixed(1)} kg
          </div>
          <div className="stat-card-change positive">Total production</div>
        </div>
      </div>
      
      {/* Action Button */}
      <div style={{ marginBottom: '32px' }}>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
          style={{ marginRight: '16px' }}
        >
          + Add New Crop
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
              <h3>{selectedCrop ? 'Edit Crop' : 'Add New Crop'}</h3>
              <p>Fill in the details for crop traceability</p>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Crop Name *</label>
                  <input
                    type="text"
                    name="cropName"
                    value={formData.cropName}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Organic Tomatoes"
                  />
                </div>
                
                <div className="form-group">
                  <label>Crop Type *</label>
                  <select
                    name="cropType"
                    value={formData.cropType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select crop type</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Grains">Grains</option>
                    <option value="Herbs">Herbs</option>
                    <option value="Legumes">Legumes</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Seed Type</label>
                  <input
                    type="text"
                    name="seedType"
                    value={formData.seedType}
                    onChange={handleInputChange}
                    placeholder="e.g., Hybrid, Heirloom"
                  />
                </div>
                
                <div className="form-group">
                  <label>Soil Type</label>
                  <select
                    name="soilType"
                    value={formData.soilType}
                    onChange={handleInputChange}
                  >
                    <option value="">Select soil type</option>
                    <option value="Clay">Clay</option>
                    <option value="Sandy">Sandy</option>
                    <option value="Loamy">Loamy</option>
                    <option value="Silty">Silty</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Fertilizers Used</label>
                  <input
                    type="text"
                    name="fertilizersUsed"
                    value={formData.fertilizersUsed}
                    onChange={handleInputChange}
                    placeholder="e.g., Organic compost, NPK"
                  />
                </div>
                
                <div className="form-group">
                  <label>Pesticides Used</label>
                  <input
                    type="text"
                    name="pesticidesUsed"
                    value={formData.pesticidesUsed}
                    onChange={handleInputChange}
                    placeholder="e.g., None, Organic spray"
                  />
                </div>
                
                <div className="form-group">
                  <label>Irrigation Method</label>
                  <select
                    name="irrigationMethod"
                    value={formData.irrigationMethod}
                    onChange={handleInputChange}
                  >
                    <option value="">Select method</option>
                    <option value="Drip">Drip Irrigation</option>
                    <option value="Sprinkler">Sprinkler</option>
                    <option value="Manual">Manual Watering</option>
                    <option value="Rain">Rain Fed</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Planting Date</label>
                  <input
                    type="date"
                    name="plantingDate"
                    value={formData.plantingDate}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Harvest Date</label>
                  <input
                    type="date"
                    name="harvestDate"
                    value={formData.harvestDate}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Expiry Date</label>
                  <input
                    type="date"
                    name="expiryDate"
                    value={formData.expiryDate}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Expected Yield (kg)</label>
                  <input
                    type="number"
                    name="expectedYield"
                    value={formData.expectedYield}
                    onChange={handleInputChange}
                    placeholder="0.0"
                  />
                </div>
                
                <div className="form-group">
                  <label>Actual Yield (kg)</label>
                  <input
                    type="number"
                    name="actualYield"
                    value={formData.actualYield}
                    onChange={handleInputChange}
                    placeholder="0.0"
                  />
                </div>
                
                <div className="form-group">
                  <label>Farm Location *</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                    placeholder="Farm address"
                  />
                </div>
                
                <div className="form-group">
                  <label>Preview Image URL</label>
                  <input
                    type="url"
                    name="previewImage"
                    value={formData.previewImage}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      name="organicCertified"
                      checked={formData.organicCertified}
                      onChange={handleInputChange}
                    />
                    Organic Certified
                  </label>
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
                  {selectedCrop ? 'Update Crop' : 'Add Crop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Crops Table */}
      <div className="data-table-container">
        <div className="table-header">
          <h3 className="table-title">My Crops ({filteredCrops.length})</h3>
          <div className="table-filters">
            <input
              type="text"
              placeholder="Search crops..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="filter-select"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">All Types</option>
              {getCropTypes().map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
        
        {filteredCrops.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Crop ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Status</th>
                <th>Planting Date</th>
                <th>Expected Yield</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCrops.map(crop => (
                <tr key={crop.id}>
                  <td style={{ fontWeight: '600', color: '#2d3748' }}>{crop.id}</td>
                  <td>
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
                        {crop.organicCertified && (
                          <span style={{ 
                            fontSize: '12px', 
                            color: '#38a169', 
                            fontWeight: '600' 
                          }}>
                            🌿 ORGANIC
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{crop.cropType}</td>
                  <td>
                    <span className={`status-badge ${
                      new Date(crop.expiryDate) > new Date() ? 'status-active' : 'status-expired'
                    }`}>
                      {new Date(crop.expiryDate) > new Date() ? 'Fresh' : 'Expired'}
                    </span>
                  </td>
                  <td>{crop.plantingDate || 'Not set'}</td>
                  <td>{crop.expectedYield} kg</td>
                  <td>{crop.location}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-sm btn-view"
                        onClick={() => setSelectedCrop(crop)}
                      >
                        QR
                      </button>
                      <button
                        className="btn-sm btn-edit"
                        onClick={() => handleEdit(crop)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-sm btn-delete"
                        onClick={() => handleDelete(crop.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ 
            padding: '60px 20px', 
            textAlign: 'center', 
            color: '#718096' 
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🌾</div>
            <h3 style={{ marginBottom: '8px', color: '#2d3748' }}>No crops found</h3>
            <p>Add your first crop to start tracking its journey</p>
          </div>
        )}
      </div>
      
      {/* QR Code Modal */}
      {selectedCrop && !showForm && (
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
          zIndex: 2000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '400px',
            width: '100%'
          }}>
            <QRCodeGenerator cropId={selectedCrop.id} />
            <button 
              className="btn btn-primary"
              onClick={() => setSelectedCrop(null)}
              style={{ marginTop: '16px', width: '100%' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default FarmerDashboard