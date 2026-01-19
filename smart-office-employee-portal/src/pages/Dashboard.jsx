import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import './Pages.css';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    attendanceRate: 0
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [tasksRes, attendanceRes] = await Promise.all([
          api.get('/api/my-tasks'),
          api.get('/api/my-attendance')
        ]);

        const tasks = tasksRes.data.data || [];
        const attendance = attendanceRes.data.data || [];

        const completedTasks = tasks.filter(t => t.status === 'completed').length;
        const pendingTasks = tasks.filter(t => t.status === 'pending').length;
        const presentDays = attendance.filter(a => a.status === 'present').length;
        const attendanceRate = attendance.length > 0 
          ? Math.round((presentDays / attendance.length) * 100) 
          : 0;

        setStats({
          totalTasks: tasks.length,
          completedTasks,
          pendingTasks,
          attendanceRate
        });

        setRecentTasks(tasks.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      critical: '#ff4757',
      high: '#e94560',
      medium: '#ffa502',
      low: '#2ed573'
    };
    return colors[priority] || '#747d8c';
  };

  const getStatusBadge = (status) => {
    const styles = {
      completed: { bg: 'rgba(46, 213, 115, 0.15)', color: '#2ed573' },
      in_progress: { bg: 'rgba(255, 165, 2, 0.15)', color: '#ffa502' },
      pending: { bg: 'rgba(116, 125, 140, 0.15)', color: '#747d8c' }
    };
    return styles[status] || styles.pending;
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="page dashboard-page">
      <header className="page-header">
        <div>
          <h1>{getGreeting()}, {user?.username || 'User'}!</h1>
          <p>Here's what's happening with your work today.</p>
        </div>
        <div className="header-date">
          <span className="date-day">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</span>
          <span className="date-full">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 11L12 14L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 12V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.totalTasks}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #2ed573 0%, #26de81 100%)' }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M8 12L11 15L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.completedTasks}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ffa502 0%, #ff7f50 100%)' }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.pendingTasks}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)' }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
              <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.attendanceRate}%</span>
            <span className="stat-label">Attendance</span>
          </div>
        </div>
      </div>

      <section className="dashboard-section">
        <h2>Recent Tasks</h2>
        <div className="tasks-list">
          {recentTasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks assigned yet.</p>
            </div>
          ) : (
            recentTasks.map((task) => (
              <div key={task.id} className="task-item">
                <div className="task-priority" style={{ background: getPriorityColor(task.priority) }}></div>
                <div className="task-info">
                  <h4>{task.title}</h4>
                  <p>{task.description}</p>
                </div>
                <div className="task-meta">
                  <span 
                    className="task-status" 
                    style={{ 
                      background: getStatusBadge(task.status).bg,
                      color: getStatusBadge(task.status).color
                    }}
                  >
                    {task.status.replace('_', ' ')}
                  </span>
                  <span className="task-due">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

