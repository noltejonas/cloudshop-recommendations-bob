/**
 * CloudShop Frontend App
 *
 * Main application component with Carbon Design System
 * Optimized with lazy loading, error boundaries, and performance enhancements
 */

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Theme, Content, Loading } from '@carbon/react';
import { ModernHeader } from './components/Header/ModernHeader';
import { CartDrawer } from './components/Cart/CartDrawer';
import Footer from './components/Footer/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import NewsletterModal from './components/NewsletterModal';
import CookieConsent from './components/CookieConsent';
import { ToastContainer } from './components/Toast';
import { CartProvider } from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { OrderProvider } from './contexts/OrderContext';
import { useToast } from './hooks/useToast';
import { api } from './services/api';
import './App.scss';

// Lazy load pages for code splitting
const RecommendationsPage = lazy(() => import('./pages/RecommendationsPage').then(m => ({ default: m.RecommendationsPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then(m => ({ default: m.CheckoutPage })));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage').then(m => ({ default: m.OrderConfirmationPage })));
const OrderHistoryPage = lazy(() => import('./pages/OrderHistoryPage').then(m => ({ default: m.OrderHistoryPage })));
const OrderDetailsPage = lazy(() => import('./pages/OrderDetailsPage').then(m => ({ default: m.OrderDetailsPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const ErrorPage = lazy(() => import('./pages/ErrorPage').then(m => ({ default: m.ErrorPage })));

// Loading fallback component
const PageLoader = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    minHeight: '60vh' 
  }}>
    <Loading description="Loading page..." withOverlay={false} />
  </div>
);

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { toasts } = useToast();

  useEffect(() => {
    // Check if user is authenticated on mount
    const checkAuth = () => {
      const authenticated = api.isAuthenticated();
      setIsAuthenticated(authenticated);
      
      // Get user email from token if authenticated
      if (authenticated) {
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setUserEmail(payload.email || '');
          } catch (e) {
            console.error('Error parsing token:', e);
          }
        }
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  // Add skip to content link for accessibility
  useEffect(() => {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.className = 'skip-to-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.setAttribute('tabindex', '0');
    document.body.insertBefore(skipLink, document.body.firstChild);

    return () => {
      if (skipLink.parentNode) {
        skipLink.parentNode.removeChild(skipLink);
      }
    };
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    // Get user email after login
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserEmail(payload.email || '');
      } catch (e) {
        console.error('Error parsing token:', e);
      }
    }
  };

  const handleLogout = () => {
    api.logout();
    setIsAuthenticated(false);
    setUserEmail('');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <div className="app">
      {isAuthenticated && (
        <ModernHeader
          userEmail={userEmail}
          onLogout={handleLogout}
          onSearch={handleSearch}
        />
      )}

      <Content id="main-content" role="main">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route
                path="/login"
                element={
                  !isAuthenticated ? (
                    <LoginPage onLogin={handleLogin} />
                  ) : (
                    <Navigate to="/" replace />
                  )
                }
              />

              {/* Protected Routes */}
              <Route
                path="/"
                element={
                  isAuthenticated ? (
                    <RecommendationsPage searchQuery={searchQuery} />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route
                path="/recommendations"
                element={
                  isAuthenticated ? (
                    <RecommendationsPage searchQuery={searchQuery} />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route
                path="/checkout"
                element={
                  isAuthenticated ? (
                    <CheckoutPage />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route
                path="/order-confirmation/:orderId"
                element={
                  isAuthenticated ? (
                    <OrderConfirmationPage />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route
                path="/orders"
                element={
                  isAuthenticated ? (
                    <OrderHistoryPage />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route
                path="/orders/:orderId"
                element={
                  isAuthenticated ? (
                    <OrderDetailsPage />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />

              {/* Error Pages */}
              <Route path="/error" element={<ErrorPage />} />
              <Route path="/404" element={<NotFoundPage />} />

              {/* Catch all - 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </Content>

      {isAuthenticated && (
        <>
          <CartDrawer />
          <NewsletterModal />
        </>
      )}

      <Footer />
      <CookieConsent />
      <ToastContainer toasts={toasts} />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Theme theme="g100">
        <ErrorBoundary>
          <WishlistProvider>
            <CartProvider>
              <OrderProvider>
                <AppContent />
              </OrderProvider>
            </CartProvider>
          </WishlistProvider>
        </ErrorBoundary>
      </Theme>
    </Router>
  );
}

export default App;

// Made with Bob
