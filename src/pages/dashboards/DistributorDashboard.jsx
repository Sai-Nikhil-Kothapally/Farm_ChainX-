import React, { useState, useEffect } from 'react'
import { getCurrentUser, getCrops, getShipments, saveShipment, updateShipment } from '../../utils/storage.js'

const DistributorDashboard = () => {
  const currentUser = getCurrentUser()
  const [shipments, setShipments] = useState([])
  const [crops, setCrops] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selectedShipment, setSelectedShipment] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [formData, setFormData] = useState({
    cropId: '',
    companyName: '',
    transportMode: '',
    journeyRoute: '',
    dispatchDate: '',
    expectedArrival: '',
    actualArrival: '',
    handlingConditions: '',
    storageTemperature: '',
    storageConditions: '',
    qualityChecks: '',
    contactInfo: '',
    status: 'Preparing',
    trackingNotes: ''
  })
  
  useEffect(() => {
    loadData()
  }, [])
  
  const loadData = () => {
    const allShipments = getShipments()
    const userShipments = allShipments.filter(s => s.distributorId === currentUser.id)
    setShipments(userShipments)
    setCrops(getCrops())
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
    
    const shipmentData = {
      ...formData,
      distributorId: currentUser.id,
      distributorName: currentUser.fullName
    }
    
    if (selectedShipment) {
      updateShipment(selectedShipment.id, shipmentData)
    } else {
      saveShipment(shipmentData)
    }
    
    resetForm()
    loadData()
  }
  
  const resetForm = () => {
    setFormData({
      cropId: '',
      companyName: '',
      transportMode: '',
      journeyRoute: '',
      dispatchDate: '',
      expectedArrival: '',
      actualArrival: '',
      handlingConditions: '',
      storageTemperature: '',
      storageConditions: '',
      qualityChecks: '',
      contactInfo: '',
      status: 'Preparing',
      trackingNotes: ''
    })
    setSelectedShipment(null)
    setShowForm(false)
  }
  
  const handleEdit = (shipment) => {
    setSelectedShipment(shipment)
    setFormData({ ...shipment })
    setShowForm(true)
  }
  
  const updateStatus = (shipmentId, newStatus) => {
    updateShipment(shipmentId, { status: newStatus })
    loadData()
  }
  
  const filteredShipments = shipments.filter(shipment => {
    const crop = crops.find(c => c.id === shipment.cropId)
    const cropName = crop ? crop.cropName : ''
    const matchesSearch = shipment.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         shipment.journeyRoute.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = statusFilter === '' || shipment.status === statusFilter
    return matchesSearch && matchesFilter
  })
  
  const getStatusColor = (status) => {
    const colors = {
      'Preparing': '#ed8936',
      'In Transit': '#3182ce',
      'Delivered': '#38a169',
      'Delayed': '#e53e3e'
    }
    return colors[status] || '#718096'
  }
  
  return (
    <div className="page-content fade-in">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#2d3748', marginBottom: '8px' }}>
          Distribution Center
        </h2>
        <p style={{ color: '#718096', fontSize: '16px' }}>
          Manage shipments and track deliveries across the supply chain
        </p>
      </div>
      
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Shipments</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)' }}>
              🚛
            </div>
          </div>
          <div className="stat-card-value">{shipments.length}</div>
          <div className="stat-card-change positive">+8% this week</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">In Transit</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)' }}>
              🚚
            </div>
          </div>
          <div className="stat-card-value">
            {shipments.filter(s => s.status === 'In Transit').length}
          </div>
          <div className="stat-card-change positive">Active deliveries</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Delivered</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)' }}>
              ✅
            </div>
          </div>
          <div className="stat-card-value">
            {shipments.filter(s => s.status === 'Delivered').length}
          </div>
          <div className="stat-card-change positive">Successfully completed</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">On Schedule</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #9f7aea 0%, #805ad5 100%)' }}>
              ⏰
            </div>
          </div>
          <div className="stat-card-value">
            {Math.round((shipments.filter(s => s.status !== 'Delayed').length / Math.max(shipments.length, 1)) * 100)}%
          </div>
          <div className="stat-card-change positive">Performance rate</div>
        </div>
      </div>
      
      {/* Action Button */}
      <div style={{ marginBottom: '32px' }}>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          + Create New Shipment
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
              <h3>{selectedShipment ? 'Update Shipment' : 'Create New Shipment'}</h3>
              <p>Manage shipment details and tracking information</p>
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
                    <option value="">Choose a crop to ship</option>
                    {crops.map(crop => (
                      <option key={crop.id} value={crop.id}>
                        {crop.id} - {crop.cropName} ({crop.farmerName})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    required
                    placeholder="Transport company name"
                  />
                </div>
                
                <div className="form-group">
                  <label>Transport Mode *</label>
                  <select
                    name="transportMode"
                    value={formData.transportMode}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select transport mode</option>
                    <option value="Truck">Truck</option>
                    <option value="Ship">Ship</option>
                    <option value="Air">Air Cargo</option>
                    <option value="Rail">Railway</option>
                    <option value="Cold Chain">Cold Chain Truck</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Journey Route *</label>
                  <input
                    type="text"
                    name="journeyRoute"
                    value={formData.journeyRoute}
                    onChange={handleInputChange}
                    required
                    placeholder="From → To (e.g., Farm A → Warehouse B)"
                  />
                </div>
                
                <div className="form-group">
                  <label>Dispatch Date</label>
                  <input
                    type="datetime-local"
                    name="dispatchDate"
                    value={formData.dispatchDate}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Expected Arrival</label>
                  <input
                    type="datetime-local"
                    name="expectedArrival"
                    value={formData.expectedArrival}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Actual Arrival</label>
                  <input
                    type="datetime-local"
                    name="actualArrival"
                    value={formData.actualArrival}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="Preparing">Preparing</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Delayed">Delayed</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Handling Conditions</label>
                  <input
                    type="text"
                    name="handlingConditions"
                    value={formData.handlingConditions}
                    onChange={handleInputChange}
                    placeholder="e.g., Handle with care, Fragile"
                  />
                </div>
                
                <div className="form-group">
                  <label>Storage Temperature (°C)</label>
                  <input
                    type="text"
                    name="storageTemperature"
                    value={formData.storageTemperature}
                    onChange={handleInputChange}
                    placeholder="e.g., 2-8°C"
                  />
                </div>
                
                <div className="form-group">
                  <label>Storage Conditions</label>
                  <input
                    type="text"
                    name="storageConditions"
                    value={formData.storageConditions}
                    onChange={handleInputChange}
                    placeholder="e.g., Cool, Dry, Ventilated"
                  />
                </div>
                
                <div className="form-group">
                  <label>Quality Checks Done</label>
                  <input
                    type="text"
                    name="qualityChecks"
                    value={formData.qualityChecks}
                    onChange={handleInputChange}
                    placeholder="e.g., Visual inspection, Temperature check"
                  />
                </div>
                
                <div className="form-group">
                  <label>Contact Information</label>
                  <input
                    type="text"
                    name="contactInfo"
                    value={formData.contactInfo}
                    onChange={handleInputChange}
                    placeholder="Driver/Company contact details"
                  />
                </div>
                
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Tracking Notes</label>
                  <textarea
                    name="trackingNotes"
                    value={formData.trackingNotes}
                    onChange={handleInputChange}
                    rows="3"
                    style={{ 
                      width: '100%', 
                      padding: '12px 16px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '12px',
                      resize: 'vertical'
                    }}
                    placeholder="Additional notes and tracking updates..."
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
                  {selectedShipment ? 'Update Shipment' : 'Create Shipment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Shipments Table */}
      <div className="data-table-container">
        <div className="table-header">
          <h3 className="table-title">My Shipments ({filteredShipments.length})</h3>
          <div className="table-filters">
            <input
              type="text"
              placeholder="Search shipments..."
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
              <option value="Preparing">Preparing</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
              <option value="Delayed">Delayed</option>
            </select>
          </div>
        </div>
        
        {filteredShipments.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Shipment ID</th>
                <th>Crop</th>
                <th>Company</th>
                <th>Route</th>
                <th>Status</th>
                <th>Dispatch Date</th>
                <th>Expected Arrival</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredShipments.map(shipment => {
                const crop = crops.find(c => c.id === shipment.cropId)
                return (
                  <tr key={shipment.id}>
                    <td style={{ fontWeight: '600', color: '#2d3748' }}>
                      {shipment.id}
                    </td>
                    <td>
                      {crop ? (
                        <div>
                          <div style={{ fontWeight: '600' }}>{crop.cropName}</div>
                          <div style={{ fontSize: '12px', color: '#718096' }}>
                            {crop.id}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: '#e53e3e' }}>Crop not found</span>
                      )}
                    </td>
                    <td>
                      <div>
                        <div style={{ fontWeight: '600' }}>{shipment.companyName}</div>
                        <div style={{ fontSize: '12px', color: '#718096' }}>
                          {shipment.transportMode}
                        </div>
                      </div>
                    </td>
                    <td>{shipment.journeyRoute}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span 
                          className="status-badge"
                          style={{ 
                            background: `${getStatusColor(shipment.status)}20`,
                            color: getStatusColor(shipment.status)
                          }}
                        >
                          {shipment.status}
                        </span>
                      </div>
                    </td>
                    <td>
                      {shipment.dispatchDate ? 
                        new Date(shipment.dispatchDate).toLocaleDateString() : 
                        'Not set'
                      }
                    </td>
                    <td>
                      {shipment.expectedArrival ? 
                        new Date(shipment.expectedArrival).toLocaleDateString() : 
                        'Not set'
                      }
                    </td>
                    <td>
                      <div className="action-buttons">
                        {shipment.status === 'Preparing' && (
                          <button
                            className="btn-sm"
                            style={{ background: '#3182ce', color: 'white' }}
                            onClick={() => updateStatus(shipment.id, 'In Transit')}
                          >
                            Ship
                          </button>
                        )}
                        {shipment.status === 'In Transit' && (
                          <button
                            className="btn-sm"
                            style={{ background: '#38a169', color: 'white' }}
                            onClick={() => updateStatus(shipment.id, 'Delivered')}
                          >
                            Deliver
                          </button>
                        )}
                        <button
                          className="btn-sm btn-edit"
                          onClick={() => handleEdit(shipment)}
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
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚛</div>
            <h3 style={{ marginBottom: '8px', color: '#2d3748' }}>No shipments found</h3>
            <p>Create your first shipment to start tracking deliveries</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DistributorDashboard