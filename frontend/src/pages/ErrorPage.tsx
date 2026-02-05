import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@carbon/react';
import { Renew, Home } from '@carbon/icons-react';
import './ErrorPage.scss';

export const ErrorPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="error-page">
      <div className="error-page-content">
        <h1>500 - Server Error</h1>
        <p>We're experiencing technical difficulties.</p>
        <div className="error-page-actions">
          <Button kind="primary" renderIcon={Renew} onClick={() => window.location.reload()}>
            Reload Page
          </Button>
          <Button kind="secondary" renderIcon={Home} onClick={() => navigate('/')}>
            Go to Homepage
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
