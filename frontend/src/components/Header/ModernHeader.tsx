/**
 * Modern E-Commerce Header
 * Clean, professional header with search, cart, and user menu
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Header,
  HeaderContainer,
  HeaderName,
  HeaderGlobalBar,
  HeaderGlobalAction,
  Search,
} from '@carbon/react';
import {
  ShoppingCart,
  User,
} from '@carbon/icons-react';
import { useCart } from '../../contexts/CartContext';
import './ModernHeader.scss';

interface ModernHeaderProps {
  userEmail?: string;
  onLogout: () => void;
  onSearch?: (query: string) => void;
}

export const ModernHeader: React.FC<ModernHeaderProps> = ({
  userEmail,
  onLogout,
  onSearch,
}) => {
  const navigate = useNavigate();
  const { itemCount, toggleCart } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  return (
    <HeaderContainer
      render={() => (
        <Header aria-label="CloudShop" className="modern-header">
          {/* Logo/Brand */}
          <HeaderName href="/" prefix="">
            <div className="modern-header__brand">
              <ShoppingCart size={24} className="modern-header__brand-icon" />
              <span className="modern-header__brand-text">CloudShop</span>
            </div>
          </HeaderName>

          {/* Search Bar */}
          <div className="modern-header__search">
            <form onSubmit={handleSearch}>
              <Search
                size="lg"
                placeholder="Search products..."
                labelText="Search"
                closeButtonLabelText="Clear search"
                value={searchQuery}
                onChange={handleSearchChange}
                onClear={() => setSearchQuery('')}
              />
            </form>
          </div>

          {/* Global Actions */}
          <HeaderGlobalBar className="modern-header__actions">
            {/* Shopping Cart */}
            <HeaderGlobalAction
              aria-label={`Shopping cart with ${itemCount} items`}
              onClick={toggleCart}
              className="modern-header__cart-button"
              tooltipAlignment="end"
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="modern-header__cart-badge">{itemCount}</span>
              )}
            </HeaderGlobalAction>

            {/* User Menu */}
            <div className="modern-header__user-menu">
              <HeaderGlobalAction
                aria-label="User menu"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="modern-header__user-button"
                tooltipAlignment="end"
              >
                <User size={20} />
              </HeaderGlobalAction>

              {/* User Dropdown */}
              {isUserMenuOpen && (
                <>
                  <div
                    className="modern-header__user-overlay"
                    onClick={() => setIsUserMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="modern-header__user-dropdown">
                    {userEmail && (
                      <div className="modern-header__user-email">{userEmail}</div>
                    )}
                    <button
                      className="modern-header__user-menu-item"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        navigate('/orders');
                      }}
                    >
                      My Orders
                    </button>
                    <div className="modern-header__user-divider" />
                    <button
                      className="modern-header__user-menu-item modern-header__user-menu-item--logout"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onLogout();
                      }}
                    >
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </HeaderGlobalBar>
        </Header>
      )}
    />
  );
};

export default ModernHeader;

// Made with Bob