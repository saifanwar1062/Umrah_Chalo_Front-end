// userService.js
import apiClient from './apiClient';

const userService = {
  async getProfile() {
    return apiClient.get('authenticate/profile/user/');
  },
  async updateProfile(data) {
    return apiClient.patch('authenticate/profile/user/', data);
  },
  async registerProvider(data) {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) formData.append(key, value);
    });
    return apiClient.post('authenticate/providers/register/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  async getProvider() {
    return apiClient.get(`authenticate/providers/service-provider/me/`);
  },
  async updateProvider(id, data) {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        // Only append File objects (new uploads), skip existing URL strings for file fields
        if (value instanceof File) {
          formData.append(key, value);
        }
        // For non-file fields, always append
        else if (!(typeof value === 'string' && (key.includes('document') || key.includes('image') || key.includes('logo') || key.includes('certificate')))) {
          formData.append(key, value);
        }
      }
    });
    return apiClient.patch(`authenticate/providers/service-provider/me/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  async deleteProvider(id) {
    return apiClient.delete(`authenticate/providers/${id}/`);
  },
  async verifyProvider(id, data) {
    return apiClient.post(`authenticate/providers/${id}/verify/`, data);
  },
  async verifyEmail(data) {
    return apiClient.post('authenticate/verify/email/', data);
  },
  async verifyPhone(data) {
    return apiClient.post('authenticate/verify/phone/', data);
  },
  isAuthenticated() {
    return !!localStorage.getItem('access_token');
  },
  getUser() {
  try {
    const token = localStorage.getItem('access_token');
    const userString = localStorage.getItem('user');

    if (!token || !userString) return null;

    // Decode and parse token payload
    const payload = JSON.parse(atob(token.split('.')[1]));

    // Optional: Check if token is expired
    const now = Date.now() / 1000; // current time in seconds
    if (payload.exp && payload.exp < now) {
      return null;
    }

    // Parse user object
    const user = JSON.parse(userString);

    return {
      tokenPayload: payload,
      user: user
    };
  } catch (error) {
    console.error('Failed to get user from localStorage:', error);
    return null;
  }
},
  clearAuth() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
};

export default userService;
