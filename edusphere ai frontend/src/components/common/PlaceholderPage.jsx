import React from 'react';

const PlaceholderPage = ({ title }) => (
  <div style={{ width:'100%' }}>
    <h1 style={{
      color:'#0F2744', fontWeight:800,
      fontSize:'24px', margin:'0 0 8px'
    }}>
      {title}
    </h1>
    <p style={{ color:'#6B7280', margin:'0 0 24px' }}>
      This module is coming soon.
    </p>
    <div style={{
      border:'2px dashed #E5E7EB',
      borderRadius:'16px', padding:'60px',
      textAlign:'center', backgroundColor:'#FAFAFA'
    }}>
      <div style={{ fontSize:'48px', marginBottom:'12px' }}>
        🚧
      </div>
      <p style={{ color:'#9CA3AF', fontSize:'14px' }}>
        Under Development
      </p>
    </div>
  </div>
);

export default PlaceholderPage;
