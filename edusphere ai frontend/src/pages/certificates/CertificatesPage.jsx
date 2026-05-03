import React from 'react';

const CertificatesPage = () => {
    const role = localStorage.getItem('edusphere_role');
    return (
        <div style={{ width: '100%' }}>
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{
                    color: '#0F2744', fontWeight: 800,
                    fontSize: '24px', margin: 0
                }}>
                    🏆 Certificate Management
                </h1>
                <p style={{
                    color: '#6B7280', fontSize: '13px',
                    margin: '4px 0 0'
                }}>
                    Access level: {role}
                </p>
            </div>
            <div style={{
                backgroundColor: '#fff',
                borderRadius: '16px',
                border: '2px dashed #E5E7EB',
                padding: '80px 40px',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '56px', marginBottom: '16px' }}>
                    🏆
                </div>
                <h2 style={{
                    color: '#374151', fontWeight: 700,
                    margin: '0 0 8px', fontSize: '20px'
                }}>
                    Certificate Management — Coming Soon
                </h2>
                <p style={{
                    color: '#9CA3AF', fontSize: '14px', margin: 0
                }}>
                    This module is currently under development.
                </p>
            </div>
        </div>
    );
};
export default CertificatesPage;
