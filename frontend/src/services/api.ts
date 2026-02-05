/**
 * API Service
 * 
 * Handles all API calls to the CloudShop backend
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  RecommendationsResponse,
  TrendingResponse,
  AuthResponse,
  LoginRequest,
  ApiError,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class ApiService {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load token from localStorage
    this.token = localStorage.getItem('auth_token');
    if (this.token) {
      this.setAuthToken(this.token);
    }

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        if (error.response?.status === 401) {
          // Unauthorized - clear token
          this.clearAuth();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Set authentication token
   */
  setAuthToken(token: string): void {
    this.token = token;
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('auth_token', token);
  }

  /**
   * Clear authentication
   */
  clearAuth(): void {
    this.token = null;
    delete this.client.defaults.headers.common['Authorization'];
    localStorage.removeItem('auth_token');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.token !== null;
  }

  // ============================================================================
  // AUTH ENDPOINTS
  // ============================================================================

  /**
   * Login user
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/api/auth/login', credentials);
    this.setAuthToken(response.data.token);
    return response.data;
  }

  /**
   * Logout user
   */
  logout(): void {
    this.clearAuth();
  }

  // ============================================================================
  // RECOMMENDATIONS ENDPOINTS
  // ============================================================================

  /**
   * Get personalized recommendations for authenticated user
   */
  async getRecommendations(limit: number = 5): Promise<RecommendationsResponse> {
    const response = await this.client.get<RecommendationsResponse>(
      `/api/recommendations?limit=${limit}`
    );
    return response.data;
  }

  /**
   * Get trending products (public endpoint)
   */
  async getTrendingProducts(limit: number = 5): Promise<TrendingResponse> {
    const response = await this.client.get<TrendingResponse>(
      `/api/recommendations/trending?limit=${limit}`
    );
    return response.data;
  }

  /**
   * Get similarity score between two products
   */
  async getProductSimilarity(productId1: string, productId2: string): Promise<{
    productId1: string;
    productId2: string;
    similarityScore: number;
    description: string;
  }> {
    const response = await this.client.get(
      `/api/recommendations/similarity/${productId1}/${productId2}`
    );
    return response.data;
  }

  // ============================================================================
  // ORDER ENDPOINTS
  // ============================================================================

  /**
   * Create a new order
   */
  async createOrder(orderData: any): Promise<any> {
    const response = await this.client.post('/api/orders', orderData);
    return response.data;
  }

  /**
   * Get all orders for authenticated user
   */
  async getOrders(params?: {
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<any> {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());

    const response = await this.client.get(`/api/orders?${queryParams.toString()}`);
    return response.data;
  }

  /**
   * Get a specific order by ID
   */
  async getOrderById(orderId: string): Promise<any> {
    const response = await this.client.get(`/api/orders/${orderId}`);
    return response.data;
  }

  /**
   * Cancel an order
   */
  async cancelOrder(orderId: string): Promise<any> {
    const response = await this.client.post(`/api/orders/${orderId}/cancel`);
    return response.data;
  }
}

// Export singleton instance
export const api = new ApiService();
export default api;

// Made with Bob
