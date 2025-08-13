# GreenCart Logistics - Delivery Simulation & KPI Dashboard

## 🚀 Project Overview

GreenCart Logistics is an internal tool designed for eco-friendly delivery company managers to simulate delivery operations, calculate KPIs, and optimize staffing, schedules, and routes. This full-stack application helps managers experiment with different configurations to see their effects on profits and efficiency.

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, bcryptjs
- **Validation**: express-validator
- **Testing**: Jest + Supertest

### Frontend
- **Framework**: React 18 with Hooks
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Forms**: React Hook Form
- **Notifications**: React Hot Toast

### Infrastructure
- **Database**: MongoDB Atlas (Cloud)
- **Backend Deployment**: Render/Railway
- **Frontend Deployment**: Vercel/Netlify

## 📁 Project Structure

```
/backend
  /src
    /models       # Mongoose schemas
    /routes       # API route definitions
    /controllers  # Business logic
    /middleware   # Custom middleware
    /utils        # Helper functions
  /tests          # Unit and integration tests
  package.json
  
/frontend
  /src
    /components   # Reusable UI components
    /pages        # Page components
    /hooks        # Custom React hooks
    /context      # React context providers
    /utils        # Helper functions
  package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account (or local MongoDB)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

5. Start development server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

## 🔐 Environment Variables

### Backend (.env)
- `NODE_ENV` - Application environment (development/production)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRES_IN` - JWT expiration time
- `FRONTEND_URL` - Frontend URL for CORS

### Frontend (.env)
- `VITE_API_URL` - Backend API base URL

## 📊 Key Features

### Dashboard
- **Total Profit**: Real-time profit calculations
- **Efficiency Score**: Delivery performance metrics
- **Interactive Charts**: 
  - On-time vs Late Deliveries
  - Fuel Cost Breakdown

### Simulation Engine
- **Input Parameters**: 
  - Number of available drivers
  - Route start time
  - Maximum hours per driver per day
- **Custom Business Rules**:
  - Late Delivery Penalty (₹50 for >10min late)
  - Driver Fatigue Rule (30% speed reduction after 8hrs)
  - High-Value Bonus (10% bonus for >₹1000 on-time orders)
  - Dynamic Fuel Cost Calculation

### Management Interfaces
- **Drivers**: Complete CRUD operations
- **Routes**: Route management with traffic levels
- **Orders**: Order tracking and assignment

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🚀 Deployment

### Backend (Render/Railway)
1. Create new web service
2. Connect GitHub repository
3. Set environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy

## 📖 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Resource Endpoints
- `GET/POST/PUT/DELETE /api/drivers` - Driver management
- `GET/POST/PUT/DELETE /api/routes` - Route management
- `GET/POST/PUT/DELETE /api/orders` - Order management

### Simulation Endpoints
- `POST /api/simulation/run` - Run delivery simulation
- `GET /api/simulation/history` - Get simulation history
- `GET /api/simulation/:id` - Get specific simulation result

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- CORS configuration
- Rate limiting
- Input validation and sanitization
- Helmet security headers

## 📈 Business Rules

1. **Late Delivery Penalty**: ₹50 penalty for deliveries > (base time + 10 minutes)
2. **Driver Fatigue**: 30% speed reduction for drivers working >8 hours
3. **High-Value Bonus**: 10% bonus for orders >₹1000 delivered on time
4. **Fuel Cost**: ₹5/km base + ₹2/km surcharge for high traffic
5. **Efficiency Score**: (On-time Deliveries / Total Deliveries) × 100

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

For questions about this assessment project:
- Email: career@purplemerit.com

---

**Assessment Timeline**: 24 hours from dataset receipt
**Submission Requirements**: GitHub repo, live deployment links, walkthrough video
# purple-express
