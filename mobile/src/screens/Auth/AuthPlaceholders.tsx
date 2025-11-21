import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const RegisterScreen: React.FC = () => (
  <View style={styles.container}><Text>Register Screen</Text></View>
);

const OTPVerificationScreen: React.FC = () => (
  <View style={styles.container}><Text>OTP Verification Screen</Text></View>
);

const ForgotPasswordScreen: React.FC = () => (
  <View style={styles.container}><Text>Forgot Password Screen</Text></View>
);

const ResetPasswordScreen: React.FC = () => (
  <View style={styles.container}><Text>Reset Password Screen</Text></View>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export {
  RegisterScreen,
  OTPVerificationScreen,
  ForgotPasswordScreen,
  ResetPasswordScreen,
};