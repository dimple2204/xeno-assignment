# Xeno Assignment - Demo Guide

## Overview
This is a Shopify store analytics dashboard that displays customer insights, order data, and revenue metrics.

## Quick Start

### 1. Start the Backend Server
```bash
cd backend
npm install
npm start
```
The backend will run on http://localhost:4000

### 2. Start the Frontend
```bash
cd xeno-dashboard
npm install
npm run dev
```
The frontend will run on http://localhost:5173

## Testing the Application

### Option 1: Quick Login (Recommended)
1. Go to http://localhost:5173/login
2. Use these credentials:
   - **Email**: test@example.com
   - **Password**: password
   - **Tenant ID**: tenant-123 (optional - will be auto-detected)

### Option 2: Onboarding
1. Go to http://localhost:5173/onboard
2. Fill in any details (all fields are required but will be accepted)
3. You'll be automatically logged in after registration

## Features Demonstrated

### Dashboard Components
- **Metrics Cards**: Total customers, orders, and revenue
- **Orders Chart**: Line chart showing orders and revenue over time
- **Events Chart**: Bar chart showing event counts by date
- **Top Customers Table**: Top 5 customers by spend

### Data Sources
Currently using sample data endpoints for demonstration:
- `/api/sample-data/:tenantId/summary`
- `/api/sample-data/:tenantId/orders-by-date`
- `/api/sample-data/:tenantId/top-customers`
- `/api/sample-data/:tenantId/events`

## API Endpoints

### Authentication
- `POST /api/mock-auth/login` - Login with mock credentials
- `POST /api/mock-auth/register` - Register new user (mock)

### Data Endpoints
- `GET /api/sample-data/:tenantId/summary` - Dashboard summary
- `GET /api/sample-data/:tenantId/orders-by-date` - Orders by date
- `GET /api/sample-data/:tenantId/top-customers` - Top customers
- `GET /api/sample-data/:tenantId/events` - Events by date

## Production Setup (Optional)

For production use with real database:

1. **Start PostgreSQL Database**:
   ```bash
   docker-compose up -d
   ```

2. **Run Database Migrations**:
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma generate
   ```

3. **Switch to Real APIs**:
   Update frontend to use `/api/auth/*` and `/api/insights/*` endpoints instead of mock endpoints.

## Troubleshooting

- **Backend not starting**: Check if port 4000 is available
- **Frontend not starting**: Check if port 5173 is available
- **Database errors**: Use mock endpoints for testing without database
- **CORS errors**: Backend is configured to allow all origins for development

## File Structure
```
xeno-assignment/
├── backend/                 # Node.js/Express backend
│   ├── server.js           # Main server file with all APIs
│   ├── db.js              # Prisma database client
│   ├── prisma/            # Database schema and migrations
│   └── .env               # Environment variables
├── xeno-dashboard/         # React frontend
│   ├── src/
│   │   ├── pages/         # Login, Onboard, Dashboard pages
│   │   ├── components/    # Reusable UI components
│   │   └── styles/        # CSS styles
│   └── package.json
└── docker-compose.yml     # PostgreSQL database setup
```
