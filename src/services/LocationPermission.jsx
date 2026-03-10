// hooks/useLocationPermission.js
import { useEffect, useState } from 'react';
import apiClient from './apiClient';

export const useLocationPermission = () => {
  const [locationData, setLocationData] = useState({
    latitude: null,
    longitude: null,
    accuracy: null,
    timestamp: null,
    loading: true,
    error: null,
  });

  // Function to store location in localStorage
  const storeLocationInStorage = (latitude, longitude, accuracy, timestamp) => {
    const locationInfo = {
      latitude,
      longitude,
      accuracy,
      timestamp,
      updatedAt: new Date().toISOString()
    };
    
    try {
      localStorage.setItem('user_location', JSON.stringify(locationInfo));
      console.log('✅ Location stored in localStorage:', locationInfo);
    } catch (error) {
      console.error('❌ Error storing location in localStorage:', error);
    }
  };

  // Function to get location from localStorage
  const getLocationFromStorage = () => {
    try {
      const storedLocation = localStorage.getItem('user_location');
      return storedLocation ? JSON.parse(storedLocation) : null;
    } catch (error) {
      console.error('❌ Error reading location from localStorage:', error);
      return null;
    }
  };

  const updateLocationToBackend = async (latitude, longitude, accuracy, timestamp) => {
    try {
      const res = await apiClient.post('authenticate/auth/location/update/', {
        latitude,
        longitude,
        address: '' // Optional
      });

      console.log('✅ Location updated to backend:', res.data);
    } catch (error) {
      console.error('❌ Error sending location to backend:', error);
    }
  };

  const fetchSavedLocation = async () => {
    try {
      const res = await apiClient.get('authenticate/auth/location/history/');
      const current = res.data?.current_location;

      if (current?.latitude && current?.longitude) {
        const locationInfo = {
          latitude: current.latitude,
          longitude: current.longitude,
          accuracy: null,
          timestamp: new Date().toISOString(),
          loading: false,
          error: null
        };

        setLocationData(locationInfo);
        // Store fetched location in localStorage
        storeLocationInStorage(current.latitude, current.longitude, null, locationInfo.timestamp);
      }
    } catch (error) {
      console.error('❌ Failed to fetch location history from backend');
      
      // Try to get location from localStorage as fallback
      const storedLocation = getLocationFromStorage();
      if (storedLocation) {
        setLocationData({
          latitude: storedLocation.latitude,
          longitude: storedLocation.longitude,
          accuracy: storedLocation.accuracy,
          timestamp: storedLocation.timestamp,
          loading: false,
          error: null
        });
      } else {
        setLocationData(prev => ({
          ...prev,
          error: 'Failed to get location',
          loading: false,
        }));
      }
    }
  };

  useEffect(() => {
    // First, try to get location from localStorage
    const storedLocation = getLocationFromStorage();
    if (storedLocation) {
      setLocationData({
        latitude: storedLocation.latitude,
        longitude: storedLocation.longitude,
        accuracy: storedLocation.accuracy,
        timestamp: storedLocation.timestamp,
        loading: false,
        error: null
      });
    }

    if (!navigator.geolocation) {
      if (!storedLocation) {
        fetchSavedLocation();
      }
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000
    };

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const timestamp = new Date(position.timestamp).toISOString();

        const locationInfo = {
          latitude,
          longitude,
          accuracy,
          timestamp,
          loading: false,
          error: null
        };

        setLocationData(locationInfo);

        // Store location in localStorage first
        storeLocationInStorage(latitude, longitude, accuracy, timestamp);

        // Then try to save to backend (only if user is logged in)
        const token = localStorage.getItem('access_token');
        if (token) {
          await updateLocationToBackend(latitude, longitude, accuracy, timestamp);
        }
      },
      async (error) => {
        console.warn('📍 Location access failed:', error.message);
        
        // If geolocation fails, try localStorage first, then backend
        if (!storedLocation) {
          await fetchSavedLocation();
        }
      },
      options
    );
  }, []);

  return locationData;
};

// Export utility functions for use in other components
export const locationUtils = {
  getStoredLocation: () => {
    try {
      const storedLocation = localStorage.getItem('user_location');
      return storedLocation ? JSON.parse(storedLocation) : null;
    } catch (error) {
      console.error('❌ Error reading location from localStorage:', error);
      return null;
    }
  },
  
  updateLocationToBackend: async (latitude, longitude, accuracy, timestamp) => {
    try {
      const res = await apiClient.post('authenticate/auth/location/update/', {
        latitude,
        longitude,
        address: ''
      });
      console.log('✅ Location synced to backend after login:', res.data);
      return res;
    } catch (error) {
      console.error('❌ Error syncing location to backend:', error);
      throw error;
    }
  }
};