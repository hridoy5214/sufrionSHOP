export type Category = 'Vegetables' | 'Fruits' | 'Ghee' | 'Meat' | 'Bakery' | 'Snacks' | 'Beverages' | 'Oil' | 'Rice' | 'Nuts' | 'Seeds' | 'Honey' | 'Sundarban Honey' | 'Black Seed Honey' | 'Lichu Flower Honey' | 'Sidr Honey' | 'Honeycomb' | 'Spices';

export interface Review {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  nameBn: string;
  description: string;
  descriptionBn: string;
  price: number;
  discountPercentage?: number; // New field for discount
  category: Category;
  image: string;
  images?: string[];
  video?: string;
  unit: string;
  unitBn: string;
  reviews: Review[];
  isStockOut?: boolean;
  isBestSelling?: boolean;
  isOffer?: boolean;
  createdAt?: any;
}

export interface CategoryItem {
  id: string;
  name: string;
  nameBn: string;
  image: string;
  category: string;
  parentId?: string;
  createdAt?: any;
}

export type UserRole = 'admin' | 'user';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
  photoURL?: string;
  isBlocked?: boolean;
  createdAt?: any;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  phone: string;
  address: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  trackingNumber?: string;
  createdAt: any;
  notes?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minPurchase?: number;
  expiryDate: string;
  isActive: boolean;
}

export interface Transaction {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: any;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Blog {
  id: string;
  title: string;
  titleBn: string;
  videoUrl: string;
  createdAt: any;
}

export interface SiteSettings {
  topOffer: string;
  topOfferBn: string;
  telegramBotToken?: string;
  telegramChatId?: string;
}

export type AppState = 'home' | 'checkout' | 'confirmation' | 'admin';
