/**
 * Order Summary Component
 * Displays order review before final confirmation
 */

import React from 'react';
import { Button, Tag } from '@carbon/react';
import { ArrowLeft, Checkmark } from '@carbon/icons-react';
import { useCart } from '../../contexts/CartContext';
import type { ShippingAddress } from '../../types';
import './OrderSummary.scss';

interface OrderSummaryProps {
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  onConfirm: () => void;
  onBack: () => void;
  isProcessing?: boolean;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  shippingAddress,
  paymentMethod,
  onConfirm,
  onBack,
  isProcessing = false,
}) => {
  const { items, total } = useCart();

  const shippingCost = 5.99;
  const tax = total * 0.19; // 19% VAT
  const finalTotal = total + shippingCost + tax;

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'credit_card':
        return 'Credit Card';
      case 'paypal':
        return 'PayPal';
      case 'invoice':
        return 'Invoice';
      default:
        return method;
    }
  };

  return (
    <div className="order-summary">
      <h3 className="order-summary__title">Review Your Order</h3>

      {/* Order Items */}
      <div className="order-summary__section">
        <h4 className="order-summary__section-title">Order Items ({items.length})</h4>
        <div className="order-summary__items">
          {items.map((item) => (
            <div key={item.productId} className="order-summary__item">
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="order-summary__item-image"
                />
              )}
              <div className="order-summary__item-details">
                <h5 className="order-summary__item-name">{item.productName}</h5>
                <p className="order-summary__item-category">{item.category}</p>
                <p className="order-summary__item-quantity">Quantity: {item.quantity}</p>
              </div>
              <div className="order-summary__item-price">
                {item.currency} {(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Shipping Address */}
      <div className="order-summary__section">
        <h4 className="order-summary__section-title">Shipping Address</h4>
        <div className="order-summary__address">
          <p>{shippingAddress.street}</p>
          <p>
            {shippingAddress.postalCode} {shippingAddress.city}
          </p>
          <p>{shippingAddress.country}</p>
        </div>
      </div>

      {/* Payment Method */}
      <div className="order-summary__section">
        <h4 className="order-summary__section-title">Payment Method</h4>
        <div className="order-summary__payment">
          <Tag type="blue">{getPaymentMethodLabel(paymentMethod)}</Tag>
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="order-summary__section">
        <h4 className="order-summary__section-title">Price Summary</h4>
        <div className="order-summary__pricing">
          <div className="order-summary__price-row">
            <span>Subtotal</span>
            <span>EUR {total.toFixed(2)}</span>
          </div>
          <div className="order-summary__price-row">
            <span>Shipping</span>
            <span>EUR {shippingCost.toFixed(2)}</span>
          </div>
          <div className="order-summary__price-row">
            <span>Tax (19% VAT)</span>
            <span>EUR {tax.toFixed(2)}</span>
          </div>
          <div className="order-summary__price-row order-summary__price-row--total">
            <span>Total</span>
            <span>EUR {finalTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="order-summary__actions">
        <Button
          kind="secondary"
          renderIcon={ArrowLeft}
          onClick={onBack}
          disabled={isProcessing}
        >
          Back to Payment
        </Button>
        <Button
          kind="primary"
          renderIcon={Checkmark}
          onClick={onConfirm}
          disabled={isProcessing}
        >
          {isProcessing ? 'Processing...' : 'Place Order'}
        </Button>
      </div>
    </div>
  );
};

// Made with Bob