export interface Store {
  id: string;
  name: string;
  description?: string;
  phone?: string;
  logo_url?: string;
  created_at?: string;
}

export interface StoreManager {
  id: string;
  username: string;
  password?: string;
  store_id: string;
  stores?: Store;
}

export interface Session {
  manager: StoreManager;
  store: Store;
}

export interface Product {
  id: string;
  store_id: string;
  name: string;
  price: number;
  category?: string;
  description?: string;
  image_url?: string;
  available?: boolean;
  sizes?: string[];
  colors?: string[];
  created_date?: string;
}

export interface OrderItem {
  product_id?: string;
  product_name?: string;
  quantity: number;
  price?: number;
  size?: string;
  color?: string;
}

export interface StoreOrder {
  id: string;
  store_id: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  delivery_type: 'current' | 'scheduled' | 'pickup' | string;
  store_items: OrderItem[];
  store_total: number;
  status: 'pending' | 'confirmed' | 'delivering' | 'delivered' | 'cancelled' | string;
  created_date: string;
}

export interface Banner {
  id: string;
  store_id: string;
  image_url: string;
  title?: string;
  link?: string;
  sort_order: number;
  active: boolean;
  created_at?: string;
}

export type ActiveTab = 'dashboard' | 'products' | 'orders' | 'banners' | 'settings';
