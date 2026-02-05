/**
 * QuickViewModal Component
 * Modal for quick product preview with add to cart functionality
 */

import React, { useState } from 'react';
import {
  Modal,
  Button,
  NumberInput,
  Tag,
  AspectRatio,
} from '@carbon/react';
import { ShoppingCart, Close, FavoriteFilled, Favorite } from '@carbon/icons-react';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import type { Recommendation } from '../types';
import './QuickViewModal.scss';

interface QuickViewModalProps {
  recommendation: Recommendation | null;
  isOpen: boolean;
  onClose: () => void;
}

// Category emoji mapping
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

// Category color mapping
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

// Render star rating
const StarRating: React.FC<{ rating: number; count: number }> = ({ rating, count }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="quick-view-modal__rating">
      <div className="quick-view-modal__stars">
        {[...Array(fullStars)].map((_, i) => (
          <span key={`full-${i}`} className="quick-view-modal__star quick-view-modal__star--full">★</span>
        ))}
        {hasHalfStar && (
          <span className="quick-view-modal__star quick-view-modal__star--half">★</span>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={`empty-${i}`} className="quick-view-modal__star quick-view-modal__star--empty">★</span>
        ))}
      </div>
      <span className="quick-view-modal__rating-text">
        {rating.toFixed(1)}/5 ({count})
      </span>
    </div>
  );
};

// Stock status component
const StockStatus: React.FC<{ stock: { inStock: boolean; quantity: number; lowStockThreshold?: number } }> = ({ stock }) => {
  const { inStock, quantity, lowStockThreshold = 5 } = stock;

  if (!inStock) {
    return (
      <div className="quick-view-modal__stock quick-view-modal__stock--out">
        <span className="quick-view-modal__stock-dot"></span>
        Out of Stock
      </div>
    );
  }

  if (quantity <= lowStockThreshold) {
    return (
      <div className="quick-view-modal__stock quick-view-modal__stock--low">
        <span className="quick-view-modal__stock-dot"></span>
        Only {quantity} left
      </div>
    );
  }

  return (
    <div className="quick-view-modal__stock quick-view-modal__stock--in">
      <span className="quick-view-modal__stock-dot"></span>
      In Stock
    </div>
  );
};

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  recommendation,
  isOpen,
  onClose,
}) => {
  const { addItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);

  if (!recommendation) return null;

  const inWishlist = isInWishlist(recommendation.productId);
  const emoji = getCategoryEmoji(recommendation.category);
  const tagType = getCategoryTagType(recommendation.category);
  const formattedPrice = formatPrice(recommendation.price, recommendation.currency);
  const formattedOriginalPrice = recommendation.originalPrice
    ? formatPrice(recommendation.originalPrice, recommendation.currency)
    : null;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: recommendation.productId,
        productName: recommendation.productName,
        price: recommendation.price,
        currency: recommendation.currency,
        imageUrl: recommendation.imageUrl,
        category: recommendation.category,
      });
    }
    onClose();
  };

  const handleToggleWishlist = () => {
    toggleItem({
      productId: recommendation.productId,
      productName: recommendation.productName,
      price: recommendation.price,
      currency: recommendation.currency,
      imageUrl: recommendation.imageUrl,
      category: recommendation.category,
    });
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const showPlaceholder = !recommendation.imageUrl || imageError;

  return (
    <Modal
      open={isOpen}
      onRequestClose={onClose}
      modalHeading={recommendation.productName}
      passiveModal
      size="lg"
      className="quick-view-modal"
    >
      <div className="quick-view-modal__content">
        {/* Product Image */}
        <div className="quick-view-modal__image-section">
          <AspectRatio ratio="1x1">
            <div className="quick-view-modal__image">
              {!showPlaceholder && recommendation.imageUrl && (
                <img
                  src={recommendation.imageUrl}
                  alt={recommendation.productName}
                  onError={handleImageError}
                />
              )}
              {showPlaceholder && (
                <div className="quick-view-modal__placeholder" data-category={recommendation.category.toLowerCase()}>
                  <span className="quick-view-modal__emoji">{emoji}</span>
                  <span className="quick-view-modal__category-name">{recommendation.category}</span>
                </div>
              )}
            </div>
          </AspectRatio>

          {/* Sale Badge */}
          {recommendation.discount && (
            <div className="quick-view-modal__sale-badge">
              SALE -{recommendation.discount}%
            </div>
          )}

          {/* Wishlist Button */}
          <button
            className={`quick-view-modal__wishlist-btn ${inWishlist ? 'quick-view-modal__wishlist-btn--active' : ''}`}
            onClick={handleToggleWishlist}
            aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {inWishlist ? <FavoriteFilled size={24} /> : <Favorite size={24} />}
          </button>
        </div>

        {/* Product Details */}
        <div className="quick-view-modal__details">
          <div className="quick-view-modal__header">
            <Tag type={tagType} size="sm">
              {recommendation.category}
            </Tag>
          </div>

          {/* Rating */}
          {recommendation.rating && (
            <StarRating rating={recommendation.rating.average} count={recommendation.rating.count} />
          )}

          {/* Price */}
          <div className="quick-view-modal__price-section">
            <span className="quick-view-modal__price">{formattedPrice}</span>
            {formattedOriginalPrice && (
              <>
                <span className="quick-view-modal__original-price">{formattedOriginalPrice}</span>
                <span className="quick-view-modal__discount">Save {recommendation.discount}%</span>
              </>
            )}
          </div>

          {/* Stock Status */}
          {recommendation.stock && <StockStatus stock={recommendation.stock} />}

          {/* Description */}
          <div className="quick-view-modal__description">
            <h5>Why we recommend this:</h5>
            <p>{recommendation.reason}</p>
          </div>

          {/* Quantity Selector */}
          <div className="quick-view-modal__quantity">
            <NumberInput
              id="quantity-input"
              label="Quantity"
              min={1}
              max={recommendation.stock?.quantity || 99}
              value={quantity}
              onChange={(e, state) => {
                const val = state.value;
                if (typeof val === 'number') {
                  setQuantity(Math.max(1, Math.min(val, recommendation.stock?.quantity || 99)));
                }
              }}
              size="md"
            />
          </div>

          {/* Actions */}
          <div className="quick-view-modal__actions">
            <Button
              kind="primary"
              size="lg"
              renderIcon={ShoppingCart}
              onClick={handleAddToCart}
              disabled={recommendation.stock?.inStock === false}
            >
              Add to Cart
            </Button>
            <Button
              kind="secondary"
              size="lg"
              renderIcon={Close}
              onClick={onClose}
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default QuickViewModal;

// Made with Bob