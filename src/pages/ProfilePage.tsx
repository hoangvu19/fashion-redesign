import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  useNavigate
} from 'react-router-dom';

import {
  BadgeCheck,
  Bell,
  ChevronRight,
  CreditCard,
  Edit3,
  Heart,
  Home,
  MapPin,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  Shirt,
  Star,
  Trash2,
  Truck,
  User,
  Wallet
} from 'lucide-react';

import {
  ImageWithFallback
} from '../components/ImageWithFallback';

import {
  useAuth
} from '../contexts/AuthContext';

import {
  useFavorites
} from '../contexts/FavoritesContext';

import {
  ApiError
} from '../lib/apiClient';

import {
  createAddress,
  deleteAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
  type Address
} from '../lib/addressApi';

import {
  ProfileGender,
  ProfileOverview,
  ProfileRecentOrder,
  getProfile,
  updateProfile
} from '../lib/profileApi';

import '../styles/profile-api.css';

type DisplayOrderStatus =
  | 'Chờ xác nhận'
  | 'Chờ lấy hàng'
  | 'Đang giao'
  | 'Đã giao'
  | 'Đã hủy';

type SelectedOrderTab =
  | DisplayOrderStatus
  | 'Tất cả';

type ProfileEditForm = {
  fullName: string;
  phoneNumber: string;
  avatarUrl: string;
  gender: ProfileGender | '';
  birthdate: string;
};

type AddressEditForm = {
  recipientName: string;
  phoneNumber: string;
  addressDetail: string;
  city: string;
  isDefault: boolean;
};

const EMPTY_ADDRESS_FORM:
AddressEditForm = {
  recipientName: '',
  phoneNumber: '',
  addressDetail: '',
  city: '',
  isDefault: false
};

const ORDER_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600';

function formatMoney(
  value: number
): string {
  return new Intl.NumberFormat(
    'vi-VN'
  ).format(value);
}

function formatDate(
  value: string | null
): string {
  if (!value) {
    return 'Chưa cập nhật';
  }

  const parsed =
    new Date(value);

  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {
    return 'Chưa cập nhật';
  }

  return parsed.toLocaleDateString(
    'vi-VN'
  );
}

function normalizeOrderStatus(
  value: string | null
): DisplayOrderStatus {
  const normalized =
    String(value ?? '')
      .trim()
      .toUpperCase();

  const statusMap:
  Record<string, DisplayOrderStatus> = {
    PENDING:
      'Chờ xác nhận',

    WAITING_CONFIRMATION:
      'Chờ xác nhận',

    'CHỜ XÁC NHẬN':
      'Chờ xác nhận',

    CONFIRMED:
      'Chờ lấy hàng',

    PROCESSING:
      'Chờ lấy hàng',

    PACKING:
      'Chờ lấy hàng',

    WAITING_PICKUP:
      'Chờ lấy hàng',

    'CHỜ LẤY HÀNG':
      'Chờ lấy hàng',

    SHIPPING:
      'Đang giao',

    DELIVERING:
      'Đang giao',

    'ĐANG GIAO':
      'Đang giao',

    DELIVERED:
      'Đã giao',

    COMPLETED:
      'Đã giao',

    'ĐÃ GIAO':
      'Đã giao',

    CANCELLED:
      'Đã hủy',

    CANCELED:
      'Đã hủy',

    'ĐÃ HỦY':
      'Đã hủy'
  };

  return statusMap[normalized] ??
    'Chờ xác nhận';
}

function getOrderIcon(
  status: DisplayOrderStatus
) {
  switch (status) {
    case 'Chờ xác nhận':
      return Wallet;

    case 'Chờ lấy hàng':
      return Package;

    case 'Đang giao':
      return Truck;

    case 'Đã giao':
      return BadgeCheck;

    case 'Đã hủy':
      return Package;
  }
}

function createEditForm(
  profile: ProfileOverview
): ProfileEditForm {
  return {
    fullName:
      profile.fullName ?? '',

    phoneNumber:
      profile.phoneNumber ?? '',

    avatarUrl:
      profile.avatarUrl ?? '',

    gender:
      profile.gender ?? '',

    birthdate:
      profile.birthdate ?? ''
  };
}

function getErrorMessage(
  error: unknown
): string {
  if (
    error instanceof ApiError
  ) {
    return error.message;
  }

  return 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

export function ProfilePage() {
  const navigate =
    useNavigate();

  const {
    refreshSession,
    signOut
  } = useAuth();

  const {
    favoriteProducts
  } = useFavorites();

  const [
    profile,
    setProfile
  ] = useState<ProfileOverview | null>(
    null
  );

  const [
    form,
    setForm
  ] = useState<ProfileEditForm>({
    fullName: '',
    phoneNumber: '',
    avatarUrl: '',
    gender: '',
    birthdate: ''
  });

  const [
    editing,
    setEditing
  ] = useState(false);

  const [
    selectedTab,
    setSelectedTab
  ] = useState<SelectedOrderTab>(
    'Tất cả'
  );

  const [
    isLoading,
    setIsLoading
  ] = useState(true);

  const [
    isSaving,
    setIsSaving
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage
  ] = useState('');

  const [
    successMessage,
    setSuccessMessage
  ] = useState('');

  const [
    addressForm,
    setAddressForm
  ] = useState<AddressEditForm>(
    EMPTY_ADDRESS_FORM
  );

  const [
    editingAddressId,
    setEditingAddressId
  ] = useState<string | null>(
    null
  );

  const [
    addressFormOpen,
    setAddressFormOpen
  ] = useState(false);

  const [
    isAddressSaving,
    setIsAddressSaving
  ] = useState(false);

  const [
    addressActionId,
    setAddressActionId
  ] = useState<string | null>(
    null
  );

  const [
    addressError,
    setAddressError
  ] = useState('');

  const [
    addressSuccess,
    setAddressSuccess
  ] = useState('');

  const loadProfile =
    useCallback(
      async (): Promise<void> => {
        setIsLoading(true);
        setErrorMessage('');

        try {
          const result =
            await getProfile();

          setProfile(result);
          setForm(
            createEditForm(result)
          );
        }
        catch (error) {
          setErrorMessage(
            getErrorMessage(error)
          );
        }
        finally {
          setIsLoading(false);
        }
      },
      []
    );

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const ordersWithStatus =
    useMemo(
      () =>
        (profile?.recentOrders ?? [])
          .map((order) => ({
            ...order,

            displayStatus:
              normalizeOrderStatus(
                order.status
              )
          })),
      [
        profile?.recentOrders
      ]
    );

  const filteredOrders =
    useMemo(
      () =>
        selectedTab === 'Tất cả'
          ? ordersWithStatus
          : ordersWithStatus.filter(
              (order) =>
                order.displayStatus ===
                selectedTab
            ),
      [
        ordersWithStatus,
        selectedTab
      ]
    );

  const recentOrderStats =
    useMemo(
      () => ({
        all:
          ordersWithStatus.length,

        pending:
          ordersWithStatus.filter(
            (order) =>
              order.displayStatus ===
                'Chờ xác nhận' ||
              order.displayStatus ===
                'Chờ lấy hàng'
          ).length,

        waitingPickup:
          ordersWithStatus.filter(
            (order) =>
              order.displayStatus ===
              'Chờ lấy hàng'
          ).length,

        shipping:
          ordersWithStatus.filter(
            (order) =>
              order.displayStatus ===
              'Đang giao'
          ).length,

        completed:
          ordersWithStatus.filter(
            (order) =>
              order.displayStatus ===
              'Đã giao'
          ).length
      }),
      [
        ordersWithStatus
      ]
    );

  const sidebarItems = [
    {
      label:
        'Hồ sơ của tôi',

      icon:
        User,

      action:
        () => navigate('/profile'),

      active:
        true
    },

    {
      label:
        'Đơn hàng của tôi',

      icon:
        Package,

      action:
        () =>
          document
            .getElementById(
              'orders-section'
            )
            ?.scrollIntoView({
              behavior:
                'smooth',

              block:
                'start'
            })
    },

    {
      label:
        'Sản phẩm yêu thích',

      icon:
        Heart,

      action:
        () => navigate('/favorites')
    },

    {
      label:
        'Địa chỉ của tôi',

      icon:
        MapPin,

      action:
        () =>
          document
            .getElementById(
              'address-section'
            )
            ?.scrollIntoView({
              behavior:
                'smooth',

              block:
                'start'
            })
    },

    {
      label:
        'Voucher của tôi',

      icon:
        Wallet,

      action:
        () => navigate('/offers')
    },

    {
      label:
        'Thông báo',

      icon:
        Bell,

      action:
        () =>
          navigate('/notifications')
    },

    {
      label:
        'Cài đặt tài khoản',

      icon:
        ShieldCheck,

      action:
        () => openEditor()
    }
  ] as const;

  function openEditor(): void {
    if (!profile) {
      return;
    }

    setForm(
      createEditForm(profile)
    );

    setErrorMessage('');
    setSuccessMessage('');
    setEditing(true);
  }

  function cancelEditing(): void {
    if (profile) {
      setForm(
        createEditForm(profile)
      );
    }

    setErrorMessage('');
    setEditing(false);
  }

  function updateForm<
    Key extends keyof ProfileEditForm
  >(
    key: Key,
    value: ProfileEditForm[Key]
  ): void {
    setForm(
      (current) => ({
        ...current,
        [key]:
          value
      })
    );
  }

  async function saveProfile(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();

    if (
      !profile ||
      isSaving
    ) {
      return;
    }

    const fullName =
      form.fullName.trim();

    if (
      fullName.length < 2
    ) {
      setErrorMessage(
        'Họ tên phải có ít nhất 2 ký tự.'
      );

      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const updated =
        await updateProfile({
          fullName,

          phoneNumber:
            form.phoneNumber.trim() ||
            null,

          avatarUrl:
            form.avatarUrl.trim() ||
            null,

          gender:
            form.gender ||
            null,

          birthdate:
            form.birthdate ||
            null
        });

      setProfile(updated);
      setForm(
        createEditForm(updated)
      );

      await refreshSession();

      setEditing(false);

      setSuccessMessage(
        'Cập nhật hồ sơ thành công.'
      );
    }
    catch (error) {
      setErrorMessage(
        getErrorMessage(error)
      );
    }
    finally {
      setIsSaving(false);
    }
  }

  function applyAddresses(
    addresses: Address[]
  ): void {
    setProfile(
      current =>
        current
          ? {
              ...current,
              addresses
            }
          : current
    );
  }

  async function refreshAddresses():
  Promise<void> {
    const addresses =
      await getAddresses();

    applyAddresses(
      addresses
    );
  }

  function openCreateAddress():
  void {
    setEditingAddressId(null);
    setAddressForm({
      ...EMPTY_ADDRESS_FORM,
      isDefault:
        profile?.addresses.length ===
        0
    });
    setAddressError('');
    setAddressSuccess('');
    setAddressFormOpen(true);
  }

  function openEditAddress(
    address: Address
  ): void {
    setEditingAddressId(
      address.id
    );
    setAddressForm({
      recipientName:
        address.recipientName,
      phoneNumber:
        address.phoneNumber,
      addressDetail:
        address.addressDetail,
      city:
        address.city,
      isDefault:
        address.isDefault
    });
    setAddressError('');
    setAddressSuccess('');
    setAddressFormOpen(true);
  }

  function closeAddressForm():
  void {
    setAddressFormOpen(false);
    setEditingAddressId(null);
    setAddressForm(
      EMPTY_ADDRESS_FORM
    );
    setAddressError('');
  }

  function updateAddressForm<
    Key extends keyof AddressEditForm
  >(
    key: Key,
    value: AddressEditForm[Key]
  ): void {
    setAddressForm(
      current => ({
        ...current,
        [key]:
          value
      })
    );
  }

  async function saveAddress(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();

    if (isAddressSaving) {
      return;
    }

    setIsAddressSaving(true);
    setAddressError('');
    setAddressSuccess('');

    const input = {
      recipientName:
        addressForm
          .recipientName
          .trim(),
      phoneNumber:
        addressForm
          .phoneNumber
          .trim(),
      addressDetail:
        addressForm
          .addressDetail
          .trim(),
      city:
        addressForm.city.trim()
    };

    try {
      if (editingAddressId) {
        await updateAddress(
          editingAddressId,
          input
        );
      }
      else {
        await createAddress({
          ...input,
          isDefault:
            addressForm.isDefault
        });
      }

      await refreshAddresses();
      closeAddressForm();
      setAddressSuccess(
        editingAddressId
          ? 'Cập nhật địa chỉ thành công.'
          : 'Thêm địa chỉ thành công.'
      );
    }
    catch (requestError) {
      setAddressError(
        getErrorMessage(
          requestError
        )
      );
    }
    finally {
      setIsAddressSaving(false);
    }
  }

  async function makeDefaultAddress(
    addressId: string
  ): Promise<void> {
    if (addressActionId) {
      return;
    }

    setAddressActionId(
      addressId
    );
    setAddressError('');
    setAddressSuccess('');

    try {
      await setDefaultAddress(
        addressId
      );
      await refreshAddresses();
      setAddressSuccess(
        'Đã cập nhật địa chỉ mặc định.'
      );
    }
    catch (requestError) {
      setAddressError(
        getErrorMessage(
          requestError
        )
      );
    }
    finally {
      setAddressActionId(null);
    }
  }

  async function removeAddress(
    address: Address
  ): Promise<void> {
    if (
      addressActionId ||
      !window.confirm(
        `Xóa địa chỉ của ${address.recipientName}?`
      )
    ) {
      return;
    }

    setAddressActionId(
      address.id
    );
    setAddressError('');
    setAddressSuccess('');

    try {
      await deleteAddress(
        address.id
      );
      await refreshAddresses();
      setAddressSuccess(
        'Đã xóa địa chỉ.'
      );
    }
    catch (requestError) {
      setAddressError(
        getErrorMessage(
          requestError
        )
      );
    }
    finally {
      setAddressActionId(null);
    }
  }

  function logout(): void {
    signOut();
    navigate('/login');
  }

  if (isLoading) {
    return (
      <section className="page profile-shell">
        <main className="profile-main-column profile-api-full-width">
          <section className="card-surface profile-api-loading">
            <div className="profile-api-spinner" />
            <h2>Đang tải hồ sơ</h2>
            <p>
              Hệ thống đang đọc thông tin từ SQL Server.
            </p>
          </section>
        </main>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="page profile-shell">
        <main className="profile-main-column profile-api-full-width">
          <section className="card-surface profile-api-error-state">
            <ShieldCheck size={32} />

            <h2>
              Không thể tải hồ sơ
            </h2>

            <p>
              {errorMessage}
            </p>

            <button
              type="button"
              className="primary-button"
              onClick={() =>
                void loadProfile()
              }
            >
              Thử lại
            </button>
          </section>
        </main>
      </section>
    );
  }

  const joinedAt =
    formatDate(
      profile.joinedAt
    );

  const displayedCity =
    profile.city ||
    'Chưa cập nhật địa chỉ';

  return (
    <section className="page profile-shell">
      <aside className="profile-sidebar card-surface">
        <div className="sidebar-title">
          Hồ sơ của tôi
        </div>

        <nav className="sidebar-nav">
          {sidebarItems.map(
            (item) => {
              const Icon =
                item.icon;

              return (
                <button
                  key={item.label}
                  type="button"
                  className={[
                    'sidebar-nav-item',
                    'active' in item &&
                    item.active
                      ? 'active'
                      : ''
                  ].join(' ')}
                  onClick={
                    item.action
                  }
                >
                  <Icon size={16} />

                  {item.label}
                </button>
              );
            }
          )}

          <button
            type="button"
            className="sidebar-nav-item danger"
            onClick={logout}
          >
            <Home size={16} />
            Đăng xuất
          </button>
        </nav>

        <div className="sidebar-promo">
          <div className="sidebar-promo-title">
            Ưu đãi riêng cho bạn
          </div>

          <p>
            Khám phá voucher và deal phù hợp với tài khoản của bạn.
          </p>

          <button
            type="button"
            className="promo-button"
            onClick={() =>
              navigate('/offers')
            }
          >
            Xem ngay
          </button>

          <div className="promo-gift">
            🎁
          </div>
        </div>
      </aside>

      <main className="profile-main-column">
        {successMessage && (
          <div
            className="profile-api-feedback success"
            role="status"
          >
            <BadgeCheck size={18} />
            {successMessage}
          </div>
        )}

        {!editing &&
          errorMessage && (
            <div
              className="profile-api-feedback error"
              role="alert"
            >
              <ShieldCheck size={18} />
              {errorMessage}
            </div>
          )}

        <section className="card-surface profile-summary-card">
          <div className="profile-summary-left">
            <div className="profile-avatar-large">
              {profile.avatarUrl ? (
                <ImageWithFallback
                  src={
                    profile.avatarUrl
                  }
                  fallbackSrc={
                    ORDER_FALLBACK_IMAGE
                  }
                  alt={`Ảnh đại diện ${profile.fullName}`}
                />
              ) : (
                <User size={34} />
              )}
            </div>

            <div className="profile-summary-copy">
              <div className="profile-name-row">
                <h1>
                  {profile.fullName}
                </h1>

                <span className="member-badge">
                  Thành viên{' '}
                  {
                    profile
                      .membership
                      .tierName
                  }
                </span>

                <button
                  type="button"
                  className="edit-link"
                  onClick={
                    editing
                      ? cancelEditing
                      : openEditor
                  }
                >
                  <Edit3 size={14} />

                  {editing
                    ? 'Đóng'
                    : 'Chỉnh sửa'}
                </button>
              </div>

              <div className="profile-subline">
                {profile.email}
              </div>

              <div className="profile-subline subtle">
                {profile.phoneNumber ||
                  'Chưa cập nhật số điện thoại'}
                {' • '}
                Tham gia từ {joinedAt}
              </div>

              <div className="profile-intro">
                Mua sắm nhanh hơn, theo dõi đơn dễ hơn và quản lý thông tin cá nhân tại một nơi.
              </div>

              <div className="profile-tags">
                <span>
                  <MapPin size={14} />
                  {displayedCity}
                </span>

                <span>
                  <Phone size={14} />
                  {profile.phoneNumber ||
                    'Chưa cập nhật'}
                </span>

                <span>
                  <BadgeCheck size={14} />
                  Đã xác minh
                </span>

                <span>
                  <Star size={14} />
                  {
                    profile
                      .membership
                      .currentPoints
                  } điểm
                </span>
              </div>
            </div>
          </div>

          <div className="profile-summary-stats">
            <div className="summary-stat">
              <div className="summary-stat-label">
                Đơn hàng
              </div>

              <div className="summary-stat-value">
                {
                  profile
                    .stats
                    .orderCount
                }
              </div>
            </div>

            <div className="summary-stat accent">
              <div className="summary-stat-label">
                Đã chi tiêu
              </div>

              <div className="summary-stat-value highlight">
                {formatMoney(
                  profile
                    .stats
                    .totalSpent
                )}
                đ
              </div>
            </div>

            <div className="summary-stat">
              <div className="summary-stat-label">
                Voucher
              </div>

              <div className="summary-stat-value">
                {
                  profile
                    .stats
                    .voucherCount
                }
              </div>
            </div>
          </div>
        </section>

        {editing && (
          <section className="card-surface profile-edit-card">
            <div className="section-header">
              <div>
                <div className="section-kicker">
                  Thông tin cá nhân
                </div>

                <h2>
                  Cập nhật hồ sơ
                </h2>
              </div>

              <ShieldCheck size={18} />
            </div>

            <form
              onSubmit={saveProfile}
            >
              {errorMessage && (
                <div
                  className="profile-api-feedback error"
                  role="alert"
                >
                  <ShieldCheck size={18} />
                  {errorMessage}
                </div>
              )}

              <div className="edit-grid">
                <label>
                  <span>
                    Họ và tên
                  </span>

                  <input
                    value={
                      form.fullName
                    }
                    onChange={(event) =>
                      updateForm(
                        'fullName',
                        event.target.value
                      )
                    }
                    disabled={isSaving}
                    required
                    minLength={2}
                    maxLength={255}
                    autoComplete="name"
                  />
                </label>

                <label>
                  <span>
                    Email
                  </span>

                  <input
                    value={
                      profile.email
                    }
                    disabled
                    readOnly
                    className="profile-readonly-input"
                    title="Email cần quy trình OTP riêng để thay đổi."
                  />
                </label>

                <label>
                  <span>
                    Số điện thoại
                  </span>

                  <input
                    value={
                      form.phoneNumber
                    }
                    onChange={(event) =>
                      updateForm(
                        'phoneNumber',
                        event.target.value
                      )
                    }
                    disabled={isSaving}
                    maxLength={20}
                    autoComplete="tel"
                    placeholder="Ví dụ: 0939601187"
                  />
                </label>

                <label>
                  <span>
                    Ngày sinh
                  </span>

                  <input
                    type="date"
                    value={
                      form.birthdate
                    }
                    onChange={(event) =>
                      updateForm(
                        'birthdate',
                        event.target.value
                      )
                    }
                    disabled={isSaving}
                    min="1900-01-01"
                    max={
                      new Date()
                        .toISOString()
                        .slice(0, 10)
                    }
                  />
                </label>

                <label>
                  <span>
                    Giới tính
                  </span>

                  <select
                    value={
                      form.gender
                    }
                    onChange={(event) =>
                      updateForm(
                        'gender',
                        event.target.value as
                          ProfileGender |
                          ''
                      )
                    }
                    disabled={isSaving}
                  >
                    <option value="">
                      Chưa cập nhật
                    </option>

                    <option value="MALE">
                      Nam
                    </option>

                    <option value="FEMALE">
                      Nữ
                    </option>

                    <option value="OTHER">
                      Khác
                    </option>
                  </select>
                </label>

                <label>
                  <span>
                    URL ảnh đại diện
                  </span>

                  <input
                    type="url"
                    value={
                      form.avatarUrl
                    }
                    onChange={(event) =>
                      updateForm(
                        'avatarUrl',
                        event.target.value
                      )
                    }
                    disabled={isSaving}
                    maxLength={500}
                    placeholder="https://..."
                  />
                </label>
              </div>

              <p className="profile-form-note">
                Email và địa chỉ giao hàng được quản lý bằng nghiệp vụ riêng để bảo đảm xác minh và an toàn dữ liệu.
              </p>

              <div className="edit-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={
                    cancelEditing
                  }
                  disabled={isSaving}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={isSaving}
                >
                  {isSaving
                    ? 'Đang lưu...'
                    : 'Lưu thông tin'}
                </button>
              </div>
            </form>
          </section>
        )}

        <section
          className="card-surface orders-card"
          id="orders-section"
        >
          <div className="section-header">
            <div>
              <div className="section-kicker">
                Đơn mua
              </div>

              <h2>
                Đơn hàng gần đây
              </h2>
            </div>

            <button
              type="button"
              className="text-link"
              onClick={() =>
                navigate(
                  '/profile/orders'
                )
              }
            >
              Xem lịch sử mua hàng
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="order-tabs">
            {[
              {
                label:
                  'Tất cả đơn',

                count:
                  recentOrderStats.all,

                key:
                  'Tất cả',

                icon:
                  Package
              },

              {
                label:
                  'Chờ xác nhận',

                count:
                  recentOrderStats.pending,

                key:
                  'Chờ xác nhận',

                icon:
                  Wallet
              },

              {
                label:
                  'Chờ lấy hàng',

                count:
                  recentOrderStats.waitingPickup,

                key:
                  'Chờ lấy hàng',

                icon:
                  Package
              },

              {
                label:
                  'Đang giao',

                count:
                  recentOrderStats.shipping,

                key:
                  'Đang giao',

                icon:
                  Truck
              },

              {
                label:
                  'Đã giao',

                count:
                  recentOrderStats.completed,

                key:
                  'Đã giao',

                icon:
                  BadgeCheck
              }
            ].map((tab) => {
              const Icon =
                tab.icon;

              const active =
                selectedTab ===
                tab.key;

              return (
                <button
                  key={tab.label}
                  type="button"
                  className={[
                    'order-tab',
                    active
                      ? 'active'
                      : ''
                  ].join(' ')}
                  onClick={() =>
                    setSelectedTab(
                      tab.key as
                        SelectedOrderTab
                    )
                  }
                >
                  <Icon size={14} />

                  <span>
                    {tab.label}
                  </span>

                  <strong>
                    {tab.count}
                  </strong>
                </button>
              );
            })}
          </div>

          <div className="orders-list">
            {filteredOrders.length === 0 ? (
              <div className="profile-api-empty-state">
                <Package size={28} />

                <h3>
                  Chưa có đơn hàng
                </h3>

                <p>
                  Đơn hàng gần đây sẽ xuất hiện tại đây.
                </p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() =>
                    navigate('/catalog')
                  }
                >
                  Khám phá sản phẩm
                </button>
              </div>
            ) : (
              filteredOrders.map(
                (
                  order:
                  ProfileRecentOrder & {
                    displayStatus:
                      DisplayOrderStatus;
                  }
                ) => {
                  const Icon =
                    getOrderIcon(
                      order.displayStatus
                    );

                  return (
                    <article
                      key={order.id}
                      className="order-row"
                    >
                      <ImageWithFallback
                        src={
                          order.imageUrl ||
                          ORDER_FALLBACK_IMAGE
                        }
                        fallbackSrc={
                          ORDER_FALLBACK_IMAGE
                        }
                        alt={order.title}
                        className="order-thumb"
                      />

                      <div className="order-info">
                        <div className="order-name">
                          {order.title}
                        </div>

                        <div className="order-meta">
                          Mã đơn: {order.id}
                        </div>

                        <div className="order-meta">
                          Ngày đặt:{' '}
                          {formatDate(
                            order.createdAt
                          )}
                        </div>

                        <div className="order-status">
                          <Icon size={14} />
                          {
                            order.displayStatus
                          }
                        </div>
                      </div>

                      <div className="order-summary-side">
                        <div className="order-price">
                          {formatMoney(
                            order.total
                          )}
                          đ
                        </div>

                        <button
                          type="button"
                          className="ghost-button"
                          onClick={() =>
                            navigate(
                              `/profile/orders/${order.id}`
                            )
                          }
                        >
                          Xem chi tiết
                        </button>
                      </div>
                    </article>
                  );
                }
              )
            )}
          </div>
        </section>

        <div className="profile-two-column">
          <section
            className="card-surface address-card"
            id="address-section"
          >
            <div className="section-header">
              <div>
                <div className="section-kicker">
                  Địa chỉ của tôi
                </div>
              </div>

              <span className="profile-api-count">
                {
                  profile
                    .addresses
                    .length
                } địa chỉ
              </span>
            </div>

            {addressError && (
              <div
                className="profile-api-feedback error"
                role="alert"
              >
                <ShieldCheck size={18} />
                {addressError}
              </div>
            )}

            {addressSuccess && (
              <div
                className="profile-api-feedback success"
                role="status"
              >
                <BadgeCheck size={18} />
                {addressSuccess}
              </div>
            )}

            {addressFormOpen && (
              <form
                className="address-form"
                onSubmit={saveAddress}
              >
                <h3>
                  {editingAddressId
                    ? 'Cập nhật địa chỉ'
                    : 'Thêm địa chỉ mới'}
                </h3>

                <div className="address-form-grid">
                  <label>
                    <span>
                      Tên người nhận
                    </span>

                    <input
                      value={
                        addressForm
                          .recipientName
                      }
                      onChange={(event) =>
                        updateAddressForm(
                          'recipientName',
                          event.target.value
                        )
                      }
                      minLength={2}
                      maxLength={255}
                      autoComplete="name"
                      disabled={isAddressSaving}
                      required
                    />
                  </label>

                  <label>
                    <span>
                      Số điện thoại
                    </span>

                    <input
                      value={
                        addressForm
                          .phoneNumber
                      }
                      onChange={(event) =>
                        updateAddressForm(
                          'phoneNumber',
                          event.target.value
                        )
                      }
                      maxLength={20}
                      autoComplete="tel"
                      disabled={isAddressSaving}
                      required
                    />
                  </label>

                  <label className="address-form-wide">
                    <span>
                      Địa chỉ chi tiết
                    </span>

                    <input
                      value={
                        addressForm
                          .addressDetail
                      }
                      onChange={(event) =>
                        updateAddressForm(
                          'addressDetail',
                          event.target.value
                        )
                      }
                      minLength={5}
                      maxLength={1000}
                      autoComplete="street-address"
                      disabled={isAddressSaving}
                      required
                    />
                  </label>

                  <label className="address-form-wide">
                    <span>
                      Tỉnh hoặc thành phố
                    </span>

                    <input
                      value={
                        addressForm.city
                      }
                      onChange={(event) =>
                        updateAddressForm(
                          'city',
                          event.target.value
                        )
                      }
                      minLength={2}
                      maxLength={100}
                      autoComplete="address-level1"
                      disabled={isAddressSaving}
                      required
                    />
                  </label>

                  {!editingAddressId && (
                    <label className="address-default-option address-form-wide">
                      <input
                        type="checkbox"
                        checked={
                          addressForm
                            .isDefault
                        }
                        onChange={(event) =>
                          updateAddressForm(
                            'isDefault',
                            event.target
                              .checked
                          )
                        }
                        disabled={isAddressSaving}
                      />

                      Đặt làm địa chỉ mặc định
                    </label>
                  )}
                </div>

                <div className="address-form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={
                      closeAddressForm
                    }
                    disabled={isAddressSaving}
                  >
                    Hủy
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={isAddressSaving}
                  >
                    {isAddressSaving
                      ? 'Đang lưu...'
                      : 'Lưu địa chỉ'}
                  </button>
                </div>
              </form>
            )}

            {profile.addresses.length === 0 ? (
              <div className="profile-api-empty-state compact">
                <MapPin size={26} />

                <h3>
                  Chưa có địa chỉ
                </h3>

                <p>
                  Thêm địa chỉ giao hàng để có thể tiến hành thanh toán.
                </p>
              </div>
            ) : (
              profile.addresses.map(
                (address) => (
                  <div
                    className="address-box"
                    key={address.id}
                  >
                    <div className="address-main">
                      <div className="address-label">
                        {address.isDefault
                          ? 'Địa chỉ mặc định'
                          : 'Địa chỉ giao hàng'}

                        {address.isDefault && (
                          <span className="default-pill">
                            Mặc định
                          </span>
                        )}
                      </div>

                      <div className="address-name">
                        {
                          address
                            .recipientName
                        }
                      </div>

                      <div className="address-meta">
                        {
                          address
                            .phoneNumber
                        }
                      </div>

                      <div className="address-meta">
                        {
                          address
                            .addressDetail
                        }
                        {address.city
                          ? `, ${address.city}`
                          : ''}
                      </div>

                      <div className="address-actions">
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() =>
                            openEditAddress(
                              address
                            )
                          }
                          disabled={
                            Boolean(
                              addressActionId
                            )
                          }
                        >
                          <Edit3 size={14} />
                          Sửa
                        </button>

                        {!address.isDefault && (
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() =>
                              void makeDefaultAddress(
                                address.id
                              )
                            }
                            disabled={
                              Boolean(
                                addressActionId
                              )
                            }
                          >
                            <MapPin size={14} />
                            Đặt mặc định
                          </button>
                        )}

                        <button
                          type="button"
                          className="secondary-button address-delete-button"
                          onClick={() =>
                            void removeAddress(
                              address
                            )
                          }
                          disabled={
                            Boolean(
                              addressActionId
                            )
                          }
                        >
                          <Trash2 size={14} />
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )
            )}

            <button
              type="button"
              className="add-address"
              onClick={
                openCreateAddress
              }
              disabled={
                addressFormOpen ||
                isAddressSaving
              }
            >
              <Plus size={15} />
              Thêm địa chỉ mới
            </button>
          </section>

          <section className="card-surface favorites-card">
            <div className="section-header">
              <div>
                <div className="section-kicker">
                  Sản phẩm yêu thích
                </div>
              </div>

              <button
                type="button"
                className="text-link"
                onClick={() =>
                  navigate('/favorites')
                }
              >
                Xem tất cả
                <ChevronRight size={16} />
              </button>
            </div>

            {favoriteProducts.length === 0 ? (
              <div className="profile-api-empty-state compact">
                <Heart size={26} />

                <h3>
                  Chưa có sản phẩm yêu thích
                </h3>

                <p>
                  Nhấn biểu tượng trái tim tại Catalog để lưu sản phẩm.
                </p>
              </div>
            ) : (
              <div className="favorites-grid">
                {favoriteProducts.map(
                  (item) => (
                    <article
                      className="favorite-card"
                      key={item.id}
                    >
                      <button
                        type="button"
                        className="favorite-heart"
                        aria-label={`Sản phẩm yêu thích ${item.name}`}
                      >
                        <Heart size={12} />
                      </button>

                      <ImageWithFallback
                        src={item.image}
                        fallbackSrc={
                          ORDER_FALLBACK_IMAGE
                        }
                        alt={item.name}
                      />

                      <div className="favorite-title">
                        {item.name}
                      </div>

                      <div className="favorite-price">
                        {formatMoney(
                          item.price
                        )}
                        đ
                      </div>

                      <button
                        type="button"
                        className="cart-button"
                        onClick={() =>
                          navigate(
                            `/product/${item.id}`
                          )
                        }
                      >
                        <Shirt size={14} />
                      </button>
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        </div>

        <section className="profile-benefits-row">
          <div className="benefit-chip">
            <Truck size={16} />
            Miễn phí vận chuyển
          </div>

          <div className="benefit-chip">
            <Wallet size={16} />
            Đổi trả dễ dàng
          </div>

          <div className="benefit-chip">
            <CreditCard size={16} />
            Thanh toán đa dạng
          </div>

          <div className="benefit-chip">
            <Phone size={16} />
            Hỗ trợ 24/7
          </div>
        </section>
      </main>
    </section>
  );
}

export default ProfilePage;
