import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';

import { store, persistor } from './src/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { MiningEngine } from './src/services/MiningEngine';
import { NotificationService } from './src/services/NotificationService';
import { BiometricService } from './src/services/BiometricService';
import { StorageService } from './src/services/StorageService';

const App: React.FC = () => {
  useEffect(() => {
    // Initialize services on app start
    const initializeApp = async () => {
      try {
        // Initialize storage service
        await StorageService.initialize();
        
        // Initialize biometric service
        await BiometricService.initialize();
        
        // Initialize mining engine
        await MiningEngine.initialize();
        
        // Request notification permissions
        await NotificationService.requestPermissions();
        
        console.log('App initialized successfully');
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeApp();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <SafeAreaProvider>
            <NavigationContainer>
              <RootNavigator />
              <StatusBar style="auto" backgroundColor="#1e3a8a" />
            </NavigationContainer>
            <Toast />
          </SafeAreaProvider>
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
};

export default App;