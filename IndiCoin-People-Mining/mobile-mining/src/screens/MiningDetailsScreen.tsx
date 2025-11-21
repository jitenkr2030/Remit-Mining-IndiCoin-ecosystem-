import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useSelector } from 'react-redux';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { RootState } from '../store';
import { MiningAPI } from '../services/MiningAPI';

interface MiningSession {
  id: string;
  startTime: string;
  endTime?: string;
  duration: number;
  hashesCompleted: number;
  earnings: number;
  avgHashRate: number;
  deviceTemp: number;
}

export const MiningDetailsScreen: React.FC = () => {
  const miningStats = useSelector((state: RootState) => state.mining.stats);
  const deviceInfo = useSelector((state: RootState) => state.mining.deviceInfo);
  const [refreshing, setRefreshing] = useState(false);
  const [sessions, setSessions] = useState<MiningSession[]>([]);
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    loadMiningDetails();
  }, []);

  const loadMiningDetails = async () => {
    try {
      const [sessionsData, chartData] = await Promise.all([
        MiningAPI.getMiningSessions(),
        MiningAPI.getMiningChartData(),
      ]);
      
      setSessions(sessionsData);
      setChartData(chartData);
    } catch (error) {
      console.error('Failed to load mining details:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMiningDetails();
    setRefreshing(false);
  };

  const getPerformanceColor = (hashRate: number) => {
    if (hashRate >= 1000) return '#22c55e';
    if (hashRate >= 500) return '#f59e0b';
    return '#ef4444';
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Performance Overview */}
      <LinearGradient
        colors={['#1e3a8a', '#3b82f6']}
        style={styles.gradientCard}
      >
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Ionicons name="analytics" size={32} color="#ffffff" />
            <Text style={styles.cardTitle}>Performance Overview</Text>
          </View>
          <View style={styles.performanceGrid}>
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>
                {miningStats.currentHashRate.toFixed(1)} H/s
              </Text>
              <Text style={styles.performanceLabel}>Current Rate</Text>
            </View>
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>
                {miningStats.avgHashRate.toFixed(1)} H/s
              </Text>
              <Text style={styles.performanceLabel}>Average Rate</Text>
            </View>
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>
                {(miningStats.totalEarnings / miningStats.totalMiningTime * 3600).toFixed(4)} IND/h
              </Text>
              <Text style={styles.performanceLabel}>Earnings/Hour</Text>
            </View>
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>
                {miningStats.efficiency.toFixed(1)}%
              </Text>
              <Text style={styles.performanceLabel}>Efficiency</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Device Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Device Information</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="hardware-chip" size={20} color="#3b82f6" />
            <Text style={styles.infoLabel}>Processor</Text>
            <Text style={styles.infoValue}>{deviceInfo.processor || 'Unknown'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="cpu" size={20} color="#8b5cf6" />
            <Text style={styles.infoLabel}>CPU Cores</Text>
            <Text style={styles.infoValue}>{deviceInfo.cpuCores || 'Unknown'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="battery-full" size={20} color="#22c55e" />
            <Text style={styles.infoLabel}>Battery Level</Text>
            <Text style={styles.infoValue}>{deviceInfo.batteryLevel || 'N/A'}%</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="thermometer" size={20} color="#f59e0b" />
            <Text style={styles.infoLabel}>Device Temperature</Text>
            <Text style={styles.infoValue}>{deviceInfo.temperature || 'N/A'}°C</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="storage" size={20} color="#ef4444" />
            <Text style={styles.infoLabel}>Available RAM</Text>
            <Text style={styles.infoValue}>{deviceInfo.availableMemory || 'N/A'} GB</Text>
          </View>
        </View>
      </View>

      {/* Mining Chart */}
      {chartData && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hash Rate Over Time</Text>
          <View style={styles.chartCard}>
            <LineChart
              data={chartData}
              width={Dimensions.get('window').width - 64}
              height={220}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                },
              }}
              bezier
              style={styles.chart}
            />
          </View>
        </View>
      )}

      {/* Recent Mining Sessions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Mining Sessions</Text>
        {sessions.length > 0 ? (
          sessions.map((session) => (
            <View key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <View style={styles.sessionLeft}>
                  <View style={styles.sessionTime}>
                    <Text style={styles.sessionStart}>
                      {formatTimestamp(session.startTime)}
                    </Text>
                    <Text style={styles.sessionDuration}>
                      {session.endTime ? 'Completed' : 'Ongoing'}
                    </Text>
                  </View>
                </View>
                <View style={styles.sessionRight}>
                  <Text style={[
                    styles.hashRate,
                    { color: getPerformanceColor(session.avgHashRate) }
                  ]}>
                    {session.avgHashRate.toFixed(1)} H/s
                  </Text>
                  <Text style={styles.sessionEarnings}>
                    +{session.earnings.toFixed(4)} IND
                  </Text>
                </View>
              </View>
              <View style={styles.sessionStats}>
                <View style={styles.sessionStatItem}>
                  <Ionicons name="time" size={16} color="#64748b" />
                  <Text style={styles.sessionStatText}>
                    {formatDuration(session.duration)}
                  </Text>
                </View>
                <View style={styles.sessionStatItem}>
                  <Ionicons name="hash" size={16} color="#64748b" />
                  <Text style={styles.sessionStatText}>
                    {session.hashesCompleted} hashes
                  </Text>
                </View>
                <View style={styles.sessionStatItem}>
                  <Ionicons name="thermometer" size={16} color="#64748b" />
                  <Text style={styles.sessionStatText}>
                    {session.deviceTemp}°C
                  </Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="analytics-outline" size={48} color="#d1d5db" />
            <Text style={styles.emptyStateText}>No mining sessions yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Start mining to see detailed performance data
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
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e0e7ff',
    marginLeft: 8,
  },
  performanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  performanceItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
  },
  performanceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  performanceLabel: {
    fontSize: 12,
    color: '#c7d2fe',
  },
  section: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  infoLabel: {
    fontSize: 16,
    color: '#1e293b',
    marginLeft: 12,
    flex: 1,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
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
  sessionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  sessionLeft: {
    flex: 1,
  },
  sessionTime: {},
  sessionStart: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  sessionDuration: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  sessionRight: {
    alignItems: 'flex-end',
  },
  hashRate: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sessionEarnings: {
    fontSize: 14,
    color: '#22c55e',
    fontWeight: '600',
  },
  sessionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sessionStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sessionStatText: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 4,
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