import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { RootState } from '../../store';
import { loginUser, clearError } from '../../store/slices/authSlice';
import { getTranslation } from '../../utils/translations';
import { LoginForm } from '../../types';
import Button from '../../components/Button';
import Input from '../../components/Input';
import BiometricLogin from '../../components/BiometricLogin';
import SocialLogin from '../../components/SocialLogin';

const LoginScreen: React.FC = () => {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);
  const { currentLanguage } = useSelector((state: RootState) => state.app);

  const [formData, setFormData] = useState<LoginForm>({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const t = (key: string) => getTranslation(key, currentLanguage);

  React.useEffect(() => {
    if (error) {
      Alert.alert(t('auth.error'), error);
      dispatch(clearError());
    }
  }, [error, dispatch, t]);

  const handleInputChange = (field: keyof LoginForm, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = (): boolean => {
    if (!formData.email) {
      Alert.alert(t('auth.error'), t('auth.email_required'));
      return false;
    }
    if (!formData.password) {
      Alert.alert(t('auth.error'), t('auth.password_required'));
      return false;
    }
    if (formData.password.length < 6) {
      Alert.alert(t('auth.error'), t('auth.password_min_length'));
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    dispatch(loginUser(formData));
  };

  const handleBiometricLogin = async (biometricData: any) => {
    try {
      // Use biometric data to authenticate
      dispatch(loginUser({
        email: biometricData.email,
        password: biometricData.password,
      }));
    } catch (error) {
      Alert.alert(t('auth.error'), t('auth.biometric_login_failed'));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <LinearGradient
          colors={['#1E3A8A', '#3B82F6']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Text style={styles.logo}>IndiRemit</Text>
            <Text style={styles.subtitle}>{t('auth.login_subtitle')}</Text>
          </View>
        </LinearGradient>

        <View style={styles.formContainer}>
          <Text style={styles.title}>{t('auth.welcome_back')}</Text>
          
          {/* Email Input */}
          <Input
            label={t('auth.email')}
            placeholder={t('auth.email_placeholder')}
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            leftIcon="mail-outline"
          />

          {/* Password Input */}
          <Input
            label={t('auth.password')}
            placeholder={t('auth.password_placeholder')}
            value={formData.password}
            onChangeText={(value) => handleInputChange('password', value)}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            leftIcon="lock-closed-outline"
            rightIcon={showPassword ? 'eye-outline' : 'eye-off-outline'}
            onRightIconPress={() => setShowPassword(!showPassword)}
          />

          {/* Remember Me and Forgot Password */}
          <View style={styles.row}>
            <TouchableOpacity 
              style={styles.rememberMeContainer}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <Ionicons 
                name={rememberMe ? 'checkbox' : 'square-outline'} 
                size={20} 
                color="#1E3A8A" 
              />
              <Text style={styles.rememberMeText}>{t('auth.remember_me')}</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.forgotPasswordText}>{t('auth.forgot_password')}</Text>
            </TouchableOpacity>
          </View>

          {/* Login Button */}
          <Button
            title={t('auth.login')}
            onPress={handleLogin}
            loading={isLoading}
            style={styles.loginButton}
          />

          {/* Biometric Login */}
          <BiometricLogin 
            onLogin={handleBiometricLogin}
            enabled={true}
          />

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t('auth.or_continue_with')}</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login */}
          <SocialLogin />

          {/* Sign Up Link */}
          <View style={styles.signUpContainer}>
            <Text style={styles.signUpText}>{t('auth.dont_have_account')}</Text>
            <TouchableOpacity>
              <Text style={styles.signUpLink}>{t('auth.sign_up')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  headerContent: {
    alignItems: 'center',
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#E0E7FF',
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 30,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rememberMeText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#6B7280',
  },
  forgotPasswordText: {
    fontSize: 14,
    color: '#1E3A8A',
    fontWeight: '500',
  },
  loginButton: {
    marginTop: 8,
    marginBottom: 20,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#6B7280',
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  signUpText: {
    fontSize: 14,
    color: '#6B7280',
  },
  signUpLink: {
    fontSize: 14,
    color: '#1E3A8A',
    fontWeight: '600',
    marginLeft: 4,
  },
});

export default LoginScreen;