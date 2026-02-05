import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@carbon/react';
import { Home } from '@carbon/icons-react';
import './NotFoundPage.scss';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="not-found-page">
      <div className="not-found-content">
        <h1 className="not-found-404">404</h1>
        <h2>Page Not Found</h2>
        <p>Sorry, we couldn't find the page you're looking for.</p>
        <Button kind="primary" renderIcon={Home} onClick={() => navigate('/')}>
          Go to Homepage
        </Button>
      </div>
    </div>
  );
};

export default NotFoundPage;
