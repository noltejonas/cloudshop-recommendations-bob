import React, { useState } from 'react';
import {
  Button,
  TextInput,
  Link,
  InlineNotification
} from '@carbon/react';
import {
  LogoFacebook,
  LogoTwitter,
  LogoInstagram,
  LogoLinkedin,
  LogoYoutube
} from '@carbon/icons-react';
import './Footer.scss';

interface FooterProps {
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  const [email, setEmail] = useState('');
  const [subscribeStatus, setSubscribeStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setSubscribeStatus('error');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSubscribeStatus('success');
      setEmail('');
      
      // Reset status after 5 seconds
      setTimeout(() => setSubscribeStatus('idle'), 5000);
    } catch (error) {
      setSubscribeStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className={`cloudshop-footer ${className}`}>
      {/* Newsletter Section */}
      <div className="footer-newsletter">
        <div className="footer-container">
          <div className="newsletter-content">
            <div className="newsletter-text">
              <h3>Get 10% off your first order</h3>
              <p>Subscribe to our newsletter for exclusive deals and updates</p>
            </div>
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <TextInput
                id="newsletter-email"
                type="email"
                placeholder="Enter your email"
                labelText=""
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                invalid={subscribeStatus === 'error'}
                invalidText="Please enter a valid email address"
              />
              <Button
                type="submit"
                disabled={isSubmitting || !email}
                className="newsletter-button"
              >
                {isSubmitting ? 'Subscribing...' : 'Subscribe'}
              </Button>
            </form>
            {subscribeStatus === 'success' && (
              <InlineNotification
                kind="success"
                title="Success!"
                subtitle="You've been subscribed to our newsletter"
                lowContrast
                hideCloseButton
                className="newsletter-notification"
              />
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="footer-main">
        <div className="footer-container">
          <div className="footer-grid">
            {/* Company Column */}
            <div className="footer-column">
              <h4>Company</h4>
              <ul>
                <li><Link href="/about">About Us</Link></li>
                <li><Link href="/careers">Careers</Link></li>
                <li><Link href="/press">Press</Link></li>
                <li><Link href="/blog">Blog</Link></li>
                <li><Link href="/sustainability">Sustainability</Link></li>
              </ul>
            </div>

            {/* Customer Service Column */}
            <div className="footer-column">
              <h4>Customer Service</h4>
              <ul>
                <li><Link href="/contact">Contact Us</Link></li>
                <li><Link href="/faq">FAQ</Link></li>
                <li><Link href="/shipping">Shipping Info</Link></li>
                <li><Link href="/returns">Returns & Exchanges</Link></li>
                <li><Link href="/size-guide">Size Guide</Link></li>
              </ul>
            </div>

            {/* Legal Column */}
            <div className="footer-column">
              <h4>Legal</h4>
              <ul>
                <li><Link href="/privacy">Privacy Policy</Link></li>
                <li><Link href="/terms">Terms of Service</Link></li>
                <li><Link href="/cookies">Cookie Policy</Link></li>
                <li><Link href="/imprint">Imprint</Link></li>
                <li><Link href="/accessibility">Accessibility</Link></li>
              </ul>
            </div>

            {/* Follow Us Column */}
            <div className="footer-column">
              <h4>Follow Us</h4>
              <div className="social-links">
                <Link href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <LogoFacebook size={24} />
                </Link>
                <Link href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                  <LogoTwitter size={24} />
                </Link>
                <Link href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <LogoInstagram size={24} />
                </Link>
                <Link href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <LogoLinkedin size={24} />
                </Link>
                <Link href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                  <LogoYoutube size={24} />
                </Link>
              </div>
              
              {/* Language & Currency Selector */}
              <div className="footer-selectors">
                <select className="footer-select" aria-label="Select language">
                  <option value="en">English</option>
                  <option value="de">Deutsch</option>
                  <option value="fr">Français</option>
                  <option value="es">Español</option>
                </select>
                <select className="footer-select" aria-label="Select currency">
                  <option value="USD">USD $</option>
                  <option value="EUR">EUR €</option>
                  <option value="GBP">GBP £</option>
                  <option value="JPY">JPY ¥</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods & Copyright */}
      <div className="footer-bottom">
        <div className="footer-container">
          <div className="footer-bottom-content">
            <div className="payment-methods">
              <span className="payment-label">We accept:</span>
              <div className="payment-icons">
                <span>💳 Visa</span>
                <span>💳 Mastercard</span>
                <span>💳 Amex</span>
                <span>💳 PayPal</span>
              </div>
            </div>
            <div className="copyright">
              <p>&copy; {currentYear} CloudShop. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

// Made with Bob
