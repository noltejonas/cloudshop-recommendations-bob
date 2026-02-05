/**
 * Shipping Form Component
 * Collects shipping address information
 */

import React, { useState } from 'react';
import {
  Form,
  TextInput,
  Select,
  SelectItem,
  Checkbox,
  Button,
} from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import type { ShippingAddress } from '../../types';
import './ShippingForm.scss';

interface ShippingFormProps {
  onSubmit: (address: ShippingAddress, saveAsDefault: boolean) => void;
  onBack?: () => void;
  initialData?: ShippingAddress;
}

export const ShippingForm: React.FC<ShippingFormProps> = ({
  onSubmit,
  onBack,
  initialData,
}) => {
  const [formData, setFormData] = useState<ShippingAddress>(
    initialData || {
      street: '',
      city: '',
      postalCode: '',
      country: 'DE',
    }
  );
  const [saveAsDefault, setSaveAsDefault] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingAddress, string>>>({});

  const handleChange = (field: keyof ShippingAddress, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ShippingAddress, string>> = {};

    if (!formData.street.trim()) {
      newErrors.street = 'Street address is required';
    }
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!formData.postalCode.trim()) {
      newErrors.postalCode = 'Postal code is required';
    } else if (!/^\d{5}$/.test(formData.postalCode)) {
      newErrors.postalCode = 'Invalid postal code (5 digits required)';
    }
    if (!formData.country) {
      newErrors.country = 'Country is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData, saveAsDefault);
    }
  };

  return (
    <div className="shipping-form">
      <h3 className="shipping-form__title">Shipping Address</h3>
      <Form onSubmit={handleSubmit}>
        <div className="shipping-form__fields">
          <TextInput
            id="street"
            labelText="Street Address"
            placeholder="123 Main Street"
            value={formData.street}
            onChange={(e) => handleChange('street', e.target.value)}
            invalid={!!errors.street}
            invalidText={errors.street}
            required
          />

          <div className="shipping-form__row">
            <TextInput
              id="city"
              labelText="City"
              placeholder="Berlin"
              value={formData.city}
              onChange={(e) => handleChange('city', e.target.value)}
              invalid={!!errors.city}
              invalidText={errors.city}
              required
            />

            <TextInput
              id="postalCode"
              labelText="Postal Code"
              placeholder="10115"
              value={formData.postalCode}
              onChange={(e) => handleChange('postalCode', e.target.value)}
              invalid={!!errors.postalCode}
              invalidText={errors.postalCode}
              required
            />
          </div>

          <Select
            id="country"
            labelText="Country"
            value={formData.country}
            onChange={(e) => handleChange('country', e.target.value)}
            invalid={!!errors.country}
            invalidText={errors.country}
            required
          >
            <SelectItem value="DE" text="Germany" />
            <SelectItem value="AT" text="Austria" />
            <SelectItem value="CH" text="Switzerland" />
            <SelectItem value="FR" text="France" />
            <SelectItem value="NL" text="Netherlands" />
            <SelectItem value="BE" text="Belgium" />
          </Select>

          <Checkbox
            id="saveAsDefault"
            labelText="Save as default shipping address"
            checked={saveAsDefault}
            onChange={(e) => setSaveAsDefault(e.target.checked)}
          />
        </div>

        <div className="shipping-form__actions">
          {onBack && (
            <Button kind="secondary" onClick={onBack}>
              Back
            </Button>
          )}
          <Button type="submit" renderIcon={ArrowRight}>
            Continue to Payment
          </Button>
        </div>
      </Form>
    </div>
  );
};

// Made with Bob