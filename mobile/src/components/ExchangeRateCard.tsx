import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ExchangeRateCard: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Exchange Rates</Text>
      <View style={styles.ratesContainer}>
        <View style={styles.rateItem}>
          <Text style={styles.currencyPair}>USD/INR</Text>
          <Text style={styles.rate}>₹83.25</Text>
        </View>
        <View style={styles.rateItem}>
          <Text style={styles.currencyPair}>EUR/INR</Text>
          <Text style={styles.rate}>₹89.50</Text>
        </View>
        <View style={styles.rateItem}>
          <Text style={styles.currencyPair}>GBP/INR</Text>
          <Text style={styles.rate}>₹104.80</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  ratesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rateItem: {
    alignItems: 'center',
  },
  currencyPair: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  rate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
});

export default ExchangeRateCard;