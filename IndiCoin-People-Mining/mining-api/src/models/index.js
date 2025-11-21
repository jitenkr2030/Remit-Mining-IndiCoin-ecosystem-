const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    unique: true,
    default: () => require('crypto').randomBytes(16).toString('hex')
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number']
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  referralCode: {
    type: String,
    unique: true,
    sparse: true,
    uppercase: true,
    length: 8,
    default: function() {
      return this._id.slice(0, 8).toUpperCase();
    }
  },
  referredBy: {
    type: String,
    ref: 'User',
    default: null
  },
  totalEarnings: {
    type: Number,
    default: 0,
    min: 0
  },
  claimedEarnings: {
    type: Number,
    default: 0,
    min: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    email: { type: Boolean, default: false },
    phone: { type: Boolean, default: false },
    identity: { type: Boolean, default: false }
  },
  kycStatus: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'rejected'],
    default: 'pending'
  },
  minerLevel: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
    default: 'bronze'
  },
  activeReferrals: {
    type: Number,
    default: 0,
    min: 0
  },
  totalReferrals: {
    type: Number,
    default: 0,
    min: 0
  },
  referralEarnings: {
    type: Number,
    default: 0,
    min: 0
  },
  deviceFingerprint: {
    type: String,
    required: true,
    unique: true
  },
  lastLoginAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  blockReason: {
    type: String,
    default: null
  },
  preferences: {
    language: { type: String, default: 'en' },
    currency: { type: String, default: 'INR' },
    timezone: { type: String, default: 'Asia/Kolkata' },
    notifications: {
      mining: { type: Boolean, default: true },
      rewards: { type: Boolean, default: true },
      referrals: { type: Boolean, default: true },
      system: { type: Boolean, default: true }
    }
  },
  security: {
    twoFactorEnabled: { type: Boolean, default: false },
    biometricEnabled: { type: Boolean, default: false },
    lastPasswordChange: { type: Date, default: Date.now },
    loginAttempts: { type: Number, default: 0 },
    lockoutUntil: { type: Date, default: null }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ referralCode: 1 });
userSchema.index({ referredBy: 1 });
userSchema.index({ deviceFingerprint: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });

// Virtual for net earnings
userSchema.virtual('netEarnings').get(function() {
  return this.totalEarnings - this.claimedEarnings;
});

// Virtual for earning percentage
userSchema.virtual('earningPercentage').get(function() {
  const levels = { bronze: 0, silver: 10, gold: 25, platinum: 50, diamond: 100 };
  return levels[this.minerLevel] || 0;
});

// Pre-save middleware
userSchema.pre('save', function(next) {
  if (this.referredBy && this.referredBy !== this._id) {
    this.activeReferrals += 1;
    this.totalReferrals += 1;
  }
  next();
});

const miningSessionSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    unique: true,
    default: () => require('crypto').randomBytes(16).toString('hex')
  },
  userId: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  sessionType: {
    type: String,
    enum: ['mobile', 'browser', 'api'],
    required: true,
    index: true
  },
  startTime: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  endTime: {
    type: Date,
    default: null,
    index: true
  },
  duration: {
    type: Number, // in seconds
    required: true,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'error', 'stopped'],
    default: 'active',
    index: true
  },
  hashesCompleted: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  validHashes: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  earnings: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'expert'],
    default: 'medium'
  },
  deviceInfo: {
    processor: String,
    cpuCores: Number,
    ram: Number,
    batteryLevel: Number,
    temperature: Number,
    networkType: String,
    os: String,
    appVersion: String
  },
  performance: {
    avgHashRate: Number,
    maxHashRate: Number,
    minHashRate: Number,
    efficiency: Number,
    uptime: Number
  },
  challenges: {
    totalAssigned: { type: Number, default: 0 },
    completed: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    difficultyAdjustments: { type: Number, default: 0 }
  },
  security: {
    deviceVerified: { type: Boolean, default: false },
    antiCheat: {
      emulatorDetected: { type: Boolean, default: false },
      suspiciousActivity: { type: Boolean, default: false },
      fingerprint: String
    }
  },
  notes: {
    type: String,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Indexes
miningSessionSchema.index({ userId: 1, startTime: -1 });
miningSessionSchema.index({ status: 1 });
miningSessionSchema.index({ sessionType: 1 });
miningSessionSchema.index({ startTime: -1 });

const rewardSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    unique: true,
    default: () => require('crypto').randomBytes(16).toString('hex')
  },
  userId: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  sessionId: {
    type: String,
    ref: 'MiningSession',
    default: null
  },
  type: {
    type: String,
    enum: ['mining', 'daily', 'referral', 'bonus', 'milestone', 'referral_bonus'],
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'IND',
    uppercase: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'claimed', 'cancelled'],
    default: 'confirmed',
    index: true
  },
  source: {
    type: String,
    required: true,
    enum: ['mining_session', 'daily_bonus', 'referral', 'achievement', 'bonus']
  },
  details: {
    miningStats: {
      hashRate: Number,
      hashesCompleted: Number,
      duration: Number,
      difficulty: String
    },
    referralInfo: {
      referrerId: String,
      referrerName: String,
      referrerEarnings: Number
    },
    achievement: {
      title: String,
      description: String,
      level: String
    },
    bonus: {
      reason: String,
      multiplier: Number
    }
  },
  claimedAt: {
    type: Date,
    default: null
  },
  expiresAt: {
    type: Date,
    default: null
  },
  metadata: {
    transactionId: String,
    blockchainHash: String,
    ipAddress: String,
    userAgent: String
  }
}, {
  timestamps: true
});

// Indexes
rewardSchema.index({ userId: 1, createdAt: -1 });
rewardSchema.index({ type: 1 });
rewardSchema.index({ status: 1 });
rewardSchema.index({ claimedAt: 1 });

const achievementSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    unique: true,
    default: () => require('crypto').randomBytes(16).toString('hex')
  },
  userId: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  type: {
    type: String,
    enum: [
      'mining_milestone', 
      'referral_milestone', 
      'streak_milestone',
      'efficiency_milestone',
      'special_event'
    ],
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  level: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
    default: 'bronze'
  },
  requirement: {
    target: { type: Number, required: true },
    current: { type: Number, default: 0 },
    unit: { type: String, required: true },
    met: { type: Boolean, default: false }
  },
  reward: {
    amount: { type: Number, default: 0 },
    type: { type: String, enum: ['ind', 'bonus', 'multiplier'], default: 'ind' },
    multiplier: { type: Number, default: 1.0 }
  },
  unlockedAt: {
    type: Date,
    default: null
  },
  claimed: {
    type: Boolean,
    default: false
  },
  claimedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
achievementSchema.index({ userId: 1, createdAt: -1 });
achievementSchema.index({ type: 1 });
achievementSchema.index({ unlockedAt: 1 });

const networkStatsSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  activeMiners: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  totalHashes: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  networkHashRate: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  totalRewards: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  averageHashRate: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  deviceDistribution: {
    mobile: { type: Number, default: 0 },
    browser: { type: Number, default: 0 },
    desktop: { type: Number, default: 0 }
  },
  geographicDistribution: {
    India: { type: Number, default: 0 },
    Other: { type: Number, default: 0 }
  },
  difficulty: {
    current: { type: Number, required: true, default: 1000000 },
    adjustment: { type: Number, default: 0 },
    nextEstimate: { type: Number, default: 1000000 }
  }
}, {
  timestamps: true
});

// Indexes
networkStatsSchema.index({ timestamp: -1 });

const referralTransactionSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true,
    unique: true,
    default: () => require('crypto').randomBytes(16).toString('hex')
  },
  referrerId: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  referredId: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  referredUserId: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  referralType: {
    type: String,
    enum: ['signup_bonus', 'mining_bonus', 'milestone_bonus'],
    required: true
  },
  referredUserEarnings: {
    type: Number,
    required: true,
    min: 0
  },
  referrerBonus: {
    type: Number,
    required: true,
    min: 0
  },
  bonusPercentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 2 // 2% default referral bonus
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'paid'],
    default: 'confirmed',
    index: true
  },
  sessionId: {
    type: String,
    ref: 'MiningSession',
    default: null
  },
  metadata: {
    campaignId: String,
    trackingId: String,
    source: String
  }
}, {
  timestamps: true
});

// Indexes
referralTransactionSchema.index({ referrerId: 1, createdAt: -1 });
referralTransactionSchema.index({ referredUserId: 1 });
referralTransactionSchema.index({ status: 1 });

// Create models
const User = mongoose.model('User', userSchema);
const MiningSession = mongoose.model('MiningSession', miningSessionSchema);
const Reward = mongoose.model('Reward', rewardSchema);
const Achievement = mongoose.model('Achievement', achievementSchema);
const NetworkStats = mongoose.model('NetworkStats', networkStatsSchema);
const ReferralTransaction = mongoose.model('ReferralTransaction', referralTransactionSchema);

module.exports = {
  User,
  MiningSession,
  Reward,
  Achievement,
  NetworkStats,
  ReferralTransaction
};