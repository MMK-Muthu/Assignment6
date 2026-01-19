import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import './Pages.css';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/api/profile');
        setProfile(response.data.data);
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="page profile-page">
      <header className="page-header">
        <h1>My Profile</h1>
        <p>View and manage your personal information</p>
      </header>

      {profile ? (
        <div className="profile-content">
          <div className="profile-card main-profile">
            <div className="profile-banner"></div>
            <div className="profile-avatar-section">
              <img 
                src={profile.avatar} 
                alt={`${profile.firstName} ${profile.lastName}`}
                className="profile-avatar"
              />
              <div className="profile-name-section">
                <h2>{profile.firstName} {profile.lastName}</h2>
                <p className="profile-position">{profile.position}</p>
                <span className="profile-department">{profile.department}</span>
              </div>
            </div>
          </div>

          <div className="profile-details-grid">
            <div className="profile-card">
              <h3>Contact Information</h3>
              <div className="info-list">
                <div className="info-item">
                  <span className="info-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                  <div>
                    <label>Email</label>
                    <span>{profile.email}</span>
                  </div>
                </div>
                <div className="info-item">
                  <span className="info-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 16.92V19.92C22 20.4704 21.7893 20.9983 21.4142 21.3734C21.0391 21.7485 20.5304 21.9592 20 21.96C16.4416 21.6377 13.0486 20.3661 10.1 18.27C7.36143 16.3485 5.06858 14.0557 3.14709 11.32C1.05 8.35 0.78 4.93 1.04 1.36C1.04 0.82 1.25 0.32 1.63 0.95C2.01 0.58 2.53 0.36 3.08 0.36H6.08C7.06 0.36 7.88 1.06 8.03 2.03C8.15 2.85 8.37 3.65 8.69 4.42C8.93 5.01 8.81 5.69 8.37 6.14L7.09 7.42C8.85 10.51 11.49 13.15 14.58 14.91L15.86 13.63C16.31 13.19 16.99 13.07 17.58 13.31C18.35 13.63 19.15 13.85 19.97 13.97C20.96 14.12 21.66 14.96 21.64 15.96L22 16.92Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                  <div>
                    <label>Phone</label>
                    <span>{profile.phone}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-card">
              <h3>Employment Details</h3>
              <div className="info-list">
                <div className="info-item">
                  <span className="info-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <path d="M16 7V5C16 3.89543 15.1046 3 14 3H10C8.89543 3 8 3.89543 8 5V7" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </span>
                  <div>
                    <label>Department</label>
                    <span>{profile.department}</span>
                  </div>
                </div>
                <div className="info-item">
                  <span className="info-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </span>
                  <div>
                    <label>Hire Date</label>
                    <span>{new Date(profile.hireDate).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-card">
              <h3>Account Information</h3>
              <div className="info-list">
                <div className="info-item">
                  <span className="info-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21V19C20 16.79 18.21 15 16 15H8C5.79 15 4 16.79 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </span>
                  <div>
                    <label>Username</label>
                    <span>{user?.username}</span>
                  </div>
                </div>
                <div className="info-item">
                  <span className="info-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                  <div>
                    <label>Role</label>
                    <span className="role-badge">{user?.role}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <p>Unable to load profile information.</p>
        </div>
      )}
    </div>
  );
};

export default Profile;

