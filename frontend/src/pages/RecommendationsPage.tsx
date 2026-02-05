/**
 * RecommendationsPage - Enhanced with Advanced Filtering & Navigation
 *
 * Main page displaying personalized product recommendations with comprehensive filtering
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Grid,
  Column,
  Loading,
  InlineNotification,
  Button,
  ContentSwitcher,
  Switch,
} from '@carbon/react';
import { Renew, Filter as FilterIcon } from '@carbon/icons-react';
import { ProductTile } from '../components/ProductTile';
import { FilterSidebar } from '../components/FilterSidebar/FilterSidebar';
import { SortDropdown } from '../components/SortDropdown';
import { ActiveFilters } from '../components/ActiveFilters';
import { BreadcrumbNav, type BreadcrumbSegment } from '../components/BreadcrumbNav';
import { ProductPagination } from '../components/ProductPagination';
import { ViewToggle, useViewMode } from '../components/ViewToggle';
import { useFilters } from '../hooks/useFilters';
import { api } from '../services/api';
import type { Recommendation } from '../types';
import './RecommendationsPage.scss';
import '../components/FilterComponents.scss';

interface RecommendationsPageProps {
  searchQuery?: string;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({ searchQuery = '' }) => {
  const [personalizedRecs, setPersonalizedRecs] = useState<Recommendation[]>([]);
  const [trendingRecs, setTrendingRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [algorithm, setAlgorithm] = useState<string>('');
  const [selectedTab, setSelectedTab] = useState(0);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useViewMode();

  // Use filters hook for state management
  const {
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
  } = useFilters();

  const loadRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load personalized recommendations (backend limit is 20)
      const personalizedData = await api.getRecommendations(20);
      setPersonalizedRecs(personalizedData.recommendations);
      setAlgorithm(personalizedData.algorithm);

      // Load trending products (backend limit is 20)
      const trendingData = await api.getTrendingProducts(20);
      setTrendingRecs(trendingData.trending);
    } catch (err: any) {
      console.error('Error loading recommendations:', err);
      setError(err.response?.data?.error || 'Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  const handleProductClick = (productId: string) => {
    console.log('Product clicked:', productId);
    // TODO: Navigate to product detail page
  };

  const handleRefresh = () => {
    loadRecommendations();
  };

  // Get current recommendations based on tab
  const currentRecs = selectedTab === 0 ? personalizedRecs : trendingRecs;

  // Extract available filter options from data
  const availableCategories = useMemo(() => {
    const cats = Array.from(new Set(currentRecs.map(rec => rec.category)));
    return cats.sort();
  }, [currentRecs]);

  const availableBrands = useMemo(() => {
    // Extract brands from product names (simplified - in real app would come from product data)
    const brands = Array.from(new Set(
      currentRecs.map(rec => {
        const words = rec.productName.split(' ');
        return words[0]; // First word as brand
      })
    ));
    return brands.sort();
  }, [currentRecs]);

  const priceRange = useMemo(() => {
    if (currentRecs.length === 0) return { min: 0, max: 10000 };
    const prices = currentRecs.map(rec => rec.price);
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, [currentRecs]);

  // Apply filters and sorting
  const filteredAndSortedRecs = useMemo(() => {
    let result = [...currentRecs];

    // Apply search query
    if (searchQuery) {
      result = result.filter(rec =>
        rec.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply category filter
    if (filters.categories.length > 0) {
      result = result.filter(rec => filters.categories.includes(rec.category));
    }

    // Apply price range filter
    result = result.filter(rec =>
      rec.price >= filters.priceRange.min && rec.price <= filters.priceRange.max
    );

    // Apply rating filter
    if (filters.minRating > 0) {
      result = result.filter(rec => (rec.rating?.average || 0) >= filters.minRating);
    }

    // Apply brand filter
    if (filters.brands.length > 0) {
      result = result.filter(rec => {
        const brand = rec.productName.split(' ')[0];
        return filters.brands.includes(brand);
      });
    }

    // Apply availability filters
    if (filters.inStock) {
      result = result.filter(rec => rec.stock?.inStock);
    }

    if (filters.onSale) {
      result = result.filter(rec => rec.discount && rec.discount > 0);
    }

    // Apply sorting
    switch (filters.sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        result.sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
        break;
      case 'newest':
        // Keep original order (assuming it's newest first)
        break;
      case 'bestseller':
        result.sort((a, b) => b.score - a.score);
        break;
      case 'relevance':
      default:
        result.sort((a, b) => b.score - a.score);
        break;
    }

    return result;
  }, [currentRecs, searchQuery, filters]);

  // Pagination
  const paginatedRecs = useMemo(() => {
    const startIndex = (filters.page - 1) * filters.perPage;
    const endIndex = startIndex + filters.perPage;
    return filteredAndSortedRecs.slice(startIndex, endIndex);
  }, [filteredAndSortedRecs, filters.page, filters.perPage]);

  // Generate breadcrumbs
  const breadcrumbs: BreadcrumbSegment[] = useMemo(() => {
    const crumbs: BreadcrumbSegment[] = [{ label: 'Home', href: '/' }];
    
    if (filters.categories.length === 1) {
      crumbs.push({ label: filters.categories[0] });
    } else if (filters.categories.length > 1) {
      crumbs.push({ label: 'Mehrere Kategorien' });
    } else {
      crumbs.push({ label: 'Alle Produkte' });
    }
    
    return crumbs;
  }, [filters.categories]);

  // Handle filter removals
  const handleRemoveCategory = (category: string) => {
    setCategories(filters.categories.filter(c => c !== category));
  };

  const handleRemoveBrand = (brand: string) => {
    setBrands(filters.brands.filter(b => b !== brand));
  };

  const handleRemovePriceRange = () => {
    setPriceRange(priceRange);
  };

  const handleRemoveRating = () => {
    setMinRating(0);
  };

  const handleRemoveInStock = () => {
    setInStock(false);
  };

  const handleRemoveOnSale = () => {
    setOnSale(false);
  };

  // Check if mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 672;

  if (loading) {
    return (
      <div className="recommendations-page__loading">
        <Loading description="Lade Empfehlungen..." withOverlay={false} />
      </div>
    );
  }

  return (
    <div className="recommendations-page">
      <Grid>
        {/* Breadcrumb */}
        <Column lg={16} md={8} sm={4}>
          <BreadcrumbNav segments={breadcrumbs} />
        </Column>

        {/* Header */}
        <Column lg={16} md={8} sm={4}>
          <div className="recommendations-page__header">
            <div>
              <h1 className="recommendations-page__title">Produktempfehlungen</h1>
              <p className="recommendations-page__subtitle">
                Personalisierte Vorschläge basierend auf Ihrer Kaufhistorie
              </p>
            </div>
            <div className="recommendations-page__header-actions">
              {isMobile && (
                <Button
                  kind="tertiary"
                  renderIcon={FilterIcon}
                  onClick={() => setFilterDrawerOpen(true)}
                  iconDescription="Filter öffnen"
                >
                  Filter {activeFilterCount > 0 && `(${activeFilterCount})`}
                </Button>
              )}
              <Button
                kind="tertiary"
                renderIcon={Renew}
                onClick={handleRefresh}
                iconDescription="Empfehlungen aktualisieren"
              >
                Aktualisieren
              </Button>
            </div>
          </div>
        </Column>

        {error && (
          <Column lg={16} md={8} sm={4}>
            <InlineNotification
              kind="error"
              title="Fehler"
              subtitle={error}
              onCloseButtonClick={() => setError(null)}
            />
          </Column>
        )}

        {/* Tabs */}
        <Column lg={16} md={8} sm={4}>
          <div className="recommendations-page__tabs">
            <ContentSwitcher
              size="lg"
              selectedIndex={selectedTab}
              onChange={(e: any) => setSelectedTab(e.index)}
            >
              <Switch name="for-you" text="Für Sie" />
              <Switch name="trending" text="Trending" />
            </ContentSwitcher>
          </div>
        </Column>

        {/* Main Content with Sidebar */}
        <Column lg={16} md={8} sm={4}>
          <div className="recommendations-page__main">
            {/* Filter Sidebar */}
            {!isMobile && (
              <FilterSidebar
                availableCategories={availableCategories}
                availableBrands={availableBrands}
                priceRange={priceRange}
                selectedCategories={filters.categories}
                selectedBrands={filters.brands}
                currentPriceRange={filters.priceRange}
                minRating={filters.minRating}
                inStock={filters.inStock}
                onSale={filters.onSale}
                onCategoriesChange={setCategories}
                onBrandsChange={setBrands}
                onPriceRangeChange={setPriceRange}
                onMinRatingChange={setMinRating}
                onInStockChange={setInStock}
                onOnSaleChange={setOnSale}
                onClearAll={clearAllFilters}
                activeFilterCount={activeFilterCount}
              />
            )}

            {/* Mobile Filter Drawer */}
            {isMobile && (
              <FilterSidebar
                availableCategories={availableCategories}
                availableBrands={availableBrands}
                priceRange={priceRange}
                selectedCategories={filters.categories}
                selectedBrands={filters.brands}
                currentPriceRange={filters.priceRange}
                minRating={filters.minRating}
                inStock={filters.inStock}
                onSale={filters.onSale}
                onCategoriesChange={setCategories}
                onBrandsChange={setBrands}
                onPriceRangeChange={setPriceRange}
                onMinRatingChange={setMinRating}
                onInStockChange={setInStock}
                onOnSaleChange={setOnSale}
                onClearAll={clearAllFilters}
                activeFilterCount={activeFilterCount}
                isOpen={filterDrawerOpen}
                onClose={() => setFilterDrawerOpen(false)}
                isMobile={true}
              />
            )}

            {/* Products Area */}
            <div className="recommendations-page__products">
              {/* Active Filters */}
              <ActiveFilters
                filters={filters}
                onRemoveCategory={handleRemoveCategory}
                onRemoveBrand={handleRemoveBrand}
                onRemovePriceRange={handleRemovePriceRange}
                onRemoveRating={handleRemoveRating}
                onRemoveInStock={handleRemoveInStock}
                onRemoveOnSale={handleRemoveOnSale}
                onClearAll={clearAllFilters}
              />

              {/* Toolbar */}
              <div className="recommendations-page__toolbar">
                <div className="recommendations-page__results-count">
                  {filteredAndSortedRecs.length} {filteredAndSortedRecs.length === 1 ? 'Produkt' : 'Produkte'}
                </div>
                <div className="recommendations-page__toolbar-controls">
                  <SortDropdown value={filters.sortBy} onChange={setSortBy} />
                  <ViewToggle value={viewMode} onChange={setViewMode} />
                </div>
              </div>

              {/* Products Grid/List */}
              {paginatedRecs.length === 0 ? (
                <div className="recommendations-page__empty">
                  <p>Keine Produkte entsprechen Ihren Filterkriterien.</p>
                  <Button kind="ghost" onClick={clearAllFilters}>
                    Filter zurücksetzen
                  </Button>
                </div>
              ) : (
                <div className={`recommendations-page__grid recommendations-page__grid--${viewMode}`}>
                  {paginatedRecs.map((rec) => (
                    <div
                      key={rec.productId}
                      className="recommendations-page__grid-item"
                    >
                      <ProductTile
                        recommendation={rec}
                        onClick={handleProductClick}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {filteredAndSortedRecs.length > 0 && (
                <ProductPagination
                  page={filters.page}
                  perPage={filters.perPage}
                  totalItems={filteredAndSortedRecs.length}
                  onPageChange={setPage}
                  onPerPageChange={setPerPage}
                />
              )}
            </div>
          </div>
        </Column>

        {/* Info Section */}
        <Column lg={16} md={8} sm={4}>
          <div className="recommendations-page__info">
            <h3>Wie es funktioniert</h3>
            <p>
              Unsere Empfehlungsmaschine verwendet <strong>Item-based Collaborative Filtering</strong>,
              um Produkte vorzuschlagen, die Ihnen gefallen könnten. Wir analysieren Kaufmuster von
              Kunden mit ähnlichem Geschmack wie Sie.
            </p>
            <p>
              <strong>Algorithmus:</strong> {algorithm === 'collaborative-filtering' 
                ? 'Personalisierte Empfehlungen basierend auf Ihrer Kaufhistorie' 
                : 'Trending-Produkte (beliebteste in den letzten 30 Tagen)'}
            </p>
          </div>
        </Column>
      </Grid>
    </div>
  );
};

export default RecommendationsPage;

// Made with Bob
