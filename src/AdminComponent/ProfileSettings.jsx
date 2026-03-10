import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  FileText,
  Camera,
  Edit2,
  Save,
  X,
  Check,
  Shield,
  Star,
  Calendar,
  CreditCard,
  Bell,
  Lock,
  Eye,
  EyeOff,
  Upload,
  Trash2,
  AlertCircle,
  CheckCircle,
  Globe,
  Navigation,
  Loader2
} from 'lucide-react';
import userService from '../services/userService';
import apiClient from '../services/apiClient';
import AlertModal from '../services/AlertModal';

// Memoized sub-components to prevent re-renders
const TabButton = React.memo(({ id, label, icon: Icon, isActive, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${isActive
      ? 'bg-green-100 text-green-700 border border-green-200'
      : 'text-gray-600 hover:bg-gray-100'
      }`}
  >
    <Icon className="h-4 w-4 mr-2" />
    {label}
  </button>
));

const InfoCard = React.memo(({ title, children, icon: Icon }) => (
  <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-black">
    <div className="flex items-center mb-4">
      {Icon && <Icon className="h-5 w-5 mr-2 text-gray-600" />}
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
    </div>
    {children}
  </div>
));

const StatCard = React.memo(({ label, value, color = "gray" }) => (
  <div className="bg-white p-4 rounded-lg border border-gray-200">
    <div className="text-sm text-gray-600 mb-1">{label}</div>
    <div className={`text-2xl font-bold text-${color}-600`}>{value}</div>
  </div>
));

const VerificationBadge = React.memo(({ status }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'verified':
        return { color: 'green', icon: CheckCircle, text: 'Verified' };
      case 'pending':
        return { color: 'yellow', icon: AlertCircle, text: 'Pending' };
      case 'rejected':
        return { color: 'red', icon: X, text: 'Rejected' };
      default:
        return { color: 'gray', icon: AlertCircle, text: 'Not Submitted' };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium bg-${config.color}-100 text-${config.color}-800`}>
      <Icon className="h-4 w-4 mr-1" />
      {config.text}
    </div>
  );
});

// Memoized form inputs component
const BasicProfileForm = React.memo(({ isEditing, formData, handleInputChange, profileData }) => (
  <InfoCard title="Basic Information" icon={User}>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Full Name <span className="text-red-500 font-bold">*</span>
        </label>
        {isEditing ? (
          <input
            key="name-input"
            type="text"
            value={formData.name || ''}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Enter full name"
          />
        ) : (
          <p className="text-gray-900">{formData.name || 'Not provided'}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email <span className="text-red-500 font-bold">*</span>
        </label>
        {isEditing ? (
          <input
            key="email-input"
            type="email"
            value={formData.email || ''}
            onChange={(e) => handleInputChange('email', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Enter email"
          />
        ) : (
          <p className="text-gray-900">{formData.email || 'Not provided'}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Phone <span className="text-red-500 font-bold">*</span>
        </label>
        {isEditing ? (
          <input
            key="phone-input"
            type="tel"
            value={formData.phone || ''}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Enter phone number"
          />
        ) : (
          <p className="text-gray-900">{formData.phone || 'Not provided'}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
        <p className="text-gray-900 capitalize">
          {profileData?.user_type?.replace('_', ' ') || 'Not specified'}
        </p>
      </div>
    </div>
  </InfoCard>
));

const ProfileSettings = () => {
  const [profileData, setProfileData] = useState(null);
  const [providerData, setProviderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [providerFormData, setProviderFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    sms: true,
    push: true,
    leads: true,
    ratings: true,
    subscriptions: true
  });

  // Location States
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const BASE_URL = 'https://countriesnow.space/api/v0.1';

  // Derive user type from profileData
  const isServiceProvider = profileData?.user_type === 'provider';
  const isSuperAdmin = profileData?.user_type === 'super_admin';

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch user profile
      try {
        const profile = await apiClient.get('authenticate/profile/user/');
        const profileResult = Array.isArray(profile.data) ? profile.data[0] : profile.data.results?.[0] || profile.data;
        setProfileData(profileResult);
      } catch (err) {
        console.warn('Failed to fetch profile:', err);
        setProfileData(null);
      }

      // Fetch current subscription
      try {
        const currentRes = await apiClient.get('subscriptions/subscriptions/current/');
        setCurrentSubscription(currentRes.data);
      } catch (err) {
        console.warn('No current subscription found');
        setCurrentSubscription(null);
      }
    } catch (err) {
      setError('Failed to load profile data. Please try again.');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch basic profile data
      const profileResponse = await userService.getProfile();
      const profile = profileResponse.data;

      setProfileData(profile);
      setFormData({
        name: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        profile_image: profile.profile_image || '',
      });

      // Fetch provider-specific data if user is a service provider
      if (profile?.user_type === 'provider') {
        try {
          const providerResponse = await userService.getProvider();
          const provider = providerResponse.data;

          setProviderData(provider);

          // Map API fields to form state
          setProviderFormData({
            business_name: provider.business_name || '',
            gst_number: provider.gst_number || '',
            business_address: provider.business_address || '',
            business_city: provider.business_city || '',
            business_state: provider.business_state || '',
            business_country: provider.business_country || '',
            business_pincode: provider.business_pincode || '',
            business_type: provider.business_type || '',
            business_description: provider.business_description || '',
            business_email: provider.business_email || '',
            business_phone: provider.business_phone || '',
            business_logo: provider.business_logo || '',
            government_id_type: provider.government_id_type || '',
            government_id_number: provider.government_id_number || '',
            government_id_document: provider.government_id_document || '',
            trade_license_number: provider.trade_license_number || '',
            trade_license_document: provider.trade_license_document || '',
            is_active: provider.is_active || false,
            is_featured: provider.is_featured || false,
            verification_status: provider.verification_status || '',
            verification_notes: provider.verification_notes || '',
            website: provider.website || '',
            established_year: provider.established_year || '',
            bio: provider.bio || '',
            gst_certificate: provider.gst_certificate || ''
          });
        } catch (providerError) {
          console.warn('Failed to fetch provider data:', providerError);
          setProviderData(null);
        }
      }

    } catch (error) {
      console.error('Error fetching profile data:', error);
      setError('Failed to load profile data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userService.isAuthenticated()) {
      fetchProfileData();
      fetchData();
    }
  }, []);

  // Memoized fetch countries
  const fetchCountries = useCallback(async () => {
    setLoadingCountries(true);
    try {
      const response = await fetch(`${BASE_URL}/countries`);
      const data = await response.json();
      if (data.error === false && data.data) {
        const countryList = data.data.map(country => ({
          value: country.country,
          label: country.country
        }));
        countryList.sort((a, b) => a.label.localeCompare(b.label));
        setCountries([{ value: '', label: 'Select Country' }, ...countryList]);
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
    } finally {
      setLoadingCountries(false);
    }
  }, []);

  // Memoized fetch states
  const fetchStates = useCallback(async (countryName) => {
    if (!countryName) return;
    setLoadingStates(true);
    try {
      const response = await fetch(`${BASE_URL}/countries/states`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: countryName })
      });
      const data = await response.json();
      if (data.error === false && data.data && data.data.states) {
        const stateList = data.data.states.map(state => ({
          value: state.name,
          label: state.name
        }));
        stateList.sort((a, b) => a.label.localeCompare(b.label));
        setStates([{ value: '', label: 'Select State' }, ...stateList]);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
    } finally {
      setLoadingStates(false);
    }
  }, []);

  // Memoized fetch cities
  const fetchCities = useCallback(async (countryName, stateName) => {
    if (!countryName || !stateName) return;
    setLoadingCities(true);
    try {
      const response = await fetch(`${BASE_URL}/countries/state/cities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: countryName, state: stateName })
      });
      const data = await response.json();
      if (data.error === false && data.data) {
        const cityList = data.data.map(city => ({ value: city, label: city }));
        cityList.sort((a, b) => a.label.localeCompare(b.label));
        setCities([{ value: '', label: 'Select City' }, ...cityList]);
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
    } finally {
      setLoadingCities(false);
    }
  }, []);
useEffect(() => {
    if (isEditing && providerFormData && providerFormData.business_country) {
      fetchStates(providerFormData.business_country);
    }
  }, [isEditing, providerFormData?.business_country, fetchStates]);

  useEffect(() => {
    if (
      isEditing &&
      providerFormData &&
      providerFormData.business_country &&
      providerFormData.business_state
    ) {
      fetchCities(providerFormData.business_country, providerFormData.business_state);
    }
  }, [isEditing, providerFormData?.business_country, providerFormData?.business_state, fetchCities]);

  // Fetch countries once
  useEffect(() => {
    if (isServiceProvider) {
      fetchCountries();
    }
  }, [isServiceProvider]);
  // Memoized get current location
  const getCurrentLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      showAlertModal({ title: 'Error', message: 'Geolocation not supported', type: 'error' });
      return;
    }
    setLocationLoading(true);
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });
      const { latitude, longitude } = position.coords;
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`);
      const data = await response.json();
      if (data && data.address) {
        const { country, state, city, town, village, postcode } = data.address;
        setProviderFormData(prev => ({
          ...prev,
          business_country: country || '',
          business_state: state || '',
          business_city: city || town || village || '',
          business_pincode: postcode || '',
          business_address: data.display_name || ''
        }));
      }
    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setLocationLoading(false);
    }
  }, []);
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    onConfirm: null,
    onCancel: null,
    showCancel: false,
    confirmText: 'OK',
    cancelText: 'Cancel'
  });

  // Helper function to show alert modal
  // Memoized alert modal handler
  const showAlertModal = useCallback((options) => {
    setAlertModal({
      isOpen: true,
      title: options.title || 'Notification',
      message: options.message || '',
      type: options.type || 'info',
      onConfirm: options.onConfirm || null,
      onCancel: options.onCancel || null,
      showCancel: options.showCancel || false,
      confirmText: options.confirmText || 'OK',
      cancelText: options.cancelText || 'Cancel'
    });
  }, []);

  // Helper function to close alert modal
  const closeAlertModal = () => {
    setAlertModal(prev => ({ ...prev, isOpen: false }));
  };

  // Memoized input change handler to prevent unnecessary re-renders
  const handleInputChange = useCallback((field, value, isProvider = false) => {
    if (isProvider) {
      setProviderFormData(prev => {
        const newData = { ...prev, [field]: value };
        // Reset dependent location fields
        if (field === 'business_country') {
          newData.business_state = '';
          newData.business_city = '';
        } else if (field === 'business_state') {
          newData.business_city = '';
        }
        return newData;
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  }, []);

  const handleSave = useCallback(async () => {
    try {
      setSaving(true);
      setError(null);

      // Prepare basic profile with FormData for file uploads
      const profileFormData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          // Only append File objects for profile_image, skip URL strings
          if (value instanceof File) {
            profileFormData.append(key, value);
          }
          // For other fields, map to API field names
          else if (key === 'name') {
            profileFormData.append('full_name', value);
          }
          else if (typeof value !== 'string' || !key.includes('image')) {
            profileFormData.append(key, value);
          }
        }
      });

      // Update basic profile
      await apiClient.patch('authenticate/profile/user/', profileFormData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Update provider data if service provider
      if (isServiceProvider && providerData) {
        await userService.updateProvider(providerData.id, providerFormData);
      }

      // Update local state
      setProfileData(prev => ({ ...prev, ...formData }));
      if (providerData) {
        setProviderData(prev => ({ ...prev, ...providerFormData }));
      }

      setIsEditing(false);
      showAlertModal({
        title: 'Success',
        message: 'Profile updated successfully!',
        type: 'success'
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      setError('Failed to update profile. Please try again.');
      showAlertModal({
        title: 'Error',
        message: 'Failed to update profile. Please try again.',
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  }, [formData, isServiceProvider, providerData, providerFormData, showAlertModal]);



  // Memoized notification change handler
  const handleNotificationChange = useCallback((type, value) => {
    setNotifications(prev => ({
      ...prev,
      [type]: value
    }));
  }, []);

  // Memoized image upload handler
  const handleImageUpload = useCallback((event) => {
    const file = event.target.files[0];
    if (file) {
      // Store File object directly for upload
      handleInputChange('profile_image', file);
    }
  }, [handleInputChange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  <AlertModal
    isOpen={alertModal.isOpen}
    onClose={closeAlertModal}
    title={alertModal.title}
    message={alertModal.message}
    type={alertModal.type}
    onConfirm={alertModal.onConfirm}
    onCancel={alertModal.onCancel}
    showCancel={alertModal.showCancel}
    confirmText={alertModal.confirmText}
    cancelText={alertModal.cancelText}
  />

  // Main JSX render starts here

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
        {activeTab === 'profile' && (
          <button
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            disabled={saving}
            className={`flex items-center px-4 py-2 rounded-lg transition-colors ${isEditing
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                {isEditing ? <Save className="h-4 w-4 mr-2" /> : <Edit2 className="h-4 w-4 mr-2" />}
                {isEditing ? 'Save Changes' : 'Edit Profile'}
              </>
            )}
          </button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-4">
        <TabButton
          id="profile"
          label="Profile"
          icon={User}
          isActive={activeTab === 'profile'}
          onClick={setActiveTab}
        />
        {isServiceProvider && (
          <>
            <TabButton
              id="verification"
              label="Verification"
              icon={Shield}
              isActive={activeTab === 'verification'}
              onClick={setActiveTab}
            />
            <TabButton
              id="subscription"
              label="Subscription"
              icon={CreditCard}
              isActive={activeTab === 'subscription'}
              onClick={setActiveTab}
            />
          </>
        )}
        <TabButton
          id="notifications"
          label="Notifications"
          icon={Bell}
          isActive={activeTab === 'notifications'}
          onClick={setActiveTab}
        />
        <TabButton
          id="security"
          label="Security"
          icon={Lock}
          isActive={activeTab === 'security'}
          onClick={setActiveTab}
        />
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Image & Stats */}
          <div className="lg:col-span-1 space-y-6">
            {/* Guide Card (Phase 2 completion) */}
            {isServiceProvider && (!providerFormData.company_name || !providerFormData.business_type) && (
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-lg shadow-lg text-white">
                <div className="flex items-center mb-3">
                  <CheckCircle className="h-6 w-6 mr-2" />
                  <h3 className="text-lg font-bold">Complete Your Profile</h3>
                </div>
                <p className="text-blue-50 text-sm mb-4">
                  Please provide your business details and documents to get verified and start receiving leads.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center text-xs">
                    <div className={`w-2 h-2 rounded-full mr-2 ${providerFormData.business_name ? 'bg-green-400' : 'bg-white/40'}`}></div>
                    Business Name
                  </div>
                  <div className="flex items-center text-xs">
                    <div className={`w-2 h-2 rounded-full mr-2 ${providerFormData.business_type ? 'bg-green-400' : 'bg-white/40'}`}></div>
                    Business Type
                  </div>
                  <div className="flex items-center text-xs">
                    <div className={`w-2 h-2 rounded-full mr-2 ${providerFormData.government_id_document ? 'bg-green-400' : 'bg-white/40'}`}></div>
                    Verification Documents
                  </div>
                </div>
              </div>
            )}

            {/* Profile Image */}
            <InfoCard title="Profile Picture" icon={Camera}>
              <div className="flex flex-col items-center">
                <div className="relative">
                  <img
                    src={
                      formData.profile_image instanceof File
                        ? URL.createObjectURL(formData.profile_image)
                        : formData.profile_image || "https://via.placeholder.com/120x120?text=Avatar"
                    }
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
                  />
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-green-600 text-white p-2 rounded-full cursor-pointer hover:bg-green-700 transition-colors">
                      <Upload className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                <div className="mt-4 text-center">
                  <h3 className="font-semibold text-gray-900">{formData.name || 'No Name'}</h3>
                  <p className="text-sm text-gray-600">{formData.email || 'No Email'}</p>
                  {profileData?.is_verified && (
                    <div className="mt-2">
                      <VerificationBadge status="verified" />
                    </div>
                  )}
                </div>
              </div>
            </InfoCard>

            {/* Statistics */}
            {providerData?.statistics && (
              <InfoCard title="Statistics" icon={Star}>
                <div className="space-y-3">
                  <StatCard
                    label="Total Packages"
                    value={providerData.statistics.total_packages || 0}
                    color="blue"
                  />
                  <StatCard
                    label="Total Views"
                    value={(providerData.statistics.total_views || 0).toLocaleString()}
                    color="green"
                  />
                  <StatCard
                    label="Total Leads"
                    value={providerData.statistics.total_leads || 0}
                    color="purple"
                  />
                  <StatCard
                    label="Average Rating"
                    value={`${providerData.statistics.average_rating || 0}/5`}
                    color="yellow"
                  />
                  <StatCard
                    label="Total Reviews"
                    value={providerData.statistics.total_reviews || 0}
                    color="indigo"
                  />
                </div>
              </InfoCard>
            )}
          </div>

          {/* Right Column - Detailed Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <InfoCard title="Basic Information" icon={User}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500 font-bold">*</span>
                  </label>
                  {isEditing ? (
                    <input
                      key="name-input"
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Enter full name"
                    />
                  ) : (
                    <p className="text-gray-900">{formData.name || 'Not provided'}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500 font-bold">*</span>
                  </label>
                  {isEditing ? (
                    <input
                      key="email-input"
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Enter email"
                    />
                  ) : (
                    <p className="text-gray-900">{formData.email || 'Not provided'}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone <span className="text-red-500 font-bold">*</span>
                  </label>
                  {isEditing ? (
                    <input
                      key="phone-input"
                      type="tel"
                      value={formData.phone || ''}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Enter phone number"
                    />
                  ) : (
                    <p className="text-gray-900">{formData.phone || 'Not provided'}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <p className="text-gray-900 capitalize">
                    {profileData?.user_type?.replace('_', ' ') || 'Not specified'}
                  </p>
                </div>
              </div>
            </InfoCard>

            {/* Service Provider Information */}
            {isServiceProvider && providerData && (
              <InfoCard title="Business Information" icon={Building}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name <span className="text-blue-500 font-bold">*</span>
                    </label>
                    {isEditing ? (
                      <input
                        key="business-name-input"
                        type="text"
                        value={providerFormData.business_name || ''}
                        onChange={(e) => handleInputChange('business_name', e.target.value, true)}
                        className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder="Enter company name"
                      />
                    ) : (
                      <p className="text-gray-900">{providerData.business_name || 'Not provided'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Business Type <span className="text-blue-500 font-bold">*</span>
                    </label>
                    {isEditing && !providerData.business_type ? (
                      <select
                        value={providerFormData.business_type || ''}
                        onChange={(e) => handleInputChange('business_type', e.target.value, true)}
                        className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="" disabled>Select Business Type</option>
                        <option value="full_package">Full Package</option>
                        <option value="visa">Visa</option>
                        <option value="hotels">Hotels</option>
                        <option value="transport">Transport</option>
                        <option value="food">Food</option>
                        <option value="laundry">Laundry</option>
                        <option value="air_ticket_group_fare_umrah">Air Ticket Group Fare Umrah</option>
                        <option value="umrah_guide">Umrah Guide</option>
                        <option value="umrah_kit">Umrah Kit</option>
                        <option value="jam_jam_water">Jam Jam Water</option>

                      </select>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <p className="text-gray-900 font-medium capitalize">
                          {providerData.business_type?.replace(/_/g, ' ') || 'Not selected'}
                        </p>
                        {providerData.business_type && (
                          <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded border border-gray-200 uppercase tracking-wider font-bold">
                            Locked
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      GST Number <span className="text-gray-400 text-xs font-normal">(Optional)</span>
                    </label>
                    {isEditing ? (
                      <input
                        key="gst-number-input"
                        type="text"
                        value={providerFormData.gst_number || ''}
                        onChange={(e) => handleInputChange('gst_number', e.target.value, true)}
                        className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder="Enter GST number"
                      />
                    ) : (
                      <p className="text-gray-900">{providerFormData.gst_number || 'Not provided'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Government ID Type <span className="text-blue-500 font-bold">*</span>
                    </label>
                    {isEditing ? (
                      <select
                        value={providerFormData.government_id_type || ''}
                        onChange={(e) => handleInputChange('government_id_type', e.target.value, true)}
                        className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="">Select ID Type</option>
                        <option value="aadhaar">Aadhaar Card</option>
                        <option value="pan">PAN Card</option>
                        <option value="voter_id">Voter ID</option>
                        <option value="driving_license">Driving License</option>
                        <option value="passport">Passport</option>
                      </select>
                    ) : (
                      <p className="text-gray-900 capitalize">{providerFormData.government_id_type || 'Not provided'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Government ID Number <span className="text-blue-500 font-bold">*</span>
                    </label>
                    {isEditing ? (
                      <input
                        key="gov-id-number-input"
                        type="text"
                        value={providerFormData.government_id_number || ''}
                        onChange={(e) => handleInputChange('government_id_number', e.target.value, true)}
                        className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder={`Enter ${providerFormData.government_id_type || 'ID'} number`}
                      />
                    ) : (
                      <p className="text-gray-900">{providerFormData.government_id_number || 'Not provided'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Government ID Document <span className="text-blue-500 font-bold">*</span>
                    </label>
                    {isEditing ? (
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          onChange={(e) => handleInputChange('government_id_document', e.target.files[0], true)}
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                      </div>
                    ) : (
                      <p className="text-sm text-gray-600">
                        {providerFormData.government_id_document ? (
                          <span className="flex items-center text-green-600">
                            <CheckCircle className="w-4 h-4 mr-1" /> Document Uploaded
                          </span>
                        ) : 'No document uploaded'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Business Email <span className="text-blue-500 font-bold">*</span>
                    </label>
                    {isEditing ? (
                      <input
                        key="business-email-input"
                        type="email"
                        value={providerFormData.business_email || ''}
                        onChange={(e) => handleInputChange('business_email', e.target.value, true)}
                        className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">{providerFormData.business_email || 'Not provided'}</p>
                    )}
                  </div>
                </div>

                {/* Advanced Location Multi-select Area */}
                {isEditing && (
                  <div className="mt-6 p-4 bg-blue-50/50 border border-blue-100 rounded-lg space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-semibold text-blue-800 flex items-center">
                        <MapPin className="w-4 h-4 mr-2" />
                        Business Location Details
                      </h4>
                      <button
                        type="button"
                        onClick={getCurrentLocation}
                        disabled={locationLoading}
                        className="text-xs flex items-center px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        {locationLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Navigation className="w-3 h-3 mr-1" />}
                        {locationLoading ? 'Locating...' : 'Use Current Location'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Country</label>
                        <select
                          value={providerFormData.business_country || ''}
                          onChange={(e) => handleInputChange('business_country', e.target.value, true)}
                          className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:ring-2 focus:ring-blue-500 text-sm"
                          disabled={loadingCountries}
                        >
                          {countries.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">State</label>
                        <select
                          value={providerFormData.business_state || ''}
                          onChange={(e) => handleInputChange('business_state', e.target.value, true)}
                          className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:ring-2 focus:ring-blue-500 text-sm"
                          disabled={loadingStates || !providerFormData.business_country}
                        >
                          {states.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">City</label>
                        <select
                          value={providerFormData.business_city || ''}
                          onChange={(e) => handleInputChange('business_city', e.target.value, true)}
                          className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:ring-2 focus:ring-blue-500 text-sm"
                          disabled={loadingCities || !providerFormData.business_state}
                        >
                          {cities.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Pincode</label>
                        <input
                          key="business-pincode-input"
                          type="text"
                          value={providerFormData.business_pincode || ''}
                          onChange={(e) => handleInputChange('business_pincode', e.target.value, true)}
                          className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:ring-2 focus:ring-blue-500 text-sm"
                          placeholder="Pincode"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Business Address */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Business Address <span className="text-gray-400 text-xs font-normal">(Optional)</span>
                  </label>
                  {isEditing ? (
                    <textarea
                      key="business-address-textarea"
                      value={providerFormData.business_address || ''}
                      onChange={(e) => handleInputChange('business_address', e.target.value, true)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Enter your complete business address..."
                    />
                  ) : (
                    <div className="space-y-1">
                      <p className="text-gray-900">{providerFormData.business_address || 'Not provided'}</p>
                      <p className="text-xs text-gray-500">
                        {providerFormData.business_city}, {providerFormData.business_state}, {providerFormData.business_country} - {providerFormData.business_pincode}
                      </p>
                    </div>
                  )}
                </div>

              </InfoCard>
            )}
          </div>
        </div>
      )}

      {/* Verification Tab */}
      {activeTab === 'verification' && isServiceProvider && providerData && (
        <div className="space-y-6">
          <InfoCard title="Verification Status" icon={Shield}>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-semibold text-gray-900">Account Verification</h3>
                <p className="text-sm text-gray-600">
                  {providerData.verification_status === 'verified'
                    ? 'Your account has been verified successfully'
                    : 'Your account verification is pending'
                  }
                </p>
              </div>
              <VerificationBadge status={providerData.verification_status} />
            </div>
          </InfoCard>

          <InfoCard title="Document Verification" icon={FileText}>
            <div className="space-y-4">
              {[
                {
                  label: 'Government ID',
                  type: providerData.government_id_type,
                  number: providerData.government_id_number,
                  document: providerData.government_id_document,
                  uploaded_at: providerData.updated_at,
                  status: providerData.verification_status,
                },
                {
                  label: 'Trade License',
                  number: providerData.trade_license_number,
                  document: providerData.trade_license_document,
                  uploaded_at: providerData.updated_at,
                  status: providerData.verification_status,
                },
                {
                  label: 'GST Certificate',
                  number: providerData.gst_number,
                  document: providerData.gst_certificate,
                  uploaded_at: providerData.updated_at,
                  status: providerData.verification_status,
                },
              ]
                .filter(doc => doc.document) // Only show if document is available
                .map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">{doc.label}</h4>
                      {doc.type && (
                        <p className="text-sm text-gray-600">Type: {doc.type}</p>
                      )}
                      {doc.number && (
                        <p className="text-sm text-gray-600">Number: {doc.number}</p>
                      )}
                      {doc.uploaded_at && (
                        <p className="text-sm text-gray-600">
                          Uploaded on {new Date(doc.uploaded_at).toLocaleDateString()}
                        </p>
                      )}
                      {doc.document && (
                        <a
                          href={doc.document}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 underline"
                        >
                          View Document
                        </a>
                      )}
                    </div>
                    <VerificationBadge status={doc.status} />
                  </div>
                ))}
            </div>
          </InfoCard>
        </div>
      )}

      {/* Subscription Tab */}
      {activeTab === 'subscription' && isServiceProvider && (
        <div className="space-y-6">
          <InfoCard title="Current Subscription" icon={CreditCard}>
            {currentSubscription ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Plan Details</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Plan:</span>
                      <span className="font-medium capitalize">
                        {currentSubscription.plan_details.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Price:</span>
                      <span className="font-medium">₹{currentSubscription.amount_paid}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${currentSubscription.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                          }`}
                      >
                        {currentSubscription.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Expiry Date:</span>
                      <span className="font-medium">
                        {new Date(currentSubscription.end_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Days Remaining:</span>
                      <span className={`font-medium ${(currentSubscription.days_remaining || 0) > 30 ? 'text-green-600' :
                        (currentSubscription.days_remaining || 0) > 7 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                        {currentSubscription.days_remaining || 0} days
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No active subscription found</p>
              </div>
            )}

            <div className="mt-6 flex space-x-3">
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                {currentSubscription ? 'Upgrade Plan' : 'Subscribe Now'}
              </button>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Billing History
              </button>
            </div>
          </InfoCard>
        </div>
      )}


      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          <InfoCard title="Notification Preferences" icon={Bell}>
            <div className="space-y-4">

              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {key === 'email' && 'Receive notifications via email'}
                      {key === 'sms' && 'Receive notifications via SMS'}
                      {key === 'push' && 'Receive push notifications'}
                      {key === 'leads' && 'Get notified about new leads'}
                      {key === 'ratings' && 'Get notified about new ratings and reviews'}
                      {key === 'subscriptions' && 'Get notified about subscription updates'}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => handleNotificationChange(key, e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </InfoCard>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <InfoCard title="Password & Security" icon={Lock}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <input
                  type="password"
                  className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter new password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Confirm new password"
                />
              </div>

              <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Update Password
              </button>
            </div>
          </InfoCard>

          <InfoCard title="Two-Factor Authentication" icon={Shield}>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">Enable Two-Factor Authentication</h4>
                <p className="text-sm text-gray-600">
                  Add an extra layer of security to your account
                </p>
              </div>
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Enable 2FA
              </button>
            </div>
          </InfoCard>

          <InfoCard title="Login Sessions" icon={Eye}>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">Current Session</h4>
                  <p className="text-sm text-gray-600">Chrome on Windows • Delhi, India</p>
                  <p className="text-xs text-gray-500">Last active: Just now</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">Mobile App</h4>
                  <p className="text-sm text-gray-600">iPhone • Delhi, India</p>
                  <p className="text-xs text-gray-500">Last active: 2 hours ago</p>
                </div>
                <button className="text-red-600 hover:text-red-700 text-sm font-medium">
                  Revoke
                </button>
              </div>
            </div>

            <div className="mt-4">
              <button className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
                Sign Out All Devices
              </button>
            </div>
          </InfoCard>

          <InfoCard title="Account Actions" icon={AlertCircle}>
            <div className="space-y-3">
              <button className="w-full p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <h4 className="font-medium text-gray-900">Download Account Data</h4>
                <p className="text-sm text-gray-600">
                  Download a copy of all your account data
                </p>
              </button>

              <button className="w-full p-4 text-left border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                <h4 className="font-medium text-red-900">Delete Account</h4>
                <p className="text-sm text-red-600">
                  Permanently delete your account and all associated data
                </p>
              </button>
            </div>
          </InfoCard>
        </div>
      )}

      {/* Cancel Edit Button (only visible when editing) */}
      {isEditing && (
        <div className="fixed bottom-6 right-6">
          <button
            onClick={() => {
              setIsEditing(false);
              // Reset form data to original values
              if (profileData) {
                setFormData({
                  name: profileData.full_name || '',
                  email: profileData.email || '',
                  phone: profileData.phone || '',
                  profile_image: profileData.profile_image || '',
                });
              }
              if (providerData) {
                setProviderFormData({
                  company_name: providerData.business_name || '',
                  gst_number: providerData.gst_number || '',
                  business_address: providerData.business_address || '',
                  business_city: providerData.business_city || '',
                  business_state: providerData.business_state || '',
                  business_country: providerData.business_country || '',
                  business_pincode: providerData.business_pincode || '',
                  business_type: providerData.business_type || '',
                  business_description: providerData.business_description || '',
                  business_email: providerData.business_email || '',
                  business_phone: providerData.business_phone || '',
                  business_logo: providerData.business_logo || '',
                  government_id_type: providerData.government_id_type || '',
                  government_id_number: providerData.government_id_number || '',
                  government_id_document: providerData.government_id_document || '',
                  trade_license_number: providerData.trade_license_number || '',
                  trade_license_document: providerData.trade_license_document || '',
                  is_active: providerData.is_active || false,
                  is_featured: providerData.is_featured || false,
                  verification_status: providerData.verification_status || '',
                  verification_notes: providerData.verification_notes || '',
                  website: providerData.website || '',
                  established_year: providerData.established_year || '',
                  bio: providerData.bio || '',
                  gst_certificate: providerData.gst_certificate || ''
                });
              }
            }}
            className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors shadow-lg"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileSettings;