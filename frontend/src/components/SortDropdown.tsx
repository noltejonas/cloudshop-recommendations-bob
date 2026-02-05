/**
 * SortDropdown Component
 * 
 * Dropdown selector for sorting products with various options
 */

import React from 'react';
import { Dropdown } from '@carbon/react';
import { ArrowUp, ArrowDown } from '@carbon/icons-react';

export interface SortOption {
  id: string;
  label: string;
  icon?: 'asc' | 'desc' | null;
}

export interface SortDropdownProps {
  value: string;
  onChange: (sortBy: string) => void;
  className?: string;
}

const SORT_OPTIONS: SortOption[] = [
  { id: 'relevance', label: 'Relevanz', icon: null },
  { id: 'price-asc', label: 'Preis aufsteigend', icon: 'asc' },
  { id: 'price-desc', label: 'Preis absteigend', icon: 'desc' },
  { id: 'rating-desc', label: 'Bewertung höchste zuerst', icon: 'desc' },
  { id: 'newest', label: 'Neueste zuerst', icon: null },
  { id: 'bestseller', label: 'Bestseller', icon: null },
];

export const SortDropdown: React.FC<SortDropdownProps> = ({
  value,
  onChange,
  className = '',
}) => {
  const selectedItem = SORT_OPTIONS.find(opt => opt.id === value) || SORT_OPTIONS[0];

  const handleChange = (event: { selectedItem: any }) => {
    if (event.selectedItem) {
      onChange(event.selectedItem.id);
    }
  };

  // Render item with icon
  const itemToElement = (item: SortOption) => {
    return (
      <div className="sort-dropdown__item">
        <span>{item.label}</span>
        {item.icon === 'asc' && <ArrowUp size={16} />}
        {item.icon === 'desc' && <ArrowDown size={16} />}
      </div>
    );
  };

  return (
    <div className={`sort-dropdown ${className}`}>
      <Dropdown
        id="sort-dropdown"
        titleText="Sortieren nach"
        label="Sortieren nach"
        items={SORT_OPTIONS}
        itemToString={(item: SortOption) => item?.label || ''}
        itemToElement={itemToElement}
        selectedItem={selectedItem}
        onChange={handleChange}
        size="md"
      />
    </div>
  );
};

// Made with Bob