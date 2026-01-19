import { useState, useEffect } from 'react';
import api from '../services/api';
import './Pages.css';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await api.get('/api/my-tasks');
        setTasks(response.data.data || []);
      } catch (error) {
        console.error('Error fetching tasks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(task => task.status === filter);

  const getPriorityStyle = (priority) => {
    const styles = {
      critical: { bg: 'rgba(255, 71, 87, 0.15)', color: '#ff4757', border: '#ff4757' },
      high: { bg: 'rgba(233, 69, 96, 0.15)', color: '#e94560', border: '#e94560' },
      medium: { bg: 'rgba(255, 165, 2, 0.15)', color: '#ffa502', border: '#ffa502' },
      low: { bg: 'rgba(46, 213, 115, 0.15)', color: '#2ed573', border: '#2ed573' }
    };
    return styles[priority] || styles.medium;
  };

  const getStatusStyle = (status) => {
    const styles = {
      completed: { bg: 'rgba(46, 213, 115, 0.15)', color: '#2ed573' },
      in_progress: { bg: 'rgba(255, 165, 2, 0.15)', color: '#ffa502' },
      pending: { bg: 'rgba(116, 125, 140, 0.15)', color: '#a4b0be' }
    };
    return styles[status] || styles.pending;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const diffTime = date - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { text: 'Overdue', isOverdue: true };
    if (diffDays === 0) return { text: 'Due Today', isOverdue: false };
    if (diffDays === 1) return { text: 'Due Tomorrow', isOverdue: false };
    return { 
      text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      isOverdue: false 
    };
  };

  const taskCounts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="page tasks-page">
      <header className="page-header">
        <h1>My Tasks</h1>
        <p>Manage and track your assigned tasks</p>
      </header>

      <div className="filter-tabs">
        {[
          { key: 'all', label: 'All Tasks' },
          { key: 'pending', label: 'Pending' },
          { key: 'in_progress', label: 'In Progress' },
          { key: 'completed', label: 'Completed' }
        ].map(tab => (
          <button
            key={tab.key}
            className={`filter-tab ${filter === tab.key ? 'active' : ''}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
            <span className="tab-count">{taskCounts[tab.key]}</span>
          </button>
        ))}
      </div>

      <div className="tasks-grid">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 11L12 14L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 12V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <p>No tasks found in this category.</p>
          </div>
        ) : (
          filteredTasks.map(task => {
            const dueInfo = formatDate(task.dueDate);
            return (
              <div key={task.id} className="task-card">
                <div className="task-card-header">
                  <span 
                    className="priority-badge"
                    style={{
                      background: getPriorityStyle(task.priority).bg,
                      color: getPriorityStyle(task.priority).color,
                      borderColor: getPriorityStyle(task.priority).border
                    }}
                  >
                    {task.priority}
                  </span>
                  <span 
                    className="status-badge"
                    style={{
                      background: getStatusStyle(task.status).bg,
                      color: getStatusStyle(task.status).color
                    }}
                  >
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
                
                <h3 className="task-card-title">{task.title}</h3>
                <p className="task-card-description">{task.description}</p>
                
                <div className="task-card-footer">
                  <span className={`due-date ${dueInfo.isOverdue ? 'overdue' : ''}`}>
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    {dueInfo.text}
                  </span>
                  <span className="created-date">
                    Created: {new Date(task.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Tasks;

