import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

export class NotificationService {
  private static isInitialized = false;

  static async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      if (!Device.isDevice) {
        console.log('Notifications not available on simulator');
        return;
      }

      // Configure notification behavior
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });

      // Request permissions
      await this.requestPermissions();
      
      this.isInitialized = true;
      console.log('Notification service initialized');
    } catch (error) {
      console.error('Failed to initialize notification service:', error);
    }
  }

  static async requestPermissions(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });

        await Notifications.setNotificationChannelAsync('mining', {
          name: 'Mining Updates',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#3b82f6',
        });

        await Notifications.setNotificationChannelAsync('rewards', {
          name: 'Rewards',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#22c55e',
        });
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Notification permissions not granted');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Failed to request notification permissions:', error);
      return false;
    }
  }

  static async showMiningStarted(): Promise<void> {
    await this.showNotification({
      title: '⛏️ Mining Started',
      body: 'Your IndiCoin mining session has begun!',
      categoryIdentifier: 'mining',
    });
  }

  static async showMiningStopped(reason?: string): Promise<void> {
    await this.showNotification({
      title: '⏸️ Mining Paused',
      body: reason || 'Mining session has been paused.',
      categoryIdentifier: 'mining',
    });
  }

  static async showRewardEarned(amount: number): Promise<void> {
    await this.showNotification({
      title: '🎉 Reward Earned!',
      body: `You earned ${amount.toFixed(4)} IND coins`,
      categoryIdentifier: 'rewards',
    });
  }

  static async showDailyBonusEarned(amount: number, streak: number): Promise<void> {
    await this.showNotification({
      title: '🔥 Daily Streak Bonus!',
      body: `You earned ${amount.toFixed(4)} IND for your ${streak} day streak!`,
      categoryIdentifier: 'rewards',
    });
  }

  static async showBatteryAlert(): Promise<void> {
    await this.showNotification({
      title: '🔋 Low Battery',
      body: 'Mining paused due to low battery level',
      categoryIdentifier: 'mining',
    });
  }

  static async showTemperatureAlert(): Promise<void> {
    await this.showNotification({
      title: '🌡️ Device Overheating',
      body: 'Mining paused to prevent device overheating',
      categoryIdentifier: 'mining',
    });
  }

  static async showReferralBonus(amount: number, referrerName: string): Promise<void> {
    await this.showNotification({
      title: '👥 Referral Bonus!',
      body: `You earned ${amount.toFixed(4)} IND from ${referrerName}'s mining`,
      categoryIdentifier: 'rewards',
    });
  }

  static async showMaintenanceAlert(): Promise<void> {
    await this.showNotification({
      title: '🔧 Maintenance Scheduled',
      body: 'Mining will be paused for scheduled maintenance',
      categoryIdentifier: 'mining',
    });
  }

  static async showNetworkUpdate(connected: boolean): Promise<void> {
    await this.showNotification({
      title: connected ? '🌐 Network Connected' : '📴 Network Disconnected',
      body: connected 
        ? 'Mining can now resume' 
        : 'Waiting for network connection...',
      categoryIdentifier: 'mining',
    });
  }

  private static async showNotification({
    title,
    body,
    categoryIdentifier,
  }: {
    title: string;
    body: string;
    categoryIdentifier?: string;
  }): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          categoryIdentifier,
          sound: 'default',
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Failed to show notification:', error);
    }
  }

  static async scheduleDailyReminder(): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⛏️ Time to Mine!',
        body: 'Your daily mining bonus awaits. Start mining now!',
        categoryIdentifier: 'mining',
        sound: 'default',
      },
      trigger: {
        hour: 9,
        minute: 0,
        repeats: true,
      },
    });
  }

  static async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Failed to cancel notifications:', error);
    }
  }

  static async clearNotifications(): Promise<void> {
    try {
      if (Platform.OS === 'android') {
        await Notifications.dismissAllNotificationsAsync();
      }
    } catch (error) {
      console.error('Failed to clear notifications:', error);
    }
  }

  static async getBadgeCount(): Promise<number> {
    try {
      return await Notifications.getBadgeCountAsync();
    } catch (error) {
      console.error('Failed to get badge count:', error);
      return 0;
    }
  }

  static async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Failed to set badge count:', error);
    }
  }
}