import React, { useState, useEffect } from 'react';
import { TextInput, Button } from '@carbon/react';
import { Close } from '@carbon/icons-react';
import './NewsletterModal.scss';

export const NewsletterModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const wasShown = localStorage.getItem('newsletter_shown');
    if (wasShown) return;

    const timer = setTimeout(() => setIsOpen(true), 30000);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('newsletter_shown', 'true');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className="newsletter-modal-overlay" onClick={handleClose}>
      <div className="newsletter-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="newsletter-modal-close" onClick={handleClose}>
          <Close size={24} />
        </button>
        <div className="newsletter-modal-form">
          <h2>Get 15% Off!</h2>
          <p>Join our newsletter for exclusive deals</p>
          <form onSubmit={handleSubmit}>
            <TextInput
              id="modal-email"
              type="email"
              placeholder="Enter your email"
              labelText="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" size="lg">Get My Discount</Button>
            <button type="button" className="newsletter-modal-decline" onClick={handleClose}>
              No thanks
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewsletterModal;
