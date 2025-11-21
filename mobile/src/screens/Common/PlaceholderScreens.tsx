import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const PlaceholderScreen: React.FC<{ title: string }> = ({ title }) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.subtitle}>Screen under development</Text>
  </View>
);

// Main Screens
const WalletsScreen: React.FC = () => <PlaceholderScreen title="Wallets" />;
const RemittanceScreen: React.FC = () => <PlaceholderScreen title="Remittance" />;
const InvestmentScreen: React.FC = () => <PlaceholderScreen title="Investment" />;
const MoreScreen: React.FC = () => <PlaceholderScreen title="More" />;

// Detail Screens
const ProfileScreen: React.FC = () => <PlaceholderScreen title="Profile" />;
const WalletDetailsScreen: React.FC = () => <PlaceholderScreen title="Wallet Details" />;
const TransactionDetailsScreen: React.FC = () => <PlaceholderScreen title="Transaction Details" />;
const RemittanceFormScreen: React.FC = () => <PlaceholderScreen title="Remittance Form" />;
const InvestmentDetailsScreen: React.FC = () => <PlaceholderScreen title="Investment Details" />;
const SettingsScreen: React.FC = () => <PlaceholderScreen title="Settings" />;
const NotificationCenterScreen: React.FC = () => <PlaceholderScreen title="Notifications" />;
const AgentFinderScreen: React.FC = () => <PlaceholderScreen title="Find Agents" />;
const BillPaymentsScreen: React.FC = () => <PlaceholderScreen title="Bill Payments" />;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 20,
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: { 
    fontSize: 16, 
    color: '#6B7280',
    textAlign: 'center',
  },
});

export {
  PlaceholderScreen,
  WalletsScreen,
  RemittanceScreen,
  InvestmentScreen,
  MoreScreen,
  ProfileScreen,
  WalletDetailsScreen,
  TransactionDetailsScreen,
  RemittanceFormScreen,
  InvestmentDetailsScreen,
  SettingsScreen,
  NotificationCenterScreen,
  AgentFinderScreen,
  BillPaymentsScreen,
};