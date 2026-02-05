/**
 * ProductTile Component - Enhanced Version
 *
 * Modern product card with Carbon Design System
 * Features: Wishlist, Ratings, Quick View, Sale Badges, Stock Status
 */

import React, { useState } from 'react';
import { ClickableTile, Tag, Button, AspectRatio } from '@carbon/react';
import { ShoppingCart, View, FavoriteFilled, Favorite } from '@carbon/icons-react';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { QuickViewModal } from './QuickViewModal';
import type { Recommendation } from '../types';
import './ProductTile.scss';

interface ProductTileProps {
  recommendation: Recommendation;
  onClick?: (productId: string) => void;
}

// Category emoji mapping for visual appeal
const getCategoryEmoji = (category: string): string => {
  const emojiMap: Record<string, string> = {
    'Electronics': '🎧',
    'Books': '📚',
    'Clothing': '👕',
    'Home': '🏠',
    'Fitness': '💪',
    'Food': '🍕',
  };
  return emojiMap[category] || '📦';
};

// Category color mapping for tags
const getCategoryTagType = (category: string): 'red' | 'magenta' | 'purple' | 'blue' | 'cyan' | 'teal' | 'green' => {
  const colorMap: Record<string, 'red' | 'magenta' | 'purple' | 'blue' | 'cyan' | 'teal' | 'green'> = {
    'Electronics': 'blue',
    'Books': 'purple',
    'Clothing': 'magenta',
    'Home': 'teal',
    'Fitness': 'green',
    'Food': 'red',
  };
  return colorMap[category] || 'cyan';
};

// Format price with currency
const formatPrice = (price: number, currency: string): string => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: currency,
  }).format(price);
};

// Star Rating Component
const StarRating: React.FC<{ rating: number; count: number }> = ({ rating, count }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="product-tile__rating">
      <div className="product-tile__stars">
        {[...Array(fullStars)].map((_, i) => (
          <span key={`full-${i}`} className="product-tile__star product-tile__star--full">★</span>
        ))}
        {hasHalfStar && (
          <span className="product-tile__star product-tile__star--half">★</span>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={`empty-${i}`} className="product-tile__star product-tile__star--empty">★</span>
        ))}
      </div>
      <span className="product-tile__rating-text">
        {rating.toFixed(1)} ({count})
      </span>
    </div>
  );
};

// Stock Status Component
const StockStatus: React.FC<{ stock: { inStock: boolean; quantity: number; lowStockThreshold?: number } }> = ({ stock }) => {
  const { inStock, quantity, lowStockThreshold = 5 } = stock;

  if (!inStock) {
    return (
      <div className="product-tile__stock product-tile__stock--out">
        <span className="product-tile__stock-dot"></span>
        Out of Stock
      </div>
    );
  }

  if (quantity <= lowStockThreshold) {
    return (
      <div className="product-tile__stock product-tile__stock--low">
        <span className="product-tile__stock-dot"></span>
        Only {quantity} left
      </div>
    );
  }

  return (
    <div className="product-tile__stock product-tile__stock--in">
      <span className="product-tile__stock-dot"></span>
      In Stock
    </div>
  );
};

export const ProductTile: React.FC<ProductTileProps> = ({ recommendation, onClick }) => {
  const { addItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const inWishlist = isInWishlist(recommendation.productId);

  const handleClick = () => {
    if (onClick) {
      onClick(recommendation.productId);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem({
      productId: recommendation.productId,
      productName: recommendation.productName,
      price: recommendation.price,
      currency: recommendation.currency,
      imageUrl: recommendation.imageUrl,
      category: recommendation.category,
    });
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleItem({
      productId: recommendation.productId,
      productName: recommendation.productName,
      price: recommendation.price,
      currency: recommendation.currency,
      imageUrl: recommendation.imageUrl,
      category: recommendation.category,
    });
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsQuickViewOpen(true);
  };

  const handleImageError = () => {
    console.warn(`Failed to load image for ${recommendation.productName}:`, recommendation.imageUrl);
    setImageError(true);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const emoji = getCategoryEmoji(recommendation.category);
  const tagType = getCategoryTagType(recommendation.category);
  const formattedPrice = formatPrice(recommendation.price, recommendation.currency);
  const formattedOriginalPrice = recommendation.originalPrice
    ? formatPrice(recommendation.originalPrice, recommendation.currency)
    : null;

  // Show placeholder if no URL, image failed to load, or still loading
  const showPlaceholder = !recommendation.imageUrl || imageError;

  return (
    <>
      <div className="product-tile-wrapper">
        <ClickableTile
          className="product-tile"
          onClick={handleClick}
        >
          {/* Product Image */}
          <div className="product-tile__image-container">
            <AspectRatio ratio="16x9">
              <div className="product-tile__image">
                {!showPlaceholder && recommendation.imageUrl && (
                  <img
                    src={recommendation.imageUrl}
                    alt={recommendation.productName}
                    loading="lazy"
                    onError={handleImageError}
                    onLoad={handleImageLoad}
                    style={{ opacity: imageLoaded ? 1 : 0 }}
                  />
                )}
                {(showPlaceholder || !imageLoaded) && (
                  <div className="product-tile__placeholder" data-category={recommendation.category.toLowerCase()}>
                    <span className="product-tile__emoji">{emoji}</span>
                    <span className="product-tile__category-name">{recommendation.category}</span>
                  </div>
                )}
              </div>
            </AspectRatio>
            
            {/* Sale Badge */}
            {recommendation.discount && (
              <div className="product-tile__sale-badge">
                SALE -{recommendation.discount}%
              </div>
            )}

            {/* Wishlist Button */}
            <button
              className={`product-tile__wishlist-btn ${inWishlist ? 'product-tile__wishlist-btn--active' : ''}`}
              onClick={handleToggleWishlist}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              {inWishlist ? <FavoriteFilled size={20} /> : <Favorite size={20} />}
            </button>

            {/* Score Badge */}
            <div className="product-tile__score-badge">
              <span className="product-tile__score-value">{recommendation.score}</span>
              <span className="product-tile__score-label">Score</span>
            </div>
          </div>

          {/* Product Info */}
          <div className="product-tile__content">
            <div className="product-tile__header">
              <h4 className="product-tile__title">{recommendation.productName}</h4>
              <Tag type={tagType} size="sm">
                {recommendation.category}
              </Tag>
            </div>

            {/* Star Rating */}
            {recommendation.rating && (
              <StarRating rating={recommendation.rating.average} count={recommendation.rating.count} />
            )}

            <div className="product-tile__price-section">
              <span className="product-tile__price">{formattedPrice}</span>
              {formattedOriginalPrice && (
                <>
                  <span className="product-tile__original-price">{formattedOriginalPrice}</span>
                  <span className="product-tile__discount">-{recommendation.discount}%</span>
                </>
              )}
            </div>

            {/* Stock Status */}
            {recommendation.stock && <StockStatus stock={recommendation.stock} />}

            <p className="product-tile__reason">{recommendation.reason}</p>

            {/* Actions */}
            <div className="product-tile__actions">
              <Button
                kind="primary"
                size="sm"
                renderIcon={ShoppingCart}
                onClick={handleAddToCart}
                disabled={recommendation.stock?.inStock === false}
              >
                Add to Cart
              </Button>
              <Button
                kind="ghost"
                size="sm"
                renderIcon={View}
                hasIconOnly
                iconDescription="Quick view"
                onClick={handleQuickView}
              />
            </div>
          </div>
        </ClickableTile>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        recommendation={recommendation}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </>
  );
};

export default ProductTile;

// Made with Bob
