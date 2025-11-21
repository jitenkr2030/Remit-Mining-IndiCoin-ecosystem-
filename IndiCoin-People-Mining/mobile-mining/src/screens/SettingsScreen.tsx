import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  Linking,
  Share,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { RootState, AppDispatch } from '../store';
import { 
  toggleMining, 
  updateMiningConfig,
  resetMiningStats,
  logout 
} from '../store/slices/miningSlice';
import { MiningAPI } from '../services/MiningAPI';
import { BiometricService } from '../services/BiometricService';

interface SettingItem {
  title: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  value?: boolean;
  type: 'switch' | 'action' | 'info';
  color?: string;
}

export const SettingsScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);
  const miningConfig = useSelector((state: RootState) => state.mining.config);
  const isMining = useSelector((state: RootState) => state.mining.isMining);
  const [batteryOptimization, setBatteryOptimization] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [appVersion, setAppVersion] = useState('1.0.0');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const biometric = await BiometricService.isEnabled();
      setBiometricEnabled(biometric);
      
      // Load other settings from AsyncStorage
      const batteryOpt = await AsyncStorage.getItem('battery_optimization');
      setBatteryOptimization(batteryOpt !== 'false');
      
      const notif = await AsyncStorage.getItem('notifications');
      setNotifications(notif !== 'false');
      
      // Load app version
      setAppVersion('1.0.0'); // This would come from app.json in real app
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const updateBatteryOptimization = async (enabled: boolean) => {
    setBatteryOptimization(enabled);
    await AsyncStorage.setItem('battery_optimization', enabled.toString());
    
    // Update mining config with new battery optimization setting
    dispatch(updateMiningConfig({
      ...miningConfig,
      batteryOptimization: enabled,
    }));
  };

  const updateNotifications = async (enabled: boolean) => {
    setNotifications(enabled);
    await AsyncStorage.setItem('notifications', enabled.toString());
  };

  const updateBiometricSetting = async (enabled: boolean) => {
    setBiometricEnabled(enabled);
    await BiometricService.setEnabled(enabled);
  };

  const handleToggleMining = () => {
    dispatch(toggleMining());
  };

  const handleResetStats = () => {
    Alert.alert(
      'Reset Mining Stats',
      'Are you sure you want to reset all your mining statistics? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => dispatch(resetMiningStats()),
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            dispatch(logout());
            MiningAPI.disconnect();
          },
        },
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const data = {
        user: user,
        miningStats: useSelector((state: RootState) => state.mining.stats),
        exportDate: new Date().toISOString(),
      };
      
      await Share.share({
        message: `IndiCoin Mining Data Export:\n\nUser: ${user?.name}\nTotal Earnings: ${data.miningStats.totalEarnings.toFixed(4)} IND\nTotal Hashes: ${data.miningStats.totalHashes}\nExport Date: ${data.exportDate}`,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to export data');
    }
  };

  const handleRateApp = () => {
    Linking.openURL('https://play.google.com/store/apps/details?id=com.indicoin.mining');
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://indicoinmining.app/privacy');
  };

  const handleTermsOfService = () => {
    Linking.openURL('https://indicoinmining.app/terms');
  };

  const handleSupport = () => {
    Linking.openURL('mailto:support@indicoinmining.app');
  };

  const miningSettings: SettingItem[] = [
    {
      title: 'Mining Status',
      subtitle: isMining ? 'Currently mining' : 'Mining paused',
      icon: isMining ? 'pause-circle' : 'play-circle',
      onPress: handleToggleMining,
      type: 'action',
      color: isMining ? '#ef4444' : '#22c55e',
    },
    {
      title: 'Battery Optimization',
      subtitle: 'Auto-throttle mining to save battery',
      icon: 'battery-half',
      value: batteryOptimization,
      onPress: () => updateBatteryOptimization(!batteryOptimization),
      type: 'switch',
    },
    {
      title: 'Auto-start Mining',
      subtitle: 'Start mining when app opens',
      icon: 'rocket',
      value: miningConfig.autoStart,
      onPress: () => dispatch(updateMiningConfig({
        ...miningConfig,
        autoStart: !miningConfig.autoStart,
      })),
      type: 'switch',
    },
    {
      title: 'Mining Notifications',
      subtitle: 'Get notified about mining events',
      icon: 'notifications',
      value: notifications,
      onPress: () => updateNotifications(!notifications),
      type: 'switch',
    },
  ];

  const securitySettings: SettingItem[] = [
    {
      title: 'Biometric Authentication',
      subtitle: 'Use fingerprint/Face ID to unlock app',
      icon: 'finger-print',
      value: biometricEnabled,
      onPress: () => updateBiometricSetting(!biometricEnabled),
      type: 'switch',
    },
  ];

  const supportSettings: SettingItem[] = [
    {
      title: 'Support',
      subtitle: 'Get help and report issues',
      icon: 'help-circle',
      onPress: handleSupport,
      type: 'action',
    },
    {
      title: 'Rate App',
      subtitle: 'Share your feedback',
      icon: 'star',
      onPress: handleRateApp,
      type: 'action',
    },
    {
      title: 'Export Data',
      subtitle: 'Download your mining data',
      icon: 'download',
      onPress: handleExportData,
      type: 'action',
    },
    {
      title: 'Privacy Policy',
      subtitle: 'Read our privacy policy',
      icon: 'shield-checkmark',
      onPress: handlePrivacyPolicy,
      type: 'action',
    },
    {
      title: 'Terms of Service',
      subtitle: 'Read our terms of use',
      icon: 'document-text',
      onPress: handleTermsOfService,
      type: 'action',
    },
  ];

  const accountSettings: SettingItem[] = [
    {
      title: 'Reset Mining Stats',
      subtitle: 'Clear all mining statistics',
      icon: 'refresh',
      onPress: handleResetStats,
      type: 'action',
      color: '#f59e0b',
    },
    {
      title: 'Logout',
      subtitle: 'Sign out of your account',
      icon: 'log-out',
      onPress: handleLogout,
      type: 'action',
      color: '#ef4444',
    },
  ];

  const renderSettingItem = (item: SettingItem, index: number) => (
    <TouchableOpacity
      key={index}
      style={styles.settingItem}
      onPress={item.onPress}
      disabled={item.type === 'switch'}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.settingIcon, { backgroundColor: item.color || '#f1f5f9' }]}>
          <Ionicons name={item.icon} size={20} color={item.color ? '#fff' : '#64748b'} />
        </View>
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{item.title}</Text>
          {item.subtitle && (
            <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
          )}
        </View>
      </View>
      <View style={styles.settingRight}>
        {item.type === 'switch' && (
          <Switch
            value={item.value}
            onValueChange={item.onPress}
            trackColor={{ false: '#e2e8f0', true: '#3b82f6' }}
            thumbColor={item.value ? '#ffffff' : '#ffffff'}
          />
        )}
        {item.type === 'action' && (
          <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* User Info */}
      <View style={styles.userCard}>
        <View style={styles.userAvatar}>
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user?.name || 'Mining User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'mining@indicoin.app'}</Text>
          <Text style={styles.userId}>ID: {user?.id?.slice(0, 8) || 'MINER001'}</Text>
        </View>
      </View>

      {/* Mining Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mining Settings</Text>
        {miningSettings.map(renderSettingItem)}
      </View>

      {/* Security Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security</Text>
        {securitySettings.map(renderSettingItem)}
      </View>

      {/* Support Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support & Info</Text>
        {supportSettings.map(renderSettingItem)}
      </View>

      {/* Account Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        {accountSettings.map(renderSettingItem)}
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appVersion}>IndiCoin Mining v{appVersion}</Text>
        <Text style={styles.copyright}>
          © 2025 IndiCoin. All rights reserved.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  userCard: {
    backgroundColor: '#ffffff',
    margin: 16,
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
  userAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  userEmail: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  userId: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  section: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  settingItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  settingRight: {
    marginLeft: 12,
  },
  appInfo: {
    alignItems: 'center',
    padding: 20,
    marginBottom: 20,
  },
  appVersion: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
  },
  copyright: {
    fontSize: 12,
    color: '#cbd5e1',
    marginTop: 4,
  },
});