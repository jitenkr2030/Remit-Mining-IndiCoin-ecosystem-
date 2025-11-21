import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  Animated,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../types/mining';
import {
  startMining,
  stopMining,
  updateHashrate,
  updateUptime,
} from '../store/slices/miningSlice';
import { MobileMiningEngine } from '../services/MiningEngine';
import { MiningAPI } from '../services/MiningAPI';

const { width, height } = Dimensions.get('window');

const MiningDashboard: React.FC = () => {
  const dispatch = useDispatch();
  const miningState = useSelector((state: RootState) => state.mining);
  const [miningEngine, setMiningEngine] = useState<MobileMiningEngine | null>(null);
  const [animatedValue] = useState(new Animated.Value(0));
  const [currentStats, setCurrentStats] = useState(miningState.stats);

  useEffect(() => {
    // Initialize mining engine
    initializeMining();
    
    // Start animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    ).start();

    return () => {
      if (miningEngine) {
        miningEngine.stop();
      }
    };
  }, []);

  useEffect(() => {
    // Update current stats when state changes
    setCurrentStats(miningState.stats);
  }, [miningState.stats]);

  const initializeMining = async () => {
    try {
      // Create mining engine with device configuration
      const engine = new MobileMiningEngine(
        miningState.config,
        miningState.deviceInfo!
      );
      
      setMiningEngine(engine);
      
    } catch (error) {
      console.error('Failed to initialize mining:', error);
      Alert.alert(
        'Mining Error',
        'Failed to initialize mining engine. Please check your device settings.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleStartMining = async () => {
    if (!miningEngine) return;

    try {
      await miningEngine.start();
      dispatch(startMining());
      
      // Start stats monitoring
      startStatsMonitoring();
      
    } catch (error) {
      console.error('Failed to start mining:', error);
      Alert.alert(
        'Start Mining Failed',
        error instanceof Error ? error.message : 'Unknown error occurred',
        [{ text: 'OK' }]
      );
    }
  };

  const handleStopMining = async () => {
    if (!miningEngine) return;

    try {
      await miningEngine.stop();
      dispatch(stopMining());
      
    } catch (error) {
      console.error('Failed to stop mining:', error);
    }
  };

  const startStatsMonitoring = () => {
    const interval = setInterval(() => {
      if (miningEngine && miningEngine.isRunning_) {
        const stats = miningEngine.getStats();
        dispatch(updateHashrate(stats.currentHashrate));
        dispatch(updateUptime());
      }
    }, 1000);

    return () => clearInterval(interval);
  };

  const formatTime = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toFixed(2);
  };

  const animatedStyle = {
    opacity: animatedValue,
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>IndiCoin Mining</Text>
        <Text style={styles.headerSubtitle}>People's Mining System</Text>
      </View>

      {/* Mining Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>
            {miningState.isActive ? 'Mining Active' : 'Mining Stopped'}
          </Text>
          <View style={[
            styles.statusIndicator,
            { backgroundColor: miningState.isActive ? '#4CAF50' : '#FF5722' }
          ]}>
            {miningState.isActive && (
              <Animated.View style={[styles.pulseDot, animatedStyle]} />
            )}
          </View>
        </View>

        {miningState.isActive && (
          <View style={styles.miningInfo}>
            <Text style={styles.uptimeText}>
              Uptime: {formatTime(currentStats.uptime)}
            </Text>
            <Text style={styles.poolText}>
              Pool: {miningState.currentPool?.name || 'Connecting...'}
            </Text>
          </View>
        )}
      </View>

      {/* Mining Controls */}
      <View style={styles.controlsCard}>
        <Text style={styles.cardTitle}>Mining Controls</Text>
        
        <TouchableOpacity
          style={[
            styles.primaryButton,
            miningState.isActive ? styles.stopButton : styles.startButton
          ]}
          onPress={miningState.isActive ? handleStopMining : handleStartMining}
          disabled={miningState.loading}
        >
          <Text style={styles.buttonText}>
            {miningState.loading 
              ? 'Processing...' 
              : miningState.isActive 
                ? 'Stop Mining' 
                : 'Start Mining'
            }
          </Text>
        </TouchableOpacity>

        <View style={styles.batteryInfo}>
          <Text style={styles.batteryText}>
            Battery: {miningState.config.batteryThreshold}% minimum
          </Text>
          <Text style={styles.cpuText}>
            CPU Usage: {miningState.config.maxCpuUsage}%
          </Text>
        </View>
      </View>

      {/* Statistics */}
      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>Mining Statistics</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatNumber(currentStats.totalHashes)}</Text>
            <Text style={styles.statLabel}>Total Hashes</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatNumber(currentStats.validHashes)}</Text>
            <Text style={styles.statLabel}>Valid Hashes</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {currentStats.currentHashrate.toFixed(2)} H/s
            </Text>
            <Text style={styles.statLabel}>Hash Rate</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{currentStats.coinsEarned.toFixed(6)}</Text>
            <Text style={styles.statLabel}>IndiCoin Earned</Text>
          </View>
        </View>

        {/* Progress Bar for Valid Hashes */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Success Rate: {
              currentStats.totalHashes > 0 
                ? ((currentStats.validHashes / currentStats.totalHashes) * 100).toFixed(1)
                : '0'
            }%
          </Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill,
                {
                  width: `${
                    currentStats.totalHashes > 0 
                      ? (currentStats.validHashes / currentStats.totalHashes) * 100
                      : 0
                  }%`
                }
              ]}
            />
          </View>
        </View>
      </View>

      {/* Device Info */}
      {miningState.deviceInfo && (
        <View style={styles.deviceCard}>
          <Text style={styles.cardTitle}>Device Information</Text>
          
          <View style={styles.deviceInfo}>
            <Text style={styles.deviceText}>
              {miningState.deviceInfo.model} ({miningState.deviceInfo.manufacturer})
            </Text>
            <Text style={styles.deviceText}>
              Platform: {miningState.deviceInfo.platform} {miningState.deviceInfo.version}
            </Text>
            <Text style={styles.deviceText}>
              Cores: {miningState.deviceInfo.cores} | RAM: {Math.round(miningState.deviceInfo.ram / (1024 * 1024 * 1024))}GB
            </Text>
            {!miningState.deviceInfo.isEmulator && (
              <Text style={styles.deviceStatus}>✓ Device verified</Text>
            )}
          </View>
        </View>
      )}

      {/* Educational Tip */}
      <View style={styles.educationCard}>
        <Text style={styles.cardTitle}>💡 Mining Tip</Text>
        <Text style={styles.educationText}>
          Keep your phone charging while mining for optimal performance. 
          The app automatically adjusts mining intensity to protect your battery!
        </Text>
        
        <TouchableOpacity style={styles.learnMoreButton}>
          <Text style={styles.learnMoreText}>Learn More</Text>
        </TouchableOpacity>
      </View>

      {/* Error Display */}
      {miningState.error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>⚠ {miningState.error}</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  statusCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'white',
  },
  miningInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  uptimeText: {
    fontSize: 14,
    color: '#666',
  },
  poolText: {
    fontSize: 14,
    color: '#666',
  },
  controlsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  primaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#FF5722',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  batteryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  batteryText: {
    fontSize: 12,
    color: '#666',
  },
  cpuText: {
    fontSize: 12,
    color: '#666',
  },
  statsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  deviceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  deviceInfo: {
    gap: 8,
  },
  deviceText: {
    fontSize: 14,
    color: '#333',
  },
  deviceStatus: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginTop: 4,
  },
  educationCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  educationText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 12,
  },
  learnMoreButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#1976D2',
    borderRadius: 6,
  },
  learnMoreText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
  },
  errorCard: {
    backgroundColor: '#FFEBEE',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#D32F2F',
  },
});

export default MiningDashboard;