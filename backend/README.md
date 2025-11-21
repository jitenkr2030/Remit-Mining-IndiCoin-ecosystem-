# IndiRemit Backend API

A comprehensive backend API for IndiRemit - the revolutionary remittance and payments application powered by IndiCoin blockchain.

## 🚀 Features

### Core Functionality
- **Multi-Wallet System**: IndiCoin, INR, Savings, Insurance, Investment wallets
- **Transaction Processing**: International & domestic transfers with real-time settlement
- **User Management**: Complete user authentication, KYC, and profile management
- **Investment Platform**: SIP management, digital gold, goal-based investments
- **Insurance System**: Policy management, premium processing, claim handling
- **Agent Network**: GPS-based agent finder for rural India operations
- **Bill Payments**: Electricity, water, mobile, DTH, gas, and more
- **Gamification**: Points, badges, leaderboards, and financial literacy rewards

### Security & Compliance
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with configurable rounds
- **KYC Integration**: Aadhaar eKYC and PAN verification
- **AML Compliance**: Built-in anti-money laundering checks
- **Audit Logging**: Complete transaction and user activity tracking
- **Rate Limiting**: API rate limiting and DDoS protection
- **Input Validation**: Comprehensive request validation using Joi

### Blockchain Integration
- **IndiCoin Node**: Direct integration with IndiCoin blockchain
- **Wallet Generation**: Secure address and key management
- **Transaction Broadcasting**: Real-time blockchain transaction processing
- **Balance Queries**: Live blockchain balance checking

### Multi-Language Support
- **8 Indian Languages**: Hindi, English, Bhojpuri, Tamil, Telugu, Kannada, Bengali, Marathi
- **Localized Content**: UI translations and regional formatting

## 🛠️ Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL with advanced indexing
- **Authentication**: JWT with refresh token support
- **Validation**: Joi for request validation
- **Logging**: Winston with structured logging
- **Real-time**: Socket.IO for live updates
- **Security**: Helmet, CORS, rate limiting
- **File Storage**: AWS S3 compatible storage
- **APIs**: RESTful API design with OpenAPI documentation

## 📋 Prerequisites

Before running the IndiRemit backend, ensure you have:

1. **Node.js** (v18.0.0 or higher)
2. **PostgreSQL** (v13 or higher)
3. **Redis** (v6 or higher) - for caching and sessions
4. **Git** for cloning the repository

### External Services (Optional)
- **Twilio**: For SMS and WhatsApp notifications
- **SendGrid/SMTP**: For email services
- **AWS S3**: For file storage
- **IndiCoin Node**: For blockchain integration

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=indiremite_db
DB_USER=your_db_username
DB_PASSWORD=your_db_password

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# IndiCoin Blockchain
INDICOIN_RPC_HOST=localhost
INDICOIN_RPC_PORT=5533
INDICOIN_RPC_USER=your_rpc_user
INDICOIN_RPC_PASSWORD=your_rpc_password

# External APIs (Optional)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
```

### 4. Database Setup

```bash
# Create database
createdb indiremite_db

# Run migrations
npm run migrate

# Seed initial data (optional)
npm run seed
```

### 5. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 📊 Database Schema

The backend includes a comprehensive database schema with the following main tables:

### Core Tables
- **users**: User accounts with KYC status
- **wallets**: Multi-wallet system
- **transactions**: Complete transaction history
- **beneficiaries**: Saved recipient information

### Financial Tables
- **investment_portfolios**: User investment portfolios
- **sip_investments**: Systematic Investment Plans
- **digital_gold_investments**: Gold investments
- **insurance_policies**: Insurance policy management
- **insurance_claims**: Claims processing

### Network Tables
- **agents**: Rural India agent network
- **bill_categories**: Bill payment categories
- **bill_providers**: Payment service providers

### System Tables
- **notifications**: User notifications
- **audit_logs**: Compliance and audit trail
- **system_settings**: Configuration management

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/send-otp` - Send OTP for verification
- `POST /api/auth/verify-otp` - Verify phone number
- `POST /api/auth/refresh-token` - Refresh access token

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/change-password` - Change password
- `POST /api/users/update-pin` - Set/Update PIN
- `GET /api/users/dashboard` - Dashboard data

### Wallets
- `GET /api/wallets` - Get all user wallets
- `POST /api/wallets` - Create new wallet
- `GET /api/wallets/:walletId` - Get wallet details
- `GET /api/wallets/:walletId/balance` - Get wallet balance
- `POST /api/wallets/transfer` - Transfer funds

### Transactions
- `GET /api/transactions` - Get transaction history
- `POST /api/transactions` - Create new transaction
- `GET /api/transactions/:id` - Get transaction details

### Remittance
- `POST /api/remit/send` - Send money internationally
- `GET /api/remit/calculate-fees` - Calculate transfer fees
- `GET /api/remit/exchange-rate` - Get current exchange rates

### Investments
- `GET /api/investments` - Get investment portfolios
- `POST /api/investments/sip` - Create SIP investment
- `POST /api/investments/gold` - Purchase digital gold
- `POST /api/investments/goals` - Create goal-based investment

### Insurance
- `GET /api/insurance/policies` - Get insurance policies
- `POST /api/insurance/policies` - Purchase insurance
- `POST /api/insurance/claims` - File insurance claim
- `GET /api/insurance/premium` - Get premium information

### Agents
- `GET /api/agents/nearby` - Find nearby agents
- `GET /api/agents/:id` - Get agent details
- `POST /api/agents/reviews` - Review an agent

### Bill Payments
- `GET /api/bills/categories` - Get bill categories
- `POST /api/bills/pay` - Pay a bill
- `GET /api/bills/history` - Get payment history
- `POST /api/bills/autopay` - Setup auto-pay

### Admin (Restricted)
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/users` - User management
- `GET /api/admin/transactions` - Transaction monitoring
- `POST /api/admin/compliance/report` - Generate compliance report

## 🔧 Configuration

### Environment Variables

Key configuration options:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/indiremite_db

# Security
JWT_SECRET=your-secret-key
BCRYPT_ROUNDS=12

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# External Services
TWILIO_ACCOUNT_SID=your_twilio_sid
SMTP_HOST=smtp.gmail.com
```

### Feature Flags

Control features via environment variables:

```env
ENABLE_QUANTUM_FRAUD_DETECTION=false
ENABLE_BIOMETRIC_LOGIN=true
ENABLE_GAMIFICATION=true
ENABLE_EMERGENCY_FEATURES=true
```

## 🔒 Security Features

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC)
- Multi-factor authentication support
- PIN-based quick access

### Data Protection
- Password hashing with bcrypt
- Sensitive data encryption
- SQL injection protection
- XSS protection with helmet

### Compliance & Monitoring
- Complete audit logging
- AML compliance checks
- Rate limiting per IP
- Suspicious activity detection

### API Security
- Request validation with Joi
- CORS configuration
- Input sanitization
- Error handling without data exposure

## 📱 Real-time Features

The backend supports real-time updates via Socket.IO:

- **Transaction Updates**: Live transaction status changes
- **Balance Updates**: Real-time wallet balance changes
- **Notifications**: Instant push notifications
- **Agent Status**: Live agent availability updates

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- authController.test.js
```

## 📈 Performance Optimization

### Database Optimization
- Advanced indexing for fast queries
- Connection pooling
- Query optimization
- Automated cleanup of old records

### Caching Strategy
- Redis for session management
- Exchange rate caching
- User profile caching
- Agent location caching

### API Performance
- Response compression
- Request rate limiting
- Efficient pagination
- Async/await patterns

## 🔍 Monitoring & Logging

### Structured Logging
All logs are structured with Winston:

```javascript
logger.info('User action', {
  userId: 'uuid',
  action: 'login',
  ip: '192.168.1.1',
  timestamp: '2025-11-15T14:17:01Z'
});
```

### Health Checks
- `/health` - Basic health check
- Database connectivity
- External service status
- Memory and CPU usage

### Metrics
- API response times
- Database query performance
- Transaction volumes
- Error rates

## 🚀 Deployment

### Production Setup

1. **Environment Configuration**
   ```bash
   NODE_ENV=production
   ```

2. **Database Migration**
   ```bash
   npm run migrate
   ```

3. **Process Management**
   ```bash
   # Using PM2
   npm install -g pm2
   pm2 start server.js --name "indiremite-backend"
   ```

4. **Nginx Configuration**
   ```nginx
   server {
       listen 80;
       server_name api.indiremite.com;
       
       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### Docker Deployment

```bash
# Build image
docker build -t indiremite-backend .

# Run container
docker run -p 5000:5000 --env-file .env indiremite-backend
```

### Cloud Deployment

The backend is designed to deploy on:
- **AWS**: EC2, ECS, or Lambda
- **Google Cloud**: App Engine or Compute Engine
- **Azure**: App Service or Container Instances
- **DigitalOcean**: App Platform or Droplets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines
- Follow ESLint configuration
- Write comprehensive tests
- Document API changes
- Update migration scripts if needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- **Documentation**: Check the `/docs` folder for detailed API documentation
- **Issues**: Create an issue on GitHub
- **Email**: support@indiremite.com

## 🎯 Roadmap

### Q1 2025
- [ ] Mobile app backend integration
- [ ] Advanced fraud detection
- [ ] Additional language support
- [ ] Enhanced analytics dashboard

### Q2 2025
- [ ] Machine learning for investment recommendations
- [ ] Voice-based transactions
- [ ] Advanced agent network features
- [ ] Cross-border regulatory compliance

### Q3 2025
- [ ] DeFi integration
- [ ] NFT marketplace
- [ ] Carbon credit trading
- [ ] Advanced AI financial advisor

---

**Built with ❤️ by the IndiRemit Team**

*Revolutionizing cross-border payments for the Indian diaspora*