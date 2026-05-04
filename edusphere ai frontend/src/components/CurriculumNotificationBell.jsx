import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getCurriculumNotifications, markAllNotificationsRead, markNotificationRead } from '../api/timetableAPI';
import { getCurrentRole, getCurrentDept } from '../utils/roleUtils';

const CurriculumNotificationBell = () => {
  const role = getCurrentRole();
  const dept = getCurrentDept();

  // Only render for roles that receive curriculum workflow notifications
  if (!['PRINCIPAL', 'HOD', 'SUPER_ADMIN'].includes(role)) return null;

  const [notifications, setNotifications] = useState([]);
  const [showPanel, setShowPanel] = useState(false);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCurriculumNotifications();
      setNotifications(Array.isArray(data) ? data.slice(0, 30) : []);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll every 60 seconds
  useEffect(() => {
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, [load]);

  // Close panel on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowPanel(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch {}
  };

  const EVENT_ICONS = {
    SUBMITTED: '📤',
    APPROVED: '✅',
    REJECTED: '❌',
    PUBLISHED: '🌐',
  };

  return (
    <div ref={panelRef} style={{ position: 'relative', display: 'inline-block' }}>
      {/* Bell Button */}
      <button
        id="curriculum-notification-bell"
        onClick={() => setShowPanel(p => !p)}
        title="Curriculum Notifications"
        style={{
          position: 'relative',
          background: 'none', border: 'none', cursor: 'pointer',
          padding: '6px 8px', borderRadius: '8px',
          fontSize: '20px',
          display: 'flex', alignItems: 'center',
          transition: 'background 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.06)'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: '0px', right: '0px',
            backgroundColor: '#EF4444', color: '#fff',
            borderRadius: '10px', padding: '1px 6px',
            fontSize: '10px', fontWeight: 800, lineHeight: '16px',
            minWidth: '16px', textAlign: 'center',
            boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Panel */}
      {showPanel && (
        <div style={{
          position: 'absolute', right: 0, top: 'calc(100% + 8px)',
          width: '380px', maxWidth: '95vw',
          backgroundColor: '#fff',
          borderRadius: '14px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.18)',
          border: '1px solid #E5E7EB',
          zIndex: 9999,
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            backgroundColor: '#0F2744', padding: '14px 18px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>
              🔔 Curriculum Updates
            </span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                style={{
                  background: 'none', border: '1px solid rgba(255,255,255,0.3)',
                  color: '#fff', fontSize: '11px', fontWeight: 600,
                  padding: '3px 10px', borderRadius: '6px', cursor: 'pointer',
                }}>
                Mark all read
              </button>
            )}
          </div>

          {/* Notification list */}
          <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
            {loading && (
              <div style={{ padding: '20px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                Loading…
              </div>
            )}
            {!loading && notifications.length === 0 && (
              <div style={{ padding: '32px 20px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                🎉 You're all caught up!
              </div>
            )}
            {!loading && notifications.map((n, idx) => (
              <div
                key={n.id}
                onClick={() => handleMarkRead(n.id)}
                style={{
                  padding: '12px 18px',
                  backgroundColor: n.isRead ? '#fff' : '#F0F9FF',
                  borderBottom: idx < notifications.length - 1 ? '1px solid #F3F4F6' : 'none',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'flex-start', gap: '10px',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = n.isRead ? '#fff' : '#F0F9FF'}
              >
                <span style={{ fontSize: '18px', flexShrink: 0, marginTop: '1px' }}>
                  {EVENT_ICONS[n.eventType] || '📢'}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '13px', color: n.isRead ? '#6B7280' : '#1F2937',
                    lineHeight: 1.5, fontWeight: n.isRead ? 400 : 600,
                  }}>
                    {n.message}
                  </div>
                  <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '3px' }}>
                    {n.department && `${n.department} · Sem ${n.semester} · `}
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                  </div>
                </div>
                {!n.isRead && (
                  <span style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    backgroundColor: '#3B82F6', flexShrink: 0, marginTop: '5px',
                  }} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CurriculumNotificationBell;
