import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import { MiningDashboard } from '../screens/MiningDashboard';
import { RewardsScreen } from '../screens/RewardsScreen';
import { ReferralsScreen } from '../screens/ReferralsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { MiningDetailsScreen } from '../screens/MiningDetailsScreen';
import { MiningStatsScreen } from '../screens/MiningStatsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const MiningStack = () => (
  <Stack.Navigator 
    screenOptions={{
      headerStyle: { backgroundColor: '#1e3a8a' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: 'bold' }
    }}
  >
    <Stack.Screen 
      name="MiningDashboard" 
      component={MiningDashboard} 
      options={{ title: 'Mining Dashboard' }}
    />
    <Stack.Screen 
      name="MiningDetails" 
      component={MiningDetailsScreen} 
      options={{ title: 'Mining Details' }}
    />
    <Stack.Screen 
      name="MiningStats" 
      component={MiningStatsScreen} 
      options={{ title: 'Statistics' }}
    />
  </Stack.Navigator>
);

export const RootNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'MiningStack':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Rewards':
              iconName = focused ? 'gift' : 'gift-outline';
              break;
            case 'Referrals':
              iconName = focused ? 'people' : 'people-outline';
              break;
            case 'Settings':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
            default:
              iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#1e3a8a',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e5e5e5',
          paddingTop: 5,
          paddingBottom: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen 
        name="MiningStack" 
        component={MiningStack} 
        options={{ tabBarLabel: 'Mining' }}
      />
      <Tab.Screen 
        name="Rewards" 
        component={RewardsScreen} 
        options={{ tabBarLabel: 'Rewards' }}
      />
      <Tab.Screen 
        name="Referrals" 
        component={ReferralsScreen} 
        options={{ tabBarLabel: 'Referrals' }}
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsScreen} 
        options={{ tabBarLabel: 'Settings' }}
      />
    </Tab.Navigator>
  );
};