import { products } from './catalog';

export type ProfileOrderStatus = 'Chờ xác nhận' | 'Chờ lấy hàng' | 'Đang giao' | 'Đã giao';

export type ProfileOrder = {
  id: string;
  title: string;
  date: string;
  status: ProfileOrderStatus;
  total: number;
  image: string;
};

export type ProfileAddress = {
  label: string;
  recipient: string;
  phone: string;
  detail: string;
  isDefault?: boolean;
};

export type ProfileFavorite = {
  title: string;
  price: number;
  image: string;
};

export const defaultProfileOrders: ProfileOrder[] = [
  {
    id: 'SPH123456789',
    title: products[0].name,
    date: '12/05/2025',
    status: 'Đã giao',
    total: products[0].price,
    image: products[0].image,
  },
  {
    id: 'SPH123456788',
    title: products[3].name,
    date: '10/05/2025',
    status: 'Đang giao',
    total: products[3].price,
    image: products[3].image,
  },
  {
    id: 'SPH123456787',
    title: products[1].name,
    date: '08/05/2025',
    status: 'Chờ xác nhận',
    total: products[1].price,
    image: products[1].image,
  },
];

export const defaultProfileAddresses: ProfileAddress[] = [
  {
    label: 'Địa chỉ mặc định',
    recipient: 'Nguyễn Văn An',
    phone: '0901 234 567',
    detail: '12 Nguyễn Văn Linh, Đà Nẵng',
    isDefault: true,
  },
];

export const defaultProfileFavorites: ProfileFavorite[] = [
  {
    title: 'iPhone 15 128GB',
    price: 18990000,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Apple Watch Series 9',
    price: 8490000,
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Túi Tote Canvas Local Brand',
    price: 290000,
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
  },
];
