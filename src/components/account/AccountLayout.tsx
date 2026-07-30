import {
  useEffect
} from 'react';

import {
  Bell,
  Heart,
  Home,
  MapPin,
  Package,
  ShieldCheck,
  User,
  Wallet,
  type LucideIcon
} from 'lucide-react';

import {
  Link,
  Outlet,
  useLocation,
  useNavigate
} from 'react-router-dom';

import {
  useAuth
} from '../../contexts/AuthContext';

import '../../styles/account-layout.css';

type AccountNavigationKey =
  | 'profile'
  | 'orders'
  | 'favorites'
  | 'addresses'
  | 'vouchers'
  | 'notifications';

type AccountNavigationItem = {
  key: AccountNavigationKey;
  label: string;
  to: string;
  icon: LucideIcon;
};

const navigationItems:
AccountNavigationItem[] = [
  {
    key:
      'profile',

    label:
      'Hồ sơ của tôi',

    to:
      '/profile',

    icon:
      User
  },

  {
    key:
      'orders',

    label:
      'Đơn hàng của tôi',

    to:
      '/profile/orders',

    icon:
      Package
  },

  {
    key:
      'favorites',

    label:
      'Sản phẩm yêu thích',

    to:
      '/favorites',

    icon:
      Heart
  },

  {
    key:
      'addresses',

    label:
      'Địa chỉ của tôi',

    to:
      '/profile#address-section',

    icon:
      MapPin
  },

  {
    key:
      'vouchers',

    label:
      'Voucher của tôi',

    to:
      '/offers',

    icon:
      Wallet
  },

  {
    key:
      'notifications',

    label:
      'Thông báo',

    to:
      '/notifications',

    icon:
      Bell
  }
];

function getActiveNavigationKey(
  pathname: string,
  hash: string
): AccountNavigationKey {
  if (
    pathname.startsWith(
      '/profile/orders'
    )
  ) {
    return 'orders';
  }

  if (
    pathname === '/favorites'
  ) {
    return 'favorites';
  }

  if (
    pathname === '/offers'
  ) {
    return 'vouchers';
  }

  if (
    pathname === '/notifications'
  ) {
    return 'notifications';
  }

  if (
    pathname === '/profile' &&
    hash === '#address-section'
  ) {
    return 'addresses';
  }

  return 'profile';
}

export function AccountLayout() {
  const location =
    useLocation();

  const navigate =
    useNavigate();

  const {
    signOut
  } = useAuth();

  const activeKey =
    getActiveNavigationKey(
      location.pathname,
      location.hash
    );

  useEffect(() => {
    if (!location.hash) {
      return;
    }

    const elementId =
      location.hash.slice(1);

    let attempts =
      0;

    const intervalId =
      window.setInterval(
        () => {
          attempts += 1;

          const element =
            document.getElementById(
              elementId
            );

          if (element) {
            element.scrollIntoView({
              behavior:
                'smooth',

              block:
                'start'
            });

            window.clearInterval(
              intervalId
            );

            return;
          }

          if (attempts >= 20) {
            window.clearInterval(
              intervalId
            );
          }
        },
        100
      );

    return () => {
      window.clearInterval(
        intervalId
      );
    };
  }, [
    location.pathname,
    location.hash
  ]);

  function logout(): void {
    signOut();
    navigate('/login');
  }

  return (
    <section className="account-layout">
      <aside className="account-layout-sidebar">
        <div className="account-sidebar-title">
          Hồ sơ của tôi
        </div>

        <nav
          className="account-sidebar-navigation"
          aria-label="Điều hướng tài khoản"
        >
          {navigationItems.map(
            (item) => {
              const Icon =
                item.icon;

              const isActive =
                activeKey ===
                item.key;

              return (
                <Link
                  key={item.key}
                  to={item.to}
                  className={[
                    'account-sidebar-link',
                    isActive
                      ? 'active'
                      : ''
                  ].join(' ')}
                  aria-current={
                    isActive
                      ? 'page'
                      : undefined
                  }
                >
                  <Icon
                    size={18}
                    strokeWidth={1.9}
                  />

                  <span>
                    {item.label}
                  </span>
                </Link>
              );
            }
          )}

          <Link
            to="/profile"
            className="account-sidebar-link"
          >
            <ShieldCheck
              size={18}
              strokeWidth={1.9}
            />

            <span>
              Cài đặt tài khoản
            </span>
          </Link>

          <button
            type="button"
            className="account-sidebar-link account-sidebar-logout"
            onClick={logout}
          >
            <Home
              size={18}
              strokeWidth={1.9}
            />

            <span>
              Đăng xuất
            </span>
          </button>
        </nav>

        <section className="account-sidebar-promotion">
          <div className="account-promotion-icon">
            🎁
          </div>

          <h3>
            Ưu đãi riêng cho bạn
          </h3>

          <p>
            Khám phá voucher và deal phù hợp với tài khoản của bạn.
          </p>

          <Link
            to="/offers"
            className="account-promotion-button"
          >
            Xem voucher
          </Link>
        </section>
      </aside>

      <main className={[
        'account-layout-content',
        `account-page-${activeKey}`
      ].join(' ')}>
        <Outlet />
      </main>
    </section>
  );
}

export default AccountLayout;