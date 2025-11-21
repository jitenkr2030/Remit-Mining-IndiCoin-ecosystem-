import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Share,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Clipboard from '@react-native-clipboard/clipboard';

import { RootState } from '../store';
import { MiningAPI } from '../services/MiningAPI';

interface ReferralData {
  totalReferrals: number;
  activeReferrals: number;
  totalEarnings: number;
  referralCode: string;
  referrals: Array<{
    id: string;
    name: string;
    joinedDate: string;
    totalEarned: number;
    isActive: boolean;
  }>;
}

export const ReferralsScreen: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const miningStats = useSelector((state: RootState) => state.mining.stats);
  const [refreshing, setRefreshing] = useState(false);
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    loadReferralData();
  }, []);

  const loadReferralData = async () => {
    try {
      const data = await MiningAPI.getReferralData();
      setReferralData(data);
    } catch (error) {
      console.error('Failed to load referral data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReferralData();
    setRefreshing(false);
  };

  const copyReferralCode = () => {
    if (referralData?.referralCode) {
      Clipboard.setString(referralData.referralCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const shareReferralCode = async () => {
    if (!referralData?.referralCode || !user) return;

    const referralMessage = `Join me in mining IndiCoin and earn free cryptocurrency! Use my referral code: ${referralData.referralCode} and get bonus rewards. Download the IndiCoin Mining app and start earning today! 🪙⛏️`;

    try {
      await Share.share({
        message: referralMessage,
        url: `https://indicoinmining.app/referral/${referralData.referralCode}`,
        title: 'Join IndiCoin Mining',
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const shareToWhatsApp = () => {
    const referralMessage = `Join me in mining IndiCoin and earn free cryptocurrency! Use my referral code: ${referralData?.referralCode} and get bonus rewards. Download the IndiCoin Mining app and start earning today! 🪙⛏️`;
    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(referralMessage)}`;
    
    Linking.canOpenURL(whatsappUrl).then(supported => {
      if (supported) {
        Linking.openURL(whatsappUrl);
      } else {
        shareReferralCode();
      }
    });
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? '#22c55e' : '#ef4444';
  };

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? 'checkmark-circle' : 'close-circle';
  };

  if (!referralData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading referral data...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Referral Overview Card */}
      <LinearGradient
        colors={['#7c3aed', '#a855f7']}
        style={styles.gradientCard}
      >
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Ionicons name="people" size={32} color="#ffffff" />
            <Text style={styles.cardTitle}>My Referral Network</Text>
          </View>
          <Text style={styles.totalReferrals}>
            {referralData.totalReferrals} Referrals
          </Text>
          <View style={styles.cardStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Active</Text>
              <Text style={styles.statValue}>{referralData.activeReferrals}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Earnings</Text>
              <Text style={styles.statValue}>
                {referralData.totalEarnings.toFixed(4)} IND
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Referral Code Section */}
      <View style={styles.referralCodeContainer}>
        <Text style={styles.sectionTitle}>Your Referral Code</Text>
        <View style={styles.codeCard}>
          <View style={styles.codeContent}>
            <Text style={styles.codeText}>{referralData.referralCode}</Text>
            <TouchableOpacity
              style={styles.copyButton}
              onPress={copyReferralCode}
            >
              <Ionicons 
                name={copiedCode ? "checkmark" : "copy-outline"} 
                size={20} 
                color="#fff" 
              />
              <Text style={styles.copyButtonText}>
                {copiedCode ? 'Copied!' : 'Copy'}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.codeDescription}>
            Share this code with friends to earn bonus rewards when they start mining
          </Text>
        </View>
      </View>

      {/* Share Options */}
      <View style={styles.shareContainer}>
        <Text style={styles.sectionTitle}>Share & Earn More</Text>
        <View style={styles.shareButtons}>
          <TouchableOpacity style={styles.shareButton} onPress={shareReferralCode}>
            <Ionicons name="share-social" size={24} color="#3b82f6" />
            <Text style={styles.shareButtonText}>Share App</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareButton} onPress={shareToWhatsApp}>
            <Ionicons name="logo-whatsapp" size={24} color="#22c55e" />
            <Text style={styles.shareButtonText}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareButton} onPress={() => {
            const referralMessage = `Join me in mining IndiCoin! Use my code: ${referralData.referralCode}`;
            Clipboard.setString(referralMessage);
            Alert.alert('Copied', 'Referral message copied to clipboard!');
          }}>
            <Ionicons name="clipboard" size={24} color="#8b5cf6" />
            <Text style={styles.shareButtonText}>Copy Message</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Referral Benefits */}
      <View style={styles.benefitsContainer}>
        <Text style={styles.sectionTitle}>Referral Benefits</Text>
        <View style={styles.benefitsList}>
          <View style={styles.benefitItem}>
            <Ionicons name="gift" size={20} color="#f59e0b" />
            <Text style={styles.benefitText}>
              Get 2% bonus on every referral's mining earnings
            </Text>
          </View>
          <View style={styles.benefitItem}>
            <Ionicons name="rocket" size={20} color="#3b82f6" />
            <Text style={styles.benefitText}>
              Referral gets 5% bonus for their first week of mining
            </Text>
          </View>
          <View style={styles.benefitItem}>
            <Ionicons name="trophy" size={20} color="#22c55e" />
            <Text style={styles.benefitText}>
              Extra rewards for milestones (5, 10, 25+ referrals)
            </Text>
          </View>
        </View>
      </View>

      {/* Referral List */}
      <View style={styles.referralsListContainer}>
        <Text style={styles.sectionTitle}>Your Referrals</Text>
        {referralData.referrals.length > 0 ? (
          referralData.referrals.map((referral) => (
            <View key={referral.id} style={styles.referralItem}>
              <View style={styles.referralLeft}>
                <View style={styles.referralAvatar}>
                  <Text style={styles.avatarText}>
                    {referral.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.referralInfo}>
                  <Text style={styles.referralName}>{referral.name}</Text>
                  <Text style={styles.referralDate}>
                    Joined {new Date(referral.joinedDate).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <View style={styles.referralRight}>
                <View style={styles.referralEarnings}>
                  <Text style={styles.earningsAmount}>
                    {referral.totalEarned.toFixed(4)} IND
                  </Text>
                  <View style={styles.statusContainer}>
                    <Ionicons 
                      name={getStatusIcon(referral.isActive)} 
                      size={16} 
                      color={getStatusColor(referral.isActive)} 
                    />
                    <Text style={[styles.statusText, { color: getStatusColor(referral.isActive) }]}>
                      {referral.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#d1d5db" />
            <Text style={styles.emptyStateText}>No referrals yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Share your referral code to start earning bonus rewards!
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#64748b',
  },
  gradientCard: {
    margin: 16,
    borderRadius: 16,
    padding: 24,
  },
  cardContent: {
    alignItems: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e0e7ff',
    marginLeft: 8,
  },
  totalReferrals: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  cardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#c7d2fe',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  referralCodeContainer: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  codeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  codeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  codeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e3a8a',
    letterSpacing: 2,
  },
  copyButton: {
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  copyButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    marginLeft: 4,
  },
  codeDescription: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  shareContainer: {
    margin: 16,
  },
  shareButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shareButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '30%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  shareButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e293b',
    marginTop: 8,
  },
  benefitsContainer: {
    margin: 16,
  },
  benefitsList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  benefitText: {
    fontSize: 14,
    color: '#1e293b',
    marginLeft: 12,
    flex: 1,
  },
  referralsListContainer: {
    margin: 16,
  },
  referralItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  referralLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  referralAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  referralInfo: {
    flex: 1,
  },
  referralName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  referralDate: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  referralRight: {
    alignItems: 'flex-end',
  },
  referralEarnings: {
    alignItems: 'flex-end',
  },
  earningsAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#22c55e',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 8,
  },
});