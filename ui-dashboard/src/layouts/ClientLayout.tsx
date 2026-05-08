import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

const NAV_ITEMS = [
  { to: '/shop', label: 'Cửa hàng', icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z' },
  { to: '/cart', label: 'Giỏ hàng', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' },
  { to: '/payment', label: 'Thanh toán', icon: 'M3 10h18M7 15h1m4 0h5M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z' },
  { to: '/orders', label: 'Đơn hàng', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
];

const pageNames: Record<string, string> = {
  '/shop': 'Cửa hàng',
  '/cart': 'Giỏ hàng',
  '/payment': 'Thanh toán',
  '/orders': 'Đơn hàng',
};

function NavSvg({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export function ClientLayout() {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;
  const currentPage = pageNames[location.pathname] || '';

  return (
    <div className="clShell">
      {/* ===== TOP NAVBAR ===== */}
      <header className="clNavbar">
        <div className="clNavbarInner">
          {/* Brand */}
          <Link to="/shop" className="clBrand">
            <div className="clBrandIcon">R</div>
            <span className="clBrandText">Rainbow Shop</span>
          </Link>

          {/* Desktop nav links */}
          <nav className="clNavLinks">
            {NAV_ITEMS.map(item => (
              <Link
                key={item.to}
                to={item.to}
                className={`clNavLink${isActive(item.to) ? ' active' : ''}`}
              >
                <NavSvg d={item.icon} />
                <span>{item.label}</span>
                {item.to === '/cart' && totalCount > 0 && (
                  <span className="clCartBadge">{totalCount}</span>
                )}
              </Link>
            ))}
          </nav>

          {/* Right side: user / auth */}
          <div className="clNavRight">
            {!user ? (
              <div className="clAuthBtns">
                <button className="clBtnOutline" onClick={() => navigate('/login')}>Đăng nhập</button>
                <button className="clBtnPrimary" onClick={() => navigate('/register')}>Đăng ký</button>
              </div>
            ) : (
              <div className="clUserMenu">
                <button className="clAvatarBtn" onClick={() => setUserMenuOpen(v => !v)}>
                  <div className="clAvatar">{user.name ? user.name.charAt(0).toUpperCase() : '?'}</div>
                  <span className="clUserName">{user.name}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
                {userMenuOpen && (
                  <>
                    <div className="clDropdownBackdrop" onClick={() => setUserMenuOpen(false)} />
                    <div className="clDropdown">
                      <div className="clDropdownUser">
                        <div className="clAvatar">{user.name ? user.name.charAt(0).toUpperCase() : '?'}</div>
                        <div>
                          <div className="clDropdownName">{user.name}</div>
                          <div className="clDropdownRole">{user.role === 'admin' ? 'Administrator' : 'Khách hàng'}</div>
                        </div>
                      </div>
                      <div className="clDropdownDivider" />
                      <Link to="/orders" className="clDropdownItem" onClick={() => setUserMenuOpen(false)}>
                        <NavSvg d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        Đơn hàng của tôi
                      </Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="clDropdownItem" onClick={() => setUserMenuOpen(false)}>
                          <NavSvg d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          Trang quản trị
                        </Link>
                      )}
                      <div className="clDropdownDivider" />
                      <button className="clDropdownItem clDropdownLogout" onClick={() => { setUserMenuOpen(false); logout(); }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                        Đăng xuất
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Mobile hamburger */}
            <button className="clHamburger" onClick={() => setMobileMenuOpen(v => !v)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {mobileMenuOpen
                  ? <path d="M18 6L6 18M6 6l12 12" />
                  : <><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></>}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileMenuOpen && (
          <nav className="clMobileNav">
            {NAV_ITEMS.map(item => (
              <Link
                key={item.to}
                to={item.to}
                className={`clMobileLink${isActive(item.to) ? ' active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <NavSvg d={item.icon} />
                <span>{item.label}</span>
                {item.to === '/cart' && totalCount > 0 && <span className="clCartBadge">{totalCount}</span>}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {/* ===== BREADCRUMB BAR ===== */}
      {currentPage && (
        <div className="clBreadcrumbBar">
          <div className="clBreadcrumbInner">
            <Link to="/shop" className="clBreadcrumbLink">Trang chủ</Link>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.4"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <span className="clBreadcrumbCurrent">{currentPage}</span>
          </div>
        </div>
      )}

      {/* ===== MAIN CONTENT ===== */}
      <main className="clMain">
        <div className="clContent">
          <Outlet />
        </div>
        <footer className="clFooter">
          © {new Date().getFullYear()} Rainbow Shop · Built with ❤️
        </footer>
      </main>
    </div>
  );
}
