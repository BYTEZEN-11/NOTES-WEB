import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const passwordStrength = useMemo(() => {
    const pwd = form.password;
    if (!pwd) return { level: 0, label: '', color: '' };
    
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[^a-zA-Z0-9]/.test(pwd)) strength++;

    const levels = [
      { level: 0, label: '', color: '' },
      { level: 1, label: 'Weak', color: '#eb3349' },
      { level: 2, label: 'Fair', color: '#f9ab00' },
      { level: 3, label: 'Good', color: '#38ef7d' },
      { level: 4, label: 'Strong', color: '#11998e' },
      { level: 5, label: 'Very Strong', color: '#667eea' },
    ];
    
    return levels[strength];
  }, [form.password]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(form);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      const details = err.response?.data?.details;
      if (Array.isArray(details)) {
        setError(details.map((d) => d.message).join(', '));
      } else {
        setError(err.response?.data?.message || 'Registration failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={onSubmit}>
        <div style={{ textAlign: 'center', marginBottom: '8px', fontSize: '48px' }}>
          ✨
        </div>
        <h1>Create Account</h1>
        <p className="muted">Join us to start organizing your notes</p>

        {error && <div className="alert error">⚠️ {error}</div>}

        <label>
          Full Name
          <input 
            name="name" 
            value={form.name} 
            onChange={onChange} 
            placeholder="John Doe"
            required 
            minLength={2} 
            maxLength={60} 
          />
        </label>
        <label>
          Email Address
          <input 
            type="email" 
            name="email" 
            value={form.email} 
            onChange={onChange} 
            placeholder="you@example.com"
            required 
          />
        </label>
        <label>
          Password
          <div className="password-input-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={onChange}
              placeholder="Create a strong password"
              required
              minLength={8}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? '👁️' : '👁️‍🗨️'}
            </button>
          </div>
          {form.password && (
            <div className="password-strength">
              <div className="password-strength-bar">
                <div 
                  className="password-strength-fill"
                  style={{ 
                    width: `${(passwordStrength.level / 5) * 100}%`,
                    background: passwordStrength.color,
                  }}
                />
              </div>
              {passwordStrength.label && (
                <span 
                  className="password-strength-label"
                  style={{ color: passwordStrength.color }}
                >
                  {passwordStrength.label}
                </span>
              )}
            </div>
          )}
        </label>

        <button type="submit" disabled={submitting} className="btn primary block">
          {submitting ? '⏳ Creating account…' : '🎉 Create account'}
        </button>

        <p className="muted center" style={{ marginTop: '24px' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600, color: '#667eea' }}>Sign in</Link>
        </p>
      </form>
    </div>
  );
}
