import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart, PieChart } from 'react-native-charts-kit';

import { RootState } from '../store';
import { MiningAPI } from '../services/MiningAPI';

interface StatData {
  labels: string[];
  datasets: Array<{
    data: number[];
  }>;
}

interface PieData {
  name: string;
  population: number;
  color: string;
  legendFontColor: string;
  legendFontSize: number;
}

export const MiningStatsScreen: React.FC = () => {
  const miningStats = useSelector((state: RootState) => state.mining.stats);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'24h' | '7d' | '30d'>('24h');
  const [earningsData, setEarningsData] = useState<StatData | null>(null);
  const [hashRateData, setHashRateData] = useState<StatData | null>(null);
  const [miningDistribution, setMiningDistribution] = useState<PieData[]>([]);

  useEffect(() => {
    loadStatsData();
  }, [selectedPeriod]);

  const loadStatsData = async () => {
    try {
      const [earnings, hashRate, distribution] = await Promise.all([
        MiningAPI.getEarningsData(selectedPeriod),
        MiningAPI.getHashRateData(selectedPeriod),
        MiningAPI.getMiningDistribution(),
      ]);
      
      setEarningsData(earnings);
      setHashRateData(hashRate);
      setMiningDistribution(distribution);
    } catch (error) {
      console.error('Failed to load stats data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStatsData();
    setRefreshing(false);
  };

  const periods = [
    { key: '24h' as const, label: '24 Hours' },
    { key: '7d' as const, label: '7 Days' },
    { key: '30d' as const, label: '30 Days' },
  ];

  const getAchievementLevel = () => {
    const totalEarnings = miningStats.totalEarnings;
    if (totalEarnings >= 100) return { level: 'Diamond', color: '#8b5cf6', icon: 'diamond' };
    if (totalEarnings >= 50) return { level: 'Platinum', color: '#e5e7eb', icon: 'medal' };
    if (totalEarnings >= 25) return { level: 'Gold', color: '#fbbf24', icon: 'trophy' };
    if (totalEarnings >= 10) return { level: 'Silver', color: '#d1d5db', icon: 'ribbon' };
    return { level: 'Bronze', color: '#cd7f32', icon: 'star' };
  };

  const achievement = getAchievementLevel();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Achievement Card */}
      <LinearGradient
        colors={['#7c3aed', '#a855f7']}
        style={styles.gradientCard}
      >
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Ionicons name={achievement.icon} size={32} color={achievement.color} />
            <Text style={styles.cardTitle}>Mining Achievement</Text>
          </View>
          <Text style={styles.achievementLevel}>{achievement.level} Miner</Text>
          <Text style={styles.achievementSubtitle}>
            {miningStats.totalEarnings.toFixed(4)} IND total earnings
          </Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill,
                { 
                  width: `${Math.min((miningStats.totalEarnings / 100) * 100, 100)}%`,
                  backgroundColor: achievement.color 
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {miningStats.totalEarnings >= 100 
              ? 'Maximum level reached!' 
              : `${(100 - miningStats.totalEarnings).toFixed(2)} IND to ${getAchievementLevel().level}`
            }
          </Text>
        </View>
      </LinearGradient>

      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {periods.map((period) => (
          <TouchableOpacity
            key={period.key}
            style={[
              styles.periodButton,
              selectedPeriod === period.key && styles.periodButtonActive
            ]}
            onPress={() => setSelectedPeriod(period.key)}
          >
            <Text style={[
              styles.periodButtonText,
              selectedPeriod === period.key && styles.periodButtonTextActive
            ]}>
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Key Metrics */}
      <View style={styles.metricsContainer}>
        <Text style={styles.sectionTitle}>Key Metrics</Text>
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Ionicons name="flash" size={24} color="#f59e0b" />
            <Text style={styles.metricValue}>
              {(miningStats.totalEarnings * 100 / Math.max(miningStats.totalMiningTime / 3600, 1)).toFixed(4)}
            </Text>
            <Text style={styles.metricLabel}>IND/hour</Text>
          </View>
          <View style={styles.metricCard}>
            <Ionicons name="trending-up" size={24} color="#22c55e" />
            <Text style={styles.metricValue}>
              {((miningStats.totalHashes / Math.max(miningStats.totalMiningTime, 1)) * 3600).toFixed(1)}
            </Text>
            <Text style={styles.metricLabel}>Hashes/hour</Text>
          </View>
          <View style={styles.metricCard}>
            <Ionicons name="timer" size={24} color="#3b82f6" />
            <Text style={styles.metricValue}>
              {(miningStats.totalMiningTime / 3600).toFixed(1)}h
            </Text>
            <Text style={styles.metricLabel}>Total Time</Text>
          </View>
          <View style={styles.metricCard}>
            <Ionicons name="flame" size={24} color="#ef4444" />
            <Text style={styles.metricValue}>
              {miningStats.dailyStreak}
            </Text>
            <Text style={styles.metricLabel}>Day Streak</Text>
          </View>
        </View>
      </View>

      {/* Earnings Chart */}
      {earningsData && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Earnings Over Time</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={earningsData}
              width={360}
              height={220}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 4,
                color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
                barPercentage: 0.7,
                propsForDots: {
                  r: '6',
                  strokeWidth: '2',
                },
              }}
              verticalLabelRotation={30}
              style={styles.chart}
            />
          </View>
        </View>
      )}

      {/* Hash Rate Chart */}
      {hashRateData && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hash Rate Trends</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={hashRateData}
              width={360}
              height={220}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 1,
                color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
                barPercentage: 0.7,
                propsForDots: {
                  r: '6',
                  strokeWidth: '2',
                },
              }}
              verticalLabelRotation={30}
              style={styles.chart}
            />
          </View>
        </View>
      )}

      {/* Mining Distribution */}
      {miningDistribution.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mining Distribution</Text>
          <View style={styles.chartCard}>
            <PieChart
              data={miningDistribution}
              width={360}
              height={220}
              chartConfig={{
                backgroundColor: '#ffffff',
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              style={styles.chart}
            />
          </View>
        </View>
      )}

      {/* Performance Comparison */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance Comparison</Text>
        <View style={styles.comparisonCard}>
          <View style={styles.comparisonItem}>
            <View style={styles.comparisonHeader}>
              <Ionicons name="phone-portrait" size={20} color="#3b82f6" />
              <Text style={styles.comparisonTitle}>Your Device</Text>
            </View>
            <Text style={styles.comparisonValue}>
              {miningStats.avgHashRate.toFixed(1)} H/s
            </Text>
          </View>
          <View style={styles.comparisonDivider} />
          <View style={styles.comparisonItem}>
            <View style={styles.comparisonHeader}>
              <Ionicons name="people" size={20} color="#8b5cf6" />
              <Text style={styles.comparisonTitle}>Network Average</Text>
            </View>
            <Text style={styles.comparisonValue}>
              125.4 H/s
            </Text>
          </View>
          <View style={styles.comparisonDivider} />
          <View style={styles.comparisonItem}>
            <View style={styles.comparisonHeader}>
              <Ionicons name="trending-up" size={20} color="#22c55e" />
              <Text style={styles.comparisonTitle}>Top Performers</Text>
            </View>
            <Text style={styles.comparisonValue}>
              450.8 H/s
            </Text>
          </View>
        </View>
      </View>

      {/* Efficiency Score */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Efficiency Analysis</Text>
        <View style={styles.efficiencyCard}>
          <View style={styles.efficiencyScore}>
            <Text style={styles.efficiencyValue}>{miningStats.efficiency.toFixed(1)}%</Text>
            <Text style={styles.efficiencyLabel}>Overall Efficiency</Text>
          </View>
          <View style={styles.efficiencyBreakdown}>
            <View style={styles.efficiencyItem}>
              <Text style={styles.efficiencyItemLabel}>Battery Efficiency</Text>
              <Text style={styles.efficiencyItemValue}>
                {((100 - (miningStats.batteryDrain || 0)) * 100 / 100).toFixed(1)}%
              </Text>
            </View>
            <View style={styles.efficiencyItem}>
              <Text style={styles.efficiencyItemLabel}>Thermal Efficiency</Text>
              <Text style={styles.efficiencyItemValue}>
                {((60 - Math.min(miningStats.avgTemperature || 25, 60)) * 100 / 35).toFixed(1)}%
              </Text>
            </View>
            <View style={styles.efficiencyItem}>
              <Text style={styles.efficiencyItemLabel}>Performance Efficiency</Text>
              <Text style={styles.efficiencyItemValue}>
                {(Math.min(miningStats.avgHashRate / 200, 1) * 100).toFixed(1)}%
              </Text>
            </View>
          </View>
        </View>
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
  achievementLevel: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  achievementSubtitle: {
    fontSize: 16,
    color: '#c7d2fe',
    marginBottom: 16,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#3730a3',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#c7d2fe',
  },
  periodSelector: {
    flexDirection: 'row',
    margin: 16,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  periodButtonActive: {
    backgroundColor: '#3b82f6',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  periodButtonTextActive: {
    color: '#ffffff',
  },
  metricsContainer: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  section: {
    margin: 16,
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  chart: {
    borderRadius: 16,
  },
  comparisonCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  comparisonItem: {
    flex: 1,
    alignItems: 'center',
  },
  comparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  comparisonTitle: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 4,
  },
  comparisonValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  comparisonDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 12,
  },
  efficiencyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  efficiencyScore: {
    alignItems: 'center',
    marginBottom: 20,
  },
  efficiencyValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  efficiencyLabel: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 4,
  },
  efficiencyBreakdown: {
    gap: 12,
  },
  efficiencyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  efficiencyItemLabel: {
    fontSize: 14,
    color: '#1e293b',
  },
  efficiencyItemValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
});