import React, { useState, useEffect, useRef } from 'react';
import {
  Plus, Edit, Trash2, Search, Filter, Eye, Upload, X,
  Image as ImageIcon, ChevronDown, Calendar, MapPin,
  Globe, Users, CheckCircle, AlertCircle, Loader2,
  ExternalLink, Grid, List, ArrowUpDown, EyeOff,
  Download, Copy, Menu, Clock, Star, Building
} from 'lucide-react';
import apiClient from '../services/apiClient';
import { format } from 'date-fns';

const BannerManagement = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('list');
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notification, setNotification] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [providers, setProviders] = useState([]);
  const [isLoadingProviders, setIsLoadingProviders] = useState(false);
  const fileInputRef = useRef(null);

  // Banner types
  const bannerTypes = [
    { value: 'main_screen', label: 'Main Screen' },
    { value: 'offer', label: 'Offer' }
  ];

  // Priority levels
  const priorityLevels = [
    { value: 'high', label: 'High', color: 'bg-red-100 text-red-800' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' }
  ];

  // Business types (you might want to fetch these from API)
  const businessTypes = [
    'hotel', 'restaurant', 'transport', 'guide', 'shop', 'medical', 'other'
  ];

  // Fetch banners
  const fetchBanners = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('banner/banners/?active_only=false');
      setBanners(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching banners:', error);
      showNotification('Failed to load banners', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch providers for dropdown
  const fetchProviders = async () => {
    try {
      const response = await apiClient.get('authenticate/admin/service-providers/');
      setProviders(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching providers:', error);
    }
  };

  // Upload banner
  const uploadBanner = async (formData) => {
    try {
      const uploadData = new FormData();

      // Log upload attempt
      console.log('Attempting banner upload...');

      // Append all form data
      Object.keys(formData).forEach(key => {
        const value = formData[key];

        if (value === null || value === undefined) {
          return;
        }

        if (key === 'image' && value) {
          uploadData.append('image', value);
        } else if (key === 'start_date' || key === 'end_date') {
          if (value) {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
              uploadData.append(key, date.toISOString());
            }
          }
        } else if (key === 'priority_weight' || key === 'display_order') {
          uploadData.append(key, parseInt(value) || 0);
        } else if (key === 'provider' && value) {
          uploadData.append(key, parseInt(value));
        } else if (typeof value === 'boolean') {
          uploadData.append(key, value.toString());
        } else if (typeof value === 'string' && value.trim() !== '') {
          uploadData.append(key, value.trim());
        } else if (typeof value !== 'object') {
          uploadData.append(key, value);
        }
      });


      const response = await apiClient.post('banner/banners/', uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 100)
          );
          setUploadProgress(percentCompleted);
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error uploading banner:', error);
      console.error('Error response:', error.response?.data);
      throw error;
    }
  };


  // Update banner
  const updateBanner = async (bannerId, formData) => {
    try {
      const updateData = new FormData();

      Object.keys(formData).forEach(key => {
        const value = formData[key];

        if (value === null || value === undefined) {
          return;
        }

        if (key === 'image' && value instanceof File) {
          updateData.append('image', value);
        } else if (key === 'start_date' || key === 'end_date') {
          if (value) {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
              updateData.append(key, date.toISOString());
            }
          }
        } else {
          updateData.append(key, value);
        }
      });

      const response = await apiClient.patch(`banner/banners/${bannerId}/`, updateData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error updating banner:', error);
      throw error;
    }
  };

  // Delete banner
  const deleteBanner = async (bannerId) => {
    try {
      await apiClient.delete(`banner/banners/${bannerId}/`);
    } catch (error) {
      console.error('Error deleting banner:', error);
      throw error;
    }
  };

  // Toggle banner status
  const toggleBannerStatus = async (bannerId, currentStatus) => {
    try {
      const response = await apiClient.patch(`banner/banners/${bannerId}/`, {
        is_active: !currentStatus
      });
      return response.data;
    } catch (error) {
      console.error('Error toggling banner status:', error);
      throw error;
    }
  };

  // Initial data loading
  useEffect(() => {
    const loadInitialData = async () => {
      await Promise.all([fetchBanners(), fetchProviders()]);
    };
    loadInitialData();
  }, []);

  // Fetch banners when filters change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchBanners();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleFileSelect = (files) => {
    const validFiles = Array.from(files).filter(file => {
      if (!file.type.startsWith('image/')) {
        showNotification('Please select only image files', 'error');
        return false;
      }
      if (file.size > 10 * 1024 * 1024) {
        showNotification('File size must be less than 10MB', 'error');
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      setShowUploadModal(true);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const files = e.dataTransfer.files;
    handleFileSelect(files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDeleteBanner = async (bannerId) => {
    if (window.confirm('Are you sure you want to delete this banner?')) {
      try {
        await deleteBanner(bannerId);
        setBanners(banners.filter(b => b.id !== bannerId));
        showNotification('Banner deleted successfully');
      } catch (error) {
        showNotification('Failed to delete banner', 'error');
      }
    }
  };

  const handleToggleStatus = async (bannerId) => {
    const banner = banners.find(b => b.id === bannerId);
    try {
      const updatedBanner = await toggleBannerStatus(bannerId, banner.is_active);
      setBanners(banners.map(b =>
        b.id === bannerId ? updatedBanner : b
      ));
      showNotification('Banner status updated');
    } catch (error) {
      showNotification('Failed to update banner status', 'error');
    }
  };

  const copyBannerUrl = (banner) => {
    const bannerUrl = banner.image_url;
    if (bannerUrl) {
      navigator.clipboard.writeText(bannerUrl);
      showNotification('Banner URL copied to clipboard');
    }
  };

  const filterBanners = () => {
    return banners.filter(banner => {
      // Search term filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch =
          banner.title?.toLowerCase().includes(searchLower) ||
          banner.description?.toLowerCase().includes(searchLower) ||
          banner.provider_info?.business_name?.toLowerCase().includes(searchLower);

        if (!matchesSearch) return false;
      }

      // Type filter
      if (selectedType !== 'all' && banner.banner_type !== selectedType) {
        return false;
      }

      // Priority filter
      if (selectedPriority !== 'all' && banner.display_priority !== selectedPriority) {
        return false;
      }

      // Status filter
      if (statusFilter === 'active' && !banner.is_active) {
        return false;
      }
      if (statusFilter === 'inactive' && banner.is_active) {
        return false;
      }
      if (statusFilter === 'expired') {
        const now = new Date();
        const endDate = new Date(banner.end_date);
        if (!banner.end_date || now < endDate) {
          return false;
        }
      }

      return true;
    });
  };

  const UploadModal = () => {
    const [formData, setFormData] = useState({
      title: '',
      description: '',
      banner_type: 'main_screen',
      image: null,
      provider: '',
      provider_business_type: '',
      target_city: '',
      target_state: '',
      target_country: '',
      display_priority: 'medium',
      priority_weight: 1,
      external_url: '',
      display_order: 0,
      start_date: '',
      end_date: '',
      is_active: true
    });
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);

    // Auto-fill location when provider is selected
    useEffect(() => {
      if (formData.provider) {
        const selectedProvider = providers.find(p => p.id === parseInt(formData.provider));
        if (selectedProvider?.service_provider_profile) {
          const profile = selectedProvider.service_provider_profile;
          setFormData(prev => ({
            ...prev,
            target_city: profile.business_city || '',
            target_state: profile.business_state || '',
            target_country: profile.business_country || '',
            provider_business_type: profile.business_type || ''
          }));
        }
      }
    }, [formData.provider, providers]);

    const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setFormData({ ...formData, image: file });
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(file);
      }
    };


    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!formData.image) {
        showNotification('Please select an image', 'error');
        return;
      }

      if (!formData.title.trim()) {
        showNotification('Please enter a title', 'error');
        return;
      }

      setUploading(true);
      setUploadProgress(0);

      try {
        // Actual upload
        const newBanner = await uploadBanner(formData);
        console.log('Banner created:', newBanner);
        setBanners([newBanner, ...banners]);
        setShowUploadModal(false);
        showNotification('Banner uploaded successfully');
      } catch (error) {
        const errorMessage = error.response?.data?.detail ||
          error.response?.data?.image?.[0] ||
          error.message ||
          'Failed to upload banner';
        console.error('Upload error details:', error.response?.data);
        showNotification(`Upload failed: ${errorMessage}`, 'error');
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    };

    const clearImage = () => {
      setFormData({ ...formData, image: null });
      setPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-4xl max-h-[95vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 sm:p-6 border-b">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Upload New Banner</h2>
            <button
              onClick={() => setShowUploadModal(false)}
              className="text-gray-400 hover:text-gray-600 p-1"
              disabled={uploading}
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Left Column - Basic Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    required
                    disabled={uploading}
                    placeholder="Enter banner title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    rows="3"
                    disabled={uploading}
                    placeholder="Enter banner description (optional)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Type *
                  </label>
                  <select
                    value={formData.banner_type}
                    onChange={(e) => setFormData({ ...formData, banner_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    required
                    disabled={uploading}
                  >
                    {bannerTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    External URL
                  </label>
                  <input
                    type="url"
                    value={formData.external_url}
                    onChange={(e) => setFormData({ ...formData, external_url: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    placeholder="https://example.com"
                    disabled={uploading}
                  />
                </div>

                {/* Provider Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Provider (Optional)
                  </label>
                  <div className="flex items-center space-x-2">
                    <select
                      value={formData.provider}
                      onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                      disabled={uploading || isLoadingProviders}
                    >
                      <option value="">No Provider (Global Banner)</option>
                      {isLoadingProviders ? (
                        <option>Loading providers...</option>
                      ) : (
                        providers.map(provider => (
                          <option key={provider.id} value={provider.id}>
                            {provider.service_provider_profile?.business_name ||
                              provider.email ||
                              `${provider.business_name}`}
                          </option>
                        ))
                      )}
                    </select>
                    {isLoadingProviders && (
                      <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    )}
                  </div>
                  {formData.provider && (
                    <p className="mt-1 text-xs text-gray-500">
                      Location will be auto-filled from provider data
                    </p>
                  )}
                </div>
              </div>

              {/* Right Column - Targeting & Image */}
              <div className="space-y-4">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Image *
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-4 sm:p-8 text-center transition-colors cursor-pointer ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
                      }`}
                    onClick={() => !uploading && fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                  >
                    {preview ? (
                      <div className="space-y-4">
                        <img
                          src={preview}
                          alt="Preview"
                          className="max-h-48 mx-auto rounded-lg"
                        />
                        <div className="flex justify-center space-x-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              fileInputRef.current?.click();
                            }}
                            className="px-3 py-1.5 text-blue-600 hover:text-blue-700 font-medium text-sm bg-blue-50 rounded-lg"
                            disabled={uploading}
                          >
                            Change Image
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearImage();
                            }}
                            className="px-3 py-1.5 text-red-600 hover:text-red-700 font-medium text-sm bg-red-50 rounded-lg"
                            disabled={uploading}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                        <div>
                          <span className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                            Click to upload
                          </span>
                          <p className="text-gray-500 text-sm">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-400">PNG, JPG, GIF up to 10MB</p>
                      </div>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      disabled={uploading}
                    />
                  </div>
                  {formData.image && (
                    <p className="mt-2 text-xs text-gray-500">
                      Selected: {formData.image.name} ({(formData.image.size / 1024).toFixed(2)} KB)
                    </p>
                  )}
                </div>

                {/* Location Targeting */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location Targeting
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">City</label>
                      <input
                        type="text"
                        value={formData.target_city}
                        onChange={(e) => setFormData({ ...formData, target_city: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                        placeholder="City"
                        disabled={uploading}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">State</label>
                      <input
                        type="text"
                        value={formData.target_state}
                        onChange={(e) => setFormData({ ...formData, target_state: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                        placeholder="State"
                        disabled={uploading}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Country</label>
                      <input
                        type="text"
                        value={formData.target_country}
                        onChange={(e) => setFormData({ ...formData, target_country: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                        placeholder="Country"
                        disabled={uploading}
                      />
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Leave blank to show to all locations
                  </p>
                </div>

              </div>
            </div>

            {/* Bottom Row - Priority & Schedule */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Priority Settings */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority Level
                  </label>
                  <select
                    value={formData.display_priority}
                    onChange={(e) => setFormData({ ...formData, display_priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    disabled={uploading}
                  >
                    {priorityLevels.map(level => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Weight (1-10)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.priority_weight}
                    onChange={(e) => setFormData({ ...formData, priority_weight: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    disabled={uploading}
                  />
                </div>
              </div>

              {/* Display Settings */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    disabled={uploading}
                  />
                </div>
                <div className="flex items-center pt-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    disabled={uploading}
                  />
                  <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                    Active immediately
                  </label>
                </div>
              </div>

              {/* Schedule Dates */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    disabled={uploading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    disabled={uploading}
                  />
                </div>
              </div>
            </div>

            {/* Upload Progress */}
            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading || !formData.image || !formData.title.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-sm"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload Banner</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const EditModal = () => {
    const [formData, setFormData] = useState({
      title: selectedBanner?.title || '',
      description: selectedBanner?.description || '',
      banner_type: selectedBanner?.banner_type || 'main_screen',
      provider: selectedBanner?.provider?.id || '',
      provider_business_type: selectedBanner?.provider_business_type || '',
      target_city: selectedBanner?.target_city || '',
      target_state: selectedBanner?.target_state || '',
      target_country: selectedBanner?.target_country || '',
      display_priority: selectedBanner?.display_priority || 'medium',
      priority_weight: selectedBanner?.priority_weight || 1,
      external_url: selectedBanner?.external_url || '',
      display_order: selectedBanner?.display_order || 0,
      start_date: selectedBanner?.start_date ?
        format(new Date(selectedBanner.start_date), "yyyy-MM-dd'T'HH:mm") : '',
      end_date: selectedBanner?.end_date ?
        format(new Date(selectedBanner.end_date), "yyyy-MM-dd'T'HH:mm") : '',
      target_user_types: selectedBanner?.target_user_types || [],
      is_active: selectedBanner?.is_active || true
    });
    const [updating, setUpdating] = useState(false);
    const [newImage, setNewImage] = useState(null);
    const [preview, setPreview] = useState(selectedBanner?.image_url || null);

    const handleUserTypeToggle = (userType) => {
      setFormData(prev => ({
        ...prev,
        target_user_types: prev.target_user_types.includes(userType)
          ? prev.target_user_types.filter(type => type !== userType)
          : [...prev.target_user_types, userType]
      }));
    };

    const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setNewImage(file);
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(file);
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setUpdating(true);

      try {
        const updateData = { ...formData };
        if (newImage) {
          updateData.image = newImage;
        }

        const updatedBanner = await updateBanner(selectedBanner.id, updateData);
        setBanners(banners.map(b =>
          b.id === selectedBanner.id ? updatedBanner : b
        ));
        setShowEditModal(false);
        setSelectedBanner(null);
        showNotification('Banner updated successfully');
      } catch (error) {
        console.error('Update error:', error);
        showNotification('Failed to update banner', 'error');
      } finally {
        setUpdating(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-4xl max-h-[95vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 sm:p-6 border-b">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Edit Banner</h2>
            <button
              onClick={() => setShowEditModal(false)}
              className="text-gray-400 hover:text-gray-600 p-1"
              disabled={updating}
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Left Column - Basic Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    required
                    disabled={updating}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    rows="3"
                    disabled={updating}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Type *
                  </label>
                  <select
                    value={formData.banner_type}
                    onChange={(e) => setFormData({ ...formData, banner_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    required
                    disabled={updating}
                  >
                    {bannerTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    External URL
                  </label>
                  <input
                    type="url"
                    value={formData.external_url}
                    onChange={(e) => setFormData({ ...formData, external_url: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    placeholder="https://example.com"
                    disabled={updating}
                  />
                </div>

                {/* Target User Types */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target User Types
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {userTypes.map(userType => (
                      <button
                        key={userType}
                        type="button"
                        onClick={() => handleUserTypeToggle(userType)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${formData.target_user_types.includes(userType)
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        disabled={updating}
                      >
                        {userType.replace('_', ' ').toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column - Image & Targeting */}
              <div className="space-y-4">
                {/* Image Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Image
                  </label>
                  <div className="space-y-4">
                    {preview && (
                      <div className="relative">
                        <img
                          src={preview}
                          alt="Current banner"
                          className="max-h-48 mx-auto rounded-lg"
                        />
                        <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                          Current
                        </div>
                      </div>
                    )}

                    <div className="flex items-center space-x-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-black text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        disabled={updating}
                      />
                      {newImage && (
                        <span className="text-xs text-gray-500">
                          New: {newImage.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      Leave empty to keep current image
                    </p>
                  </div>
                </div>

                {/* Location Targeting */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">City</label>
                    <input
                      type="text"
                      value={formData.target_city}
                      onChange={(e) => setFormData({ ...formData, target_city: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                      placeholder="City"
                      disabled={updating}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">State</label>
                    <input
                      type="text"
                      value={formData.target_state}
                      onChange={(e) => setFormData({ ...formData, target_state: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                      placeholder="State"
                      disabled={updating}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Country</label>
                    <input
                      type="text"
                      value={formData.target_country}
                      onChange={(e) => setFormData({ ...formData, target_country: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                      placeholder="Country"
                      disabled={updating}
                    />
                  </div>
                </div>

                {/* Priority Settings */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority Level
                    </label>
                    <select
                      value={formData.display_priority}
                      onChange={(e) => setFormData({ ...formData, display_priority: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                      disabled={updating}
                    >
                      {priorityLevels.map(level => (
                        <option key={level.value} value={level.value}>
                          {level.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Weight (1-10)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.priority_weight}
                      onChange={(e) => setFormData({ ...formData, priority_weight: parseInt(e.target.value) || 1 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                      disabled={updating}
                    />
                  </div>
                </div>

                {/* Display Order */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    disabled={updating}
                  />
                </div>
              </div>
            </div>

            {/* Schedule Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  disabled={updating}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  disabled={updating}
                />
              </div>
            </div>

            {/* Active Status */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                disabled={updating}
              />
              <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                Active
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                disabled={updating}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updating || !formData.title}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-sm"
              >
                {updating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <span>Update Banner</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading banners...</p>
        </div>
      </div>
    );
  }

  const filteredBanners = filterBanners();

  return (
    <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-2 sm:top-4 right-2 sm:right-4 z-50 p-3 sm:p-4 rounded-lg shadow-lg flex items-center space-x-2 max-w-xs sm:max-w-sm ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
          )}
          <span className="text-xs sm:text-sm break-words">{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Banner Management</h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">
              Manage promotional banners and their display settings
              <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                {banners.length} banners
              </span>
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => fetchBanners()}
              className="inline-flex items-center justify-center px-3 sm:px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm sm:text-base"
              title="Refresh"
            >
              <Loader2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center justify-center px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
              <span className="hidden xs:inline">Create Banner</span>
              <span className="xs:hidden">New</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
        {[
          { label: 'Total Banners', value: banners.length, icon: ImageIcon, color: 'text-blue-500', bg: 'bg-blue-50' },
          { label: 'Active', value: banners.filter(b => b.is_active).length, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' },
          { label: 'Main Screen', value: banners.filter(b => b.banner_type === 'main_screen').length, icon: Eye, color: 'text-purple-500', bg: 'bg-purple-50' },
          { label: 'Offers', value: banners.filter(b => b.banner_type === 'offer').length, icon: Star, color: 'text-orange-500', bg: 'bg-orange-50' }
        ].map((stat, index) => (
          <div key={index} className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">{stat.label}</p>
                <p className={`text-lg sm:text-2xl font-bold ${stat.color.replace('text-', 'text-')}`}>
                  {stat.value}
                </p>
              </div>
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 sm:w-8 sm:h-8 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 mb-4 sm:mb-6">
        <div className="flex flex-col gap-3 sm:gap-4">
          {/* Mobile filter toggle */}
          <div className="flex items-center justify-between sm:hidden">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center text-gray-600 text-sm"
            >
              <Filter className="w-4 h-4 mr-1" />
              Filters
            </button>
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors text-black ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors text-black ${viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search and filters */}
          <div className={`flex flex-col sm:flex-row gap-3 sm:gap-4 ${showFilters ? 'block' : 'hidden sm:flex'}`}>
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search banners..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>

            {/* Type Filter */}
            <div className="relative">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="appearance-none bg-white border border-gray-300 text-black rounded-lg px-3 sm:px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-green-500 text-sm min-w-[140px]"
              >
                <option value="all">All Types</option>
                {bannerTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Priority Filter */}
            <div className="relative">
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="appearance-none bg-white border border-gray-300 text-black rounded-lg px-3 sm:px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-green-500 text-sm min-w-[140px]"
              >
                <option value="all">All Priorities</option>
                {priorityLevels.map(level => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none bg-white border border-gray-300 text-black rounded-lg px-3 sm:px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-green-500 text-sm min-w-[140px]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="expired">Expired</option>
              </select>
              <ChevronDown className="absolute right-2 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* View Mode Toggle - Desktop */}
            <div className="hidden sm:flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors text-black ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors text-black ${viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Banners Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {filteredBanners.map(banner => (
            <div key={banner.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow group">
              <div className="relative aspect-[16/9]">
                <img
                  src={banner.image_url}
                  alt={banner.title}
                  className="w-full h-full object-cover rounded-t-lg"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-t-lg flex items-center justify-center space-x-2">
                  <button
                    onClick={() => copyBannerUrl(banner)}
                    className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                    title="Copy URL"
                  >
                    <Copy className="w-4 h-4 text-white" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedBanner(banner);
                      setShowEditModal(true);
                    }}
                    className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4 text-white" />
                  </button>
                  <button
                    onClick={() => handleDeleteBanner(banner.id)}
                    className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-white" />
                  </button>
                </div>
                {!banner.is_active && (
                  <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                    Inactive
                  </div>
                )}
                {banner.external_url && (
                  <div className="absolute top-2 right-2">
                    <ExternalLink className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className="absolute bottom-2 left-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityLevels.find(p => p.value === banner.display_priority)?.color || 'bg-gray-100 text-gray-800'
                    }`}>
                    {priorityLevels.find(p => p.value === banner.display_priority)?.label || banner.display_priority}
                  </span>
                </div>
              </div>

              <div className="p-3 sm:p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-gray-900 truncate flex-1 text-sm sm:text-base">{banner.title}</h3>
                  <button
                    onClick={() => handleToggleStatus(banner.id)}
                    className={`ml-2 w-4 h-4 rounded-full flex-shrink-0 ${banner.is_active ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    title={banner.is_active ? 'Active' : 'Inactive'}
                  />
                </div>

                <div className="space-y-1 text-xs sm:text-sm text-gray-500">
                  <div className="flex items-center">
                    <span className="capitalize">{banner.banner_type.replace('_', ' ')}</span>
                    <span className="mx-2">•</span>
                    <span>Weight: {banner.priority_weight}</span>
                  </div>

                  {banner.target_city && (
                    <div className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      <span>{banner.target_city}</span>
                      {banner.target_state && <span>, {banner.target_state}</span>}
                    </div>
                  )}

                  {banner.target_user_types && banner.target_user_types.length > 0 && (
                    <div className="flex items-center">
                      <Users className="w-3 h-3 mr-1" />
                      <span>{banner.target_user_types.length} user types</span>
                    </div>
                  )}

                  {banner.start_date && (
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>{new Date(banner.start_date).toLocaleDateString()}</span>
                      {banner.end_date && (
                        <>
                          <span className="mx-1">-</span>
                          <span>{new Date(banner.end_date).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs">Order: {banner.display_order}</span>
                    <span className="text-xs">{new Date(banner.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          {/* Mobile Card View for List Mode */}
          <div className="block sm:hidden">
            <div className="divide-y divide-gray-200">
              {filteredBanners.map(banner => (
                <div key={banner.id} className="p-3 hover:bg-gray-50">
                  <div className="flex items-start space-x-3">
                    <img
                      src={banner.image_url}
                      alt={banner.title}
                      className="w-16 h-12 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900 truncate">{banner.title}</h3>
                          <div className="flex items-center mt-0.5">
                            <span className="text-xs text-gray-500 capitalize">{banner.banner_type.replace('_', ' ')}</span>
                            <span className={`ml-2 px-1.5 py-0.5 rounded text-xs font-medium ${priorityLevels.find(p => p.value === banner.display_priority)?.color || 'bg-gray-100 text-gray-800'
                              }`}>
                              {priorityLevels.find(p => p.value === banner.display_priority)?.label || banner.display_priority}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleToggleStatus(banner.id)}
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${banner.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                            }`}
                        >
                          {banner.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </div>

                      <div className="text-xs text-gray-500 space-y-0.5">
                        {banner.target_city && (
                          <div className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            <span>{banner.target_city}</span>
                          </div>
                        )}
                        {banner.target_user_types?.length > 0 && (
                          <div className="flex items-center">
                            <Users className="w-3 h-3 mr-1" />
                            <span>{banner.target_user_types.length} targets</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span>Weight: {banner.priority_weight}</span>
                          <span>Order: {banner.display_order}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 mt-2">
                        <button
                          onClick={() => copyBannerUrl(banner)}
                          className="text-blue-600 hover:text-blue-900 text-xs"
                          title="Copy URL"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBanner(banner);
                            setShowEditModal(true);
                          }}
                          className="text-green-600 hover:text-green-900 text-xs"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(banner.id)}
                          className="text-red-600 hover:text-red-900 text-xs"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Banner
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Details
                  </th>
                
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dates
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBanners.map(banner => (
                  <tr key={banner.id} className="hover:bg-gray-50">
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={banner.image_url}
                          alt={banner.title}
                          className="w-16 h-10 lg:w-20 lg:h-12 object-cover rounded-lg"
                        />
                      </div>
                    </td>
                    <td className="px-4 lg:px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900 max-w-xs truncate">{banner.title}</div>
                        <div className="text-sm text-gray-500 capitalize">{banner.banner_type.replace('_', ' ')}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          Order: {banner.display_order}
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityLevels.find(p => p.value === banner.display_priority)?.color || 'bg-gray-100 text-gray-800'
                          }`}>
                          {priorityLevels.find(p => p.value === banner.display_priority)?.label || banner.display_priority}
                        </span>
                        <div className="text-xs text-gray-500">Weight: {banner.priority_weight}</div>
                      </div>
                    </td>
                    
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {banner.start_date ? (
                        <div>
                          <div className="text-xs">
                            {new Date(banner.start_date).toLocaleDateString()}
                          </div>
                          {banner.end_date && (
                            <div className="text-xs">
                              to {new Date(banner.end_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">No dates</span>
                      )}
                    </td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => copyBannerUrl(banner)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="Copy URL"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBanner(banner);
                            setShowEditModal(true);
                          }}
                          className="text-green-600 hover:text-green-900 p-1"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(banner.id)}
                          className="text-red-600 hover:text-red-900 p-1"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredBanners.length === 0 && !loading && (
        <div className="text-center py-8 sm:py-12">
          <ImageIcon className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No banners found</h3>
          <p className="text-gray-500 mb-6 text-sm sm:text-base px-4">
            {searchTerm || selectedType !== 'all' || selectedPriority !== 'all' || statusFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Get started by creating your first banner'
            }
          </p>
          {!searchTerm && selectedType === 'all' && selectedPriority === 'all' && statusFilter === 'all' && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Create Banner
            </button>
          )}
        </div>
      )}

      {/* Drag and Drop Overlay */}
      {dragActive && (
        <div
          className="fixed inset-0 bg-blue-500/20 border-4 border-dashed border-blue-500 z-40 flex items-center justify-center p-4"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="text-center">
            <Upload className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <p className="text-2xl font-semibold text-blue-600">Drop banner image here to upload</p>
          </div>
        </div>
      )}

      {/* Modals */}
      {showUploadModal && <UploadModal />}
      {showEditModal && selectedBanner && <EditModal />}
    </div>
  );
};

export default BannerManagement;