import { useState, useEffect } from 'react';
import api from '../services/api';
import './Pages.css';

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    present: 0,
    absent: 0,
    totalHours: 0
  });

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await api.get('/api/my-attendance');
        const data = response.data.data || [];
        
        // Sort by date descending
        const sorted = data.sort((a, b) => new Date(b.date) - new Date(a.date));
        setAttendance(sorted);

        // Calculate stats
        const present = data.filter(a => a.status === 'present').length;
        const absent = data.filter(a => a.status === 'absent').length;
        const totalHours = data.reduce((sum, a) => sum + (a.hoursWorked || 0), 0);

        setStats({ present, absent, totalHours: totalHours.toFixed(1) });
      } catch (error) {
        console.error('Error fetching attendance:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  const getStatusStyle = (status) => {
    return status === 'present' 
      ? { bg: 'rgba(46, 213, 115, 0.15)', color: '#2ed573' }
      : { bg: 'rgba(255, 71, 87, 0.15)', color: '#ff4757' };
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="page attendance-page">
      <header className="page-header">
        <h1>Attendance Records</h1>
        <p>Track your attendance history and work hours</p>
      </header>

      <div className="stats-grid stats-small">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #2ed573 0%, #26de81 100%)' }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M8 12L11 15L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.present}</span>
            <span className="stat-label">Days Present</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ff4757 0%, #ff6b6b 100%)' }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M15 9L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.absent}</span>
            <span className="stat-label">Days Absent</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.totalHours}</span>
            <span className="stat-label">Total Hours</span>
          </div>
        </div>
      </div>

      <section className="data-section">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Hours Worked</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-cell">No attendance records found.</td>
                </tr>
              ) : (
                attendance.map((record) => (
                  <tr key={record.id}>
                    <td>{formatDate(record.date)}</td>
                    <td>{record.checkIn || '-'}</td>
                    <td>{record.checkOut || '-'}</td>
                    <td>{record.hoursWorked || 0} hrs</td>
                    <td>
                      <span 
                        className="status-badge"
                        style={{
                          background: getStatusStyle(record.status).bg,
                          color: getStatusStyle(record.status).color
                        }}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Attendance;

