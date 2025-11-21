import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import LoadingScreen from '../screens/LoadingScreen';
import MaintenanceScreen from '../screens/MaintenanceScreen';

const Stack = createStackNavigator();

const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);
  const { isInitialized, maintenanceMode } = useSelector((state: RootState) => state.app);

  // Show loading screen during app initialization
  if (!isInitialized || isLoading) {
    return <LoadingScreen />;
  }

  // Show maintenance mode if enabled
  if (maintenanceMode) {
    return <MaintenanceScreen />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default AppNavigator;