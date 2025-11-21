const mongoose = require('mongoose');
const databaseConfig = require('./config/database');

// Test data
const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'testpassword123',
  phone: '+1234567890',
  deviceFingerprint: 'test-device-fingerprint-123'
};

const testMiningSession = {
  userId: 'test-user-id',
  sessionType: 'mobile',
  status: 'active',
  hashesCompleted: 1000,
  validHashes: 950,
  earnings: 10.5,
  difficulty: 'medium',
  deviceInfo: {
    processor: 'Snapdragon 855',
    cpuCores: 8,
    ram: 8192,
    batteryLevel: 85,
    os: 'Android 11',
    appVersion: '1.0.0'
  },
  performance: {
    avgHashRate: 5000,
    maxHashRate: 6000,
    efficiency: 95.5
  }
};

async function testModels() {
  try {
    console.log('🧪 Starting MongoDB model tests...\n');

    // Connect to database
    console.log('1. Connecting to MongoDB...');
    await databaseConfig.connect();
    console.log('✅ Connected successfully\n');

    // Import models
    const { User, MiningSession, Reward, Achievement, NetworkStats, ReferralTransaction } = require('./models');

    // Test User Model
    console.log('2. Testing User Model...');
    const user = new User(testUser);
    await user.save();
    console.log('✅ User model test passed');
    console.log(`   Created user: ${user.name} (${user.email})`);
    console.log(`   Referral Code: ${user.referralCode}\n`);

    // Test MiningSession Model
    console.log('3. Testing MiningSession Model...');
    const sessionData = { ...testMiningSession, userId: user._id };
    const session = new MiningSession(sessionData);
    await session.save();
    console.log('✅ MiningSession model test passed');
    console.log(`   Session ID: ${session._id}`);
    console.log(`   Hashes: ${session.hashesCompleted}`);
    console.log(`   Earnings: ${session.earnings} IND\n`);

    // Test Reward Model
    console.log('4. Testing Reward Model...');
    const reward = new Reward({
      userId: user._id,
      sessionId: session._id,
      type: 'mining',
      amount: 10.5,
      source: 'mining_session',
      status: 'confirmed',
      details: {
        miningStats: {
          hashRate: session.performance.avgHashRate,
          hashesCompleted: session.hashesCompleted,
          difficulty: session.difficulty
        }
      }
    });
    await reward.save();
    console.log('✅ Reward model test passed');
    console.log(`   Reward ID: ${reward._id}`);
    console.log(`   Amount: ${reward.amount} IND\n`);

    // Test Achievement Model
    console.log('5. Testing Achievement Model...');
    const achievement = new Achievement({
      userId: user._id,
      type: 'mining_milestone',
      title: 'First 1000 Hashes',
      description: 'Completed your first 1000 mining hashes',
      level: 'bronze',
      requirement: {
        target: 1000,
        current: session.hashesCompleted,
        unit: 'hashes',
        met: true
      },
      reward: {
        amount: 25,
        type: 'ind'
      },
      unlockedAt: new Date(),
      claimed: false
    });
    await achievement.save();
    console.log('✅ Achievement model test passed');
    console.log(`   Achievement: ${achievement.title}`);
    console.log(`   Level: ${achievement.level}\n`);

    // Test NetworkStats Model
    console.log('6. Testing NetworkStats Model...');
    const networkStats = new NetworkStats({
      activeMiners: 1,
      totalHashes: session.hashesCompleted,
      networkHashRate: session.performance.avgHashRate,
      totalRewards: reward.amount,
      averageHashRate: session.performance.avgHashRate,
      deviceDistribution: {
        mobile: 1,
        browser: 0,
        desktop: 0
      },
      geographicDistribution: {
        India: 1,
        Other: 0
      },
      difficulty: {
        current: 1000000,
        adjustment: 0,
        nextEstimate: 1000000
      }
    });
    await networkStats.save();
    console.log('✅ NetworkStats model test passed');
    console.log(`   Active Miners: ${networkStats.activeMiners}`);
    console.log(`   Network Hash Rate: ${networkStats.networkHashRate} H/s\n`);

    // Test ReferralTransaction Model
    console.log('7. Testing ReferralTransaction Model...');
    const referralTransaction = new ReferralTransaction({
      referrerId: 'test-referrer-id',
      referredId: user._id,
      referredUserId: user._id,
      referralType: 'mining_bonus',
      referredUserEarnings: session.earnings,
      referrerBonus: session.earnings * 0.02, // 2% referral bonus
      bonusPercentage: 2,
      status: 'confirmed'
    });
    await referralTransaction.save();
    console.log('✅ ReferralTransaction model test passed');
    console.log(`   Referrer Bonus: ${referralTransaction.referrerBonus} IND\n`);

    // Test Queries
    console.log('8. Testing Database Queries...');
    
    // Find user by email
    const foundUser = await User.findOne({ email: testUser.email });
    console.log('✅ Query by email passed');
    console.log(`   Found user: ${foundUser.name}\n`);

    // Find sessions by user
    const userSessions = await MiningSession.find({ userId: user._id });
    console.log('✅ Query by user ID passed');
    console.log(`   Found ${userSessions.length} sessions for user\n`);

    // Aggregate statistics
    const totalEarnings = await Reward.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    console.log('✅ Aggregate query passed');
    console.log(`   Total earnings: ${totalEarnings[0]?.total || 0} IND\n`);

    // Test Database Stats
    console.log('9. Testing Database Statistics...');
    const dbStats = await databaseConfig.getStats();
    console.log('✅ Database stats retrieved');
    console.log(`   Database: ${dbStats.databaseName}`);
    console.log(`   Collections: ${dbStats.collections}`);
    console.log(`   Data Size: ${(dbStats.dataSize / 1024).toFixed(2)} KB\n`);

    // Cleanup test data
    console.log('10. Cleaning up test data...');
    await User.findByIdAndDelete(user._id);
    await MiningSession.findByIdAndDelete(session._id);
    await Reward.findByIdAndDelete(reward._id);
    await Achievement.findByIdAndDelete(achievement._id);
    await NetworkStats.findByIdAndDelete(networkStats._id);
    await ReferralTransaction.findByIdAndDelete(referralTransaction._id);
    console.log('✅ Test data cleaned up\n');

    console.log('🎉 All MongoDB model tests passed successfully!');
    console.log('Database connection is working correctly.');
    console.log('All models are functioning as expected.');

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  } finally {
    // Disconnect from database
    await databaseConfig.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testModels();
}

module.exports = { testModels };