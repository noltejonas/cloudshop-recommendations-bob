/**
 * ActiveFilters Component
 * 
 * Displays active filters as dismissible tags with a clear all option
 */

import React from 'react';
import { Tag, Button } from '@carbon/react';
import type { FilterState } from '../hooks/useFilters';

export interface ActiveFiltersProps {
  filters: FilterState;
  onRemoveCategory: (category: string) => void;
  onRemoveBrand: (brand: string) => void;
  onRemovePriceRange: () => void;
  onRemoveRating: () => void;
  onRemoveInStock: () => void;
  onRemoveOnSale: () => void;
  onClearAll: () => void;
  className?: string;
}

export const ActiveFilters: React.FC<ActiveFiltersProps> = ({
  filters,
  onRemoveCategory,
  onRemoveBrand,
  onRemovePriceRange,
  onRemoveRating,
  onRemoveInStock,
  onRemoveOnSale,
  onClearAll,
  className = '',
}) => {
  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.priceRange.min !== 0 ||
    filters.priceRange.max !== 10000 ||
    filters.minRating > 0 ||
    filters.inStock ||
    filters.onSale;

  if (!hasActiveFilters) {
    return null;
  }

  return (
    <div className={`active-filters ${className}`}>
      <div className="active-filters__label">Aktive Filter:</div>
      
      <div className="active-filters__tags">
        {/* Category filters */}
        {filters.categories.map(category => (
          <Tag
            key={`category-${category}`}
            type="blue"
            filter
            onClose={() => onRemoveCategory(category)}
            className="active-filters__tag"
          >
            Kategorie: {category}
          </Tag>
        ))}

        {/* Brand filters */}
        {filters.brands.map(brand => (
          <Tag
            key={`brand-${brand}`}
            type="purple"
            filter
            onClose={() => onRemoveBrand(brand)}
            className="active-filters__tag"
          >
            Marke: {brand}
          </Tag>
        ))}

        {/* Price range filter */}
        {(filters.priceRange.min !== 0 || filters.priceRange.max !== 10000) && (
          <Tag
            type="green"
            filter
            onClose={onRemovePriceRange}
            className="active-filters__tag"
          >
            Preis: €{filters.priceRange.min} - €{filters.priceRange.max}
          </Tag>
        )}

        {/* Rating filter */}
        {filters.minRating > 0 && (
          <Tag
            type="magenta"
            filter
            onClose={onRemoveRating}
            className="active-filters__tag"
          >
            Bewertung: {filters.minRating}+ ⭐
          </Tag>
        )}

        {/* In stock filter */}
        {filters.inStock && (
          <Tag
            type="teal"
            filter
            onClose={onRemoveInStock}
            className="active-filters__tag"
          >
            Auf Lager
          </Tag>
        )}

        {/* On sale filter */}
        {filters.onSale && (
          <Tag
            type="red"
            filter
            onClose={onRemoveOnSale}
            className="active-filters__tag"
          >
            Im Angebot
          </Tag>
        )}

        {/* Clear all button */}
        <Button
          kind="ghost"
          size="sm"
          onClick={onClearAll}
          className="active-filters__clear-all"
        >
          Alle löschen
        </Button>
      </div>
    </div>
  );
};

// Made with Bob