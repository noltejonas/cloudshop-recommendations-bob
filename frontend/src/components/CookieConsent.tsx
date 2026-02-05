import React, { useState, useEffect } from 'react';
import { Button, Modal, Checkbox } from '@carbon/react';
import './CookieConsent.scss';

const COOKIE_CONSENT_KEY = 'cloudshop_cookie_consent';

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
}

export const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
    preferences: false
  });

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      setIsVisible(true);
    } else {
      try {
        const saved = JSON.parse(consent);
        setPreferences(saved);
      } catch (e) {
        setIsVisible(true);
      }
    }
  }, []);

  const savePreferences = (prefs: CookiePreferences) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(prefs));
    setIsVisible(false);
    setShowSettings(false);
    
    // Apply cookie preferences
    if (!prefs.analytics) {
      // Disable analytics cookies
      document.cookie.split(";").forEach((c) => {
        if (c.trim().startsWith('_ga') || c.trim().startsWith('_gid')) {
          document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
        }
      });
    }
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      analytics: true,
      marketing: true,
      preferences: true
    };
    savePreferences(allAccepted);
  };

  const handleRejectAll = () => {
    const onlyNecessary: CookiePreferences = {
      necessary: true,
      analytics: false,
      marketing: false,
      preferences: false
    };
    savePreferences(onlyNecessary);
  };

  const handleSaveCustom = () => {
    savePreferences(preferences);
  };

  if (!isVisible) return null;

  return (
    <>
      <div className="cookie-consent-banner" role="dialog" aria-label="Cookie consent">
        <div className="cookie-consent-content">
          <div className="cookie-consent-text">
            <h3>We value your privacy</h3>
            <p>
              We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. 
              By clicking "Accept All", you consent to our use of cookies.
            </p>
          </div>
          <div className="cookie-consent-actions">
            <Button kind="primary" onClick={handleAcceptAll}>
              Accept All
            </Button>
            <Button kind="secondary" onClick={handleRejectAll}>
              Reject All
            </Button>
            <Button kind="ghost" onClick={() => setShowSettings(true)}>
              Customize
            </Button>
          </div>
        </div>
      </div>

      <Modal
        open={showSettings}
        onRequestClose={() => setShowSettings(false)}
        modalHeading="Cookie Settings"
        primaryButtonText="Save Preferences"
        secondaryButtonText="Cancel"
        onRequestSubmit={handleSaveCustom}
        size="lg"
      >
        <div className="cookie-settings">
          <div className="cookie-category">
            <Checkbox
              id="necessary"
              labelText="Necessary Cookies"
              checked={preferences.necessary}
              disabled
            />
            <p className="cookie-description">
              These cookies are essential for the website to function properly. They cannot be disabled.
            </p>
          </div>

          <div className="cookie-category">
            <Checkbox
              id="analytics"
              labelText="Analytics Cookies"
              checked={preferences.analytics}
              onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
            />
            <p className="cookie-description">
              These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.
            </p>
          </div>

          <div className="cookie-category">
            <Checkbox
              id="marketing"
              labelText="Marketing Cookies"
              checked={preferences.marketing}
              onChange={(e) => setPreferences({ ...preferences, marketing: e.target.checked })}
            />
            <p className="cookie-description">
              These cookies are used to track visitors across websites to display relevant advertisements.
            </p>
          </div>

          <div className="cookie-category">
            <Checkbox
              id="preferences"
              labelText="Preference Cookies"
              checked={preferences.preferences}
              onChange={(e) => setPreferences({ ...preferences, preferences: e.target.checked })}
            />
            <p className="cookie-description">
              These cookies enable the website to remember choices you make and provide enhanced features.
            </p>
          </div>

          <div className="cookie-policy-link">
            <p>
              For more information, please read our{' '}
              <a href="/cookies" target="_blank" rel="noopener noreferrer">
                Cookie Policy
              </a>
              {' '}and{' '}
              <a href="/privacy" target="_blank" rel="noopener noreferrer">
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CookieConsent;

// Made with Bob
