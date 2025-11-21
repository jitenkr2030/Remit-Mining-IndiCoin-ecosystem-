import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { RootState, AppDispatch } from '../store';
import { MiningStats } from '../types/mining';
import { MiningAPI } from '../services/MiningAPI';

export const RewardsScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const miningStats = useSelector((state: RootState) => state.mining.stats);
  const [refreshing, setRefreshing] = useState(false);
  const [rewardsHistory, setRewardsHistory] = useState<any[]>([]);
  const [pendingClaim, setPendingClaim] = useState(0);

  useEffect(() => {
    loadRewardsData();
  }, []);

  const loadRewardsData = async () => {
    try {
      const data = await MiningAPI.getRewardsHistory();
      setRewardsHistory(data);
      
      // Calculate pending claimable amount
      const pending = miningStats.totalEarnings - miningStats.claimedEarnings;
      setPendingClaim(pending);
    } catch (error) {
      console.error('Failed to load rewards data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRewardsData();
    setRefreshing(false);
  };

  const handleClaimRewards = async () => {
    if (pendingClaim <= 0) {
      Alert.alert('No Rewards', 'You don\'t have any claimable rewards yet.');
      return;
    }

    try {
      await MiningAPI.claimRewards(pendingClaim);
      Alert.alert('Success', 'Rewards claimed successfully!');
      loadRewardsData(); // Refresh data
    } catch (error) {
      Alert.alert('Error', 'Failed to claim rewards. Please try again.');
      console.error('Claim rewards error:', error);
    }
  };

  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'mining':
        return 'hardware-chip';
      case 'daily':
        return 'calendar';
      case 'referral':
        return 'people';
      case 'bonus':
        return 'gift';
      default:
        return 'star';
    }
  };

  const getRewardColor = (type: string) => {
    switch (type) {
      case 'mining':
        return '#22c55e';
      case 'daily':
        return '#3b82f6';
      case 'referral':
        return '#8b5cf6';
      case 'bonus':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Rewards Overview Card */}
      <LinearGradient
        colors={['#1e3a8a', '#3b82f6']}
        style={styles.gradientCard}
      >
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Ionicons name="trophy" size={32} color="#fbbf24" />
            <Text style={styles.cardTitle}>Total Rewards</Text>
          </View>
          <Text style={styles.totalAmount}>
            {miningStats.totalEarnings.toFixed(4)} IND
          </Text>
          <View style={styles.cardStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Mined Today</Text>
              <Text style={styles.statValue}>
                {miningStats.dailyEarnings.toFixed(4)} IND
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Claimable</Text>
              <Text style={styles.statValue}>
                {pendingClaim.toFixed(4)} IND
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.claimButton,
              pendingClaim <= 0 && styles.claimButtonDisabled
            ]}
            onPress={handleClaimRewards}
            disabled={pendingClaim <= 0}
          >
            <Text style={styles.claimButtonText}>
              {pendingClaim <= 0 ? 'No Rewards to Claim' : 'Claim Rewards'}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Quick Stats */}
      <View style={styles.quickStatsContainer}>
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <View style={styles.quickStatsGrid}>
          <View style={styles.quickStatItem}>
            <Ionicons name="flash" size={24} color="#f59e0b" />
            <Text style={styles.quickStatValue}>{miningStats.totalHashes}</Text>
            <Text style={styles.quickStatLabel}>Total Hashes</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Ionicons name="timer" size={24} color="#3b82f6" />
            <Text style={styles.quickStatValue}>
              {Math.floor(miningStats.totalMiningTime / 3600)}h
            </Text>
            <Text style={styles.quickStatLabel}>Mining Time</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Ionicons name="trending-up" size={24} color="#22c55e" />
            <Text style={styles.quickStatValue}>
              {miningStats.dailyHashRate.toFixed(2)} H/s
            </Text>
            <Text style={styles.quickStatLabel}>Hash Rate</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Ionicons name="flame" size={24} color="#ef4444" />
            <Text style={styles.quickStatValue}>{miningStats.dailyStreak}</Text>
            <Text style={styles.quickStatLabel}>Day Streak</Text>
          </View>
        </View>
      </View>

      {/* Rewards History */}
      <View style={styles.historyContainer}>
        <Text style={styles.sectionTitle}>Recent Rewards</Text>
        {rewardsHistory.length > 0 ? (
          rewardsHistory.map((reward, index) => (
            <View key={index} style={styles.rewardItem}>
              <View style={styles.rewardLeft}>
                <View style={[styles.rewardIcon, { backgroundColor: getRewardColor(reward.type) }]}>
                  <Ionicons 
                    name={getRewardIcon(reward.type)} 
                    size={20} 
                    color="#fff" 
                  />
                </View>
                <View style={styles.rewardInfo}>
                  <Text style={styles.rewardTitle}>
                    {reward.type.charAt(0).toUpperCase() + reward.type.slice(1)} Reward
                  </Text>
                  <Text style={styles.rewardDate}>
                    {new Date(reward.timestamp).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <Text style={[styles.rewardAmount, { color: getRewardColor(reward.type) }]}>
                +{reward.amount.toFixed(4)} IND
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="gift-outline" size={48} color="#d1d5db" />
            <Text style={styles.emptyStateText}>No rewards yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Start mining to earn your first rewards!
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  gradientCard: {
    margin: 16,
    borderRadius: 16,
    padding: 24,
  },
  cardContent: {
    alignItems: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e0e7ff',
    marginLeft: 8,
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  cardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#c7d2fe',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  claimButton: {
    backgroundColor: '#22c55e',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 120,
  },
  claimButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  claimButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
  quickStatsContainer: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  quickStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickStatItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginTop: 4,
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  historyContainer: {
    margin: 16,
  },
  rewardItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  rewardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rewardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rewardInfo: {
    flex: 1,
  },
  rewardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  rewardDate: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  rewardAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 8,
  },
});