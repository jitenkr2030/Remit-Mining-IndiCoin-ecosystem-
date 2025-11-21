import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

export class BiometricService {
  private static isInitialized = false;
  private static biometricKey = 'biometric_auth_enabled';

  static async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      
      if (!hasHardware || !isEnrolled) {
        console.log('Biometric authentication not available or enrolled');
        this.isInitialized = true;
        return;
      }

      this.isInitialized = true;
      console.log('Biometric service initialized');
    } catch (error) {
      console.error('Failed to initialize biometric service:', error);
      this.isInitialized = true;
    }
  }

  static async isAvailable(): Promise<boolean> {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      return hasHardware && isEnrolled;
    } catch (error) {
      console.error('Failed to check biometric availability:', error);
      return false;
    }
  }

  static async isEnabled(): Promise<boolean> {
    try {
      const enabled = await AsyncStorage.getItem(this.biometricKey);
      return enabled === 'true';
    } catch (error) {
      console.error('Failed to check biometric enabled status:', error);
      return false;
    }
  }

  static async setEnabled(enabled: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(this.biometricKey, enabled.toString());
      if (enabled) {
        const available = await this.isAvailable();
        if (!available) {
          throw new Error('Biometric authentication not available');
        }
        await this.authenticate('Enable biometric authentication');
      }
    } catch (error) {
      console.error('Failed to set biometric enabled:', error);
      throw error;
    }
  }

  static async authenticate(
    reason: string = 'Authenticate to continue',
    fallbackLabel: string = 'Use Passcode'
  ): Promise<boolean> {
    try {
      const available = await this.isAvailable();
      if (!available) {
        console.log('Biometric authentication not available');
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        fallbackLabel,
        disableDeviceFallback: false,
      });

      if (result.success) {
        console.log('Biometric authentication successful');
        return true;
      } else {
        console.log('Biometric authentication failed:', result.error);
        return false;
      }
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return false;
    }
  }

  static async authenticateAndStore(
    data: any,
    key: string
  ): Promise<boolean> {
    try {
      const authenticated = await this.authenticate('Authenticate to store secure data');
      if (authenticated) {
        await SecureStore.setItemAsync(key, JSON.stringify(data));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to authenticate and store:', error);
      return false;
    }
  }

  static async authenticateAndRetrieve(
    key: string
  ): Promise<any | null> {
    try {
      const authenticated = await this.authenticate('Authenticate to access secure data');
      if (authenticated) {
        const data = await SecureStore.getItemAsync(key);
        return data ? JSON.parse(data) : null;
      }
      return null;
    } catch (error) {
      console.error('Failed to authenticate and retrieve:', error);
      return null;
    }
  }

  static async storeSecureData(data: any, key: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to store secure data:', error);
      throw error;
    }
  }

  static async getSecureData(key: string): Promise<any | null> {
    try {
      const data = await SecureStore.getItemAsync(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get secure data:', error);
      return null;
    }
  }

  static async removeSecureData(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('Failed to remove secure data:', error);
      throw error;
    }
  }

  static async getBiometricTypes(): Promise<LocalAuthentication.BiometricType[]> {
    try {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      return types;
    } catch (error) {
      console.error('Failed to get biometric types:', error);
      return [];
    }
  }

  static async getBiometricTypeName(): Promise<string> {
    try {
      const types = await this.getBiometricTypes();
      if (types.includes(LocalAuthentication.BiometricType.FINGERPRINT)) {
        return 'Fingerprint';
      } else if (types.includes(LocalAuthentication.BiometricType.FACIAL_RECOGNITION)) {
        return 'Face ID';
      } else if (types.includes(LocalAuthentication.BiometricType.IRIS)) {
        return 'Iris Scanner';
      } else {
        return 'Biometric';
      }
    } catch (error) {
      console.error('Failed to get biometric type name:', error);
      return 'Biometric';
    }
  }

  static async getEnrolledLevel(): Promise<LocalAuthentication.SecurityLevel> {
    try {
      const level = await LocalAuthentication.getEnrolledLevelAsync();
      return level;
    } catch (error) {
      console.error('Failed to get enrolled level:', error);
      return LocalAuthentication.SecurityLevel.NONE;
    }
  }

  static async hasSecureEnclave(): Promise<boolean> {
    try {
      const hasSecureEnclave = await LocalAuthentication.hasSecureEnclaveAsync();
      return hasSecureEnclave;
    } catch (error) {
      console.error('Failed to check secure enclave:', error);
      return false;
    }
  }
}