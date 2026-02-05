/**
 * Checkout Page
 * Multi-step checkout flow
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { InlineNotification } from '@carbon/react';
import { CheckoutProgressIndicator } from '../components/Checkout/ProgressIndicator';
import { ShippingForm } from '../components/Checkout/ShippingForm';
import { PaymentForm } from '../components/Checkout/PaymentForm';
import { OrderSummary } from '../components/Checkout/OrderSummary';
import { useCart } from '../contexts/CartContext';
import { useOrders } from '../contexts/OrderContext';
import type { ShippingAddress } from '../types';
import './CheckoutPage.scss';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();
  const { createOrder, error: orderError } = useOrders();

  const [currentStep, setCurrentStep] = useState(0);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect if cart is empty
  React.useEffect(() => {
    if (items.length === 0 && currentStep === 0) {
      navigate('/');
    }
  }, [items.length, currentStep, navigate]);

  const handleShippingSubmit = (address: ShippingAddress, saveAsDefault: boolean) => {
    setShippingAddress(address);
    setCurrentStep(1);
    setError(null);
  };

  const handlePaymentSubmit = (method: string, paymentDetails?: any) => {
    setPaymentMethod(method);
    setCurrentStep(2);
    setError(null);
  };

  const handleOrderConfirm = async () => {
    if (!shippingAddress) {
      setError('Shipping address is missing');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const orderData = {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
        shippingAddress,
        paymentMethod,
      };

      const order = await createOrder(orderData);
      
      // Clear cart after successful order
      clearCart();
      
      // Navigate to confirmation page
      navigate(`/order-confirmation/${order.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create order. Please try again.');
      setIsProcessing(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setError(null);
    }
  };

  return (
    <div className="checkout-page">
      <div className="checkout-page__container">
        <h1 className="checkout-page__title">Checkout</h1>

        <CheckoutProgressIndicator currentStep={currentStep} />

        {(error || orderError) && (
          <InlineNotification
            kind="error"
            title="Error"
            subtitle={error || orderError || 'An error occurred'}
            onCloseButtonClick={() => setError(null)}
            className="checkout-page__error"
          />
        )}

        <div className="checkout-page__content">
          {currentStep === 0 && (
            <ShippingForm
              onSubmit={handleShippingSubmit}
              initialData={shippingAddress || undefined}
            />
          )}

          {currentStep === 1 && (
            <PaymentForm onSubmit={handlePaymentSubmit} onBack={handleBack} />
          )}

          {currentStep === 2 && shippingAddress && (
            <OrderSummary
              shippingAddress={shippingAddress}
              paymentMethod={paymentMethod}
              onConfirm={handleOrderConfirm}
              onBack={handleBack}
              isProcessing={isProcessing}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// Made with Bob