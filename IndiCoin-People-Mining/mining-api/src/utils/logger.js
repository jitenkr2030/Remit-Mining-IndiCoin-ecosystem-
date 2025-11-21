const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(process.cwd(), 'logs');
    this.ensureLogDirectory();
    
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };
    
    this.currentLevel = process.env.LOG_LEVEL ? 
      this.levels[process.env.LOG_LEVEL.toLowerCase()] || 2 : 2;
  }

  /**
   * Ensure log directory exists
   */
  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  /**
   * Get log file path for specific date
   */
  getLogFilePath(date = new Date()) {
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
    return path.join(this.logDir, `mining-api-${dateStr}.log`);
  }

  /**
   * Format log message
   */
  formatMessage(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const logMessage = {
      timestamp,
      level: level.toUpperCase(),
      message,
      pid: process.pid,
      ...(data && { data })
    };
    
    return JSON.stringify(logMessage);
  }

  /**
   * Write to log file
   */
  writeToFile(level, formattedMessage) {
    try {
      const logFile = this.getLogFilePath();
      fs.appendFileSync(logFile, formattedMessage + '\n');
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  /**
   * Check if level should be logged
   */
  shouldLog(level) {
    return this.levels[level] <= this.currentLevel;
  }

  /**
   * Log error message
   */
  error(message, data = null) {
    if (!this.shouldLog('error')) return;
    
    const formattedMessage = this.formatMessage('error', message, data);
    
    // Write to file
    this.writeToFile('error', formattedMessage);
    
    // Also log to console for errors
    console.error(`[ERROR] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }

  /**
   * Log warning message
   */
  warn(message, data = null) {
    if (!this.shouldLog('warn')) return;
    
    const formattedMessage = this.formatMessage('warn', message, data);
    
    // Write to file
    this.writeToFile('warn', formattedMessage);
    
    // Also log to console for warnings
    console.warn(`[WARN] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }

  /**
   * Log info message
   */
  info(message, data = null) {
    if (!this.shouldLog('info')) return;
    
    const formattedMessage = this.formatMessage('info', message, data);
    
    // Write to file
    this.writeToFile('info', formattedMessage);
    
    // Also log to console for important info
    if (message.includes('✅') || message.includes('❌') || message.includes('🛡️')) {
      console.log(`[INFO] ${message}`, data ? JSON.stringify(data, null, 2) : '');
    }
  }

  /**
   * Log debug message
   */
  debug(message, data = null) {
    if (!this.shouldLog('debug')) return;
    
    const formattedMessage = this.formatMessage('debug', message, data);
    
    // Write to file
    this.writeToFile('debug', formattedMessage);
  }

  /**
   * Log mining-related events
   */
  mining(message, data = null) {
    const formattedMessage = this.formatMessage('info', `⛏️ MINING: ${message}`, data);
    this.writeToFile('info', formattedMessage);
    console.log(`[MINING] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }

  /**
   * Log security-related events
   */
  security(message, data = null) {
    const formattedMessage = this.formatMessage('warn', `🛡️ SECURITY: ${message}`, data);
    this.writeToFile('warn', formattedMessage);
    console.warn(`[SECURITY] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }

  /**
   * Log API requests
   */
  request(req, res, responseTime) {
    if (!this.shouldLog('info')) return;
    
    const logData = {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip || req.connection.remoteAddress,
      userId: req.user?.userId || 'anonymous'
    };
    
    const formattedMessage = this.formatMessage('info', 'API Request', logData);
    this.writeToFile('info', formattedMessage);
  }

  /**
   * Log database operations
   */
  database(operation, collection, data = null) {
    const formattedMessage = this.formatMessage('debug', `🗄️ DB ${operation.toUpperCase()}: ${collection}`, data);
    this.writeToFile('debug', formattedMessage);
  }

  /**
   * Log reward distribution
   */
  reward(userId, amount, type, data = null) {
    const formattedMessage = this.formatMessage('info', `💰 REWARD: ${amount} IND to ${userId}`, {
      userId,
      amount,
      type,
      ...data
    });
    this.writeToFile('info', formattedMessage);
    console.log(`[REWARD] Distributed ${amount} IND to user ${userId} (${type})`);
  }

  /**
   * Log pool operations
   */
  pool(poolId, operation, data = null) {
    const formattedMessage = this.formatMessage('info', `🏊 POOL ${operation.toUpperCase()}: ${poolId}`, data);
    this.writeToFile('info', formattedMessage);
  }

  /**
   * Log performance metrics
   */
  performance(metric, value, unit = '') {
    const formattedMessage = this.formatMessage('info', `⚡ PERFORMANCE: ${metric}`, {
      metric,
      value,
      unit,
      timestamp: new Date().toISOString()
    });
    this.writeToFile('info', formattedMessage);
  }

  /**
   * Log system events
   */
  system(event, data = null) {
    const formattedMessage = this.formatMessage('info', `🔧 SYSTEM: ${event}`, data);
    this.writeToFile('info', formattedMessage);
    console.log(`[SYSTEM] ${event}`, data ? JSON.stringify(data, null, 2) : '');
  }

  /**
   * Get recent logs
   */
  getRecentLogs(lines = 100, level = null) {
    try {
      const logFile = this.getLogFilePath();
      
      if (!fs.existsSync(logFile)) {
        return [];
      }

      const logContent = fs.readFileSync(logFile, 'utf8');
      const logLines = logContent.split('\n').filter(line => line.trim());
      
      let filteredLines = logLines;
      if (level) {
        filteredLines = logLines.filter(line => {
          try {
            const parsed = JSON.parse(line);
            return parsed.level === level.toUpperCase();
          } catch {
            return false;
          }
        });
      }

      return filteredLines.slice(-lines);
    } catch (error) {
      this.error('Failed to read recent logs', { error: error.message });
      return [];
    }
  }

  /**
   * Get log statistics
   */
  getLogStats() {
    try {
      const logFile = this.getLogFilePath();
      
      if (!fs.existsSync(logFile)) {
        return { totalLines: 0, fileSize: 0, lastModified: null };
      }

      const stats = fs.statSync(logFile);
      const logContent = fs.readFileSync(logFile, 'utf8');
      const lines = logContent.split('\n').filter(line => line.trim());

      const levelCounts = {};
      lines.forEach(line => {
        try {
          const parsed = JSON.parse(line);
          const level = parsed.level || 'UNKNOWN';
          levelCounts[level] = (levelCounts[level] || 0) + 1;
        } catch {
          // Skip invalid JSON lines
        }
      });

      return {
        totalLines: lines.length,
        fileSize: stats.size,
        lastModified: stats.mtime,
        levelCounts,
        filePath: logFile
      };
    } catch (error) {
      this.error('Failed to get log stats', { error: error.message });
      return { totalLines: 0, fileSize: 0, lastModified: null, levelCounts: {} };
    }
  }

  /**
   * Clean old log files
   */
  cleanOldLogs(daysToKeep = 7) {
    try {
      const files = fs.readdirSync(this.logDir);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      let deletedCount = 0;
      let totalSize = 0;

      files.forEach(file => {
        if (file.startsWith('mining-api-') && file.endsWith('.log')) {
          const filePath = path.join(this.logDir, file);
          const stats = fs.statSync(filePath);
          
          if (stats.mtime < cutoffDate) {
            totalSize += stats.size;
            fs.unlinkSync(filePath);
            deletedCount++;
            this.info(`Deleted old log file: ${file}`, {
              size: stats.size,
              age: Math.floor((Date.now() - stats.mtime.getTime()) / (24 * 60 * 60 * 1000))
            });
          }
        }
      });

      this.info(`Log cleanup completed`, {
        deletedFiles: deletedCount,
        freedSpace: `${(totalSize / 1024 / 1024).toFixed(2)} MB`,
        daysKept: daysToKeep
      });

      return { deletedCount, totalSize };
    } catch (error) {
      this.error('Failed to clean old logs', { error: error.message });
      return { deletedCount: 0, totalSize: 0 };
    }
  }

  /**
   * Export logs for analysis
   */
  exportLogs(startDate, endDate, level = null) {
    try {
      const logs = [];
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      // Iterate through date range
      for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
        const logFile = this.getLogFilePath(date);
        
        if (fs.existsSync(logFile)) {
          const content = fs.readFileSync(logFile, 'utf8');
          const lines = content.split('\n').filter(line => line.trim());
          
          lines.forEach(line => {
            try {
              const parsed = JSON.parse(line);
              const logDate = new Date(parsed.timestamp);
              
              if (logDate >= start && logDate <= end) {
                if (!level || parsed.level === level.toUpperCase()) {
                  logs.push(parsed);
                }
              }
            } catch {
              // Skip invalid JSON
            }
          });
        }
      }

      return {
        period: { startDate, endDate },
        level,
        totalLogs: logs.length,
        logs: logs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
      };
    } catch (error) {
      this.error('Failed to export logs', { error: error.message });
      return { logs: [], totalLogs: 0 };
    }
  }

  /**
   * Set logging level
   */
  setLevel(level) {
    if (this.levels.hasOwnProperty(level.toLowerCase())) {
      this.currentLevel = this.levels[level.toLowerCase()];
      this.info('Log level changed', { newLevel: level });
    } else {
      this.warn('Invalid log level requested', { level });
    }
  }

  /**
   * Get current logging level
   */
  getLevel() {
    const levelNames = Object.keys(this.levels);
    return levelNames.find(name => this.levels[name] === this.currentLevel) || 'info';
  }
}

module.exports = Logger;