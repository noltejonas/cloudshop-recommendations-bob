/**
 * BreadcrumbNav Component
 * 
 * Hierarchical navigation breadcrumb component
 */

import React from 'react';
import { Breadcrumb, BreadcrumbItem } from '@carbon/react';

export interface BreadcrumbSegment {
  label: string;
  href?: string;
}

export interface BreadcrumbNavProps {
  segments: BreadcrumbSegment[];
  className?: string;
}

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  segments,
  className = '',
}) => {
  if (segments.length === 0) {
    return null;
  }

  return (
    <Breadcrumb noTrailingSlash className={`breadcrumb-nav ${className}`}>
      {segments.map((segment, index) => {
        const isLast = index === segments.length - 1;
        
        return (
          <BreadcrumbItem
            key={`${segment.label}-${index}`}
            href={!isLast ? segment.href : undefined}
            isCurrentPage={isLast}
          >
            {segment.label}
          </BreadcrumbItem>
        );
      })}
    </Breadcrumb>
  );
};

// Made with Bob