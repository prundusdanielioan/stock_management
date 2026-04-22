import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', icon: '📊', label: 'Dashboard' },
  { path: '/products', icon: '💻', label: 'Produse' },
  { path: '/suppliers', icon: '🏭', label: 'Furnizori' },
  { path: '/clients', icon: '👥', label: 'Clienți' },
  { path: '/sales', icon: '🧾', label: 'Vânzări' },
];

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">💎</div>
          <div>
            <div className="sidebar-logo-text">StockManager</div>
            <div className="sidebar-logo-sub">Pro Edition</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Meniu principal</div>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              end={item.path === '/'}
            >
              <span className="nav-item-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="sidebar-section-label" style={{ marginTop: '16px' }}>Informații</div>
          <div className="nav-item" style={{ cursor: 'default', opacity: 0.5 }}>
            <span className="nav-item-icon">🖥️</span>
            <span>Magazin Calculatoare</span>
          </div>
          <div className="nav-item" style={{ cursor: 'default', opacity: 0.5 }}>
            <span className="nav-item-icon">📅</span>
            <span>{new Date().toLocaleDateString('ro-RO', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}</span>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
