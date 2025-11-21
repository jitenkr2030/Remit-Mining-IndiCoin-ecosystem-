import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GamificationProfile } from '../types';
import { Ionicons } from '@expo/vector-icons';

interface GamificationWidgetProps {
  profile: GamificationProfile;
}

const GamificationWidget: React.FC<GamificationWidgetProps> = ({ profile }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Achievements</Text>
        <Ionicons name="trophy" size={20} color="#F59E0B" />
      </View>
      
      <View style={styles.content}>
        <View style={styles.levelContainer}>
          <Text style={styles.levelText}>Level {profile.level}</Text>
          <Text style={styles.pointsText}>{profile.total_points} Points</Text>
        </View>
        
        <View style={styles.progressContainer}>
          <Text style={styles.progressLabel}>Next Level Progress</Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(profile.total_points % 1000) / 10}%` }
              ]} 
            />
          </View>
        </View>
        
        {profile.badges_earned.length > 0 && (
          <View style={styles.badgesContainer}>
            <Text style={styles.badgesLabel}>Recent Badges</Text>
            <View style={styles.badgesList}>
              {profile.badges_earned.slice(0, 3).map((badge) => (
                <View key={badge.id} style={styles.badge}>
                  <Ionicons name={badge.icon as any} size={16} color="#F59E0B" />
                  <Text style={styles.badgeName}>{badge.name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  content: {
    gap: 12,
  },
  levelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },
  pointsText: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressContainer: {
    gap: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  badgesContainer: {
    gap: 8,
  },
  badgesLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  badgesList: {
    flexDirection: 'row',
    gap: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeName: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
});

export default GamificationWidget;