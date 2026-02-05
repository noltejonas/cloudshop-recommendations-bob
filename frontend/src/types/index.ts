/**
 * CloudShop Frontend Types
 */

export interface Rating {
  average: number;
  count: number;
}

export interface StockStatus {
  inStock: boolean;
  quantity: number;
  lowStockThreshold?: number;
}

export interface Recommendation {
  productId: string;
  productName: string;
  score: number;
  reason: string;
  price: number;
  currency: string;
  category: string;
  imageUrl: string | null;
  rating?: Rating;
  stock?: StockStatus;
  originalPrice?: number;
  discount?: number;
}

export interface RecommendationsResponse {
  userId: string;
  recommendations: Recommendation[];
  count: number;
  algorithm: 'collaborative-filtering' | 'trending';
}

export interface TrendingResponse {
  trending: Recommendation[];
  count: number;
  period: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  category: string;
  price: number;
  currency: string;
  stockQuantity: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ApiError {
  error: string;
  message?: string;
}

// Order Types
export type OrderStatus = 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';

export interface ShippingAddress {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: Product;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  totalAmount: number;
  currency: string;
  shippingStreet: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  createdAt: string;
  updatedAt: string;
  shippedAt?: string;
  deliveredAt?: string;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  promoCode?: string;
}

export interface OrdersResponse {
  success: boolean;
  orders: Order[];
  total: number;
  limit: number;
  offset: number;
}

export interface OrderResponse {
  success: boolean;
  order: Order;
}

// Made with Bob
