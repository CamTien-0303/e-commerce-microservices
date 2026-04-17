import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const routeMeta: Record<string, { title: string; crumb: string }> = {
  '/admin': { title: 'Dashboard', crumb: 'Dashboard' },
  '/admin/users': { title: 'Quản lý người dùng', crumb: 'Users' },
  '/admin/products': { title: 'Quản lý sản phẩm', crumb: 'Products' },
  '/admin/orders': { title: 'Quản lý đơn hàng', crumb: 'Orders' },
};

const NAV = [
  {
    section: 'Tổng quan',
    items: [
      { to: '/admin', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1' },
    ],
  },
  {
    section: 'Quản lý',
    items: [
      { to: '/admin/users', label: 'Người dùng', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M9 20H4v-2a3 3 0 015.356-1.857M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
      { to: '/admin/products', label: 'Sản phẩm', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
      { to: '/admin/orders', label: 'Đơn hàng', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
    ],
  },
  {
    section: 'Khác',
    items: [
      { to: '/shop', label: 'Cửa hàng', icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z' },
    ],
  },
];

function NavIcon({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="adminNavSvg">
      <path d={d} />
    </svg>
  );
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path: string) => location.pathname === path;
  const meta = routeMeta[location.pathname] || { title: 'Admin', crumb: 'Admin' };

  return (
    <div className={`adminShell${collapsed ? ' adminCollapsed' : ''}`}>
      {/* --- Sidebar --- */}
      <aside className="adminSidebar">
        <div className="adminSidebarBrand">
          <div className="adminBrandIcon">R</div>
          {!collapsed && (
            <div className="adminBrandText">
              <div className="adminSidebarTitle">Rainbow</div>
              <div className="adminSidebarSubtitle">Admin Panel</div>
            </div>
          )}
        </div>

        <nav className="adminNav">
          {NAV.map(group => (
            <div key={group.section}>
              {!collapsed && <div className="adminNavSection">{group.section}</div>}
              {group.items.map(item => (
                <Link key={item.to} className={`adminNavLink${isActive(item.to) ? ' active' : ''}`} to={item.to} title={item.label}>
                  <NavIcon d={item.icon} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="adminSidebarBottom">
          {!collapsed && (
            <div className="adminSidebarUser">
              <div className="adminAvatar">{(user?.name || 'A')[0].toUpperCase()}</div>
              <div>
                <div className="adminSidebarUserName">{user?.name || 'Admin'}</div>
                <div className="adminSidebarUserRole">{user?.role === 'admin' ? 'Administrator' : 'User'}</div>
              </div>
            </div>
          )}
          <button type="button" className="adminLogoutBtn" onClick={() => { logout(); navigate('/login'); }} title="Đăng xuất">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            {!collapsed && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* --- Main area --- */}
      <div className="adminMain">
        <header className="adminHeader">
          <div className="adminHeaderLeft">
            <button type="button" className="adminToggleBtn" onClick={() => setCollapsed(c => !c)} title="Toggle sidebar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <div>
              <h1 className="adminHeaderTitle">{meta.title}</h1>
              <nav className="adminBreadcrumb" aria-label="Breadcrumb">
                <Link to="/admin">Home</Link>
                <span className="adminBreadcrumbSep">/</span>
                <span className="adminBreadcrumbCurrent">{meta.crumb}</span>
              </nav>
            </div>
          </div>
          <div className="adminHeaderRight">
            <span className="adminRolePill">{user?.role}</span>
            <div className="adminHeaderAvatar">{(user?.name || 'A')[0].toUpperCase()}</div>
          </div>
        </header>

        <main className="adminContent">
          <Outlet />
        </main>

        <footer className="adminFooter">
          <span>Rainbow Admin &copy; 2026</span>
          <span className="adminFooterSep">&middot;</span>
          <span>Powered by React + Vite</span>
        </footer>
      </div>
    </div>
  );
}
