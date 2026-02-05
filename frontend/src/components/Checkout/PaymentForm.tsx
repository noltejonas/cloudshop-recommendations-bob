/**
 * Payment Form Component
 * Collects payment method information
 */

import React, { useState } from 'react';
import {
  Form,
  TextInput,
  RadioButtonGroup,
  RadioButton,
  Button,
} from '@carbon/react';
import { ArrowRight, ArrowLeft } from '@carbon/icons-react';
import './PaymentForm.scss';

interface PaymentFormProps {
  onSubmit: (paymentMethod: string, paymentDetails?: any) => void;
  onBack: () => void;
}

export const PaymentForm: React.FC<PaymentFormProps> = ({ onSubmit, onBack }) => {
  const [paymentMethod, setPaymentMethod] = useState<string>('credit_card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(' ') : cleaned;
  };

  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
  };

  const handleCardNumberChange = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    if (cleaned.length <= 16 && /^\d*$/.test(cleaned)) {
      setCardNumber(formatCardNumber(cleaned));
      if (errors.cardNumber) {
        setErrors((prev) => ({ ...prev, cardNumber: '' }));
      }
    }
  };

  const handleExpiryChange = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 4) {
      setExpiryDate(formatExpiryDate(cleaned));
      if (errors.expiryDate) {
        setErrors((prev) => ({ ...prev, expiryDate: '' }));
      }
    }
  };

  const handleCvvChange = (value: string) => {
    if (value.length <= 3 && /^\d*$/.test(value)) {
      setCvv(value);
      if (errors.cvv) {
        setErrors((prev) => ({ ...prev, cvv: '' }));
      }
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (paymentMethod === 'credit_card') {
      const cleanedCardNumber = cardNumber.replace(/\s/g, '');
      if (!cleanedCardNumber) {
        newErrors.cardNumber = 'Card number is required';
      } else if (cleanedCardNumber.length !== 16) {
        newErrors.cardNumber = 'Card number must be 16 digits';
      }

      if (!cardName.trim()) {
        newErrors.cardName = 'Cardholder name is required';
      }

      if (!expiryDate) {
        newErrors.expiryDate = 'Expiry date is required';
      } else if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
        newErrors.expiryDate = 'Invalid expiry date format (MM/YY)';
      }

      if (!cvv) {
        newErrors.cvv = 'CVV is required';
      } else if (cvv.length !== 3) {
        newErrors.cvv = 'CVV must be 3 digits';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const paymentDetails =
        paymentMethod === 'credit_card'
          ? {
              cardNumber: cardNumber.replace(/\s/g, ''),
              cardName,
              expiryDate,
              cvv,
            }
          : undefined;
      onSubmit(paymentMethod, paymentDetails);
    }
  };

  return (
    <div className="payment-form">
      <h3 className="payment-form__title">Payment Method</h3>
      <Form onSubmit={handleSubmit}>
        <RadioButtonGroup
          name="payment-method"
          valueSelected={paymentMethod}
          onChange={(value) => setPaymentMethod(value as string)}
          legendText="Select payment method"
        >
          <RadioButton labelText="Credit Card" value="credit_card" id="credit_card" />
          <RadioButton labelText="PayPal" value="paypal" id="paypal" />
          <RadioButton labelText="Invoice (B2B)" value="invoice" id="invoice" />
        </RadioButtonGroup>

        {paymentMethod === 'credit_card' && (
          <div className="payment-form__card-details">
            <TextInput
              id="cardNumber"
              labelText="Card Number"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChange={(e) => handleCardNumberChange(e.target.value)}
              invalid={!!errors.cardNumber}
              invalidText={errors.cardNumber}
              required
            />

            <TextInput
              id="cardName"
              labelText="Cardholder Name"
              placeholder="John Doe"
              value={cardName}
              onChange={(e) => {
                setCardName(e.target.value);
                if (errors.cardName) {
                  setErrors((prev) => ({ ...prev, cardName: '' }));
                }
              }}
              invalid={!!errors.cardName}
              invalidText={errors.cardName}
              required
            />

            <div className="payment-form__row">
              <TextInput
                id="expiryDate"
                labelText="Expiry Date"
                placeholder="MM/YY"
                value={expiryDate}
                onChange={(e) => handleExpiryChange(e.target.value)}
                invalid={!!errors.expiryDate}
                invalidText={errors.expiryDate}
                required
              />

              <TextInput
                id="cvv"
                labelText="CVV"
                placeholder="123"
                type="password"
                value={cvv}
                onChange={(e) => handleCvvChange(e.target.value)}
                invalid={!!errors.cvv}
                invalidText={errors.cvv}
                required
              />
            </div>
          </div>
        )}

        {paymentMethod === 'paypal' && (
          <div className="payment-form__info">
            <p>You will be redirected to PayPal to complete your payment.</p>
          </div>
        )}

        {paymentMethod === 'invoice' && (
          <div className="payment-form__info">
            <p>
              Invoice payment is available for business customers. You will receive an
              invoice via email after order confirmation.
            </p>
          </div>
        )}

        <div className="payment-form__actions">
          <Button kind="secondary" renderIcon={ArrowLeft} onClick={onBack}>
            Back to Shipping
          </Button>
          <Button type="submit" renderIcon={ArrowRight}>
            Review Order
          </Button>
        </div>
      </Form>
    </div>
  );
};

// Made with Bob