const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

class DatabaseConfig {
  constructor() {
    this.connection = null;
    this.mongoServer = null;
  }

  /**
   * Connect to MongoDB using environment configuration
   */
  async connect() {
    try {
      const mongoURI = this.getMongoURI();
      
      const options = {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        bufferCommands: false,
        bufferMaxEntries: 0
      };

      await mongoose.connect(mongoURI, options);
      
      this.connection = mongoose.connection;
      
      console.log(`✅ Connected to MongoDB: ${mongoURI}`);
      
      // Set up connection event handlers
      this.setupEventHandlers();
      
      return this.connection;
    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
      throw error;
    }
  }

  /**
   * Get MongoDB URI from environment or defaults
   */
  getMongoURI() {
    const env = process.env.NODE_ENV || 'development';
    
    switch (env) {
      case 'test':
        return process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/indicion_mining_test';
      case 'production':
        return process.env.MONGODB_PROD_URI || 'mongodb://localhost:27017/indicion_mining_prod';
      case 'development':
      default:
        return process.env.MONGODB_URI || 'mongodb://localhost:27017/indicion_mining_dev';
    }
  }

  /**
   * Connect to in-memory MongoDB for testing
   */
  async connectTest() {
    try {
      this.mongoServer = await MongoMemoryServer.create();
      const mongoUri = this.mongoServer.getUri();
      
      await mongoose.connect(mongoUri);
      this.connection = mongoose.connection;
      
      console.log('✅ Connected to in-memory MongoDB for testing');
      return this.connection;
    } catch (error) {
      console.error('❌ In-memory MongoDB connection error:', error);
      throw error;
    }
  }

  /**
   * Set up mongoose connection event handlers
   */
  setupEventHandlers() {
    this.connection.on('connected', () => {
      console.log('📡 Mongoose connected to MongoDB');
    });

    this.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err);
    });

    this.connection.on('disconnected', () => {
      console.log('🔌 Mongoose disconnected from MongoDB');
    });

    // Handle application termination
    process.on('SIGINT', async () => {
      await this.disconnect();
    });
  }

  /**
   * Disconnect from MongoDB
   */
  async disconnect() {
    try {
      if (this.mongoServer) {
        await this.mongoServer.stop();
        console.log('🧪 In-memory MongoDB server stopped');
      }
      
      if (this.connection && this.connection.readyState === 1) {
        await mongoose.connection.close();
        console.log('🔌 Disconnected from MongoDB');
      }
    } catch (error) {
      console.error('❌ Error disconnecting from MongoDB:', error);
    }
  }

  /**
   * Check database health
   */
  async healthCheck() {
    try {
      if (!this.connection || this.connection.readyState !== 1) {
        return { status: 'disconnected', message: 'Database not connected' };
      }

      // Ping the database
      await this.connection.db.admin().ping();
      
      return {
        status: 'connected',
        message: 'Database is healthy',
        host: this.connection.host,
        port: this.connection.port,
        name: this.connection.name
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Database health check failed',
        error: error.message
      };
    }
  }

  /**
   * Clear all collections (useful for testing)
   */
  async clearDatabase() {
    try {
      if (!this.connection || this.connection.readyState !== 1) {
        throw new Error('Database not connected');
      }

      const collections = this.connection.collections;
      
      const promises = Object.keys(collections).map(key => {
        return collections[key].deleteMany({});
      });

      await Promise.all(promises);
      console.log('🗑️ Database cleared successfully');
    } catch (error) {
      console.error('❌ Error clearing database:', error);
      throw error;
    }
  }

  /**
   * Get database statistics
   */
  async getStats() {
    try {
      if (!this.connection || this.connection.readyState !== 1) {
        throw new Error('Database not connected');
      }

      const admin = this.connection.db.admin();
      const serverInfo = await admin.serverInfo();
      const dbStats = await this.connection.db.stats();

      return {
        mongodbVersion: serverInfo.version,
        databaseName: this.connection.name,
        collections: dbStats.collections,
        dataSize: dbStats.dataSize,
        storageSize: dbStats.storageSize,
        indexes: dbStats.indexes,
        avgObjSize: dbStats.avgObjSize
      };
    } catch (error) {
      console.error('❌ Error getting database stats:', error);
      throw error;
    }
  }

  /**
   * Create database indexes for performance
   */
  async createIndexes() {
    try {
      if (!this.connection || this.connection.readyState !== 1) {
        throw new Error('Database not connected');
      }

      // Import models to ensure they register
      const models = require('../models');
      
      const indexPromises = [];
      
      // Create indexes for each model
      for (const [modelName, Model] of Object.entries(models)) {
        if (Model && typeof Model.createIndexes === 'function') {
          indexPromises.push(Model.createIndexes());
        }
      }

      await Promise.all(indexPromises);
      console.log('✅ Database indexes created successfully');
    } catch (error) {
      console.error('❌ Error creating database indexes:', error);
      throw error;
    }
  }
}

// Export singleton instance
const databaseConfig = new DatabaseConfig();
module.exports = databaseConfig;