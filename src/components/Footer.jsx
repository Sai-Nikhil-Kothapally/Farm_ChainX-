import React from 'react'

const Footer = () => {
  return (
    <footer style={{
      background: 'linear-gradient(135deg, #2d3748 0%, #1a202c 100%)',
      color: 'white',
      padding: '24px',
      textAlign: 'center',
      marginTop: 'auto'
    }}>
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ 
          margin: '0 0 8px 0',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          FarmChainX
        </h3>
        <p style={{ margin: '0', color: '#a0aec0' }}>
          AI-Driven Agricultural Traceability Network
        </p>
      </div>
      
      <div style={{ 
        fontSize: '14px', 
        color: '#718096',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        paddingTop: '16px'
      }}>
        © 2024 FarmChainX. Revolutionizing agriculture through technology.
      </div>
    </footer>
  )
}

export default Footer