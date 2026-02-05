/**
 * Checkout Progress Indicator
 * Shows the current step in the checkout process
 */

import React from 'react';
import { ProgressIndicator as CarbonProgressIndicator, ProgressStep } from '@carbon/react';
import './ProgressIndicator.scss';

interface ProgressIndicatorProps {
  currentStep: number;
}

export const CheckoutProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep }) => {
  return (
    <div className="checkout-progress">
      <CarbonProgressIndicator currentIndex={currentStep} spaceEqually>
        <ProgressStep
          label="Shipping"
          description="Delivery address"
          complete={currentStep > 0}
          current={currentStep === 0}
        />
        <ProgressStep
          label="Payment"
          description="Payment method"
          complete={currentStep > 1}
          current={currentStep === 1}
        />
        <ProgressStep
          label="Review"
          description="Confirm order"
          complete={currentStep > 2}
          current={currentStep === 2}
        />
      </CarbonProgressIndicator>
    </div>
  );
};

// Made with Bob