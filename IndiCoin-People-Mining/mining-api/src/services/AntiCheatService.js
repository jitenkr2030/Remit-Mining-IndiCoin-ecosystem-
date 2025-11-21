const { MiningSession, User } = require('../models');

class AntiCheatService {
  constructor() {
    this.thresholds = {
      maxHashRate: 100000, // 100k H/s maximum realistic rate
      minSessionDuration: 10, // Minimum 10 seconds
      suspiciousActivityThreshold: 5,
      emulatorDetectedScore: 80,
      repeatedPatternThreshold: 3
    };

    this.deviceSignatures = {
      emulators: [
        'emulator', 'genymotion', 'bluestacks', 'nox', 'mEmu',
        'ldplayer', 'memu', 'droid4x', 'amiduos', 'andEX'
      ],
      rooted: [
        'busybox', 'su', 'magisk', 'xposed', 'superuser'
      ]
    };
  }

  /**
   * Run comprehensive anti-cheat validation sweep
   */
  async runValidationSweep() {
    try {
      console.log('🛡️ Running anti-cheat validation sweep...');
      
      // Get all active sessions for validation
      const activeSessions = await MiningSession.find({
        status: 'active',
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
      });

      let suspiciousCount = 0;
      let blockedCount = 0;

      for (const session of activeSessions) {
        try {
          const validation = await this.validateSession(session);
          
          if (validation.suspicious) {
            suspiciousCount++;
            
            if (validation.severity >= 8) {
              await this.blockSession(session, validation);
              blockedCount++;
            } else {
              await this.flagSession(session, validation);
            }
          }
        } catch (error) {
          console.error(`Error validating session ${session._id}:`, error);
        }
      }

      console.log(`✅ Validation complete: ${suspiciousCount} suspicious, ${blockedCount} blocked`);
      return { suspiciousCount, blockedCount, totalValidated: activeSessions.length };
    } catch (error) {
      console.error('❌ Error running validation sweep:', error);
      throw error;
    }
  }

  /**
   * Validate a mining session for suspicious activity
   */
  async validateSession(session) {
    try {
      let score = 0;
      const issues = [];

      // Check hash rate anomalies
      const hashrateCheck = this.validateHashRate(session);
      if (hashrateCheck.suspicious) {
        score += hashrateCheck.score;
        issues.push(hashrateCheck.reason);
      }

      // Check session duration and patterns
      const durationCheck = this.validateSessionDuration(session);
      if (durationCheck.suspicious) {
        score += durationCheck.score;
        issues.push(durationCheck.reason);
      }

      // Check device information for emulators
      const emulatorCheck = this.detectEmulator(session.deviceInfo);
      if (emulatorCheck.detected) {
        score += 40;
        issues.push('Emulator detected');
      }

      // Check for repeated patterns
      const patternCheck = await this.checkRepeatedPatterns(session);
      if (patternCheck.suspicious) {
        score += patternCheck.score;
        issues.push(patternCheck.reason);
      }

      // Check efficiency anomalies
      const efficiencyCheck = this.validateEfficiency(session);
      if (efficiencyCheck.suspicious) {
        score += efficiencyCheck.score;
        issues.push(efficiencyCheck.reason);
      }

      // Check geographic anomalies (simplified)
      const geoCheck = await this.validateGeographicLocation(session);
      if (geoCheck.suspicious) {
        score += geoCheck.score;
        issues.push(geoCheck.reason);
      }

      const suspicious = score >= this.thresholds.suspiciousActivityThreshold;
      const severity = this.calculateSeverity(score, issues);

      return {
        suspicious,
        score,
        severity,
        issues,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error validating session:', error);
      return { suspicious: false, score: 0, severity: 0, issues: [] };
    }
  }

  /**
   * Validate hash rate for anomalies
   */
  validateHashRate(session) {
    const hashrate = session.performance?.avgHashRate || 0;
    const maxRealisticRate = this.getMaxRealisticHashRate(session.sessionType);

    if (hashrate > maxRealisticRate * 2) {
      return {
        suspicious: true,
        score: 30,
        reason: `Unrealistically high hash rate: ${hashrate} H/s`
      };
    }

    if (hashrate === 0 && session.hashesCompleted > 0) {
      return {
        suspicious: true,
        score: 20,
        reason: 'Zero hash rate with completed hashes'
      };
    }

    // Check for sudden spikes in hash rate
    const rateChange = this.calculateHashRateChange(session);
    if (rateChange > 500) {
      return {
        suspicious: true,
        score: 15,
        reason: 'Sudden hash rate spike detected'
      };
    }

    return { suspicious: false, score: 0, reason: null };
  }

  /**
   * Get maximum realistic hash rate for device type
   */
  getMaxRealisticHashRate(sessionType) {
    const maxRates = {
      mobile: 5000,    // 5k H/s for mobile devices
      browser: 2000,   // 2k H/s for browser
      api: 10000       // 10k H/s for API (potentially more powerful)
    };

    return maxRates[sessionType] || 5000;
  }

  /**
   * Calculate hash rate change over time
   */
  calculateHashRateChange(session) {
    const maxRate = session.performance?.maxHashRate || 0;
    const avgRate = session.performance?.avgHashRate || 0;
    
    return maxRate > 0 ? Math.abs(maxRate - avgRate) : 0;
  }

  /**
   * Validate session duration and timing patterns
   */
  validateSessionDuration(session) {
    const duration = session.duration || 0;
    const now = new Date();
    const sessionStart = new Date(session.startTime);

    if (duration < this.thresholds.minSessionDuration) {
      return {
        suspicious: true,
        score: 10,
        reason: `Session too short: ${duration} seconds`
      };
    }

    // Check for sessions that run exactly the same duration (pattern detection)
    if (duration > 0 && duration % 300 === 0) { // Multiples of 5 minutes
      return {
        suspicious: true,
        score: 15,
        reason: 'Session duration suggests automation'
      };
    }

    return { suspicious: false, score: 0, reason: null };
  }

  /**
   * Detect emulator usage from device information
   */
  detectEmulator(deviceInfo) {
    if (!deviceInfo) {
      return { detected: false, confidence: 0 };
    }

    let detectionScore = 0;
    const indicators = [];

    // Check device model
    const model = (deviceInfo.model || '').toLowerCase();
    const brand = (deviceInfo.brand || '').toLowerCase();
    
    for (const emulator of this.deviceSignatures.emulators) {
      if (model.includes(emulator) || brand.includes(emulator)) {
        detectionScore += 30;
        indicators.push(`Emulator signature: ${emulator}`);
      }
    }

    // Check for missing expected device properties
    if (!deviceInfo.model || !deviceInfo.brand) {
      detectionScore += 20;
      indicators.push('Missing device identification');
    }

    // Check for suspicious property combinations
    if (deviceInfo.cpuCores && deviceInfo.cpuCores > 16) {
      detectionScore += 25;
      indicators.push('Unusual CPU core count');
    }

    // Check RAM amount (emulators often have unusual amounts)
    if (deviceInfo.ram && (deviceInfo.ram % 1024 !== 0)) {
      detectionScore += 15;
      indicators.push('Unusual RAM amount');
    }

    return {
      detected: detectionScore >= this.thresholds.emulatorDetectedScore,
      confidence: detectionScore,
      indicators
    };
  }

  /**
   * Check for repeated patterns in mining behavior
   */
  async checkRepeatedPatterns(session) {
    try {
      // Look for sessions with similar characteristics
      const similarSessions = await MiningSession.find({
        userId: session.userId,
        _id: { $ne: session._id },
        'deviceInfo.processor': session.deviceInfo?.processor,
        'deviceInfo.cpuCores': session.deviceInfo?.cpuCores,
        sessionType: session.sessionType,
        createdAt: {
          $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
        }
      });

      if (similarSessions.length >= this.thresholds.repeatedPatternThreshold) {
        return {
          suspicious: true,
          score: 25,
          reason: `Repeated mining patterns detected (${similarSessions.length} similar sessions)`
        };
      }

      return { suspicious: false, score: 0, reason: null };
    } catch (error) {
      console.error('Error checking repeated patterns:', error);
      return { suspicious: false, score: 0, reason: null };
    }
  }

  /**
   * Validate efficiency metrics for anomalies
   */
  validateEfficiency(session) {
    const efficiency = session.performance?.efficiency || 0;
    const hashesCompleted = session.hashesCompleted;
    const validHashes = session.validHashes;

    // Check if efficiency is 100% for too long (suspicious)
    if (efficiency === 100 && hashesCompleted > 1000) {
      return {
        suspicious: true,
        score: 20,
        reason: 'Perfect efficiency over extended period'
      };
    }

    // Check if efficiency is suspiciously low
    if (efficiency < 50 && hashesCompleted > 100) {
      return {
        suspicious: true,
        score: 15,
        reason: 'Suspiciously low efficiency'
      };
    }

    // Check for efficiency spikes
    if (session.performance?.efficiency && session.performance?.maxHashRate) {
      const avgEfficiency = session.performance.efficiency;
      // Assuming efficiency should be relatively stable
      if (avgEfficiency > 95 && hashesCompleted > 500) {
        return {
          suspicious: true,
          score: 18,
          reason: 'Unnaturally high efficiency'
        };
      }
    }

    return { suspicious: false, score: 0, reason: null };
  }

  /**
   * Validate geographic location (simplified)
   */
  async validateGeographicLocation(session) {
    try {
      // In a real implementation, you would check IP geolocation
      // For now, we'll do basic validation
      
      if (!session.deviceInfo?.networkType) {
        return {
          suspicious: false,
          score: 0,
          reason: null
        };
      }

      // Check for suspicious network patterns
      const networkType = session.deviceInfo.networkType.toLowerCase();
      
      // Very basic check - in reality you'd use IP geolocation APIs
      if (networkType.includes('vpn') || networkType.includes('proxy')) {
        return {
          suspicious: true,
          score: 10,
          reason: 'VPN/Proxy network detected'
        };
      }

      return { suspicious: false, score: 0, reason: null };
    } catch (error) {
      console.error('Error validating geographic location:', error);
      return { suspicious: false, score: 0, reason: null };
    }
  }

  /**
   * Calculate severity score based on issues and score
   */
  calculateSeverity(score, issues) {
    if (score >= 70) return 10; // Critical
    if (score >= 50) return 8;  // High
    if (score >= 30) return 6;  // Medium
    if (score >= 15) return 4;  // Low
    if (score >= 5) return 2;   // Very Low
    return 0;                   // Normal
  }

  /**
   * Block a suspicious session
   */
  async blockSession(session, validation) {
    try {
      console.log(`🚫 Blocking suspicious session ${session._id}: ${validation.issues.join(', ')}`);
      
      // Update session status
      session.status = 'error';
      session.security.suspiciousActivity = true;
      session.notes = (session.notes || '') + ` [BLOCKED: ${validation.issues.join('; ')}]`;
      await session.save();

      // Update user security status if severity is high
      if (validation.severity >= 8) {
        const user = await User.findById(session.userId);
        if (user && !user.isBlocked) {
          user.isBlocked = true;
          user.blockReason = 'Suspicious mining activity detected';
          await user.save();
          console.log(`🔒 User ${user._id} blocked due to suspicious activity`);
        }
      }

      // Log the blocking event
      await this.logSecurityEvent('SESSION_BLOCKED', {
        sessionId: session._id,
        userId: session.userId,
        validation,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error blocking session:', error);
    }
  }

  /**
   * Flag a session for monitoring
   */
  async flagSession(session, validation) {
    try {
      console.log(`⚠️ Flagging suspicious session ${session._id}: ${validation.issues.join(', ')}`);
      
      // Update session with flag
      session.security.suspiciousActivity = true;
      session.notes = (session.notes || '') + ` [FLAGGED: ${validation.issues.join('; ')}]`;
      await session.save();

      // Log the flagging event
      await this.logSecurityEvent('SESSION_FLAGGED', {
        sessionId: session._id,
        userId: session.userId,
        validation,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error flagging session:', error);
    }
  }

  /**
   * Log security events for monitoring
   */
  async logSecurityEvent(eventType, data) {
    try {
      // In a real implementation, you would store this in a dedicated
      // security events collection or external logging service
      console.log(`🛡️ SECURITY EVENT [${eventType}]:`, JSON.stringify(data, null, 2));
      
      // You could also send alerts to administrators here
      if (data.validation?.severity >= 8) {
        console.log(`🚨 HIGH PRIORITY SECURITY ALERT: ${eventType}`);
        // sendAlert(data);
      }
    } catch (error) {
      console.error('Error logging security event:', error);
    }
  }

  /**
   * Get anti-cheat statistics
   */
  async getAntiCheatStats(period = '24h') {
    try {
      let timeFilter = {};
      const now = new Date();
      
      switch (period) {
        case '1h':
          timeFilter = { createdAt: { $gte: new Date(now.getTime() - 60 * 60 * 1000) } };
          break;
        case '24h':
          timeFilter = { createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } };
          break;
        case '7d':
          timeFilter = { createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
          break;
        default:
          timeFilter = { createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } };
      }

      const allSessions = await MiningSession.countDocuments(timeFilter);
      const suspiciousSessions = await MiningSession.countDocuments({
        ...timeFilter,
        'security.suspiciousActivity': true
      });
      const blockedSessions = await MiningSession.countDocuments({
        ...timeFilter,
        status: 'error'
      });
      const emulatorDetected = await MiningSession.countDocuments({
        ...timeFilter,
        'security.antiCheat.emulatorDetected': true
      });

      const stats = {
        period,
        totalSessions: allSessions,
        suspiciousSessions,
        blockedSessions,
        emulatorDetected,
        suspiciousRate: allSessions > 0 ? (suspiciousSessions / allSessions) * 100 : 0,
        blockRate: allSessions > 0 ? (blockedSessions / allSessions) * 100 : 0,
        emulatorRate: allSessions > 0 ? (emulatorDetected / allSessions) * 100 : 0
      };

      return stats;
    } catch (error) {
      console.error('Error getting anti-cheat stats:', error);
      throw error;
    }
  }

  /**
   * Whitelist a user/session (admin function)
   */
  async whitelistSession(sessionId, reason) {
    try {
      const session = await MiningSession.findById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      session.security.suspiciousActivity = false;
      session.security.whitelisted = true;
      session.security.whitelistReason = reason;
      session.notes = (session.notes || '') + ` [WHITELISTED: ${reason}]`;
      
      await session.save();

      await this.logSecurityEvent('SESSION_WHITELISTED', {
        sessionId,
        reason,
        timestamp: new Date()
      });

      return true;
    } catch (error) {
      console.error('Error whitelisting session:', error);
      throw error;
    }
  }
}

module.exports = AntiCheatService;