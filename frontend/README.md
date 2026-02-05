# CloudShop Frontend

React frontend with Carbon Design System for the CloudShop Recommendations Engine.

## Features

- 🎨 **Carbon Design System** - IBM's open-source design system
- ⚛️ **React 18** with TypeScript
- 🔐 **Authentication** - JWT-based login
- 📊 **Product Recommendations** - Personalized and trending products
- 🎯 **Responsive Design** - Mobile-first approach
- ⚡ **Vite** - Fast build tool and dev server

## Prerequisites

- Node.js 18+ and npm 9+
- Backend server running on `http://localhost:3000`

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

The app will be available at `http://localhost:3001`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   ├── ProductTile.tsx
│   │   └── ProductTile.scss
│   ├── pages/              # Page components
│   │   ├── LoginPage.tsx
│   │   ├── LoginPage.scss
│   │   ├── RecommendationsPage.tsx
│   │   └── RecommendationsPage.scss
│   ├── services/           # API services
│   │   └── api.ts
│   ├── types/              # TypeScript types
│   │   └── index.ts
│   ├── App.tsx             # Main app component
│   ├── App.scss
│   ├── main.tsx            # Entry point
│   └── index.scss          # Global styles
├── public/                 # Static assets
├── index.html             # HTML template
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies
```

## Demo Accounts

Use these accounts to test the recommendation engine:

| Email | Profile | Password |
|-------|---------|----------|
| alice@example.com | Tech enthusiast | Test123! |
| charlie@example.com | Fitness fan | Test123! |
| eve@example.com | Home worker | Test123! |
| grace@example.com | Fashion lover | Test123! |

## Features

### Login Page
- Simple authentication with email/password
- Demo account information displayed
- Error handling with inline notifications

### Recommendations Page
- **For You Tab** - Personalized recommendations using collaborative filtering
- **Trending Tab** - Most popular products in the last 30 days
- Product tiles with:
  - Product name and category
  - Recommendation score
  - Reason for recommendation
  - Click to view details
- Refresh button to reload recommendations
- Algorithm information display

### Carbon Components Used

- `Theme` - Dark theme (g100)
- `Header` - Navigation header
- `Content` - Main content wrapper
- `Grid` & `Column` - Responsive layout
- `ClickableTile` - Interactive product cards
- `Tabs` - Tab navigation
- `Button` - Actions
- `TextInput` - Form inputs
- `Loading` - Loading states
- `InlineNotification` - Error messages
- `Tag` - Category labels

## API Integration

The frontend communicates with the backend API:

- `POST /api/auth/login` - User authentication
- `GET /api/recommendations` - Personalized recommendations
- `GET /api/recommendations/trending` - Trending products

API calls are handled by the `api` service with:
- Automatic token management
- Request/response interceptors
- Error handling
- 401 redirect to login

## Styling

- **Carbon Design System** - Component styles
- **SCSS** - Custom styles with BEM methodology
- **CSS Variables** - Carbon design tokens
- **Responsive** - Mobile-first breakpoints

## Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000
```

## Building for Production

```bash
# Build
npm run build

# Preview build
npm run preview
```

The build output will be in the `dist/` directory.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Port already in use
Change the port in `vite.config.ts`:
```typescript
server: {
  port: 3002, // Change to any available port
}
```

### API connection errors
1. Ensure backend is running on `http://localhost:3000`
2. Check CORS configuration in backend
3. Verify `VITE_API_URL` in `.env`

### TypeScript errors
Run `npm install` to ensure all type definitions are installed.

## License

MIT