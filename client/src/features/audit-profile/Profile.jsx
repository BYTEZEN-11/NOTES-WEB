import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { profileService, activityService } from '../../api/services.js';
import { useAuth } from '../../context/AuthContext.jsx';
import TwoFactorPanel from '../auth-extended/twofa/TwoFactorPanel.jsx';
import EmailVerificationPanel from '../auth-extended/email-verify/EmailVerificationPanel.jsx';
import ApiKeysManager from '../api-keys/ApiKeysManager.jsx';
import WebhooksManager from '../webhooks/WebhooksManager.jsx';
import { FeatureFlag } from '../../shared/featureFlags.jsx';

export default function Profile() {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [pwd, setPwd] = useState({ current: '', next: '' });
  const [changingPwd, setChangingPwd] = useState(false);
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [activity, setActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await profileService.get();
        const userData = r?.data?.user || authUser;
        setUser(userData);
        setName(userData?.name || '');
        setEmail(userData?.email || '');
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    })();
  }, [authUser]);

  useEffect(() => {
    (async () => {
      try {
        const r = await activityService.list({ limit: 50 });
        setActivity(r?.data?.items || []);
      } catch (e) {
        console.log('Activity not available:', e.message);
      } finally {
        setActivityLoading(false);
      }
    })();
  }, []);

  const save = async () => {
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }
    setSaving(true);
    try {
      const r = await profileService.update({ name: name.trim() });
      setUser(r.data.user);
      toast.success('✅ Profile updated successfully!', {
        style: {
          background: 'linear-gradient(135deg, #11998e, #38ef7d)',
          color: '#fff',
        },
      });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const changePwd = async () => {
    if (!pwd.current) {
      toast.error('⚠️ Current password is required');
      return;
    }
    if (pwd.next.length < 8) {
      toast.error('⚠️ New password must be at least 8 characters');
      return;
    }
    if (!/[A-Za-z]/.test(pwd.next) || !/\d/.test(pwd.next)) {
      toast.error('⚠️ Password must contain letters and numbers');
      return;
    }
    
    setChangingPwd(true);
    try {
      await profileService.changePassword(pwd);
      setPwd({ current: '', next: '' });
      toast.success('🔒 Password changed successfully!', {
        style: {
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          color: '#fff',
        },
      });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPwd(false);
    }
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const getActivityIcon = (action) => {
    if (action.includes('login')) return '🔓';
    if (action.includes('logout')) return '🔒';
    if (action.includes('create')) return '➕';
    if (action.includes('update')) return '✏️';
    if (action.includes('delete')) return '🗑️';
    if (action.includes('password')) return '🔑';
    return '📋';
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          <div className="spinner" />
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page">
        <div className="alert error">
          ⚠️ {error}
          <button className="btn ghost small" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          {user.name?.charAt(0).toUpperCase() || '👤'}
        </div>
        <div className="profile-header-info">
          <h1 className="profile-name">{user.name || 'User'}</h1>
          <p className="profile-email">{user.email}</p>
          <span className="profile-badge">{user.role || 'user'}</span>
        </div>
      </div>

      <div className="profile-grid">
        <section className="profile-card">
          <div className="profile-card-header">
            <h3>👤 Account Information</h3>
            <span className="profile-card-badge">Personal</span>
          </div>
          <div className="profile-card-body">
            <div className="profile-info-grid">
              <div className="profile-info-item">
                <label className="profile-label">Email Address</label>
                <div className="profile-value">{email}</div>
              </div>
              <div className="profile-info-item">
                <label className="profile-label">Account Role</label>
                <div className="profile-value">
                  <span className="role-badge">{user.role}</span>
                </div>
              </div>
              <div className="profile-info-item">
                <label className="profile-label">Member Since</label>
                <div className="profile-value">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : 'N/A'}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="profile-label">Full Name</label>
              <input
                type="text"
                className="profile-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                maxLength={60}
              />
            </div>

            <button 
              className="btn primary btn-save" 
              onClick={save}
              disabled={saving || name === user.name}
            >
              {saving ? '💾 Saving...' : '💾 Save Changes'}
            </button>
          </div>
        </section>

        <section className="profile-card">
          <div className="profile-card-header">
            <h3>🔐 Change Password</h3>
            <span className="profile-card-badge">Security</span>
          </div>
          <div className="profile-card-body">
            <div className="form-group">
              <label className="profile-label">Current Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showCurrentPwd ? 'text' : 'password'}
                  className="profile-input"
                  placeholder="Enter current password"
                  value={pwd.current}
                  onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowCurrentPwd(!showCurrentPwd)}
                >
                  {showCurrentPwd ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="profile-label">New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  className="profile-input"
                  placeholder="Enter new password (min 8 chars)"
                  value={pwd.next}
                  onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
                  minLength={8}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowNewPwd(!showNewPwd)}
                >
                  {showNewPwd ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {pwd.next && (
                <small className="password-hint">
                  {pwd.next.length >= 8 ? '✅' : '❌'} At least 8 characters
                  {' • '}
                  {/[A-Za-z]/.test(pwd.next) && /\d/.test(pwd.next) ? '✅' : '❌'} Letters & numbers
                </small>
              )}
            </div>

            <button
              className="btn danger-solid btn-change-pwd"
              onClick={changePwd}
              disabled={changingPwd || !pwd.current || !pwd.next}
            >
              {changingPwd ? '🔄 Changing...' : '🔑 Change Password'}
            </button>
          </div>
        </section>
      </div>

      <FeatureFlag name="auth-extended">
        <div className="profile-grid">
          <section className="profile-card">
            <div className="profile-card-header">
              <h3>✉️ Email & Password</h3>
              <span className="profile-card-badge">Verification</span>
            </div>
            <div className="profile-card-body">
              <EmailVerificationPanel />
            </div>
          </section>
          <section className="profile-card">
            <div className="profile-card-header">
              <h3>🔐 Two-Factor Authentication</h3>
              <span className="profile-card-badge">Security</span>
            </div>
            <div className="profile-card-body">
              <TwoFactorPanel />
            </div>
          </section>
        </div>
      </FeatureFlag>

      <FeatureFlag name="api-keys">
        <section className="profile-card profile-card-full">
          <div className="profile-card-header">
            <h3>🔑 API Keys & Tokens</h3>
            <span className="profile-card-badge">Developer</span>
          </div>
          <div className="profile-card-body">
            <ApiKeysManager />
          </div>
        </section>
      </FeatureFlag>

      <FeatureFlag name="webhooks">
        <section className="profile-card profile-card-full">
          <div className="profile-card-header">
            <h3>🔗 Webhooks</h3>
            <span className="profile-card-badge">Integration</span>
          </div>
          <div className="profile-card-body">
            <WebhooksManager />
          </div>
        </section>
      </FeatureFlag>

      <section className="profile-card profile-card-full">
        <div className="profile-card-header">
          <h3>📊 Recent Activity</h3>
          <span className="profile-card-badge">
            {activityLoading ? 'Loading...' : `${activity.length} events`}
          </span>
        </div>
        <div className="profile-card-body">
          {activityLoading ? (
            <div className="activity-loading">
              <div className="spinner-small" />
              <p>Loading activity...</p>
            </div>
          ) : !activity.length ? (
            <div className="activity-empty">
              <span className="activity-empty-icon">📭</span>
              <p>No recent activity</p>
              <small>Your account activity will appear here</small>
            </div>
          ) : (
            <ul className="activity-list">
              {activity.map((a, idx) => (
                <li key={a._id || idx} className="activity-item">
                  <span className="activity-icon">{getActivityIcon(a.action)}</span>
                  <div className="activity-content">
                    <strong className="activity-action">{a.action}</strong>
                    <small className="activity-time">{formatDate(a.createdAt)}</small>
                  </div>
                  {a.ipAddress && (
                    <span className="activity-ip">{a.ipAddress}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
