const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const redis = require('redis');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const miningRoutes = require('./routes/mining');
const poolRoutes = require('./routes/pools');
const statsRoutes = require('./routes/stats');
const rewardRoutes = require('./routes/rewards');
const antiCheatRoutes = require('./routes/antiCheat');

// Import services
const MiningPoolManager = require('./services/MiningPoolManager');
const RewardDistributor = require('./services/RewardDistributor');
const AntiCheatService = require('./services/AntiCheatService');
const StatsCollector = require('./services/StatsCollector');
const Logger = require('./utils/logger');
const databaseConfig = require('./config/database');

class MiningAPIServer {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = socketIo(this.server, {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
      }
    });
    
    this.port = process.env.PORT || 3001;
    this.logger = new Logger();
    
    // Initialize services
    this.miningPoolManager = new MiningPoolManager();
    this.rewardDistributor = new RewardDistributor();
    this.antiCheatService = new AntiCheatService();
    this.statsCollector = new StatsCollector();
    
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeSocketHandlers();
    this.connectDatabase();
    this.connectRedis();
    this.startScheduledTasks();
  }

  initializeMiddleware() {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "wss:", "ws:"],
        },
      },
    }));

    // CORS configuration
    this.app.use(cors({
      origin: [
        'http://localhost:3000', // Development
        'https://indiacademy.in', // Production web app
        'chrome-extension://*', // Browser mining extension
      ],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-device-id'],
    }));

    // Logging
    this.app.use(morgan('combined', {
      stream: { write: (message) => this.logger.info(message.trim()) }
    }));

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Rate limiting
    this.setupRateLimiting();
  }

  setupRateLimiting() {
    const { RateLimiterRedis } = require('rate-limiter-flexible');
    const redisClient = require('redis').createClient(process.env.REDIS_URL);

    // General API rate limiting
    const generalLimiter = new RateLimiterRedis({
      storeClient: redisClient,
      keyPrefix: 'general_rl',
      points: 100, // Number of requests
      duration: 60, // Per 60 seconds
    });

    // Mining-specific rate limiting (more strict)
    const miningLimiter = new RateLimiterRedis({
      storeClient: redisClient,
      keyPrefix: 'mining_rl',
      points: 10, // Number of hash submissions
      duration: 60, // Per 60 seconds
    });

    this.app.use((req, res, next) => {
      const limiter = req.path.startsWith('/api/mining') ? miningLimiter : generalLimiter;
      const key = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
      
      limiter.consume(key)
        .then(() => next())
        .catch(() => {
          res.status(429).json({
            success: false,
            error: 'Too many requests',
            retryAfter: 60
          });
        });
    });
  }

  initializeRoutes() {
    // Health check
    this.app.get('/health', async (req, res) => {
      try {
        const dbHealth = await databaseConfig.healthCheck();
        const logStats = this.logger.getLogStats();
        
        res.json({
          status: 'ok',
          timestamp: new Date().toISOString(),
          uptime: process.uptime(),
          version: process.env.npm_package_version || '1.0.0',
          database: dbHealth,
          logs: {
            totalLines: logStats.totalLines,
            levelCounts: logStats.levelCounts
          },
          services: {
            miningPoolManager: !!this.miningPoolManager,
            rewardDistributor: !!this.rewardDistributor,
            antiCheatService: !!this.antiCheatService,
            statsCollector: !!this.statsCollector
          }
        });
      } catch (error) {
        res.status(500).json({
          status: 'error',
          message: 'Health check failed',
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    });

    // API routes
    this.app.use('/api/auth', authRoutes);
    this.app.use('/api/mining', miningRoutes);
    this.app.use('/api/pools', poolRoutes);
    this.app.use('/api/stats', statsRoutes);
    this.app.use('/api/rewards', rewardRoutes);
    this.app.use('/api/security', antiCheatRoutes);

    // WebSocket endpoint for real-time updates
    this.app.get('/ws', (req, res) => {
      res.json({ 
        message: 'WebSocket connection endpoint',
        endpoint: 'ws://localhost:' + this.port,
        protocols: ['mining-updates', 'pool-status', 'rewards']
      });
    });
  }

  initializeSocketHandlers() {
    this.io.on('connection', (socket) => {
      this.logger.info(`Client connected: ${socket.id}`);

      // Handle mining pool subscriptions
      socket.on('subscribe-pool', (poolId) => {
        socket.join(`pool-${poolId}`);
        this.logger.info(`Client ${socket.id} subscribed to pool ${poolId}`);
      });

      socket.on('unsubscribe-pool', (poolId) => {
        socket.leave(`pool-${poolId}`);
        this.logger.info(`Client ${socket.id} unsubscribed from pool ${poolId}`);
      });

      // Handle real-time mining stats
      socket.on('request-stats', async (data) => {
        try {
          const stats = await this.statsCollector.getRealTimeStats(data.deviceId);
          socket.emit('stats-update', stats);
        } catch (error) {
          socket.emit('error', { message: 'Failed to fetch stats' });
        }
      });

      // Handle mining start/stop events
      socket.on('mining-started', async (data) => {
        try {
          await this.statsCollector.recordMiningStart(data);
          // Broadcast to pool subscribers
          socket.to(`pool-${data.poolId}`).emit('miner-joined', {
            deviceId: data.deviceId,
            timestamp: Date.now()
          });
        } catch (error) {
          this.logger.error('Error recording mining start:', error);
        }
      });

      socket.on('mining-stopped', async (data) => {
        try {
          await this.statsCollector.recordMiningStop(data);
          // Broadcast to pool subscribers
          socket.to(`pool-${data.poolId}`).emit('miner-left', {
            deviceId: data.deviceId,
            timestamp: Date.now()
          });
        } catch (error) {
          this.logger.error('Error recording mining stop:', error);
        }
      });

      socket.on('disconnect', () => {
        this.logger.info(`Client disconnected: ${socket.id}`);
      });
    });
  }

  async connectDatabase() {
    try {
      await databaseConfig.connect();
      this.logger.info('Connected to MongoDB');
      
      // Create database indexes for performance
      await databaseConfig.createIndexes();
    } catch (error) {
      this.logger.error('MongoDB connection error:', error);
      process.exit(1);
    }
  }

  async connectRedis() {
    try {
      this.redisClient = redis.createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379'
      });
      
      await this.redisClient.connect();
      this.logger.info('Connected to Redis');
    } catch (error) {
      this.logger.error('Redis connection error:', error);
      process.exit(1);
    }
  }

  startScheduledTasks() {
    // Difficulty adjustment every 5 minutes
    const difficultyJob = require('node-cron').schedule('*/5 * * * *', async () => {
      try {
        await this.miningPoolManager.adjustDifficulties();
        this.logger.info('Mining difficulties adjusted');
      } catch (error) {
        this.logger.error('Error adjusting difficulties:', error);
      }
    });

    // Reward distribution every 10 minutes
    const rewardJob = require('node-cron').schedule('*/10 * * * *', async () => {
      try {
        await this.rewardDistributor.processPendingRewards();
        this.logger.info('Pending rewards processed');
      } catch (error) {
        this.logger.error('Error processing rewards:', error);
      }
    });

    // Stats cleanup every hour
    const cleanupJob = require('node-cron').schedule('0 * * * *', async () => {
      try {
        await this.statsCollector.cleanupOldStats();
        this.logger.info('Old statistics cleaned up');
      } catch (error) {
        this.logger.error('Error cleaning up stats:', error);
      }
    });

    // Anti-cheat validation every 30 minutes
    const securityJob = require('node-cron').schedule('*/30 * * * *', async () => {
      try {
        await this.antiCheatService.runValidationSweep();
        this.logger.info('Anti-cheat validation completed');
      } catch (error) {
        this.logger.error('Error in anti-cheat validation:', error);
      }
    });

    this.logger.info('Scheduled tasks started');
  }

  start() {
    this.server.listen(this.port, () => {
      this.logger.info(`IndiCoin Mining API server running on port ${this.port}`);
      this.logger.info(`WebSocket server ready for connections`);
      this.logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => this.gracefulShutdown());
    process.on('SIGINT', () => this.gracefulShutdown());
  }

  async gracefulShutdown() {
    this.logger.info('Starting graceful shutdown...');
    
    // Close server
    this.server.close(() => {
      this.logger.info('HTTP server closed');
    });

    // Close database connections
    await databaseConfig.disconnect();
    if (this.redisClient) {
      await this.redisClient.quit();
    }
    
    this.logger.info('Graceful shutdown completed');
    process.exit(0);
  }
}

// Initialize and start the server
const server = new MiningAPIServer();
server.start();

// Export for testing
module.exports = MiningAPIServer;