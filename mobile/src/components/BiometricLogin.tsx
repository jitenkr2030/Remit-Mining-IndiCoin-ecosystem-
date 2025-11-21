import React, { useState, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';

interface BiometricLoginProps {
  onLogin: (data: any) => void;
  enabled: boolean;
}

const BiometricLogin: React.FC<BiometricLoginProps> = ({ onLogin, enabled }) => {
  const [hasHardware, setHasHardware] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [biometricType, setBiometricType] = useState<LocalAuthentication.AuthenticationType[]>([]);

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const hasHardwareAsync = await LocalAuthentication.hasHardwareAsync();
      const isEnrolledAsync = await LocalAuthentication.isEnrolledAsync();
      const typesAsync = await LocalAuthentication.supportedAuthenticationTypesAsync();

      setHasHardware(hasHardwareAsync);
      setIsEnrolled(isEnrolledAsync);
      setBiometricType(typesAsync);
    } catch (error) {
      console.error('Error checking biometric availability:', error);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      if (!hasHardware || !isEnrolled) {
        Alert.alert(
          'Biometric Not Available',
          'Biometric authentication is not available or not enrolled on this device.'
        );
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Sign in to IndiRemit',
        fallbackLabel: 'Use password instead',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });

      if (result.success) {
        // For demo purposes, we'll use stored credentials
        // In a real app, you would decrypt stored credentials here
        onLogin({
          email: 'user@example.com', // This would be retrieved securely
          password: 'stored_password', // This would be retrieved securely
        });
      } else {
        Alert.alert('Authentication Failed', 'Please try again or use password login.');
      }
    } catch (error) {
      console.error('Biometric authentication error:', error);
      Alert.alert('Error', 'Biometric authentication failed. Please try again.');
    }
  };

  const getBiometricIcon = () => {
    if (biometricType.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      return 'finger-print';
    } else if (biometricType.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      return 'eye';
    }
    return 'shield-checkmark';
  };

  const getBiometricLabel = () => {
    if (biometricType.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      return 'Use Fingerprint';
    } else if (biometricType.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      return 'Use Face ID';
    }
      return 'Use Biometric';
  };

  if (!enabled || !hasHardware || !isEnrolled) {
    return null;
  }

  return (
    <TouchableOpacity
      style={styles.biometricButton}
      onPress={handleBiometricLogin}
      activeOpacity={0.7}
    >
      <Ionicons name={getBiometricIcon() as any} size={24} color="#1E3A8A" />
      <Text style={styles.biometricText}>{getBiometricLabel()}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  biometricText: {
    fontSize: 16,
    color: '#1E3A8A',
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default BiometricLogin;