import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../contexts/FavoritesContext';
import { products } from '../data/catalog';
import { defaultProfileAddresses, defaultProfileOrders, type ProfileAddress, type ProfileOrder, type ProfileOrderStatus } from '../data/profileMock';
import {
  BadgeCheck,
  Bell,
  CalendarDays,
  ChevronRight,
  CreditCard,
  Edit3,
  Heart,
  Home,
  MapPin,
  Package,
  Percent,
  Phone,
  ShieldCheck,
  Shirt,
  Star,
  Truck,
  User,
  Wallet,
} from 'lucide-react';

type Profile = {
  name: string;
  email: string;
  phone: string;
  city: string;
  gender: string;
  birthday: string;
  joinedAt: string;
  avatarUrl?: string;
};

const DEFAULT_PROFILE: Profile = {
  name: 'Nguyễn Văn An',
  email: 'an.nguyen@example.com',
  phone: '0901 234 567',
  city: 'Đà Nẵng',
  gender: 'Nam',
  birthday: '1996-08-15',
  joinedAt: '15/03/2024',
};

const PREFERRED_FAVORITE_IDS = ['p1', 'p2', 'p3'];

function formatMoney(value: number) {
  return value.toLocaleString('vi-VN');
}

function getOrderIcon(status: ProfileOrderStatus) {
  switch (status) {
    case 'Chờ xác nhận':
      return Wallet;
    case 'Chờ lấy hàng':
      return Package;
    case 'Đang giao':
      return Truck;
    case 'Đã giao':
      return BadgeCheck;
  }
}

export function ProfilePage() {
  const navigate = useNavigate();
  const { favorites: favoriteIds } = useFavorites();
  const [profile, setProfile] = useState<Profile>(() => {
    try {
      const raw = localStorage.getItem('profile');
      return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });
  const [orders, setOrders] = useState<ProfileOrder[]>(() => {
    try {
      const raw = localStorage.getItem('orders');
      return raw ? JSON.parse(raw) : defaultProfileOrders;
    } catch {
      return defaultProfileOrders;
    }
  });
  const [addresses, setAddresses] = useState<ProfileAddress[]>(() => {
    try {
      const raw = localStorage.getItem('addresses');
      return raw ? JSON.parse(raw) : defaultProfileAddresses;
    } catch {
      return defaultProfileAddresses;
    }
  });
  const [editing, setEditing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<ProfileOrderStatus | 'Tất cả'>('Tất cả');
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [city, setCity] = useState(profile.city);
  const [gender, setGender] = useState(profile.gender);
  const [birthday, setBirthday] = useState(profile.birthday);

  const favoriteProducts = useMemo(() => {
    const realFavorites = products.filter((product) => favoriteIds.includes(product.id));
    if (realFavorites.length > 0) return realFavorites.slice(0, 3);
    return PREFERRED_FAVORITE_IDS.map((id) => products.find((product) => product.id === id)).filter(Boolean).slice(0, 3) as typeof products;
  }, [favoriteIds]);

  useEffect(() => {
    localStorage.setItem('profile', JSON.stringify(profile));
  }, [profile]);
  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem('addresses', JSON.stringify(addresses));
  }, [addresses]);

  const filteredOrders = useMemo(() => {
    return selectedTab === 'Tất cả' ? orders : orders.filter((order) => order.status === selectedTab);
  }, [orders, selectedTab]);

  const orderStats = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter((o) => o.status === 'Chờ xác nhận' || o.status === 'Chờ lấy hàng').length,
      shipping: orders.filter((o) => o.status === 'Đang giao').length,
      done: orders.filter((o) => o.status === 'Đã giao').length,
    };
  }, [orders]);

  const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
  const voucherCount = 8;

  const sidebarItems = [
    { label: 'Hồ sơ của tôi', icon: User, action: () => navigate('/profile'), active: true },
    { label: 'Đơn hàng của tôi', icon: Package, action: () => navigate('/profile/orders') },
    { label: 'Sản phẩm yêu thích', icon: Heart, action: () => navigate('/favorites') },
    { label: 'Địa chỉ của tôi', icon: MapPin, action: () => document.getElementById('address-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) },
    { label: 'Voucher của tôi', icon: Wallet, action: () => navigate('/offers') },
    { label: 'Thông báo', icon: Bell, action: () => navigate('/notifications') },
    { label: 'Cài đặt tài khoản', icon: ShieldCheck, action: () => setEditing(true) },
  ] as const;

  function saveProfile() {
    const nextProfile: Profile = {
      ...profile,
      name: name.trim() || DEFAULT_PROFILE.name,
      email: email.trim() || DEFAULT_PROFILE.email,
      phone: phone.trim() || DEFAULT_PROFILE.phone,
      city: city.trim() || DEFAULT_PROFILE.city,
      gender: gender.trim() || DEFAULT_PROFILE.gender,
      birthday: birthday.trim() || DEFAULT_PROFILE.birthday,
    };
    setProfile(nextProfile);
    setEditing(false);
  }

  function logout() {
    localStorage.removeItem('authToken');
    navigate('/login');
  }

  function addAddress() {
    const value = prompt('Nhập địa chỉ mới');
    if (!value) return;
    setAddresses((current) => [
      {
        label: current.length === 0 ? 'Địa chỉ mặc định' : 'Địa chỉ khác',
        recipient: profile.name,
        phone: profile.phone,
        detail: value,
        isDefault: current.length === 0,
      },
      ...current,
    ]);
  }

  return (
    <section className="page profile-shell">
      <aside className="profile-sidebar card-surface">
        <div className="sidebar-title">Hồ sơ của tôi</div>
        <nav className="sidebar-nav">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.label} className={`sidebar-nav-item ${'active' in item && item.active ? 'active' : ''}`} onClick={item.action}>
                <Icon size={16} /> {item.label}
              </button>
            );
          })}
          <button className="sidebar-nav-item danger" onClick={logout}><Home size={16} /> Đăng xuất</button>
        </nav>

        <div className="sidebar-promo">
          <div className="sidebar-promo-title">Ưu đãi riêng cho bạn</div>
          <p>Khám phá ngay các voucher và deal hot được gợi ý phù hợp với tài khoản của bạn.</p>
          <button className="promo-button" onClick={() => navigate('/offers')}>Xem ngay</button>
          <div className="promo-gift">🎁</div>
        </div>
      </aside>

      <main className="profile-main-column">
        <section className="card-surface profile-summary-card">
          <div className="profile-summary-left">
            <div className="profile-avatar-large">
              {profile.avatarUrl ? <img src={profile.avatarUrl} alt="avatar" /> : <User size={34} />}
            </div>

            <div className="profile-summary-copy">
              <div className="profile-name-row">
                <h1>{profile.name}</h1>
                <span className="member-badge">Thành viên Bạc</span>
                <button className="edit-link" onClick={() => setEditing((current) => !current)}>
                  <Edit3 size={14} /> Chỉnh sửa
                </button>
              </div>
              <div className="profile-subline">{profile.email}</div>
              <div className="profile-subline subtle">{profile.phone} • Tham gia từ {profile.joinedAt}</div>
              <div className="profile-intro">Mua sắm nhanh hơn, theo dõi đơn dễ hơn, và quản lý thông tin cá nhân ngay tại một nơi.</div>

              <div className="profile-tags">
                <span><MapPin size={14} /> {profile.city}</span>
                <span><Phone size={14} /> {profile.phone}</span>
                <span><BadgeCheck size={14} /> Đã xác minh</span>
              </div>
            </div>
          </div>

          <div className="profile-summary-stats">
            <div className="summary-stat">
              <div className="summary-stat-label">Đơn hàng</div>
              <div className="summary-stat-value">{orderStats.all}</div>
            </div>
            <div className="summary-stat accent">
              <div className="summary-stat-label">Đã chi tiêu</div>
              <div className="summary-stat-value highlight">{formatMoney(totalSpent)}đ</div>
            </div>
            <div className="summary-stat">
              <div className="summary-stat-label">Voucher</div>
              <div className="summary-stat-value">{voucherCount}</div>
            </div>
          </div>
        </section>

        {editing && (
          <section className="card-surface profile-edit-card">
            <div className="section-header">
              <div>
                <div className="section-kicker">Thông tin cá nhân</div>
                <h2>Cập nhật hồ sơ</h2>
              </div>
              <ShieldCheck size={18} />
            </div>

            <div className="edit-grid">
              <label><span>Họ và tên</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label><span>Email</span><input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
              <label><span>Số điện thoại</span><input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
              <label><span>Ngày sinh</span><input value={birthday} onChange={(e) => setBirthday(e.target.value)} /></label>
              <label><span>Giới tính</span><input value={gender} onChange={(e) => setGender(e.target.value)} /></label>
              <label><span>Địa chỉ</span><input value={city} onChange={(e) => setCity(e.target.value)} /></label>
            </div>

            <div className="edit-actions">
              <button className="secondary-button" onClick={() => setEditing(false)}>Hủy</button>
              <button className="primary-button" onClick={saveProfile}>Lưu thông tin</button>
            </div>
          </section>
        )}

        <section className="card-surface orders-card" id="orders-section">
          <div className="section-header">
            <div>
              <div className="section-kicker">Đơn mua</div>
              <h2>Đơn hàng của tôi</h2>
            </div>
            <button className="text-link" onClick={() => navigate('/profile/orders')}>Xem lịch sử mua hàng <ChevronRight size={16} /></button>
          </div>

          <div className="order-tabs">
            {[
              { label: 'Tất cả đơn', count: orderStats.all, key: 'Tất cả', icon: Package },
              { label: 'Chờ xác nhận', count: orderStats.pending, key: 'Chờ xác nhận', icon: Wallet },
              { label: 'Chờ lấy hàng', count: 1, key: 'Chờ lấy hàng', icon: Package },
              { label: 'Đang giao', count: orderStats.shipping, key: 'Đang giao', icon: Truck },
              { label: 'Đã giao', count: orderStats.done, key: 'Đã giao', icon: BadgeCheck },
              { label: 'Đánh giá', count: 0, key: 'Đã giao', icon: Star },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = selectedTab === tab.key || (tab.label === 'Tất cả đơn' && selectedTab === 'Tất cả');
              return (
                <button key={tab.label} className={`order-tab ${active ? 'active' : ''}`} onClick={() => setSelectedTab(tab.key as ProfileOrderStatus | 'Tất cả')}>
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  <strong>{tab.count}</strong>
                </button>
              );
            })}
          </div>

          <div className="orders-list">
            {filteredOrders.map((order) => {
              const Icon = getOrderIcon(order.status);
              return (
                <article key={order.id} className="order-row">
                  <img src={order.image} alt={order.title} className="order-thumb" />
                  <div className="order-info">
                    <div className="order-name">{order.title}</div>
                    <div className="order-meta">Mã đơn: {order.id}</div>
                    <div className="order-meta">Ngày đặt: {order.date}</div>
                    <div className="order-status"><Icon size={14} /> {order.status}</div>
                  </div>
                  <div className="order-summary-side">
                    <div className="order-price">{formatMoney(order.total)}đ</div>
                    <button className="ghost-button">Xem chi tiết</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="profile-two-column">
          <section className="card-surface address-card" id="address-section">
            <div className="section-header">
              <div>
                <div className="section-kicker">Địa chỉ của tôi</div>
                <h2>Địa chỉ giao hàng</h2>
              </div>
              <button className="text-link" onClick={addAddress}>Xem tất cả <ChevronRight size={16} /></button>
            </div>

            {addresses.map((address) => (
              <div className="address-box" key={`${address.recipient}-${address.detail}`}>
                <div className="address-main">
                  <div className="address-label">
                    {address.label}
                    {address.isDefault && <span className="default-pill">Mặc định</span>}
                  </div>
                  <div className="address-name">{address.recipient}</div>
                  <div className="address-meta">{address.phone}</div>
                  <div className="address-meta">{address.detail}</div>
                </div>
                <button className="ghost-button">Sửa</button>
              </div>
            ))}

            <button className="add-address">+ Thêm địa chỉ mới</button>
          </section>

          <section className="card-surface favorites-card">
            <div className="section-header">
              <div>
                <div className="section-kicker">Sản phẩm yêu thích</div>
                <h2>Sản phẩm của bạn</h2>
              </div>
              <button className="text-link" onClick={() => navigate('/favorites')}>Xem tất cả <ChevronRight size={16} /></button>
            </div>

            <div className="favorites-grid">
              {favoriteProducts.map((item) => (
                <article className="favorite-card" key={item.id}>
                  <button className="favorite-heart"><Heart size={12} /></button>
                  <img src={item.image} alt={item.name} />
                  <div className="favorite-title">{item.name}</div>
                  <div className="favorite-price">{formatMoney(item.price)}đ</div>
                  <button className="cart-button"><Shirt size={14} /></button>
                </article>
              ))}
            </div>
          </section>
        </div>

        <section className="profile-benefits-row">
          <div className="benefit-chip"><Truck size={16} /> Miễn phí vận chuyển</div>
          <div className="benefit-chip"><Wallet size={16} /> Đổi trả dễ dàng</div>
          <div className="benefit-chip"><CreditCard size={16} /> Thanh toán đa dạng</div>
          <div className="benefit-chip"><Phone size={16} /> Hỗ trợ 24/7</div>
        </section>
      </main>
    </section>
  );
}

export default ProfilePage;
