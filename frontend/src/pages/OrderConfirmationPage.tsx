/**
 * Order Confirmation Page
 * Displays order success message and details
 */

import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Loading } from '@carbon/react';
import { Checkmark, ShoppingCart, Receipt } from '@carbon/icons-react';
import { useOrders } from '../contexts/OrderContext';
import './OrderConfirmationPage.scss';

export const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { currentOrder, fetchOrderById, isLoading } = useOrders();

  useEffect(() => {
    if (orderId) {
      fetchOrderById(orderId);
    }
  }, [orderId, fetchOrderById]);

  if (isLoading) {
    return (
      <div className="order-confirmation">
        <div className="order-confirmation__loading">
          <Loading description="Loading order details..." withOverlay={false} />
        </div>
      </div>
    );
  }

  if (!currentOrder) {
    return (
      <div className="order-confirmation">
        <div className="order-confirmation__error">
          <h2>Order not found</h2>
          <Button onClick={() => navigate('/')}>Return to Shop</Button>
        </div>
      </div>
    );
  }

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

  return (
    <div className="order-confirmation">
      <div className="order-confirmation__container">
        {/* Success Animation */}
        <div className="order-confirmation__success">
          <div className="order-confirmation__checkmark">
            <Checkmark size={48} />
          </div>
          <h1 className="order-confirmation__title">Order Confirmed!</h1>
          <p className="order-confirmation__subtitle">
            Thank you for your purchase. Your order has been successfully placed.
          </p>
        </div>

        {/* Order Details */}
        <div className="order-confirmation__details">
          <div className="order-confirmation__info-card">
            <h3>Order Information</h3>
            <div className="order-confirmation__info-row">
              <span className="order-confirmation__label">Order Number:</span>
              <span className="order-confirmation__value">{currentOrder.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <div className="order-confirmation__info-row">
              <span className="order-confirmation__label">Order Date:</span>
              <span className="order-confirmation__value">
                {new Date(currentOrder.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <div className="order-confirmation__info-row">
              <span className="order-confirmation__label">Estimated Delivery:</span>
              <span className="order-confirmation__value">
                {estimatedDelivery.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <div className="order-confirmation__info-row">
              <span className="order-confirmation__label">Total Amount:</span>
              <span className="order-confirmation__value order-confirmation__value--total">
                {currentOrder.currency} {Number(currentOrder.totalAmount).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="order-confirmation__info-card">
            <h3>Shipping Address</h3>
            <div className="order-confirmation__address">
              <p>{currentOrder.shippingStreet}</p>
              <p>
                {currentOrder.shippingPostalCode} {currentOrder.shippingCity}
              </p>
              <p>{currentOrder.shippingCountry}</p>
            </div>
          </div>

          {/* Order Items */}
          <div className="order-confirmation__info-card">
            <h3>Order Items ({currentOrder.items.length})</h3>
            <div className="order-confirmation__items">
              {currentOrder.items.map((item) => (
                <div key={item.id} className="order-confirmation__item">
                  {item.product?.imageUrl && (
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="order-confirmation__item-image"
                    />
                  )}
                  <div className="order-confirmation__item-details">
                    <h4>{item.product?.name || 'Product'}</h4>
                    <p>Quantity: {item.quantity}</p>
                  </div>
                  <div className="order-confirmation__item-price">
                    EUR {Number(item.totalPrice).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Email Confirmation Notice */}
        <div className="order-confirmation__notice">
          <p>
            📧 A confirmation email has been sent to your registered email address with your
            order details and tracking information.
          </p>
        </div>

        {/* Actions */}
        <div className="order-confirmation__actions">
          <Button
            kind="secondary"
            renderIcon={Receipt}
            onClick={() => navigate(`/orders/${currentOrder.id}`)}
          >
            View Order Details
          </Button>
          <Button
            kind="primary"
            renderIcon={ShoppingCart}
            onClick={() => navigate('/')}
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  );
};

// Made with Bob