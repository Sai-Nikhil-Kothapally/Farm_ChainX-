import React, { useState, useEffect } from 'react'
import { getCurrentUser, getCrops, getShipments, getRetailEntries, getAnalytics, deleteCrop } from '../../utils/storage.js'

const AdminDashboard = () => {
  const currentUser = getCurrentUser()
  const [analytics, setAnalytics] = useState({})
  const [crops, setCrops] = useState([])
  const [shipments, setShipments] = useState([])
  const [retailEntries, setRetailEntries] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedData, setSelectedData] = useState(null)
  
  useEffect(() => {
    loadAllData()
  }, [])
  
  const loadAllData = () => {
    const analyticsData = getAnalytics()
    setAnalytics(analyticsData)
    setCrops(getCrops())
    setShipments(getShipments())
    setRetailEntries(getRetailEntries())
  }
  
  const handleDeleteCrop = (cropId) => {
    if (window.confirm('Are you sure you want to delete this crop? This action cannot be undone.')) {
      deleteCrop(cropId)
      loadAllData()
    }
  }
  
  const filteredCrops = crops.filter(crop => {
    const matchesSearch = crop.cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         crop.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         crop.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDate = dateFilter === '' || crop.createdAt.startsWith(dateFilter)
    return matchesSearch && matchesDate
  })
  
  const getSystemHealth = () => {
    const totalEntries = crops.length + shipments.length + retailEntries.length
    const recentEntries = [...crops, ...shipments, ...retailEntries]
      .filter(entry => {
        const entryDate = new Date(entry.createdAt)
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return entryDate >= weekAgo
      }).length
    
    const healthScore = totalEntries > 0 ? Math.min(100, (recentEntries / totalEntries) * 100 * 10) : 100
    
    return {
      score: Math.round(healthScore),
      status: healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : healthScore >= 40 ? 'Fair' : 'Needs Attention',
      color: healthScore >= 80 ? '#38a169' : healthScore >= 60 ? '#3182ce' : healthScore >= 40 ? '#ed8936' : '#e53e3e'
    }
  }
  
  const systemHealth = getSystemHealth()
  
  return (
    <div className="page-content fade-in">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#2d3748', marginBottom: '8px' }}>
          System Control Center
        </h2>
        <p style={{ color: '#718096', fontSize: '16px' }}>
          Monitor and manage the entire FarmChainX traceability network
        </p>
      </div>
      
      {/* Analytics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Products</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)' }}>
              📦
            </div>
          </div>
          <div className="stat-card-value">{analytics.totalProducts || 0}</div>
          <div className="stat-card-change positive">Tracked crops</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Active Deliveries</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)' }}>
              🚛
            </div>
          </div>
          <div className="stat-card-value">{analytics.activeDeliveries || 0}</div>
          <div className="stat-card-change positive">In transit</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Today's Transactions</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)' }}>
              📊
            </div>
          </div>
          <div className="stat-card-value">{analytics.todayTransactions || 0}</div>
          <div className="stat-card-change positive">New entries</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Expired Crops</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #e53e3e 0%, #c53030 100%)' }}>
              ⚠️
            </div>
          </div>
          <div className="stat-card-value">{analytics.expiredCrops || 0}</div>
          <div className="stat-card-change negative">Need attention</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">System Health</span>
            <div className="stat-card-icon" style={{ background: `linear-gradient(135deg, ${systemHealth.color}80, ${systemHealth.color})` }}>
              ❤️
            </div>
          </div>
          <div className="stat-card-value">{systemHealth.score}%</div>
          <div className="stat-card-change" style={{ color: systemHealth.color }}>
            {systemHealth.status}
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Network Reach</span>
            <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, #9f7aea 0%, #805ad5 100%)' }}>
              🌐
            </div>
          </div>
          <div className="stat-card-value">{Object.values(analytics.usersByRole || {}).reduce((a, b) => a + b, 0)}</div>
          <div className="stat-card-change positive">Active users</div>
        </div>
      </div>
      
      {/* User Distribution */}
      <div className="data-table-container" style={{ marginBottom: '32px' }}>
        <div className="table-header">
          <h3 className="table-title">User Distribution</h3>
        </div>
        <div style={{ padding: '24px' }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
            gap: '16px' 
          }}>
            {Object.entries(analytics.usersByRole || {}).map(([role, count]) => (
              <div 
                key={role}
                style={{
                  background: 'linear-gradient(135deg, #667eea10, #764ba210)',
                  padding: '20px',
                  borderRadius: '12px',
                  textAlign: 'center',
                  border: '1px solid #e2e8f0'
                }}
              >
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#2d3748' }}>
                  {count}
                </div>
                <div style={{ color: '#718096', fontSize: '14px', fontWeight: '600' }}>
                  {role}s
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Tabs */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ 
          display: 'flex', 
          gap: '4px',
          background: '#f7fafc',
          padding: '4px',
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'crops', label: 'Crops' },
            { id: 'shipments', label: 'Shipments' },
            { id: 'retail', label: 'Retail' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 24px',
                background: activeTab === tab.id ? 'white' : 'transparent',
                color: activeTab === tab.id ? '#2d3748' : '#718096',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                boxShadow: activeTab === tab.id ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.3s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Content based on active tab */}
      {activeTab === 'overview' && (
        <div className="data-table-container">
          <div className="table-header">
            <h3 className="table-title">System Analytics</h3>
          </div>
          <div style={{ padding: '32px' }}>
            {/* Recent Activity Chart Placeholder */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea10, #764ba210)',
              padding: '40px',
              borderRadius: '12px',
              textAlign: 'center',
              marginBottom: '32px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📈</div>
              <h4 style={{ color: '#2d3748', marginBottom: '8px' }}>Activity Analytics</h4>
              <p style={{ color: '#718096' }}>
                System tracking {analytics.totalProducts || 0} products across {Object.values(analytics.usersByRole || {}).reduce((a, b) => a + b, 0)} network participants
              </p>
            </div>
            
            {/* Quick Stats */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '24px'
            }}>
              <div style={{
                background: 'white',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <h5 style={{ color: '#2d3748', marginBottom: '16px' }}>Supply Chain Status</h5>
                <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Active Farms:</span>
                    <strong>{analytics.usersByRole?.Farmer || 0}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Distribution Centers:</span>
                    <strong>{analytics.usersByRole?.Distributor || 0}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Retail Partners:</span>
                    <strong>{analytics.usersByRole?.Retailer || 0}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Registered Consumers:</span>
                    <strong>{analytics.usersByRole?.Consumer || 0}</strong>
                  </div>
                </div>
              </div>
              
              <div style={{
                background: 'white',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <h5 style={{ color: '#2d3748', marginBottom: '16px' }}>Quality Metrics</h5>
                <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Fresh Products:</span>
                    <strong style={{ color: '#38a169' }}>{crops.filter(c => new Date(c.expiryDate) > new Date()).length}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Organic Certified:</span>
                    <strong style={{ color: '#38a169' }}>{crops.filter(c => c.organicCertified).length}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>On-time Deliveries:</span>
                    <strong style={{ color: '#3182ce' }}>{shipments.filter(s => s.status === 'Delivered').length}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>System Uptime:</span>
                    <strong style={{ color: '#38a169' }}>99.9%</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 'crops' && (
        <div className="data-table-container">
          <div className="table-header">
            <h3 className="table-title">All Crops ({filteredCrops.length})</h3>
            <div className="table-filters">
              <input
                type="text"
                placeholder="Search crops..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <input
                type="date"
                className="filter-select"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
          </div>
          
          {filteredCrops.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Crop ID</th>
                  <th>Name</th>
                  <th>Farmer</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Created</th>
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
                    <td>{crop.farmerName}</td>
                    <td>{crop.cropType}</td>
                    <td>
                      <span className={`status-badge ${
                        new Date(crop.expiryDate) > new Date() ? 'status-active' : 'status-expired'
                      }`}>
                        {new Date(crop.expiryDate) > new Date() ? 'Fresh' : 'Expired'}
                      </span>
                    </td>
                    <td>{crop.location}</td>
                    <td>{new Date(crop.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-sm btn-view"
                          onClick={() => setSelectedData({ type: 'crop', data: crop })}
                        >
                          View
                        </button>
                        <button
                          className="btn-sm btn-delete"
                          onClick={() => handleDeleteCrop(crop.id)}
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
              <p>No crops match your search criteria</p>
            </div>
          )}
        </div>
      )}
      
      {activeTab === 'shipments' && (
        <div className="data-table-container">
          <div className="table-header">
            <h3 className="table-title">All Shipments ({shipments.length})</h3>
          </div>
          
          {shipments.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Shipment ID</th>
                  <th>Crop ID</th>
                  <th>Distributor</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Route</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map(shipment => (
                  <tr key={shipment.id}>
                    <td style={{ fontWeight: '600', color: '#2d3748' }}>{shipment.id}</td>
                    <td>{shipment.cropId}</td>
                    <td>{shipment.distributorName}</td>
                    <td>{shipment.companyName}</td>
                    <td>
                      <span className={`status-badge status-${shipment.status.toLowerCase().replace(' ', '-')}`}>
                        {shipment.status}
                      </span>
                    </td>
                    <td>{shipment.journeyRoute}</td>
                    <td>{new Date(shipment.createdAt).toLocaleDateString()}</td>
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
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚛</div>
              <h3 style={{ marginBottom: '8px', color: '#2d3748' }}>No shipments found</h3>
              <p>No shipments in the system yet</p>
            </div>
          )}
        </div>
      )}
      
      {activeTab === 'retail' && (
        <div className="data-table-container">
          <div className="table-header">
            <h3 className="table-title">All Retail Entries ({retailEntries.length})</h3>
          </div>
          
          {retailEntries.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Entry ID</th>
                  <th>Crop ID</th>
                  <th>Retailer</th>
                  <th>Store</th>
                  <th>Status</th>
                  <th>Price</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {retailEntries.map(entry => (
                  <tr key={entry.id}>
                    <td style={{ fontWeight: '600', color: '#2d3748' }}>{entry.id}</td>
                    <td>{entry.cropId}</td>
                    <td>{entry.retailerName}</td>
                    <td>
                      <div>
                        <div style={{ fontWeight: '600' }}>{entry.storeName}</div>
                        <div style={{ fontSize: '12px', color: '#718096' }}>
                          {entry.storeLocation}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge status-${entry.inventoryStatus.toLowerCase().replace(' ', '-')}`}>
                        {entry.inventoryStatus}
                      </span>
                    </td>
                    <td>
                      {entry.retailPrice ? `$${parseFloat(entry.retailPrice).toFixed(2)}` : 'N/A'}
                    </td>
                    <td>{new Date(entry.createdAt).toLocaleDateString()}</td>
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
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏬</div>
              <h3 style={{ marginBottom: '8px', color: '#2d3748' }}>No retail entries found</h3>
              <p>No retail entries in the system yet</p>
            </div>
          )}
        </div>
      )}
      
      {/* Detail Modal */}
      {selectedData && (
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
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h3 style={{ marginBottom: '24px' }}>
              {selectedData.type === 'crop' ? 'Crop Details' : 'Details'}
            </h3>
            
            <div style={{
              display: 'grid',
              gap: '12px'
            }}>
              {Object.entries(selectedData.data).map(([key, value]) => (
                <div key={key} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid #f7fafc'
                }}>
                  <span style={{ fontWeight: '600', color: '#718096', textTransform: 'capitalize' }}>
                    {key.replace(/([A-Z])/g, ' $1').trim()}:
                  </span>
                  <span style={{ color: '#2d3748' }}>
                    {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : (value || 'N/A')}
                  </span>
                </div>
              ))}
            </div>
            
            <button 
              className="btn btn-primary"
              onClick={() => setSelectedData(null)}
              style={{ marginTop: '24px', width: '100%' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard