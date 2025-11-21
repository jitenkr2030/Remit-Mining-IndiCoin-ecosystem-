import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { RootState } from '../../store';
import { fetchWallets } from '../../store/slices/walletSlice';
import { fetchTransactions } from '../../store/slices/transactionSlice';
import { fetchNotifications } from '../../store/slices/notificationSlice';
import { fetchGamificationProfile } from '../../store/slices/gamificationSlice';
import { setCurrentScreen, setRefreshing } from '../../store/slices/uiSlice';
import { getTranslation } from '../../utils/translations';
import QuickActions from '../../components/QuickActions';
import BalanceCard from '../../components/BalanceCard';
import RecentTransactions from '../../components/RecentTransactions';
import ExchangeRateCard from '../../components/ExchangeRateCard';
import GamificationWidget from '../../components/GamificationWidget';
import NotificationsWidget from '../../components/NotificationsWidget';

const HomeScreen: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { wallets, totalBalance } = useSelector((state: RootState) => state.wallet);
  const { transactions: recentTransactions } = useSelector((state: RootState) => state.transaction);
  const { unreadCount } = useSelector((state: RootState) => state.notification);
  const { profile } = useSelector((state: RootState) => state.gamification);
  const { currentLanguage, isOnline } = useSelector((state: RootState) => state.app);
  const { isRefreshing } = useSelector((state: RootState) => state.ui);

  useEffect(() => {
    dispatch(setCurrentScreen({ screen: 'Home' }));
    loadDashboardData();
  }, [dispatch]);

  const loadDashboardData = async () => {
    try {
      await Promise.all([
        dispatch(fetchWallets()),
        dispatch(fetchTransactions({ page: 1, limit: 5 })),
        dispatch(fetchNotifications({ page: 1, limit: 5 })),
        dispatch(fetchGamificationProfile()),
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const onRefresh = async () => {
    dispatch(setRefreshing(true));
    await loadDashboardData();
    dispatch(setRefreshing(false));
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'send-money':
        // Navigate to send money
        break;
      case 'receive-money':
        // Navigate to receive money
        break;
      case 'add-money':
        // Navigate to add money
        break;
      case 'remittance':
        // Navigate to remittance
        break;
      default:
        break;
    }
  };

  const t = (key: string) => getTranslation(key, currentLanguage);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
      }
    >
      {/* Status Bar */}
      {!isOnline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>You are offline</Text>
        </View>
      )}

      {/* Header */}
      <LinearGradient
        colors={['#1E3A8A', '#3B82F6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>
              {t('home.greeting')}, {user?.first_name}!
            </Text>
            <Text style={styles.subGreeting}>
              {t('home.sub_greeting')}
            </Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="notifications" size={24} color="#FFFFFF" />
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="person-circle" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Balance Card */}
        <BalanceCard 
          totalBalance={totalBalance} 
          wallets={wallets}
          onViewAllWallets={() => {}}
        />

        {/* Quick Actions */}
        <QuickActions onActionPress={handleQuickAction} />

        {/* Exchange Rate Card */}
        <ExchangeRateCard />

        {/* Gamification Widget */}
        {profile && <GamificationWidget profile={profile} />}

        {/* Notifications Widget */}
        <NotificationsWidget />

        {/* Recent Transactions */}
        <RecentTransactions 
          transactions={recentTransactions.slice(0, 5)} 
          onViewAll={() => {}}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  offlineBanner: {
    backgroundColor: '#EF4444',
    paddingVertical: 8,
    alignItems: 'center',
  },
  offlineText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 16,
    color: '#E0E7FF',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 16,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
});

export default HomeScreen;