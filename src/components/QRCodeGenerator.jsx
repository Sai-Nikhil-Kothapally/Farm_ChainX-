import React from 'react'
import { generateQRCodeData } from '../utils/storage.js'

const QRCodeGenerator = ({ cropId }) => {
  const qrData = generateQRCodeData(cropId)
  
  // Simple QR code placeholder - in real app would use QR library
  const generateQRPattern = () => {
    const size = 200
    const pattern = []
    
    // Create a simple pattern based on crop ID
    for (let i = 0; i < 20; i++) {
      const row = []
      for (let j = 0; j < 20; j++) {
        const hash = cropId.charCodeAt((i * 20 + j) % cropId.length)
        row.push(hash % 2 === 0 ? '#000' : '#fff')
      }
      pattern.push(row)
    }
    
    return pattern
  }
  
  const pattern = generateQRPattern()
  
  return (
    <div className="qr-container">
      <h4 style={{ marginBottom: '16px', color: '#2d3748' }}>
        QR Code for Crop ID: {cropId}
      </h4>
      
      <div 
        className="qr-code"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(20, 1fr)',
          gridTemplateRows: 'repeat(20, 1fr)',
          width: '200px',
          height: '200px',
          margin: '0 auto 16px',
          border: '2px solid #e2e8f0'
        }}
      >
        {pattern.map((row, i) => 
          row.map((cell, j) => (
            <div
              key={`${i}-${j}`}
              style={{
                backgroundColor: cell,
                width: '100%',
                height: '100%'
              }}
            />
          ))
        )}
      </div>
      
      <div style={{ fontSize: '14px', color: '#718096' }}>
        <p><strong>Crop ID:</strong> {cropId}</p>
        <p><strong>Trace URL:</strong> {qrData.url}</p>
        <p><strong>Generated:</strong> {new Date(qrData.timestamp).toLocaleString()}</p>
      </div>
    </div>
  )
}

export default QRCodeGenerator