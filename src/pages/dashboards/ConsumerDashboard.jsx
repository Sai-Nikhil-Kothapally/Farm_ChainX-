import React, { useState, useEffect } from 'react'
import { getCurrentUser, getTraceabilityData, getCrops } from '../../utils/storage.js'
import QRCodeGenerator from '../../components/QRCodeGenerator.jsx'

const ConsumerDashboard = () => {
  const currentUser = getCurrentUser()
  const [searchCropId, setSearchCropId] = useState('')
  const [traceData, setTraceData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [availableCrops, setAvailableCrops] = useState([])
  
  useEffect(() => {
    loadAvailableCrops()
  }, [])
  
  const loadAvailableCrops = () => {
    const crops = getCrops()
    // Show only fresh crops
    const freshCrops = crops.filter(crop => 
      new Date(crop.expiryDate) > new Date()
    ).slice(0, 6) // Show latest 6 crops
    setAvailableCrops(freshCrops)
  }
  
  const handleSearch = () => {
    if (!searchCropId.trim()) {
      setError('Please enter a Crop ID')
      return
    }
    
    setLoading(true)
    setError('')
    
    // Simulate loading delay
    setTimeout(() => {
      const data = getTraceabilityData(searchCropId.trim())
      
      if (data && data.crop) {
        setTraceData(data)
      } else {
        setError('Crop not found. Please check the Crop ID.')
        setTraceData(null)
      }
      
      setLoading(false)
    }, 1000)
  }
  
  const handleCropSelect = (cropId) => {
    setSearchCropId(cropId)
    setError('')
    handleSearch()
  }
  
  const getTimelineStage = (data) => {
    const stages = []
    
    // Farmer Stage (always present)
    stages.push({
      title: 'Farm Production',
      icon: '🌾',
      status: 'completed',
      details: [
        { label: 'Crop Name', value: data.crop.cropName },
        { label: 'Farmer', value: data.crop.farmerName },
        { label: 'Farm Location', value: data.crop.location },
        { label: 'Crop Type', value: data.crop.cropType },
        { label: 'Seed Type', value: data.crop.seedType || 'N/A' },
        { label: 'Soil Type', value: data.crop.soilType || 'N/A' },
        { label: 'Fertilizers Used', value: data.crop.fertilizersUsed || 'N/A' },
        { label: 'Pesticides Used', value: data.crop.pesticidesUsed || 'None' },
        { label: 'Irrigation Method', value: data.crop.irrigationMethod || 'N/A' },
        { label: 'Planting Date', value: data.crop.plantingDate || 'N/A' },
        { label: 'Harvest Date', value: data.crop.harvestDate || 'N/A' },
        { label: 'Expected Yield', value: `${data.crop.expectedYield || 0} kg` },
        { label: 'Actual Yield', value: `${data.crop.actualYield || 0} kg` },
        { label: 'Organic Certified', value: data.crop.organicCertified ? 'Yes' : 'No' },
        { label: 'Created', value: new Date(data.crop.createdAt).toLocaleDateString() }
      ]
    })
    
    // Distribution Stage
    if (data.shipments && data.shipments.length > 0) {
      data.shipments.forEach((shipment, index) => {
        stages.push({
          title: `Distribution ${index + 1}`,
          icon: '🚛',
          status: shipment.status.toLowerCase().replace(' ', '-'),
          details: [
            { label: 'Shipment ID', value: shipment.id },
            { label: 'Distributor', value: shipment.distributorName },
            { label: 'Company', value: shipment.companyName },
            { label: 'Transport Mode', value: shipment.transportMode },
            { label: 'Journey Route', value: shipment.journeyRoute },
            { label: 'Dispatch Date', value: shipment.dispatchDate ? new Date(shipment.dispatchDate).toLocaleDateString() : 'N/A' },
            { label: 'Expected Arrival', value: shipment.expectedArrival ? new Date(shipment.expectedArrival).toLocaleDateString() : 'N/A' },
            { label: 'Actual Arrival', value: shipment.actualArrival ? new Date(shipment.actualArrival).toLocaleDateString() : 'N/A' },
            { label: 'Status', value: shipment.status },
            { label: 'Handling Conditions', value: shipment.handlingConditions || 'Standard' },
            { label: 'Storage Temperature', value: shipment.storageTemperature || 'N/A' },
            { label: 'Storage Conditions', value: shipment.storageConditions || 'N/A' },
            { label: 'Quality Checks', value: shipment.qualityChecks || 'Standard checks' },
            { label: 'Contact Info', value: shipment.contactInfo || 'N/A' }
          ]
        })
      })
    }
    
    // Retail Stage
    if (data.retail && data.retail.length > 0) {
      data.retail.forEach((retail, index) => {
        stages.push({
          title: `Retail Store ${index + 1}`,
          icon: '🏬',
          status: retail.inventoryStatus.toLowerCase().replace(' ', '-'),
          details: [
            { label: 'Store Entry ID', value: retail.id },
            { label: 'Retailer', value: retail.retailerName },
            { label: 'Store Name', value: retail.storeName },
            { label: 'Store Location', value: retail.storeLocation },
            { label: 'Received Quantity', value: retail.receivedQuantity || 'N/A' },
            { label: 'Inventory Status', value: retail.inventoryStatus },
            { label: 'Storage Conditions', value: retail.storageConditions || 'Standard' },
            { label: 'Display Date', value: retail.displayDate ? new Date(retail.displayDate).toLocaleDateString() : 'N/A' },
            { label: 'Shelf Life', value: retail.shelfLife ? `${retail.shelfLife} days` : 'N/A' },
            { label: 'Packaging Type', value: retail.packagingType || 'Standard' },
            { label: 'Retail Price', value: retail.retailPrice ? `$${retail.retailPrice}` : 'N/A' },
            { label: 'Returned Goods', value: retail.returnedGoods || 'None' },
            { label: 'Wastage', value: retail.wastage || 'None' }
          ]
        })
      })
    }
    
    return stages
  }
  
  const getStageColor = (status) => {
    const colors = {
      'completed': '#38a169',
      'delivered': '#38a169',
      'in-transit': '#3182ce',
      'preparing': '#ed8936',
      'delayed': '#e53e3e',
      'in-stock': '#38a169',
      'low-stock': '#ed8936',
      'out-of-stock': '#e53e3e',
      'expired': '#9ca3af'
    }
    return colors[status] || '#718096'
  }
  
  return (
    <div className="page-content fade-in">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#2d3748', marginBottom: '8px' }}>
          Product Traceability
        </h2>
        <p style={{ color: '#718096', fontSize: '16px' }}>
          Track your food's complete journey from farm to table
        </p>
      </div>
      
      {/* Search Section */}
      <div className="form-container">
        <div className="form-header">
          <h3>Trace Your Product</h3>
          <p>Enter a Crop ID or scan a QR code to see the complete journey</p>
        </div>
        
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', marginBottom: '24px' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label>Crop ID</label>
            <input
              type="text"
              value={searchCropId}
              onChange={(e) => setSearchCropId(e.target.value)}
              placeholder="Enter Crop ID (e.g., CROP-1234567890)"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button 
            className="btn btn-primary"
            onClick={handleSearch}
            disabled={loading}
            style={{ marginBottom: 0, minWidth: '120px' }}
          >
            {loading ? 'Searching...' : 'Trace Product'}
          </button>
        </div>
        
        {error && (
          <div className="error-message" style={{ marginBottom: '24px' }}>
            {error}
          </div>
        )}
      </div>
      
      {/* Available Products */}
      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px', color: '#2d3748' }}>
          Available Products
        </h3>
        <div className="stats-grid">
          {availableCrops.map(crop => (
            <div 
              key={crop.id} 
              className="stat-card"
              style={{ cursor: 'pointer' }}
              onClick={() => handleCropSelect(crop.id)}
            >
              <div style={{ marginBottom: '16px' }}>
                {crop.previewImage && (
                  <img
                    src={crop.previewImage}
                    alt={crop.cropName}
                    style={{
                      width: '100%',
                      height: '120px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      marginBottom: '12px'
                    }}
                  />
                )}
                <h4 style={{ color: '#2d3748', marginBottom: '4px' }}>
                  {crop.cropName}
                </h4>
                <p style={{ color: '#718096', fontSize: '14px', marginBottom: '8px' }}>
                  {crop.cropType} • {crop.farmerName}
                </p>
                <p style={{ fontSize: '12px', color: '#667eea', fontWeight: '600' }}>
                  {crop.id}
                </p>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '12px',
                borderTop: '1px solid #f7fafc'
              }}>
                <span className="status-badge status-active">
                  Fresh
                </span>
                <span style={{ fontSize: '12px', color: '#718096' }}>
                  Click to trace
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div className="loading-spinner" />
          <p style={{ color: '#718096', marginTop: '16px' }}>
            Tracing product journey...
          </p>
        </div>
      )}
      
      {/* Traceability Results */}
      {traceData && !loading && (
        <div className="data-table-container">
          <div className="table-header">
            <div>
              <h3 className="table-title">Product Journey: {traceData.crop.cropName}</h3>
              <p style={{ color: '#718096', fontSize: '14px', marginTop: '4px' }}>
                Crop ID: {traceData.crop.id} • From farm to your table
              </p>
            </div>
            <div>
              <QRCodeGenerator cropId={traceData.crop.id} />
            </div>
          </div>
          
          {/* Timeline */}
          <div style={{ padding: '32px' }}>
            <div className="timeline-container">
              {getTimelineStage(traceData).map((stage, index) => (
                <div key={index} className="timeline-item">
                  <div 
                    className="timeline-icon"
                    style={{ 
                      background: `linear-gradient(135deg, ${getStageColor(stage.status)}20, ${getStageColor(stage.status)}40)`,
                      color: getStageColor(stage.status),
                      border: `2px solid ${getStageColor(stage.status)}`
                    }}
                  >
                    {stage.icon}
                  </div>
                  
                  <div className="timeline-content">
                    <div className="timeline-title">
                      {stage.title}
                      <span 
                        className="status-badge"
                        style={{ 
                          marginLeft: '12px',
                          background: `${getStageColor(stage.status)}20`,
                          color: getStageColor(stage.status)
                        }}
                      >
                        {stage.status.replace('-', ' ').toUpperCase()}
                      </span>
                    </div>
                    
                    <div className="timeline-details">
                      {stage.details.map((detail, detailIndex) => (
                        <div key={detailIndex} className="detail-item">
                          <span className="detail-label">{detail.label}:</span>
                          <span className="detail-value">{detail.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Summary */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea10, #764ba210)',
              padding: '24px',
              borderRadius: '12px',
              marginTop: '32px',
              border: '1px solid #e2e8f0'
            }}>
              <h4 style={{ color: '#2d3748', marginBottom: '16px' }}>
                Journey Summary
              </h4>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px'
              }}>
                <div>
                  <strong>Total Stages:</strong> {getTimelineStage(traceData).length}
                </div>
                <div>
                  <strong>Journey Started:</strong> {new Date(traceData.crop.createdAt).toLocaleDateString()}
                </div>
                <div>
                  <strong>Product Status:</strong> 
                  <span className={`status-badge ${new Date(traceData.crop.expiryDate) > new Date() ? 'status-active' : 'status-expired'}`} style={{ marginLeft: '8px' }}>
                    {new Date(traceData.crop.expiryDate) > new Date() ? 'Fresh' : 'Expired'}
                  </span>
                </div>
                <div>
                  <strong>Verification:</strong> 
                  <span style={{ color: '#38a169', fontWeight: '600', marginLeft: '8px' }}>
                    ✓ Verified Journey
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Empty State */}
      {!traceData && !loading && !error && (
        <div style={{ 
          padding: '60px 20px', 
          textAlign: 'center', 
          color: '#718096',
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🔍</div>
          <h3 style={{ marginBottom: '8px', color: '#2d3748' }}>Ready to Trace</h3>
          <p>Enter a Crop ID above or click on an available product to see its complete journey</p>
        </div>
      )}
    </div>
  )
}

export default ConsumerDashboard