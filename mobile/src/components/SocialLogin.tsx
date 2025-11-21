import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const SocialLogin: React.FC = () => {
  const handleSocialLogin = (provider: string) => {
    // Implement social login logic here
    console.log(`Login with ${provider}`);
  };

  const socialOptions = [
    { 
      name: 'Google', 
      icon: 'logo-google', 
      color: '#DB4437',
      onPress: () => handleSocialLogin('google')
    },
    { 
      name: 'Apple', 
      icon: 'logo-apple', 
      color: '#000000',
      onPress: () => handleSocialLogin('apple')
    },
    { 
      name: 'Facebook', 
      icon: 'logo-facebook', 
      color: '#1877F2',
      onPress: () => handleSocialLogin('facebook')
    },
  ];

  return (
    <View style={styles.container}>
      {socialOptions.map((option) => (
        <TouchableOpacity
          key={option.name}
          style={[styles.socialButton, { borderColor: option.color }]}
          onPress={option.onPress}
          activeOpacity={0.8}
        >
          <Ionicons 
            name={option.icon as any} 
            size={24} 
            color={option.color} 
          />
          <Text style={[styles.socialText, { color: option.color }]}>
            {option.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 4,
  },
  socialText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default SocialLogin;