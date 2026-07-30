import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, CloudRain, Facebook, Instagram, Youtube, ChevronRight, BadgeInfo, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const siteLogoUrl = import.meta.env.VITE_SITE_LOGO_URL || '/logo.png';

type LayoutProps = {
  children?: ReactNode;
};

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    user,
    isAuthenticated,
    signOut
  } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const topnavLinkClass = useMemo(() => {
    const current = new URLSearchParams(location.search);

    return (href: string, extraClassName = '') => {
      const url = new URL(href, 'http://localhost');
      const isHome = url.pathname === '/' && location.pathname === '/';
      const isCatalog = url.pathname === '/catalog' && location.pathname === '/catalog';
      const hrefSegment = url.searchParams.get('segment');
      const hrefPreset = url.searchParams.get('preset');

      const isActive = isHome
        || (isCatalog && (
          (hrefSegment && current.get('segment') === hrefSegment)
          || (hrefPreset && current.get('preset') === hrefPreset)
          || (!hrefSegment && !hrefPreset && !location.search)
        ));

      return [extraClassName, isActive ? 'active' : ''].filter(Boolean).join(' ');
    };
  }, [location.pathname, location.search]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!menuRef.current) return;
      if (e.target instanceof Node && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  function handleLogout() {
    signOut();
    setMenuOpen(false);
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <header className="topbar topbar-overlay">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <img src={siteLogoUrl} alt="ZanyShop" />
            </span>
            <span className="brand-text">
              <strong>ZanyShop</strong>
              <small>Redesign UI</small>
            </span>
          </Link>

          <button className="search-chip" onClick={() => navigate('/catalog')}>
            <Search size={16} />
            Tìm kiếm sản phẩm, thương hiệu, cửa hàng...
          </button>

          <nav className="topnav topnav-actions">
            <NavLink to="/cart" className="cart-link" aria-label="Giỏ hàng">
              <ShoppingBag size={16} />
            </NavLink>

            <div className="menu-wrap" ref={menuRef}>
              <button
                className="menu-trigger"
                type="button"
                aria-label="Mở mega menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                ☰
              </button>

              {menuOpen && (
                <div className="mega-menu" role="menu">
                  <div className="mega-menu-section">
                    {isAuthenticated ? (
                      <NavLink
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        role="menuitem"
                      >
                        <User size={16} />
                        <span>{user?.fullName || 'Hồ sơ'}</span>
                      </NavLink>
                    ) : (
                      <NavLink
                        to="/login"
                        onClick={() => setMenuOpen(false)}
                        role="menuitem"
                      >
                        <User size={16} />
                        <span>Đăng nhập</span>
                      </NavLink>
                    )}

                    <NavLink to="/weather" onClick={() => setMenuOpen(false)} role="menuitem">
                      <CloudRain size={16} />
                      <span>Thời tiết</span>
                    </NavLink>

                  </div>

                  {isAuthenticated && (
                    <div className="mega-menu-section">
                      <button
                        className="mega-menu-logout"
                        onClick={handleLogout}
                        role="menuitem"
                      >
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </nav>

          <nav className="topnav topnav-primary topnav-main">
            <Link to="/" className={topnavLinkClass('/')}>
              Trang chủ
            </Link>
            <Link to="/catalog?segment=nu" className={topnavLinkClass('/catalog?segment=nu')}>
              Thời trang Nữ
            </Link>
            <Link to="/catalog?segment=nam" className={topnavLinkClass('/catalog?segment=nam')}>
              Thời trang Nam
            </Link>
            <Link to="/catalog?segment=phukien" className={topnavLinkClass('/catalog?segment=phukien')}>
              Phụ kiện
            </Link>
            <Link to="/catalog?preset=sale" className={topnavLinkClass('/catalog?preset=sale', 'topnav-sale')}>
              🔥 Sale
            </Link>
            <Link to="/catalog?preset=nearby" className={topnavLinkClass('/catalog?preset=nearby')}>
              📍 Cửa hàng gần bạn
            </Link>
          </nav>

          <nav className="topnav topnav-tools">
            {/* moved weather / maps / profile into the mega menu — top tools kept minimal */}
          </nav>
        </div>
      </header>

      <main>
        {children ?? <Outlet />}

        <footer className="site-footer content-section">
          <div className="footer-top-grid">
            <section className="footer-brand-panel">
              <Link to="/" className="footer-brand-link">
                <span className="brand-mark footer-brand-mark">
                  <img src={siteLogoUrl} alt="ZanyShop" />
                </span>
                <span className="brand-text footer-brand-text">
                  <strong>ZanyShop</strong>
                  <small>Redesign UI</small>
                </span>
              </Link>

              <p>
                ZanyShop mang trải nghiệm thương mại điện tử tinh gọn, gợi ý AI theo gu cá nhân và hỗ trợ mua sắm nhanh trên mọi thiết bị.
              </p>

              <div className="footer-socials">
                <a href="#" aria-label="Facebook"><Facebook size={16} /></a>
                <a href="#" aria-label="Instagram"><Instagram size={16} /></a>
                <a href="#" aria-label="Youtube"><Youtube size={16} /></a>
              </div>
            </section>

            <section className="footer-links-group">
              <h3>Về ZanyShop</h3>
              <ul className="footer-link-list">
                <li><Link to="/gioi-thieu">Giới thiệu</Link></li>
                <li><Link to="/tuyen-dung">Tuyển dụng</Link></li>
                <li><Link to="/dieu-khoan-su-dung">Điều khoản sử dụng</Link></li>
                <li><Link to="/chinh-sach-bao-mat">Chính sách bảo mật</Link></li>
              </ul>
            </section>

            <section className="footer-links-group">
              <h3>Hỗ trợ khách hàng</h3>
              <ul className="footer-link-list">
                <li><Link to="/help/orders">Tra cứu đơn của bạn</Link></li>
                <li><Link to="/help/how-to-buy">Hướng dẫn mua hàng</Link></li>
                <li><Link to="/help/return-policy">Chính sách đổi trả</Link></li>
                <li><Link to="/help/contact-us">Liên hệ chúng tôi</Link></li>
              </ul>
            </section>

            <section className="footer-links-group">
              <h3>Danh mục nổi bật</h3>
              <ul className="footer-link-list">
                <li><Link to="/catalog?segment=nu">Thời trang Nữ</Link></li>
                <li><Link to="/catalog?segment=nam">Thời trang Nam</Link></li>
                <li><Link to="/catalog?segment=phukien">Phụ kiện</Link></li>
                <li><Link to="/catalog?preset=sale">Khuyến mãi</Link></li>
              </ul>
            </section>

            <section className="footer-newsletter">
              <h3>Đăng ký nhận tin</h3>
              <p>Nhận ngay ưu đãi và thông tin mới nhất từ ZanyShop.</p>
              <div className="newsletter-form">
                <input type="email" placeholder="Nhập email của bạn" aria-label="Nhập email của bạn" />
                <button type="button" aria-label="Đăng ký"> <ChevronRight size={16} /> </button>
              </div>
              <div className="payment-strip">
                <span>VISA</span>
                <span>mastercard</span>
                <span>MoMo</span>
              </div>
            </section>
          </div>

          <div className="footer-bottom-row">
            <span>© 2026 ZanyShop. All rights reserved.</span>
            <div className="footer-contact-inline">
              <span>198A Mã Lò, TP.HCM</span>
              <span>Hotline: 1900 886899</span>
              <span>hotro@abbeautyworld.com</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
