/**
 * Order Details Page
 * Displays detailed information about a specific order
 */

import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Tag,
  Loading,
  Modal,
  ProgressIndicator as CarbonProgressIndicator,
  ProgressStep,
} from '@carbon/react';
import { ArrowLeft, Download, Renew, Close } from '@carbon/icons-react';
import { useOrders } from '../contexts/OrderContext';
import type { OrderStatus } from '../types';
import './OrderDetailsPage.scss';

const getStatusTagType = (status: OrderStatus): 'red' | 'green' | 'blue' | 'gray' | 'purple' => {
  switch (status) {
    case 'DELIVERED':
      return 'green';
    case 'SHIPPED':
      return 'blue';
    case 'PROCESSING':
    case 'PAID':
      return 'purple';
    case 'CANCELLED':
    case 'REFUNDED':
      return 'red';
    default:
      return 'gray';
  }
};

const getOrderProgress = (status: OrderStatus): number => {
  switch (status) {
    case 'PENDING':
    case 'PAID':
      return 0;
    case 'PROCESSING':
      return 1;
    case 'SHIPPED':
      return 2;
    case 'DELIVERED':
      return 3;
    default:
      return 0;
  }
};

export const OrderDetailsPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { currentOrder, fetchOrderById, cancelOrder, isLoading } = useOrders();
  const [showCancelModal, setShowCancelModal] = React.useState(false);
  const [isCancelling, setIsCancelling] = React.useState(false);

  useEffect(() => {
    if (orderId) {
      fetchOrderById(orderId);
    }
  }, [orderId, fetchOrderById]);

  const handleCancelOrder = async () => {
    if (!orderId) return;
    
    setIsCancelling(true);
    try {
      await cancelOrder(orderId);
      setShowCancelModal(false);
    } catch (error) {
      console.error('Failed to cancel order:', error);
    } finally {
      setIsCancelling(false);
    }
  };

  const handleDownloadInvoice = () => {
    // Placeholder for invoice download
    alert('Invoice download feature coming soon!');
  };

  if (isLoading) {
    return (
      <div className="order-details">
        <div className="order-details__loading">
          <Loading description="Loading order details..." withOverlay={false} />
        </div>
      </div>
    );
  }

  if (!currentOrder) {
    return (
      <div className="order-details">
        <div className="order-details__error">
          <h2>Order not found</h2>
          <Button onClick={() => navigate('/orders')}>Back to Orders</Button>
        </div>
      </div>
    );
  }

  const canCancel = ['PENDING', 'PAID'].includes(currentOrder.status);
  const progress = getOrderProgress(currentOrder.status);

  return (
    <div className="order-details">
      <div className="order-details__container">
        {/* Header */}
        <div className="order-details__header">
          <Button
            kind="ghost"
            renderIcon={ArrowLeft}
            onClick={() => navigate('/orders')}
            className="order-details__back"
          >
            Back to Orders
          </Button>
          <div className="order-details__header-info">
            <h1 className="order-details__title">
              Order #{currentOrder.id.slice(0, 8).toUpperCase()}
            </h1>
            <Tag type={getStatusTagType(currentOrder.status)} size="md">
              {currentOrder.status}
            </Tag>
          </div>
        </div>

        {/* Order Timeline */}
        {!['CANCELLED', 'REFUNDED'].includes(currentOrder.status) && (
          <div className="order-details__timeline">
            <h3>Order Status</h3>
            <CarbonProgressIndicator currentIndex={progress} spaceEqually>
              <ProgressStep
                label="Order Placed"
                description={new Date(currentOrder.createdAt).toLocaleDateString()}
                complete={progress >= 0}
              />
              <ProgressStep
                label="Processing"
                description="Preparing your order"
                complete={progress >= 1}
              />
              <ProgressStep
                label="Shipped"
                description={currentOrder.shippedAt ? new Date(currentOrder.shippedAt).toLocaleDateString() : 'Pending'}
                complete={progress >= 2}
              />
              <ProgressStep
                label="Delivered"
                description={currentOrder.deliveredAt ? new Date(currentOrder.deliveredAt).toLocaleDateString() : 'Pending'}
                complete={progress >= 3}
              />
            </CarbonProgressIndicator>
          </div>
        )}

        {/* Order Information */}
        <div className="order-details__content">
          <div className="order-details__section">
            <h3>Order Information</h3>
            <div className="order-details__info-grid">
              <div className="order-details__info-item">
                <span className="order-details__label">Order Date:</span>
                <span className="order-details__value">
                  {new Date(currentOrder.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className="order-details__info-item">
                <span className="order-details__label">Total Amount:</span>
                <span className="order-details__value order-details__value--total">
                  {currentOrder.currency} {Number(currentOrder.totalAmount).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="order-details__section">
            <h3>Shipping Address</h3>
            <div className="order-details__address">
              <p>{currentOrder.shippingStreet}</p>
              <p>
                {currentOrder.shippingPostalCode} {currentOrder.shippingCity}
              </p>
              <p>{currentOrder.shippingCountry}</p>
            </div>
          </div>

          {/* Order Items */}
          <div className="order-details__section">
            <h3>Order Items ({currentOrder.items.length})</h3>
            <div className="order-details__items">
              {currentOrder.items.map((item) => (
                <div key={item.id} className="order-details__item">
                  {item.product?.imageUrl && (
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="order-details__item-image"
                    />
                  )}
                  <div className="order-details__item-details">
                    <h4>{item.product?.name || 'Product'}</h4>
                    <p className="order-details__item-category">
                      {item.product?.category}
                    </p>
                    <p className="order-details__item-quantity">
                      Quantity: {item.quantity} × EUR {Number(item.unitPrice).toFixed(2)}
                    </p>
                  </div>
                  <div className="order-details__item-price">
                    EUR {Number(item.totalPrice).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="order-details__actions">
          <Button
            kind="secondary"
            renderIcon={Download}
            onClick={handleDownloadInvoice}
          >
            Download Invoice
          </Button>
          {canCancel && (
            <Button
              kind="danger"
              renderIcon={Close}
              onClick={() => setShowCancelModal(true)}
            >
              Cancel Order
            </Button>
          )}
        </div>

        {/* Cancel Confirmation Modal */}
        <Modal
          open={showCancelModal}
          onRequestClose={() => setShowCancelModal(false)}
          modalHeading="Cancel Order"
          primaryButtonText="Yes, Cancel Order"
          secondaryButtonText="No, Keep Order"
          onRequestSubmit={handleCancelOrder}
          danger
          primaryButtonDisabled={isCancelling}
        >
          <p>
            Are you sure you want to cancel this order? This action cannot be undone.
            Your payment will be refunded within 5-7 business days.
          </p>
        </Modal>
      </div>
    </div>
  );
};

// Made with Bob