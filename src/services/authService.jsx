// authService.js
import apiClient from './apiClient';
import { locationUtils } from './LocationPermission';

const authService = {
  async register(userData) {
    return apiClient.post('authenticate/auth/register/', userData);
  },

  async login(credentials) {
    const res = await apiClient.post('authenticate/auth/login/', credentials);
    
    if (res.data.access_token) {
      localStorage.setItem('access_token', res.data.access_token);
    }
    if (res.data.refresh_token) {
      localStorage.setItem('refresh_token', res.data.refresh_token);
    }
    if (res.data.user) {
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }

    // After successful login, sync stored location to backend
    await this.syncLocationAfterLogin();
    
    return res;
  },

  // New method to sync location after login
  async syncLocationAfterLogin() {
    try {
      const storedLocation = locationUtils.getStoredLocation();
      
      if (storedLocation && storedLocation.latitude && storedLocation.longitude) {
        console.log('🔄 Syncing stored location to backend after login...');
        
        await locationUtils.updateLocationToBackend(
          storedLocation.latitude,
          storedLocation.longitude,
          storedLocation.accuracy,
          storedLocation.timestamp
        );
        
        console.log('✅ Location successfully synced after login');
      } else {
        console.log('ℹ️ No stored location found to sync');
      }
    } catch (error) {
      console.error('❌ Failed to sync location after login:', error);
      // Don't throw error to prevent login interruption
    }
  },

  async logout() {
    const refresh = localStorage.getItem('refresh_token');

    try {
      if (refresh) {
        const response = await apiClient.post('authenticate/auth/logout/', { 
          refresh_token: refresh 
        });

        if (response.status === 200) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          // Note: We keep user_location in localStorage for next login
          window.location.href = '/';
        }
      } else {
        console.warn('No refresh token found in localStorage.');
        // Clear all auth data
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/';
      }
    } catch (error) {
      console.error('Logout API failed:', error?.response?.data || error.message);
      // Force logout on error
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
  },

  async refreshToken() {
    const refresh = localStorage.getItem('refresh_token');
    const res = await apiClient.post('authenticate/auth/token/refresh/', { refresh });
    localStorage.setItem('access_token', res.data.access);
    return res;
  },

  async requestOTPLogin({ email, phone }) {
  return apiClient.post("authenticate/otp/login/", { email, phone });
},

  async verifyOTP(otpData) {
    const res = await apiClient.post('authenticate/otp/verify/', otpData);
    
    if (res.data.access_token) {
      localStorage.setItem('access_token', res.data.access_token);
    }
    if (res.data.refresh_token) {
      localStorage.setItem('refresh_token', res.data.refresh_token);
    }
    if (res.data.user) {
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }

    // Sync location after OTP verification login as well
    await this.syncLocationAfterLogin();
    
    return res;
  },

  async resendOTP(email, purpose) {
    return apiClient.post('authenticate/otp/resend/', { email, purpose });
  },

  async resetPassword(email) {
    return apiClient.post('authenticate/password/reset/', { email });
  },

  async confirmPasswordReset(data) {
    return apiClient.post('authenticate/password/reset/confirm/', data);
  },

  async changePassword(data) {
    return apiClient.post('authenticate/password/change/', data);
  },

  // Utility method to manually sync location (can be called from components)
  async manualLocationSync() {
    const token = localStorage.getItem('access_token');
    if (!token) {
      console.warn('⚠️ Cannot sync location: User not logged in');
      return;
    }

    await this.syncLocationAfterLogin();
  }
};

export default authService;