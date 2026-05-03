import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const MainLayout = () => {
  return (
    <div style={{
      display: 'flex',
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      backgroundColor: '#F0F2F5'
    }}>
      {/* Sidebar - fixed 240px */}
      <div style={{
        width: '240px',
        minWidth: '240px',
        flexShrink: 0,
        height: '100vh'
      }}>
        <Sidebar />
      </div>

      {/* Main area */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        height: '100vh',
        overflow: 'hidden'
      }}>
        {/* Navbar */}
        <div style={{
          height: '60px',
          minHeight: '60px',
          flexShrink: 0,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          zIndex: 10
        }}>
          <Navbar />
        </div>

        {/* Page Content */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '24px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
