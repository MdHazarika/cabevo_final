# CABevo Ride - Real-Time Cab Booking Platform

A comprehensive real-time cab booking platform with four separate panels: Customer, Driver, Managing Team, and Admin.

## Features

### Customer Panel
- User registration and login with JWT authentication
- Ride booking with multiple vehicle options (Bike, Auto, Mini, Sedan, SUV)
- Real-time ride tracking
- Payment options (Cash, Mock UPI, Mock Card)
- Ride history and invoice download
- Profile management and saved addresses
- Support ticket system

### Driver Panel
- Driver registration with document verification
- Go online/offline status toggle
- Real-time ride request notifications
- Ride acceptance/rejection with timer
- Earnings dashboard (daily, weekly, monthly)
- Wallet system with minimum balance requirement (₹150)
- Profile management

### Managing Team Panel
- Real-time ride monitoring
- Driver performance tracking
- Support ticket management
- Dashboard with key metrics

### Admin Panel
- User and driver management
- Driver approval/rejection system
- Pricing settings management
- Coupon creation and management
- Payment and transaction monitoring
- Comprehensive dashboard with reports

## Tech Stack

### Frontend
- React 19.2.5
- React Router DOM 6.21.1
- Socket.io Client 4.7.2
- Axios 1.6.2
- Context API for state management

### Backend
- Node.js with Express
- Socket.io for real-time communication
- PostgreSQL database
- JWT authentication
- Bcrypt for password hashing
- Joi for validation

### Architecture
- Monolithic backend (Node.js/Express)
- REST API
- WebSocket for real-time features
- Single PostgreSQL database

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd cabevo_final
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
cd ..
```

### 4. Setup PostgreSQL Database

Create a PostgreSQL database named `cabevo`:

```bash
psql -U postgres
CREATE DATABASE cabevo;
\q
```

Run the database schema:

```bash
psql -U postgres -d cabevo -f server/config/schema.sql
```

### 5. Configure Environment Variables

#### Frontend (.env in root directory)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

#### Backend (server/.env)
```env
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cabevo
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
JWT_EXPIRE=7d

# Google Maps API
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# CORS
CLIENT_URL=http://localhost:3000
```

**Important:** Change the JWT_SECRET and DB_PASSWORD to secure values in production.

## Running the Application

### Start Backend Server

```bash
cd server
node index.js
```

The backend server will run on `http://localhost:5000`

### Start Frontend Development Server

Open a new terminal:

```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Default Credentials

### Admin
- Email: `admin@cabevo.com`
- Password: `admin123`

### Manager
- Email: `manager@cabevo.com`
- Password: `manager123`

### Customer & Driver
- Register through the application

## Project Structure

```
cabevo_final/
├── public/                 # Static assets
├── server/                 # Backend server
│   ├── config/            # Database configuration and schema
│   ├── middleware/        # Authentication and validation
│   ├── routes/            # API endpoints
│   ├── utils/             # Helper functions
│   ├── index.js           # Server entry point
│   ├── package.json       # Backend dependencies
│   └── .env               # Backend environment variables
├── src/                   # Frontend source
│   ├── context/           # React Context providers
│   ├── pages/             # Page components
│   │   ├── customer/      # Customer panel pages
│   │   ├── driver/        # Driver panel pages
│   │   ├── manager/       # Manager panel pages
│   │   └── admin/         # Admin panel pages
│   ├── App.js             # Main app component with routing
│   ├── index.js           # Entry point
│   └── index.css          # Global styles
├── .env                   # Frontend environment variables
├── package.json           # Frontend dependencies
└── README.md              # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Customer registration
- `POST /api/auth/login` - Customer login
- `POST /api/auth/driver/register` - Driver registration
- `POST /api/auth/driver/login` - Driver login
- `POST /api/auth/admin/login` - Admin login

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/rides` - Get ride history
- `GET /api/users/addresses` - Get saved addresses
- `POST /api/users/addresses` - Add saved address

### Drivers
- `GET /api/drivers/profile` - Get driver profile
- `PUT /api/drivers/status` - Toggle online status
- `PUT /api/drivers/location` - Update location
- `GET /api/drivers/earnings` - Get earnings
- `GET /api/drivers/wallet` - Get wallet balance
- `GET /api/drivers/rides` - Get driver rides

### Rides
- `POST /api/rides/book` - Book a ride
- `GET /api/rides/:id` - Get ride details
- `PUT /api/rides/:id/status` - Update ride status
- `POST /api/rides/:id/accept` - Accept ride
- `POST /api/rides/:id/cancel` - Cancel ride
- `POST /api/rides/estimate` - Get fare estimate
- `GET /api/rides/nearby-drivers` - Find nearby drivers

### Payments
- `POST /api/payments` - Process payment
- `GET /api/payments/ride/:ride_id` - Get payment details
- `GET /api/payments/history` - Get payment history
- `POST /api/payments/coupon` - Apply coupon

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/drivers` - Get all drivers
- `PUT /api/admin/drivers/:id/approve` - Approve driver
- `PUT /api/admin/drivers/:id/reject` - Reject driver
- `GET /api/admin/rides` - Get all rides
- `GET /api/admin/pricing` - Get pricing settings
- `PUT /api/admin/pricing/:id` - Update pricing
- `GET /api/admin/coupons` - Get coupons
- `POST /api/admin/coupons` - Create coupon
- `DELETE /api/admin/coupons/:id` - Delete coupon
- `GET /api/admin/dashboard/stats` - Get dashboard statistics

### Support
- `POST /api/support/tickets` - Create support ticket
- `GET /api/support/tickets` - Get user tickets
- `GET /api/support/admin/tickets` - Get all tickets (admin)
- `PUT /api/support/admin/tickets/:id` - Update ticket (admin)

## Socket.io Events

### Client to Server
- `user:connect` - User connects
- `driver:connect` - Driver connects
- `driver:location` - Update driver location
- `ride:status:update` - Update ride status
- `ride:request` - Send ride request

### Server to Client
- `driver:location:update` - Driver location update
- `ride:status:changed` - Ride status changed
- `ride:request:new` - New ride request
- `ride:response:received` - Ride response received
- `ride:accepted` - Ride accepted
- `ride:cancelled` - Ride cancelled

## Driver Allocation System

The system implements a smart driver allocation algorithm:

1. **3km Radius**: First searches for drivers within 3km
2. **6km Radius**: If no drivers found, expands to 6km
3. **9km Radius**: If still no drivers, expands to 9km
4. **Selection**: Prioritizes nearest available drivers
5. **Timeout**: Driver has 10-15 seconds to accept/reject
6. **Fallback**: If rejected or timeout, moves to next driver

## Vehicle Types and Pricing

Default pricing (configurable via Admin Panel):

| Vehicle Type | Base Fare | Per KM | Per Minute |
|--------------|-----------|--------|------------|
| Bike         | ₹30       | ₹10    | ₹1.50      |
| Auto         | ₹40       | ₹12    | ₹2.00      |
| Mini         | ₹50       | ₹15    | ₹2.50      |
| Sedan        | ₹60       | ₹18    | ₹3.00      |
| SUV          | ₹80       | ₹22    | ₹3.50      |

## Google Maps Integration (Optional)

To enable Google Maps integration:

1. Get a Google Maps API Key from [Google Cloud Console](https://console.cloud.google.com)
2. Enable the following APIs:
   - Maps JavaScript API
   - Places API
   - Directions API
3. Add the API key to both `.env` files:
   - Frontend: `REACT_APP_GOOGLE_MAPS_API_KEY`
   - Backend: `GOOGLE_MAPS_API_KEY`

## Building for Production

### Frontend
```bash
npm run build
```
This creates an optimized production build in the `build/` folder.

### Backend
The backend is production-ready. Ensure to:
- Set `NODE_ENV=production` in server/.env
- Use a strong JWT_SECRET
- Use a production database
- Set up proper CORS origins
- Use HTTPS in production

## Deployment

### Frontend Deployment Options
- Vercel
- Netlify
- AWS S3 + CloudFront
- Heroku
- Any static hosting service

### Backend Deployment Options
- Heroku
- Railway
- Render
- AWS EC2
- DigitalOcean
- Any Node.js hosting service

### Database
- PostgreSQL on AWS RDS
- PostgreSQL on Railway
- PostgreSQL on Heroku
- PostgreSQL on DigitalOcean

## Security Considerations

1. **JWT Secret**: Use a strong, random JWT secret in production
2. **Database Password**: Use a strong database password
3. **HTTPS**: Always use HTTPS in production
4. **Environment Variables**: Never commit .env files
5. **Rate Limiting**: Rate limiting is implemented on API endpoints
6. **Input Validation**: All inputs are validated using Joi
7. **Password Hashing**: Passwords are hashed using bcrypt
8. **SQL Injection**: Parameterized queries prevent SQL injection

## Troubleshooting

### Backend won't start
- Check if PostgreSQL is running
- Verify database credentials in server/.env
- Check if port 5000 is available

### Frontend can't connect to backend
- Verify REACT_APP_API_URL in .env
- Check if backend server is running
- Check CORS settings in server/.env

### Socket.io connection issues
- Ensure both frontend and backend are running
- Check firewall settings
- Verify WebSocket support in hosting environment

### Database connection errors
- Verify PostgreSQL is running
- Check database credentials
- Ensure database `cabevo` exists
- Run schema.sql if tables are missing

## Future Enhancements

- Google Maps integration for real-time tracking
- Push notifications (FCM)
- Payment gateway integration (Razorpay, Stripe)
- Advanced analytics dashboard
- Multi-language support
- Dark mode
- Mobile app (React Native)
- Advanced driver matching algorithm
- Surge pricing
- Scheduled rides
- Ride sharing

## License

This project is for demonstration purposes.

## Support

For support, please open an issue in the repository or contact the development team.

## Acknowledgments

- Built with React and Node.js
- Real-time communication via Socket.io
- Database: PostgreSQL
- Icons: Emojis used for simplicity
