/**
 * useFilters Hook
 * 
 * Custom hook for managing filter state with URL synchronization
 * Handles categories, price range, ratings, brands, availability, sorting, and pagination
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface PriceRange {
  min: number;
  max: number;
}

export interface FilterState {
  categories: string[];
  priceRange: PriceRange;
  minRating: number;
  brands: string[];
  inStock: boolean;
  onSale: boolean;
  sortBy: string;
  page: number;
  perPage: number;
}

export interface UseFiltersReturn {
  filters: FilterState;
  setCategories: (categories: string[]) => void;
  setPriceRange: (range: PriceRange) => void;
  setMinRating: (rating: number) => void;
  setBrands: (brands: string[]) => void;
  setInStock: (inStock: boolean) => void;
  setOnSale: (onSale: boolean) => void;
  setSortBy: (sortBy: string) => void;
  setPage: (page: number) => void;
  setPerPage: (perPage: number) => void;
  clearAllFilters: () => void;
  activeFilterCount: number;
}

const DEFAULT_FILTERS: FilterState = {
  categories: [],
  priceRange: { min: 0, max: 10000 },
  minRating: 0,
  brands: [],
  inStock: false,
  onSale: false,
  sortBy: 'relevance',
  page: 1,
  perPage: 12,
};

/**
 * Parse URL search parameters into filter state
 */
const parseFiltersFromURL = (searchParams: URLSearchParams): Partial<FilterState> => {
  const filters: Partial<FilterState> = {};

  // Parse categories
  const categoriesParam = searchParams.get('category');
  if (categoriesParam) {
    filters.categories = categoriesParam.split(',').filter(Boolean);
  }

  // Parse price range
  const priceParam = searchParams.get('price');
  if (priceParam) {
    const [min, max] = priceParam.split('-').map(Number);
    if (!isNaN(min) && !isNaN(max)) {
      filters.priceRange = { min, max };
    }
  }

  // Parse rating
  const ratingParam = searchParams.get('rating');
  if (ratingParam) {
    const rating = Number(ratingParam);
    if (!isNaN(rating) && rating >= 0 && rating <= 5) {
      filters.minRating = rating;
    }
  }

  // Parse brands
  const brandsParam = searchParams.get('brands');
  if (brandsParam) {
    filters.brands = brandsParam.split(',').filter(Boolean);
  }

  // Parse availability
  const inStockParam = searchParams.get('inStock');
  if (inStockParam === 'true') {
    filters.inStock = true;
  }

  const onSaleParam = searchParams.get('onSale');
  if (onSaleParam === 'true') {
    filters.onSale = true;
  }

  // Parse sort
  const sortParam = searchParams.get('sort');
  if (sortParam) {
    filters.sortBy = sortParam;
  }

  // Parse pagination
  const pageParam = searchParams.get('page');
  if (pageParam) {
    const page = Number(pageParam);
    if (!isNaN(page) && page > 0) {
      filters.page = page;
    }
  }

  const perPageParam = searchParams.get('perPage');
  if (perPageParam) {
    const perPage = Number(perPageParam);
    if (!isNaN(perPage) && perPage > 0) {
      filters.perPage = perPage;
    }
  }

  return filters;
};

/**
 * Convert filter state to URL search parameters
 */
const filtersToURLParams = (filters: FilterState): URLSearchParams => {
  const params = new URLSearchParams();

  // Add categories
  if (filters.categories.length > 0) {
    params.set('category', filters.categories.join(','));
  }

  // Add price range (only if not default)
  if (filters.priceRange.min !== DEFAULT_FILTERS.priceRange.min || 
      filters.priceRange.max !== DEFAULT_FILTERS.priceRange.max) {
    params.set('price', `${filters.priceRange.min}-${filters.priceRange.max}`);
  }

  // Add rating (only if not default)
  if (filters.minRating > 0) {
    params.set('rating', filters.minRating.toString());
  }

  // Add brands
  if (filters.brands.length > 0) {
    params.set('brands', filters.brands.join(','));
  }

  // Add availability
  if (filters.inStock) {
    params.set('inStock', 'true');
  }

  if (filters.onSale) {
    params.set('onSale', 'true');
  }

  // Add sort (only if not default)
  if (filters.sortBy !== DEFAULT_FILTERS.sortBy) {
    params.set('sort', filters.sortBy);
  }

  // Add pagination (only if not default)
  if (filters.page !== DEFAULT_FILTERS.page) {
    params.set('page', filters.page.toString());
  }

  if (filters.perPage !== DEFAULT_FILTERS.perPage) {
    params.set('perPage', filters.perPage.toString());
  }

  return params;
};

/**
 * Custom hook for managing filters with URL synchronization
 */
export const useFilters = (): UseFiltersReturn => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize filters from URL or defaults
  const [filters, setFilters] = useState<FilterState>(() => {
    const urlFilters = parseFiltersFromURL(searchParams);
    return { ...DEFAULT_FILTERS, ...urlFilters };
  });

  // Debounce timer for URL updates
  const [debounceTimer, setDebounceTimer] = useState<number | null>(null);

  // Update URL when filters change (debounced)
  useEffect(() => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    const timer = setTimeout(() => {
      const params = filtersToURLParams(filters);
      setSearchParams(params, { replace: true });
    }, 300);

    setDebounceTimer(timer);

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [filters]);

  // Parse URL on mount and when URL changes externally (e.g., browser back/forward)
  useEffect(() => {
    const urlFilters = parseFiltersFromURL(searchParams);
    setFilters(prev => ({ ...DEFAULT_FILTERS, ...urlFilters }));
  }, [searchParams]);

  // Filter update functions
  const setCategories = useCallback((categories: string[]) => {
    setFilters(prev => ({ ...prev, categories, page: 1 }));
  }, []);

  const setPriceRange = useCallback((priceRange: PriceRange) => {
    setFilters(prev => ({ ...prev, priceRange, page: 1 }));
  }, []);

  const setMinRating = useCallback((minRating: number) => {
    setFilters(prev => ({ ...prev, minRating, page: 1 }));
  }, []);

  const setBrands = useCallback((brands: string[]) => {
    setFilters(prev => ({ ...prev, brands, page: 1 }));
  }, []);

  const setInStock = useCallback((inStock: boolean) => {
    setFilters(prev => ({ ...prev, inStock, page: 1 }));
  }, []);

  const setOnSale = useCallback((onSale: boolean) => {
    setFilters(prev => ({ ...prev, onSale, page: 1 }));
  }, []);

  const setSortBy = useCallback((sortBy: string) => {
    setFilters(prev => ({ ...prev, sortBy, page: 1 }));
  }, []);

  const setPage = useCallback((page: number) => {
    setFilters(prev => ({ ...prev, page }));
  }, []);

  const setPerPage = useCallback((perPage: number) => {
    setFilters(prev => ({ ...prev, perPage, page: 1 }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  // Calculate active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    
    if (filters.categories.length > 0) count += filters.categories.length;
    if (filters.priceRange.min !== DEFAULT_FILTERS.priceRange.min || 
        filters.priceRange.max !== DEFAULT_FILTERS.priceRange.max) count++;
    if (filters.minRating > 0) count++;
    if (filters.brands.length > 0) count += filters.brands.length;
    if (filters.inStock) count++;
    if (filters.onSale) count++;
    
    return count;
  }, [filters]);

  return {
    filters,
    setCategories,
    setPriceRange,
    setMinRating,
    setBrands,
    setInStock,
    setOnSale,
    setSortBy,
    setPage,
    setPerPage,
    clearAllFilters,
    activeFilterCount,
  };
};

// Made with Bob