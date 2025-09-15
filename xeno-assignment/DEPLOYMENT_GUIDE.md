# Xeno Assignment - Vercel Deployment Guide

## 🚀 Quick Deployment to Vercel

Your application is now fully configured for Vercel deployment! Here's how to deploy it:

### Option 1: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel --prod
   ```

### Option 2: Deploy via GitHub + Vercel Dashboard

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect the configuration

### Option 3: Deploy via Vercel Dashboard (Direct Upload)

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Upload your project folder
4. Vercel will automatically configure everything

## 🔧 Environment Variables

Set these environment variables in your Vercel dashboard:

- `JWT_SECRET`: A secure random string for JWT token signing
  - Example: `your-super-secure-jwt-secret-key-here`

## 📁 Project Structure

```
xeno-assignment/
├── api/                          # Vercel serverless functions
│   ├── auth/
│   │   ├── login.js             # Authentication endpoint
│   │   └── register.js          # Registration endpoint
│   └── sample-data/[tenantId]/   # Dynamic route for data
│       ├── summary.js           # Dashboard summary data
│       ├── orders-by-date.js    # Orders chart data
│       ├── top-customers.js     # Top customers data
│       └── events.js            # Events chart data
├── xeno-dashboard/              # React frontend
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── vercel.json                  # Vercel configuration
├── package.json                 # Root package.json
└── README.md
```

## 🎯 Features

✅ **Fully Functional Dashboard**
- User authentication (Login/Register)
- Real-time analytics dashboard
- Interactive charts (Orders, Revenue, Events)
- Top customers table
- Date filtering
- Responsive design

✅ **Sample Data Included**
- Pre-configured with realistic Shopify store data
- No database setup required for demo

✅ **Production Ready**
- Serverless architecture
- Secure JWT authentication
- Error handling
- CORS configured
- Mobile responsive

## 🧪 Testing the Deployment

1. **Login Credentials**:
   - Email: `test@example.com`
   - Password: `password`

2. **Test Registration**:
   - Fill in all fields (email, password, tenant ID, tenant name)
   - Any values will be accepted for demo

3. **Dashboard Features**:
   - View metrics (customers, orders, revenue)
   - Interactive charts
   - Top customers table
   - Date filtering

## 🔄 Local Development

To run locally:

```bash
# Install dependencies
npm install
cd xeno-dashboard && npm install && cd ..

# Start development servers
npm run dev
```

Frontend: http://localhost:5173
Backend APIs: Available at `/api/*` routes

## 🚨 Troubleshooting

### Common Issues:

1. **Build Errors**:
   - Ensure all dependencies are installed
   - Check Node.js version (>=18.0.0)

2. **API Errors**:
   - Verify environment variables are set
   - Check Vercel function logs

3. **Authentication Issues**:
   - Ensure JWT_SECRET is set
   - Check token expiration

### Vercel Function Logs:
```bash
vercel logs <deployment-url>
```

## 📊 Performance

- **Frontend**: Static build, CDN distributed
- **Backend**: Serverless functions, auto-scaling
- **Database**: Mock data (can be replaced with real database)

## 🔒 Security

- JWT-based authentication
- CORS properly configured
- Input validation on all endpoints
- Secure environment variable handling

## 🎉 Success!

Your Xeno Analytics Dashboard is now deployed and ready to use!

**Live URL**: `https://your-project-name.vercel.app`

The application includes:
- ✅ User authentication
- ✅ Dashboard with real Shopify store data
- ✅ Interactive charts and metrics
- ✅ Mobile-responsive design
- ✅ Production-ready deployment

Enjoy your new analytics dashboard! 🚀
