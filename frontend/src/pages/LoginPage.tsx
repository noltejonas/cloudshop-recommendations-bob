/**
 * LoginPage
 * 
 * Simple login page for authentication
 */

import React, { useState } from 'react';
import {
  Grid,
  Column,
  Form,
  TextInput,
  Button,
  InlineNotification,
} from '@carbon/react';
import { Login } from '@carbon/icons-react';
import { api } from '../services/api';
import './LoginPage.scss';

interface LoginPageProps {
  onLogin: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('alice@example.com');
  const [password, setPassword] = useState('Test123!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.login({ email, password });
      onLogin();
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Grid>
        <Column lg={{ span: 6, offset: 5 }} md={{ span: 6, offset: 1 }} sm={4}>
          <div className="login-page__container">
            <div className="login-page__header">
              <h1 className="login-page__title">CloudShop</h1>
              <p className="login-page__subtitle">Sign in to view your recommendations</p>
            </div>

            {error && (
              <InlineNotification
                kind="error"
                title="Login Failed"
                subtitle={error}
                onCloseButtonClick={() => setError(null)}
                lowContrast
              />
            )}

            <Form onSubmit={handleSubmit} className="login-page__form">
              <TextInput
                id="email"
                labelText="Email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />

              <TextInput
                id="password"
                type="password"
                labelText="Password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />

              <Button
                type="submit"
                renderIcon={Login}
                disabled={loading}
                className="login-page__submit"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </Form>

            <div className="login-page__demo-info">
              <h3>Demo Accounts</h3>
              <p>Use any of these accounts to test the recommendation engine:</p>
              <ul>
                <li><strong>alice@example.com</strong> - Tech enthusiast</li>
                <li><strong>charlie@example.com</strong> - Fitness fan</li>
                <li><strong>eve@example.com</strong> - Home worker</li>
              </ul>
              <p className="login-page__demo-password">
                Password for all accounts: <strong>Test123!</strong>
              </p>
            </div>
          </div>
        </Column>
      </Grid>
    </div>
  );
};

export default LoginPage;

// Made with Bob
