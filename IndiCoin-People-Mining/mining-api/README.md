# IndiCoin Mining API

A comprehensive backend API for the IndiCoin People's Mining Model, built with Node.js, Express, and MongoDB.

## Features

- 🔐 **User Authentication** - JWT-based auth with device fingerprinting
- ⛏️ **Mining Session Management** - Start, stop, pause, and resume mining sessions
- 💰 **Reward Distribution** - Automated reward calculation and distribution
- 🏊 **Mining Pools** - Multiple pool tiers with different difficulty levels
- 🛡️ **Anti-Cheat System** - Advanced security and fraud detection
- 📊 **Statistics & Analytics** - Real-time and historical mining statistics
- 🔄 **Real-time Updates** - WebSocket support for live mining updates
- 📈 **Network Statistics** - Global network health and performance metrics

## API Endpoints

### Authentication (`/api/auth`)

- `POST /register` - Register new user
- `POST /login` - User login
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile
- `GET /referrals` - Get user referrals
- `POST /verify-device` - Verify device fingerprint

### Mining (`/api/mining`)

- `POST /start` - Start mining session
- `POST /stop` - Stop mining session
- `POST /pause` - Pause mining session
- `POST /resume` - Resume mining session
- `POST /submit-hash` - Submit mining results
- `GET /sessions` - Get mining sessions
- `GET /stats` - Get mining statistics

### Rewards (`/api/rewards`)

- `GET /` - Get user rewards
- `GET /stats` - Get reward statistics
- `POST /claim` - Claim specific reward
- `POST /claim-all` - Claim all eligible rewards
- `POST /daily-bonus` - Claim daily bonus
- `POST /milestone` - Create milestone reward

### Mining Pools (`/api/pools`)

- `GET /` - Get all available pools
- `GET /:id` - Get specific pool details
- `POST /:id/join` - Join a mining pool
- `GET /:id/miners` - Get pool miners
- `GET /:id/stats` - Get pool statistics

### Statistics (`/api/stats`)

- `GET /network` - Get network statistics
- `GET /leaderboard` - Get mining leaderboard
- `GET /global` - Get global statistics
- `GET /difficulty` - Get mining difficulty
- `GET /device-distribution` - Get device distribution
- `GET /user/:userId` - Get user-specific stats (admin)

### Security (`/api/security`)

- `POST /device-verify` - Verify device fingerprint
- `POST /report-suspicious` - Report suspicious activity
- `GET /sessions/:id/validate` - Validate session integrity
- `POST /sessions/:id/block` - Block suspicious session
- `GET /anti-cheat/stats` - Get anti-cheat statistics
- `POST /challenge` - Generate security challenge
- `POST /challenge/verify` - Verify security challenge

## Database Models

### User
- User authentication and profile data
- Mining preferences and settings
- Referral system integration
- Security and verification status

### MiningSession
- Individual mining session records
- Performance metrics and hash tracking
- Device information and security flags
- Session lifecycle management

### Reward
- Mining rewards and bonuses
- Reward categorization and status
- Expiration and claiming logic
- Detailed reward metadata

### Achievement
- Mining milestones and achievements
- Progress tracking and unlocking
- Reward distribution for achievements
- Gamification elements

### NetworkStats
- Global network statistics
- Historical performance data
- Difficulty adjustment tracking
- Geographic and device distribution

### ReferralTransaction
- Referral bonus tracking
- Commission calculation and distribution
- Transaction history and reporting
- Multi-level referral support

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd IndiCoin-People-Mining/mining-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Configure the following environment variables:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/indicion_mining_dev
   
   # JWT
   JWT_SECRET=your-super-secret-jwt-key
   
   # Redis
   REDIS_URL=redis://localhost:6379
   
   # Server
   PORT=3001
   NODE_ENV=development
   
   # Logging
   LOG_LEVEL=info
   ```

4. **Start MongoDB and Redis**
   ```bash
   # MongoDB
   mongod
   
   # Redis
   redis-server
   ```

5. **Run the application**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## Testing

### Test Database Models
```bash
node src/test-models.js
```

### Run Tests
```bash
npm test
```

## API Usage Examples

### Register a User
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -H "x-device-id: device-fingerprint-123" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword",
    "phone": "+1234567890",
    "referredBy": "ABC12345"
  }'
```

### Start Mining Session
```bash
curl -X POST http://localhost:3001/api/mining/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "sessionType": "mobile",
    "deviceInfo": {
      "processor": "Snapdragon 855",
      "cpuCores": 8,
      "ram": 8192,
      "os": "Android 11",
      "appVersion": "1.0.0"
    }
  }'
```

### Submit Mining Results
```bash
curl -X POST http://localhost:3001/api/mining/submit-hash \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "sessionId": "SESSION_ID",
    "hashesCompleted": 1000,
    "validHashes": 950,
    "performance": {
      "avgHashRate": 5000,
      "maxHashRate": 6000,
      "efficiency": 95.5
    }
  }'
```

### Get Mining Statistics
```bash
curl -X GET http://localhost:3001/api/mining/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## WebSocket Events

The API supports real-time updates via WebSocket connections:

### Connect to WebSocket
```javascript
const io = require('socket.io-client');
const socket = io('http://localhost:3001');

socket.on('connect', () => {
  console.log('Connected to mining API');
});

// Listen for real-time stats
socket.on('stats-update', (stats) => {
  console.log('Stats update:', stats);
});

// Subscribe to mining pool updates
socket.emit('subscribe-pool', 'public');
socket.on('miner-joined', (data) => {
  console.log('Miner joined:', data);
});
```

## Security Features

### Anti-Cheat System
- Device fingerprinting and verification
- Emulator detection
- Hash rate validation
- Pattern recognition for suspicious behavior
- Automatic session blocking and user flagging

### Rate Limiting
- General API rate limiting (100 requests/minute)
- Mining-specific rate limiting (10 submissions/minute)
- Redis-based distributed rate limiting

### Authentication
- JWT-based authentication
- Device fingerprint validation
- Security challenge system
- Session management and timeout

## Database Schema

### Indexes for Performance
- User: email, referralCode, deviceFingerprint
- MiningSession: userId, status, sessionType, timestamp
- Reward: userId, type, status, timestamp
- NetworkStats: timestamp (for time-series queries)

### Data Retention
- Network statistics: 30 days by default
- Mining sessions: Retained for analysis
- Reward transactions: Permanent record
- Log files: 7 days by default

## Monitoring and Logging

### Health Check
```bash
curl http://localhost:3001/health
```

### Logging Levels
- `error` - Critical errors and failures
- `warn` - Warnings and suspicious activity
- `info` - General information and events
- `debug` - Detailed debugging information

### Log Management
- Logs stored in `logs/` directory
- Automatic cleanup of old log files
- Log export functionality for analysis
- Real-time log monitoring

## Deployment

### Production Environment
1. Set `NODE_ENV=production`
2. Use production MongoDB and Redis instances
3. Configure proper JWT secrets
4. Set up SSL/TLS certificates
5. Configure reverse proxy (nginx)

### Docker Deployment
```bash
docker build -t indicion-mining-api .
docker run -p 3001:3001 --env-file .env indicion-mining-api
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb://production-mongo:27017/indicion_mining_prod
REDIS_URL=redis://production-redis:6379
JWT_SECRET=production-jwt-secret
LOG_LEVEL=warn
PORT=3001
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For technical support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints
- Test with the provided examples

---

**IndiCoin Mining API** - Powering decentralized mining for everyone 🚀