/**
 * FilterSidebar Component
 * 
 * Comprehensive filtering sidebar with collapsible sections for:
 * - Categories (multi-select checkboxes)
 * - Price range (dual-handle slider)
 * - Ratings (star filters)
 * - Brands (searchable checkboxes)
 * - Availability (in stock, on sale toggles)
 */

import React, { useState, useMemo } from 'react';
import {
  Accordion,
  AccordionItem,
  Checkbox,
  Button,
  NumberInput,
  Search,
  Toggle,
  Tag,
} from '@carbon/react';
import { Close, Star, StarFilled } from '@carbon/icons-react';
import type { PriceRange } from '../../hooks/useFilters';
import './FilterSidebar.scss';

export interface FilterSidebarProps {
  // Available options derived from data
  availableCategories: string[];
  availableBrands: string[];
  priceRange: PriceRange;
  
  // Current filter values
  selectedCategories: string[];
  selectedBrands: string[];
  currentPriceRange: PriceRange;
  minRating: number;
  inStock: boolean;
  onSale: boolean;
  
  // Filter update callbacks
  onCategoriesChange: (categories: string[]) => void;
  onBrandsChange: (brands: string[]) => void;
  onPriceRangeChange: (range: PriceRange) => void;
  onMinRatingChange: (rating: number) => void;
  onInStockChange: (inStock: boolean) => void;
  onOnSaleChange: (onSale: boolean) => void;
  onClearAll: () => void;
  
  // UI state
  activeFilterCount: number;
  isOpen?: boolean;
  onClose?: () => void;
  isMobile?: boolean;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  availableCategories,
  availableBrands,
  priceRange,
  selectedCategories,
  selectedBrands,
  currentPriceRange,
  minRating,
  inStock,
  onSale,
  onCategoriesChange,
  onBrandsChange,
  onPriceRangeChange,
  onMinRatingChange,
  onInStockChange,
  onOnSaleChange,
  onClearAll,
  activeFilterCount,
  isOpen = true,
  onClose,
  isMobile = false,
}) => {
  const [brandSearch, setBrandSearch] = useState('');
  const [localMinPrice, setLocalMinPrice] = useState(currentPriceRange.min);
  const [localMaxPrice, setLocalMaxPrice] = useState(currentPriceRange.max);

  // Filter brands based on search
  const filteredBrands = useMemo(() => {
    if (!brandSearch) return availableBrands;
    return availableBrands.filter(brand =>
      brand.toLowerCase().includes(brandSearch.toLowerCase())
    );
  }, [availableBrands, brandSearch]);

  // Handle category toggle
  const handleCategoryToggle = (category: string) => {
    if (selectedCategories.includes(category)) {
      onCategoriesChange(selectedCategories.filter(c => c !== category));
    } else {
      onCategoriesChange([...selectedCategories, category]);
    }
  };

  // Handle brand toggle
  const handleBrandToggle = (brand: string) => {
    if (selectedBrands.includes(brand)) {
      onBrandsChange(selectedBrands.filter(b => b !== brand));
    } else {
      onBrandsChange([...selectedBrands, brand]);
    }
  };

  // Handle price range update
  const handlePriceUpdate = () => {
    onPriceRangeChange({
      min: Math.max(priceRange.min, localMinPrice),
      max: Math.min(priceRange.max, localMaxPrice),
    });
  };

  // Handle rating click
  const handleRatingClick = (rating: number) => {
    if (minRating === rating) {
      onMinRatingChange(0); // Clear if clicking same rating
    } else {
      onMinRatingChange(rating);
    }
  };

  // Render star rating filter
  const renderStarRating = (rating: number) => {
    const isSelected = minRating === rating;
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <StarFilled key={i} size={16} className="filter-sidebar__star--filled" />
        ) : (
          <Star key={i} size={16} className="filter-sidebar__star--empty" />
        )
      );
    }

    return (
      <button
        className={`filter-sidebar__rating-option ${isSelected ? 'filter-sidebar__rating-option--selected' : ''}`}
        onClick={() => handleRatingClick(rating)}
        aria-label={`Filter by ${rating} stars and above`}
      >
        <div className="filter-sidebar__stars">
          {stars}
        </div>
        <span className="filter-sidebar__rating-text">& höher</span>
      </button>
    );
  };

  const sidebarContent = (
    <div className="filter-sidebar__content">
      {/* Header */}
      <div className="filter-sidebar__header">
        <div className="filter-sidebar__title-wrapper">
          <h2 className="filter-sidebar__title">Filter</h2>
          {activeFilterCount > 0 && (
            <Tag type="blue" size="sm" className="filter-sidebar__count">
              {activeFilterCount}
            </Tag>
          )}
        </div>
        {isMobile && onClose && (
          <Button
            kind="ghost"
            size="sm"
            renderIcon={Close}
            iconDescription="Schließen"
            hasIconOnly
            onClick={onClose}
            className="filter-sidebar__close"
          />
        )}
      </div>

      {/* Accordion Sections */}
      <Accordion className="filter-sidebar__accordion">
        {/* Categories */}
        <AccordionItem title="Kategorien" open>
          <div className="filter-sidebar__section">
            {availableCategories.length === 0 ? (
              <p className="filter-sidebar__empty">Keine Kategorien verfügbar</p>
            ) : (
              <div className="filter-sidebar__checkbox-group">
                {availableCategories.map(category => (
                  <Checkbox
                    key={category}
                    id={`category-${category}`}
                    labelText={category}
                    checked={selectedCategories.includes(category)}
                    onChange={() => handleCategoryToggle(category)}
                  />
                ))}
              </div>
            )}
          </div>
        </AccordionItem>

        {/* Price Range */}
        <AccordionItem title="Preisspanne" open>
          <div className="filter-sidebar__section">
            <div className="filter-sidebar__price-inputs">
              <NumberInput
                id="min-price"
                label="Min"
                min={priceRange.min}
                max={priceRange.max}
                value={localMinPrice}
                onChange={(e: any) => setLocalMinPrice(e.imaginaryTarget?.value ?? localMinPrice)}
                size="sm"
                hideSteppers
              />
              <span className="filter-sidebar__price-separator">–</span>
              <NumberInput
                id="max-price"
                label="Max"
                min={priceRange.min}
                max={priceRange.max}
                value={localMaxPrice}
                onChange={(e: any) => setLocalMaxPrice(e.imaginaryTarget?.value ?? localMaxPrice)}
                size="sm"
                hideSteppers
              />
            </div>
            <Button
              kind="tertiary"
              size="sm"
              onClick={handlePriceUpdate}
              className="filter-sidebar__price-apply"
            >
              Anwenden
            </Button>
          </div>
        </AccordionItem>

        {/* Rating */}
        <AccordionItem title="Bewertung" open>
          <div className="filter-sidebar__section">
            <div className="filter-sidebar__rating-group">
              {[5, 4, 3, 2, 1].map(rating => (
                <div key={rating}>
                  {renderStarRating(rating)}
                </div>
              ))}
            </div>
          </div>
        </AccordionItem>

        {/* Brands */}
        <AccordionItem title="Marken" open>
          <div className="filter-sidebar__section">
            {availableBrands.length === 0 ? (
              <p className="filter-sidebar__empty">Keine Marken verfügbar</p>
            ) : (
              <>
                <Search
                  size="sm"
                  placeholder="Marke suchen..."
                  labelText="Marke suchen"
                  closeButtonLabelText="Suche löschen"
                  value={brandSearch}
                  onChange={(e: any) => setBrandSearch(e.target.value)}
                  className="filter-sidebar__brand-search"
                />
                <div className="filter-sidebar__checkbox-group filter-sidebar__checkbox-group--scrollable">
                  {filteredBrands.length === 0 ? (
                    <p className="filter-sidebar__empty">Keine Marken gefunden</p>
                  ) : (
                    filteredBrands.map(brand => (
                      <Checkbox
                        key={brand}
                        id={`brand-${brand}`}
                        labelText={brand}
                        checked={selectedBrands.includes(brand)}
                        onChange={() => handleBrandToggle(brand)}
                      />
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </AccordionItem>

        {/* Availability */}
        <AccordionItem title="Verfügbarkeit" open>
          <div className="filter-sidebar__section">
            <div className="filter-sidebar__toggle-group">
              <Toggle
                id="in-stock-toggle"
                labelText="Auf Lager"
                labelA="Aus"
                labelB="An"
                toggled={inStock}
                onToggle={onInStockChange}
                size="sm"
              />
              <Toggle
                id="on-sale-toggle"
                labelText="Im Angebot"
                labelA="Aus"
                labelB="An"
                toggled={onSale}
                onToggle={onOnSaleChange}
                size="sm"
              />
            </div>
          </div>
        </AccordionItem>
      </Accordion>

      {/* Clear All Button */}
      {activeFilterCount > 0 && (
        <div className="filter-sidebar__footer">
          <Button
            kind="danger--tertiary"
            size="md"
            onClick={onClearAll}
            className="filter-sidebar__clear-all"
          >
            Alle Filter löschen
          </Button>
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <>
        {/* Overlay */}
        {isOpen && (
          <div
            className="filter-sidebar__overlay"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
        
        {/* Mobile Drawer */}
        <aside
          className={`filter-sidebar filter-sidebar--mobile ${isOpen ? 'filter-sidebar--open' : ''}`}
          aria-label="Filter"
        >
          {sidebarContent}
        </aside>
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside className="filter-sidebar filter-sidebar--desktop" aria-label="Filter">
      {sidebarContent}
    </aside>
  );
};

// Made with Bob