const winston = require('winston');
const path = require('path');

// Create logs directory if it doesn't exist
const fs = require('fs');
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Configure winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'indiremite-backend' },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    })
  ],
});

// If we're not in production then also log to console with a simple format
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Performance monitoring
const performanceLogger = (operation, startTime) => {
  const duration = Date.now() - startTime;
  logger.info('Performance Monitor', {
    operation,
    duration: `${duration}ms`,
    timestamp: new Date().toISOString()
  });
};

// Database query logging
const logQuery = (queryText, params, duration) => {
  logger.debug('Database Query', {
    query: queryText.substring(0, 100) + (queryText.length > 100 ? '...' : ''),
    params: params ? JSON.stringify(params) : null,
    duration: `${duration}ms`
  });
};

// Security logging
const logSecurityEvent = (event, details) => {
  logger.warn('Security Event', {
    event,
    details,
    timestamp: new Date().toISOString(),
    severity: 'HIGH'
  });
};

// Transaction logging
const logTransaction = (action, transactionId, userId, details) => {
  logger.info('Transaction Event', {
    action,
    transactionId,
    userId,
    details,
    timestamp: new Date().toISOString()
  });
};

// Compliance logging
const logComplianceEvent = (event, userId, details) => {
  logger.warn('Compliance Event', {
    event,
    userId,
    details,
    timestamp: new Date().toISOString(),
    priority: 'HIGH'
  });
};

// API request logging with enhanced details
const logAPICall = (method, url, statusCode, responseTime, userId = null) => {
  const logLevel = statusCode >= 400 ? 'warn' : 'info';
  
  logger.log(logLevel, 'API Request', {
    method,
    url,
    statusCode,
    responseTime: `${responseTime}ms`,
    userId,
    timestamp: new Date().toISOString()
  });
};

// Error logging with context
const logError = (error, context = {}) => {
  logger.error('Application Error', {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString()
  });
};

// Fraud detection logging
const logFraudEvent = (eventType, userId, riskScore, details) => {
  logger.error('Fraud Detection Event', {
    eventType,
    userId,
    riskScore,
    details,
    timestamp: new Date().toISOString(),
    priority: 'CRITICAL'
  });
};

// External API call logging
const logExternalAPI = (service, endpoint, status, responseTime, details = {}) => {
  const logLevel = status >= 400 ? 'warn' : 'info';
  
  logger.log(logLevel, 'External API Call', {
    service,
    endpoint,
    status,
    responseTime: `${responseTime}ms`,
    details,
    timestamp: new Date().toISOString()
  });
};

// Rate limit exceeded logging
const logRateLimitExceeded = (ipAddress, endpoint, attempts) => {
  logger.warn('Rate Limit Exceeded', {
    ipAddress,
    endpoint,
    attempts,
    timestamp: new Date().toISOString(),
    severity: 'MEDIUM'
  });
};

// User authentication logging
const logAuthEvent = (event, userId, details = {}) => {
  const logLevel = event.includes('failed') ? 'warn' : 'info';
  
  logger.log(logLevel, 'Authentication Event', {
    event,
    userId,
    details,
    timestamp: new Date().toISOString()
  });
};

// KYC verification logging
const logKYCEvent = (event, userId, kycType, details = {}) => {
  logger.info('KYC Verification Event', {
    event,
    userId,
    kycType,
    details,
    timestamp: new Date().toISOString()
  });
};

// IndiCoin blockchain logging
const logBlockchainEvent = (action, txHash, details = {}) => {
  logger.info('Blockchain Event', {
    action,
    txHash,
    details,
    timestamp: new Date().toISOString()
  });
};

// Notification logging
const logNotification = (type, userId, channel, status) => {
  logger.info('Notification Event', {
    type,
    userId,
    channel,
    status,
    timestamp: new Date().toISOString()
  });
};

// System health logging
const logSystemHealth = (component, status, details = {}) => {
  const logLevel = status === 'healthy' ? 'info' : 'error';
  
  logger.log(logLevel, 'System Health Check', {
    component,
    status,
    details,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  logger,
  performanceLogger,
  logQuery,
  logSecurityEvent,
  logTransaction,
  logComplianceEvent,
  logAPICall,
  logError,
  logFraudEvent,
  logExternalAPI,
  logRateLimitExceeded,
  logAuthEvent,
  logKYCEvent,
  logBlockchainEvent,
  logNotification,
  logSystemHealth
};