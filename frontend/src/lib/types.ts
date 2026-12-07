export type Role = 'admin' | 'customer';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string | null;
  productCount?: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image?: string | null;
  stock: number;
  isActive: boolean;
  category?: Category | null;
  createdAt: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: number;
  productName: string;
  productImage?: string | null;
  unitPrice: number;
  quantity: number;
  product?: Product | null;
}

export interface Order {
  id: number;
  user?: User | null;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  shippingName: string;
  phone: string;
  address: string;
  note?: string | null;
  createdAt: string;
}

export interface Stats {
  products: number;
  customers: number;
  orders: number;
  revenue: number;
  byStatus: { status: OrderStatus; count: number }[];
  lowStock: Product[];
  recent: Order[];
}
