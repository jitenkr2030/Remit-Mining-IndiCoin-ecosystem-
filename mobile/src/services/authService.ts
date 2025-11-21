import { apiClient } from './apiClient';
import { User, LoginForm, RegistrationForm, OTPVerificationForm } from '../types';

interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
}

interface OTPVerificationResponse {
  verified: boolean;
  message: string;
}

class AuthService {
  // User authentication
  async login(credentials: LoginForm): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
    
    if (!response.success) {
      throw new Error(response.message || 'Login failed');
    }

    return response.data!;
  }

  async register(userData: RegistrationForm): Promise<{ message: string; user_id: string }> {
    const response = await apiClient.post<{ message: string; user_id: string }>('/auth/register', userData);
    
    if (!response.success) {
      throw new Error(response.message || 'Registration failed');
    }

    return response.data!;
  }

  async verifyOTP(formData: OTPVerificationForm): Promise<OTPVerificationResponse> {
    const response = await apiClient.post<OTPVerificationResponse>('/auth/verify-otp', {
      email: formData.email,
      phone: formData.phone,
      otp: formData.otp,
      verification_type: formData.verification_type,
    });

    if (!response.success) {
      throw new Error(response.message || 'OTP verification failed');
    }

    return response.data!;
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Ignore logout errors
      console.warn('Logout request failed:', error);
    }
  }

  async refreshToken(): Promise<{ token: string }> {
    const state = (await import('../store')).store.getState();
    const refreshToken = state.auth.refreshToken;

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post<{ token: string }>('/auth/refresh-token', {
      refresh_token: refreshToken,
    });

    if (!response.success) {
      throw new Error(response.message || 'Token refresh failed');
    }

    return response.data!;
  }

  // Profile management
  async getProfile(): Promise<User> {
    const response = await apiClient.get<User>('/auth/profile');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch profile');
    }

    return response.data!;
  }

  async updateProfile(userData: Partial<User>): Promise<{ user: User; message: string }> {
    const response = await apiClient.patch<{ user: User; message: string }>('/auth/profile', userData);
    
    if (!response.success) {
      throw new Error(response.message || 'Profile update failed');
    }

    return response.data!;
  }

  async uploadProfileImage(imageUri: string): Promise<{ profile_image_url: string; message: string }> {
    const formData = new FormData();
    formData.append('profile_image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'profile_image.jpg',
    } as any);

    const response = await apiClient.uploadFile<{ profile_image_url: string; message: string }>('/auth/upload-profile-image', formData);
    
    if (!response.success) {
      throw new Error(response.message || 'Image upload failed');
    }

    return response.data!;
  }

  // Password management
  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/change-password', {
      current_password: data.currentPassword,
      new_password: data.newPassword,
    });

    if (!response.success) {
      throw new Error(response.message || 'Password change failed');
    }

    return response.data!;
  }

  async requestPasswordReset(data: { email?: string; phone?: string }): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/request-password-reset', data);

    if (!response.success) {
      throw new Error(response.message || 'Password reset request failed');
    }

    return response.data!;
  }

  async resetPassword(data: { email?: string; phone?: string; otp: string; newPassword: string }): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/reset-password', {
      email: data.email,
      phone: data.phone,
      otp: data.otp,
      new_password: data.newPassword,
    });

    if (!response.success) {
      throw new Error(response.message || 'Password reset failed');
    }

    return response.data!;
  }

  // KYC management
  async submitKYC(data: {
    id_type: string;
    id_number: string;
    date_of_birth: string;
    gender: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
    documents: { type: string; uri: string }[];
  }): Promise<{ message: string; kyc_status: string }> {
    const formData = new FormData();
    
    // Add KYC data
    Object.keys(data).forEach(key => {
      if (key !== 'documents' && typeof data[key as keyof typeof data] !== 'undefined') {
        formData.append(key, data[key as keyof typeof data] as string);
      }
    });

    // Add documents
    data.documents.forEach((doc, index) => {
      formData.append(`document_${index}`, {
        uri: doc.uri,
        type: 'image/jpeg',
        name: `${doc.type}_document.jpg`,
      } as any);
    });

    const response = await apiClient.uploadFile<{ message: string; kyc_status: string }>('/auth/submit-kyc', formData);
    
    if (!response.success) {
      throw new Error(response.message || 'KYC submission failed');
    }

    return response.data!;
  }

  async getKYCStatus(): Promise<{ kyc_status: string; verification_date?: string; rejection_reason?: string }> {
    const response = await apiClient.get<{ kyc_status: string; verification_date?: string; rejection_reason?: string }>('/auth/kyc-status');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch KYC status');
    }

    return response.data!;
  }

  // Email and phone verification
  async resendVerificationEmail(email: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/resend-verification-email', { email });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to resend verification email');
    }

    return response.data!;
  }

  async resendVerificationSMS(phone: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/resend-verification-sms', { phone });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to resend verification SMS');
    }

    return response.data!;
  }

  // Session management
  async getSessionInfo(): Promise<{ last_login: string; device_info: string; location: string }> {
    const response = await apiClient.get<{ last_login: string; device_info: string; location: string }>('/auth/session');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch session info');
    }

    return response.data!;
  }

  async terminateAllSessions(): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/terminate-all-sessions');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to terminate sessions');
    }

    return response.data!;
  }

  // Account management
  async deactivateAccount(): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/deactivate-account');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to deactivate account');
    }

    return response.data!;
  }

  async deleteAccount(password: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>('/auth/delete-account', { password });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete account');
    }

    return response.data!;
  }

  // Security features
  async enableBiometric(): Promise<{ message: string; biometric_enabled: boolean }> {
    const response = await apiClient.post<{ message: string; biometric_enabled: boolean }>('/auth/enable-biometric');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to enable biometric authentication');
    }

    return response.data!;
  }

  async disableBiometric(): Promise<{ message: string; biometric_enabled: boolean }> {
    const response = await apiClient.post<{ message: string; biometric_enabled: boolean }>('/auth/disable-biometric');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to disable biometric authentication');
    }

    return response.data!;
  }

  async getSecuritySettings(): Promise<{
    biometric_enabled: boolean;
    two_factor_enabled: boolean;
    login_notifications: boolean;
    suspicious_activity_alerts: boolean;
  }> {
    const response = await apiClient.get<{
      biometric_enabled: boolean;
      two_factor_enabled: boolean;
      login_notifications: boolean;
      suspicious_activity_alerts: boolean;
    }>('/auth/security-settings');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch security settings');
    }

    return response.data!;
  }

  async updateSecuritySettings(settings: {
    two_factor_enabled?: boolean;
    login_notifications?: boolean;
    suspicious_activity_alerts?: boolean;
  }): Promise<{ message: string }> {
    const response = await apiClient.patch<{ message: string }>('/auth/security-settings', settings);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to update security settings');
    }

    return response.data!;
  }
}

export const authService = new AuthService();
export default authService;