/**
 * Order Context
 * Global state management for orders
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../services/api';
import type { Order, CreateOrderRequest, OrderStatus } from '../types';

interface OrderContextType {
  orders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  error: string | null;
  fetchOrders: (status?: OrderStatus) => Promise<void>;
  fetchOrderById: (orderId: string) => Promise<void>;
  createOrder: (orderData: CreateOrderRequest) => Promise<Order>;
  cancelOrder: (orderId: string) => Promise<void>;
  clearError: () => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};

interface OrderProviderProps {
  children: React.ReactNode;
}

export const OrderProvider: React.FC<OrderProviderProps> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (status?: OrderStatus) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.getOrders({ status, limit: 50 });
      setOrders(response.orders);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch orders');
      console.error('Error fetching orders:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchOrderById = useCallback(async (orderId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.getOrderById(orderId);
      setCurrentOrder(response.order);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch order');
      console.error('Error fetching order:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createOrder = useCallback(async (orderData: CreateOrderRequest): Promise<Order> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.createOrder(orderData);
      const newOrder = response.order;
      setCurrentOrder(newOrder);
      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to create order';
      setError(errorMessage);
      console.error('Error creating order:', err);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cancelOrder = useCallback(async (orderId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.cancelOrder(orderId);
      const cancelledOrder = response.order;
      
      // Update orders list
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? cancelledOrder : order))
      );
      
      // Update current order if it's the one being cancelled
      if (currentOrder?.id === orderId) {
        setCurrentOrder(cancelledOrder);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to cancel order');
      console.error('Error cancelling order:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [currentOrder]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: OrderContextType = {
    orders,
    currentOrder,
    isLoading,
    error,
    fetchOrders,
    fetchOrderById,
    createOrder,
    cancelOrder,
    clearError,
  };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
};

// Made with Bob