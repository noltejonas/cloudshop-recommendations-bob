/**
 * ProductPagination Component
 * 
 * Pagination control with page numbers, navigation, and items-per-page selector
 */

import React from 'react';
import { Pagination, Select, SelectItem } from '@carbon/react';

export interface ProductPaginationProps {
  page: number;
  perPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  className?: string;
}

const PER_PAGE_OPTIONS = [12, 24, 48];

export const ProductPagination: React.FC<ProductPaginationProps> = ({
  page,
  perPage,
  totalItems,
  onPageChange,
  onPerPageChange,
  className = '',
}) => {
  const totalPages = Math.ceil(totalItems / perPage);
  const startItem = totalItems === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, totalItems);

  if (totalItems === 0) {
    return null;
  }

  const handlePageChange = (data: { page: number; pageSize: number }) => {
    onPageChange(data.page);
  };

  const handlePerPageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newPerPage = Number(event.target.value);
    onPerPageChange(newPerPage);
  };

  return (
    <div className={`product-pagination ${className}`}>
      <div className="product-pagination__summary">
        <span className="product-pagination__text">
          Zeige {startItem}-{endItem} von {totalItems} Produkten
        </span>
        
        <div className="product-pagination__per-page">
          <Select
            id="per-page-select"
            labelText="Pro Seite"
            value={perPage.toString()}
            onChange={handlePerPageChange}
            size="sm"
            inline
          >
            {PER_PAGE_OPTIONS.map(option => (
              <SelectItem
                key={option}
                value={option.toString()}
                text={option.toString()}
              />
            ))}
          </Select>
        </div>
      </div>

      <Pagination
        page={page}
        totalItems={totalItems}
        pageSize={perPage}
        pageSizes={PER_PAGE_OPTIONS}
        onChange={handlePageChange}
        size="md"
        className="product-pagination__control"
      />
    </div>
  );
};

// Made with Bob