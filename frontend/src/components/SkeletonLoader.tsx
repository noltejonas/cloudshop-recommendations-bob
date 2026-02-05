import React from 'react';
import { SkeletonText, SkeletonPlaceholder } from '@carbon/react';
import './SkeletonLoader.scss';

export const ProductSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="product-skeleton-grid">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="product-skeleton-card">
          <SkeletonPlaceholder className="product-skeleton-image" />
          <div className="product-skeleton-content">
            <SkeletonText heading width="80%" />
            <SkeletonText width="60%" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductSkeleton;
