export type StallIndex = number;

export type PickupMode = 'now' | 'pre';

export type PaymentMethod = 'UPI' | 'Card' | 'Counter';

export type OrderStatus = 0 | 1 | 2 | 3; // 0: Received, 1: Preparing, 2: Ready, 3: Picked up

export type StudentScreen = 'menu' | 'checkout' | 'track' | 'orders';

export interface MenuItem {
  id: number;
  name: string;
  price: number;
  prepMinutes: number;
  isVeg: boolean;
  stallIndex: StallIndex;
  stock: number;
  outOfStock: boolean;
  description: string;
  imageUrl?: string;
  svgKey?: 'filter_coffee' | 'samosa' | 'lime_soda';
}

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  prepMinutes: number;
  isVeg: boolean;
  stallIndex: StallIndex;
  qty: number;
}

export interface Order {
  id: number;
  items: OrderItem[];
  total: number;
  slotIndex: number | null;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  ageSeconds: number;
  otp: string;
  prepMinutes: number;
  createdAt: number;
  customerName: string;
  isGroupOrder?: boolean;
  rating?: number;
}

export interface NotificationBanner {
  id: number;
  title: string;
  message: string;
}

export type SlotLoadLevel = 'low' | 'busy' | 'almost_full' | 'full';
