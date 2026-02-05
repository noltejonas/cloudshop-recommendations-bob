/**
 * Shopping Cart Drawer
 * Slide-in cart from the right side
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@carbon/react';
import { Close, ShoppingCart, TrashCan } from '@carbon/icons-react';
import { useCart } from '../../contexts/CartContext';
import './CartDrawer.scss';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const { items, itemCount, total, isCartOpen, closeCart, updateQuantity, removeItem } = useCart();

  const formatPrice = (price: number, currency: string = 'EUR'): string => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  if (!isCartOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="cart-drawer__overlay" onClick={closeCart} />

      {/* Drawer */}
      <div className="cart-drawer">
        {/* Header */}
        <div className="cart-drawer__header">
          <div className="cart-drawer__title">
            <ShoppingCart size={24} />
            <h2>Shopping Cart ({itemCount})</h2>
          </div>
          <button
            className="cart-drawer__close"
            onClick={closeCart}
            aria-label="Close cart"
          >
            <Close size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="cart-drawer__content">
          {items.length === 0 ? (
            <div className="cart-drawer__empty">
              <ShoppingCart size={64} className="cart-drawer__empty-icon" />
              <p className="cart-drawer__empty-text">Your cart is empty</p>
              <Button kind="primary" onClick={closeCart}>
                Continue Shopping
              </Button>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="cart-drawer__items">
                {items.map((item) => (
                  <div key={item.productId} className="cart-item">
                    {/* Product Image */}
                    <div className="cart-item__image">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.productName} />
                      ) : (
                        <div className="cart-item__image-placeholder">
                          {item.category === 'Electronics' && '🎧'}
                          {item.category === 'Books' && '📚'}
                          {item.category === 'Clothing' && '👕'}
                          {item.category === 'Home' && '🏠'}
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="cart-item__info">
                      <h3 className="cart-item__name">{item.productName}</h3>
                      <p className="cart-item__category">{item.category}</p>
                      <p className="cart-item__price">
                        {formatPrice(item.price, item.currency)}
                      </p>

                      {/* Quantity Controls */}
                      <div className="cart-item__quantity">
                        <button
                          className="cart-item__quantity-btn"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="cart-item__quantity-value">{item.quantity}</span>
                        <button
                          className="cart-item__quantity-btn"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      className="cart-item__remove"
                      onClick={() => removeItem(item.productId)}
                      aria-label="Remove item"
                    >
                      <TrashCan size={20} />
                    </button>

                    {/* Subtotal */}
                    <div className="cart-item__subtotal">
                      {formatPrice(item.price * item.quantity, item.currency)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="cart-drawer__footer">
                <div className="cart-drawer__total">
                  <span className="cart-drawer__total-label">Total:</span>
                  <span className="cart-drawer__total-value">
                    {formatPrice(total, items[0]?.currency || 'EUR')}
                  </span>
                </div>

                <Button
                  kind="primary"
                  size="lg"
                  className="cart-drawer__checkout-btn"
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                </Button>

                <button
                  className="cart-drawer__continue"
                  onClick={closeCart}
                >
                  Continue Shopping
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;

// Made with Bob