export type UserRole = 'student' | 'faculty' | 'admin' | null;

export interface User {
  id: string;
  name: string;
  role: UserRole;
  balance?: number; // For Campus Card/Payroll
}

export type MenuCategory = 'Snacks' | 'Meals' | 'Beverages';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  imageUrl: string;
  isAvailable: boolean;
  popular?: boolean;
  isVeg?: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export type OrderStatus = 'placed' | 'preparing' | 'ready' | 'collected';

export interface Order {
  id: string;
  tokenNumber?: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  timestamp: Date;
  queuePosition?: number;
  estimatedWaitTime?: number; // in minutes
  priorityLane?: boolean;
  paymentMethod?: string;
  orderType?: 'dine_in' | 'takeaway';
}
