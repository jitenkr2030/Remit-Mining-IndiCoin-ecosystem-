import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTranslation } from '../utils/translations';
import { Wallet } from '../types';

interface BalanceCardProps {
  totalBalance: number;
  wallets: Wallet[];
  onViewAllWallets: () => void;
}

const BalanceCard: React.FC<BalanceCardProps> = ({ totalBalance, wallets, onViewAllWallets }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Total Balance</Text>
        <TouchableOpacity onPress={onViewAllWallets}>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.totalAmount}>₹{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
      
      <View style={styles.walletBreakdown}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {wallets.map((wallet) => (
            <View key={wallet.id} style={styles.walletItem}>
              <View style={styles.walletIcon}>
                <Ionicons 
                  name={getWalletIcon(wallet.wallet_type)} 
                  size={24} 
                  color="#FFFFFF" 
                />
              </View>
              <Text style={styles.walletName}>{getWalletName(wallet.wallet_type)}</Text>
              <Text style={styles.walletBalance}>₹{wallet.balance.toLocaleString('en-IN')}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

const getWalletIcon = (walletType: string): string => {
  switch (walletType) {
    case 'indicoin': return 'logo-bitcoin';
    case 'inr': return 'wallet';
    case 'savings': return 'piggy-bank';
    case 'investment': return 'trending-up';
    case 'insurance': return 'shield-checkmark';
    default: return 'wallet';
  }
};

const getWalletName = (walletType: string): string => {
  switch (walletType) {
    case 'indicoin': return 'IndiCoin';
    case 'inr': return 'INR';
    case 'savings': return 'Savings';
    case 'investment': return 'Investment';
    case 'insurance': return 'Insurance';
    default: return 'Wallet';
  }
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E3A8A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    color: '#E0E7FF',
    fontWeight: '500',
  },
  viewAllText: {
    fontSize: 14,
    color: '#E0E7FF',
    fontWeight: '500',
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  walletBreakdown: {
    flexDirection: 'row',
  },
  walletItem: {
    alignItems: 'center',
    marginRight: 20,
  },
  walletIcon: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  walletName: {
    fontSize: 12,
    color: '#E0E7FF',
    fontWeight: '500',
    marginBottom: 4,
  },
  walletBalance: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default BalanceCard;