import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import ThemeToggle from '../../features/theme-shortcuts/ThemeToggle.jsx';
import ShortcutsHelp from '../../features/theme-shortcuts/ShortcutsHelp.jsx';
import LanguagePicker from '../../features/pwa-i18n/LanguagePicker.jsx';
import { FeatureFlag } from '../../shared/featureFlags.jsx';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isAdmin = user?.role === 'admin';

  const linkClass = (path) => 'nav-link' + (location.pathname === path ? ' active' : '');

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <Link to="/" className="brand-link">
            <span className="brand-mark" aria-hidden>📝</span>
            <span>Notes</span>
          </Link>
        </div>
        <nav className="app-nav" aria-label="Primary">
          <Link to="/" className={linkClass('/')}>Notes</Link>
          <FeatureFlag name="trash">
            <Link to="/trash" className={linkClass('/trash')}>Trash</Link>
          </FeatureFlag>
          <FeatureFlag name="audit-profile">
            <Link to="/profile" className={linkClass('/profile')}>Profile</Link>
          </FeatureFlag>
          <FeatureFlag name="analytics-admin">
            {isAdmin ? (
              <Link to="/admin" className={linkClass('/admin')}>Admin</Link>
            ) : null}
          </FeatureFlag>
        </nav>
        <div className="user-menu">
          <FeatureFlag name="pwa-i18n">
            <LanguagePicker />
          </FeatureFlag>
          <FeatureFlag name="theme-shortcuts">
            <ThemeToggle />
          </FeatureFlag>
          <span className="user-name">{user?.name || user?.email}</span>
          <button className="btn ghost" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main className="app-main">{children}</main>
      <FeatureFlag name="theme-shortcuts">
        <ShortcutsHelp />
      </FeatureFlag>
    </div>
  );
}
