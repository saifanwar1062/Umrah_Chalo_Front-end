import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus, Edit, Trash2, Search, Filter, Eye, Upload, X,
  Image as ImageIcon, MapPin, Globe, Calendar, Users,
  CheckCircle, AlertCircle, Loader2, Star, EyeOff,
  Download, Copy, Menu, Clock, ChevronDown,
  Grid, List, Heart,
} from 'lucide-react';
import apiClient from '../services/apiClient';

const DestinationManagement = () => {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notification, setNotification] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Destination types
  const destinationTypes = [
    { value: 'hajj', label: 'Hajj', icon: Heart, color: 'bg-purple-100 text-purple-800' },
    { value: 'umrah', label: 'Umrah', icon: Heart, color: 'bg-green-100 text-green-800' },
    { value: 'ziyarat', label: 'Ziyarat', icon: Globe, color: 'bg-blue-100 text-blue-800' }
  ];

  // Ziyarat types
  const ziyaratTypes = [
    { value: 'masjid_al_haram', label: 'Masjid al-Haram' },
    { value: 'masjid_an_nabawi', label: 'Masjid an-Nabawi' },
    { value: 'jabal_rahma', label: 'Jabal Rahma' },
    { value: 'jannah_al_baqi', label: 'Jannah al-Baqi' },
    { value: 'jabal_thawr', label: 'Jabal Thawr' },
    { value: 'hudaibiyah', label: 'Hudaibiyah' },
    { value: 'other_sites', label: 'Other Islamic Sites' }
  ];

  // Countries list
  const countries = [
    'Saudi Arabia', 'United Arab Emirates', 'Jordan', 'Egypt', 'Turkey',
    'Pakistan', 'India', 'Bangladesh', 'Indonesia', 'Malaysia'
  ];

  // Initial form data
  const initialFormData = {
    name: '',
    destination_type: 'hajj',
    ziyarat_type: '',
    short_description: '',
    detailed_description: '',
    image: null,
    location: '',
    city: '',
    country: 'Saudi Arabia',
    historical_significance: '',
    prayers_recommended: '',
    rituals_associated: '',
    best_time_to_visit: '',
    visiting_hours: '',
    dress_code: '',
    accessibility_info: '',
    video_url: '',
    is_featured: false,
    display_order: 0,
    is_active: true
  };

  // Fetch destinations
  const fetchDestinations = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('banner/destinations/');
      setDestinations(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching destinations:', error);
      showNotification('Failed to load destinations', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    fetchDestinations();
  }, []);

  // Fetch destinations when filters change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchDestinations();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Upload destination
  const uploadDestination = async (formData, galleryFiles) => {
    try {
      const uploadData = new FormData();

      // Append text fields
      const fields = [
        'name', 'destination_type', 'short_description', 'detailed_description',
        'location', 'city', 'country', 'historical_significance',
        'prayers_recommended', 'rituals_associated', 'best_time_to_visit',
        'visiting_hours', 'dress_code', 'accessibility_info', 'video_url'
      ];

      fields.forEach(field => {
        if (formData[field] !== undefined && formData[field] !== null && formData[field] !== '') {
          uploadData.append(field, formData[field].toString());
        }
      });

      // Append ziyarat_type only if destination_type is ziyarat
      if (formData.destination_type === 'ziyarat' && formData.ziyarat_type) {
        uploadData.append('ziyarat_type', formData.ziyarat_type);
      }

      // Append display_order
      uploadData.append('display_order', formData.display_order.toString());

      // Append boolean fields
      uploadData.append('is_featured', formData.is_featured.toString());
      uploadData.append('is_active', formData.is_active.toString());

      // Append main image
      if (formData.image && formData.image instanceof File) {
        uploadData.append('image', formData.image);
      }

      // Append gallery images
      if (galleryFiles && galleryFiles.length > 0) {
        galleryFiles.forEach((file) => {
          uploadData.append('gallery_images', file);
        });
      }

      const response = await apiClient.post('banner/destinations/', uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error uploading destination:', error.response?.data || error);
      throw error;
    }
  };



  // Update destination
  const updateDestination = async (destinationId, formData) => {
    try {
      const uploadData = new FormData();

      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
          if (formData[key] instanceof File) {
            uploadData.append(key, formData[key]);
          } else {
            uploadData.append(key, formData[key]);
          }
        }
      });

      const response = await apiClient.patch(`banner/destinations/${destinationId}/`, uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error updating destination:', error.response?.data || error);
      throw error;
    }
  };

  // Delete destination
  const deleteDestination = async (destinationId) => {
    try {
      await apiClient.delete(`banner/destinations/${destinationId}/`);
    } catch (error) {
      console.error('Error deleting destination:', error);
      throw error;
    }
  };

  // Toggle destination status
  const toggleDestinationStatus = async (destinationId, currentStatus) => {
    try {
      const response = await apiClient.patch(`banner/destinations/${destinationId}/`, {
        is_active: !currentStatus
      });
      return response.data;
    } catch (error) {
      console.error('Error toggling destination status:', error);
      throw error;
    }
  };

  // Toggle featured status
  const toggleFeaturedStatus = async (destinationId, currentStatus) => {
    try {
      const response = await apiClient.patch(`banner/destinations/${destinationId}/`, {
        is_featured: !currentStatus
      });
      return response.data;
    } catch (error) {
      console.error('Error toggling featured status:', error);
      throw error;
    }
  };

  // Handle edit destination
  const handleEditDestination = (destination) => {
    setSelectedDestination(destination);
    setShowEditModal(true);
  };

  // Handle view destination
  const handleViewDestination = (destination) => {
    setSelectedDestination(destination);
    setShowViewModal(true);
  };

  const handleDeleteDestination = async (destinationId) => {
    if (window.confirm('Are you sure you want to delete this destination?')) {
      try {
        await deleteDestination(destinationId);
        setDestinations(destinations.filter(d => d.id !== destinationId));
        showNotification('Destination deleted successfully');
      } catch (error) {
        showNotification('Failed to delete destination', 'error');
      }
    }
  };

  const handleToggleStatus = async (destinationId) => {
    const destination = destinations.find(d => d.id === destinationId);
    try {
      const updatedDestination = await toggleDestinationStatus(destinationId, destination.is_active);
      setDestinations(destinations.map(d =>
        d.id === destinationId ? updatedDestination : d
      ));
      showNotification('Destination status updated');
    } catch (error) {
      showNotification('Failed to update destination status', 'error');
    }
  };

  const handleToggleFeatured = async (destinationId) => {
    const destination = destinations.find(d => d.id === destinationId);
    try {
      const updatedDestination = await toggleFeaturedStatus(destinationId, destination.is_featured);
      setDestinations(destinations.map(d =>
        d.id === destinationId ? updatedDestination : d
      ));
      showNotification('Featured status updated');
    } catch (error) {
      showNotification('Failed to update featured status', 'error');
    }
  };

  const copyImageUrl = (destination) => {
    const imageUrl = destination.image_url;
    if (imageUrl) {
      navigator.clipboard.writeText(imageUrl);
      showNotification('Image URL copied to clipboard');
    }
  };

  const filterDestinations = () => {
    return destinations.filter(destination => {
      if (selectedType !== 'all' && destination.destination_type !== selectedType) {
        return false;
      }

      if (statusFilter === 'active' && !destination.is_active) {
        return false;
      }
      if (statusFilter === 'inactive' && destination.is_active) {
        return false;
      }
      if (statusFilter === 'featured' && !destination.is_featured) {
        return false;
      }

      return true;
    });
  };

  // Upload Modal Component
  const UploadModal = () => {
    const [formData, setFormData] = useState(initialFormData);
    const [uploading, setUploading] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');
    const [formErrors, setFormErrors] = useState({});
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [galleryPreviews, setGalleryPreviews] = useState([]);
    const [mainImagePreview, setMainImagePreview] = useState(null);

    const mainImageInputRef = useRef(null);
    const galleryInputRef = useRef(null);

    const validateForm = () => {
      const errors = {};

      if (!formData.name.trim()) {
        errors.name = 'Destination name is required';
      }

      if (!formData.image) {
        errors.image = 'Main image is required';
      }

      if (!formData.short_description.trim()) {
        errors.short_description = 'Short description is required';
      }

      if (!formData.country) {
        errors.country = 'Country is required';
      }

      setFormErrors(errors);
      return Object.keys(errors).length === 0;
    };

    const handleMainImageSelect = (e) => {
      const file = e.target.files[0];
      if (file) {
        // Validate file
        if (!file.type.startsWith('image/')) {
          showNotification('Please select only image files', 'error');
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          showNotification('File size must be less than 10MB', 'error');
          return;
        }

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
          setMainImagePreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Update form data
        setFormData(prev => ({ ...prev, image: file }));

        // Clear error if any
        if (formErrors.image) {
          setFormErrors(prev => ({ ...prev, image: '' }));
        }
      }
    };

    const handleGalleryFiles = (e) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      const validFiles = Array.from(files).filter(file => {
        if (!file.type.startsWith('image/')) {
          showNotification('Please select only image files', 'error');
          return false;
        }
        if (file.size > 5 * 1024 * 1024) {
          showNotification('File size must be less than 5MB', 'error');
          return false;
        }
        return true;
      });

      if (validFiles.length === 0) return;

      // Create previews for new files
      const newPreviews = [];
      const newFiles = [];

      validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPreviews.push(reader.result);
          newFiles.push(file);

          // Update state after all files are processed
          if (newPreviews.length === validFiles.length) {
            setGalleryPreviews(prev => [...prev, ...newPreviews]);
            setGalleryFiles(prev => [...prev, ...newFiles]);
          }
        };
        reader.readAsDataURL(file);
      });
    };

    const triggerGalleryInput = () => {
      if (galleryInputRef.current) {
        galleryInputRef.current.click();
      }
    };

    const removeGalleryFile = (index) => {
      setGalleryFiles(prev => prev.filter((_, i) => i !== index));
      setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      console.log('Form submitted from tab:', activeTab);

      // Validate form
      if (!validateForm()) {
        showNotification('Please fill all required fields', 'error');
        return;
      }

      setUploading(true);
      setUploadProgress(0);

      try {
        console.log('Starting upload...');
        console.log('Gallery files to upload:', galleryFiles.length);

        const newDestination = await uploadDestination(formData, galleryFiles);

        setDestinations(prev => [newDestination, ...prev]);
        setShowUploadModal(false);

        // Reset form
        setFormData(initialFormData);
        setMainImagePreview(null);
        setGalleryFiles([]);
        setGalleryPreviews([]);
        setFormErrors({});
        setActiveTab('basic');

        showNotification('Destination created successfully');
      } catch (error) {
        console.error('Upload error:', error);

        let errorMessage = 'Failed to create destination';

        if (error.response?.data) {
          // Handle backend validation errors
          const backendErrors = error.response.data;

          // Try to extract meaningful error message
          if (typeof backendErrors === 'object') {
            const errorKeys = Object.keys(backendErrors);
            if (errorKeys.length > 0) {
              const firstError = backendErrors[errorKeys[0]];
              if (Array.isArray(firstError)) {
                errorMessage = firstError[0];
              } else if (typeof firstError === 'string') {
                errorMessage = firstError;
              }
            }
          } else if (error.response.data.detail) {
            errorMessage = error.response.data.detail;
          }
        }

        showNotification(errorMessage, 'error');
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    };

    const tabs = ['basic', 'location', 'religious', 'practical', 'media'];
    const currentTabIndex = tabs.indexOf(activeTab);

    const handleNextTab = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }

      if (currentTabIndex < tabs.length - 1) {
        console.log('Moving to next tab from:', activeTab);
        setActiveTab(tabs[currentTabIndex + 1]);
      }
    };

    const handlePrevTab = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }

      if (currentTabIndex > 0) {
        setActiveTab(tabs[currentTabIndex - 1]);
      }
    };

    const handleCloseModal = () => {
      setShowUploadModal(false);
      setFormData(initialFormData);
      setMainImagePreview(null);
      setGalleryFiles([]);
      setGalleryPreviews([]);
      setFormErrors({});
      setActiveTab('basic');
      setUploading(false);
    };

    const renderTabContent = () => {
      switch (activeTab) {
        case 'basic':
          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destination Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, name: e.target.value }));
                      if (formErrors.name) {
                        setFormErrors(prev => ({ ...prev, name: '' }));
                      }
                    }}
                    className={`w-full px-3 py-2 border ${formErrors.name ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm`}
                    disabled={uploading}
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destination Type *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {destinationTypes.map(type => {
                      const Icon = type.icon;
                      return (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            destination_type: type.value,
                            ziyarat_type: type.value === 'ziyarat' ? prev.ziyarat_type : ''
                          }))}
                          className={`p-3 rounded-lg border text-center transition-colors text-black ${formData.destination_type === type.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-300 hover:bg-gray-50'
                            }`}
                          disabled={uploading}
                        >
                          <Icon className="w-6 h-6 mx-auto mb-1" />
                          <span className="text-xs font-medium">{type.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formData.destination_type === 'ziyarat' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ziyarat Type
                    </label>
                    <select
                      value={formData.ziyarat_type}
                      onChange={(e) => setFormData(prev => ({ ...prev, ziyarat_type: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                      disabled={uploading}
                    >
                      <option value="">Select ziyarat type</option>
                      {ziyaratTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Short Description *
                  </label>
                  <textarea
                    value={formData.short_description}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, short_description: e.target.value }));
                      if (formErrors.short_description) {
                        setFormErrors(prev => ({ ...prev, short_description: '' }));
                      }
                    }}
                    className={`w-full px-3 py-2 border ${formErrors.short_description ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm`}
                    rows="3"
                    disabled={uploading}
                  />
                  {formErrors.short_description && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.short_description}</p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {/* Main Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Main Image *
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${formErrors.image ? 'border-red-300' : 'border-gray-300'}`}
                    onClick={() => !uploading && mainImageInputRef.current?.click()}
                  >
                    {mainImagePreview ? (
                      <div className="space-y-4">
                        <img
                          src={mainImagePreview}
                          alt="Preview"
                          className="max-h-48 mx-auto rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            !uploading && mainImageInputRef.current?.click();
                          }}
                          className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                          disabled={uploading}
                        >
                          Change Image
                        </button>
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
                      ref={mainImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleMainImageSelect}
                      className="hidden"
                      disabled={uploading}
                    />
                  </div>
                  {formErrors.image && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.image}</p>
                  )}
                </div>

                {/* Gallery Images - FIXED */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gallery Images
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {galleryPreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Gallery ${index + 1}`}
                          className="w-full h-20 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            !uploading && removeGalleryFile(index);
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                          disabled={uploading}
                          title="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {galleryPreviews.length < 8 && (
                      <div
                        className="h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          !uploading && triggerGalleryInput();
                        }}
                      >
                        <Plus className="w-6 h-6 text-gray-400 mb-1" />
                        <span className="text-xs text-gray-500">Add Images</span>
                        <input
                          ref={galleryInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleGalleryFiles}
                          className="hidden"
                          disabled={uploading}
                        />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {galleryPreviews.length}/8 images added. Click to add more.
                  </p>
                </div>
              </div>
            </div>
          );

        case 'location':
          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location Address
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    disabled={uploading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    disabled={uploading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country *
                  </label>
                  <select
                    value={formData.country}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, country: e.target.value }));
                      if (formErrors.country) {
                        setFormErrors(prev => ({ ...prev, country: '' }));
                      }
                    }}
                    className={`w-full px-3 py-2 border ${formErrors.country ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm`}
                    disabled={uploading}
                  >
                    {countries.map(country => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  {formErrors.country && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.country}</p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Detailed Description
                  </label>
                  <textarea
                    value={formData.detailed_description}
                    onChange={(e) => setFormData(prev => ({ ...prev, detailed_description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                    rows="10"
                    disabled={uploading}
                  />
                </div>
              </div>
            </div>
          );

        case 'religious':
          return (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Historical Significance
                </label>
                <textarea
                  value={formData.historical_significance}
                  onChange={(e) => setFormData(prev => ({ ...prev, historical_significance: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  rows="4"
                  disabled={uploading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recommended Prayers
                </label>
                <textarea
                  value={formData.prayers_recommended}
                  onChange={(e) => setFormData(prev => ({ ...prev, prayers_recommended: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  rows="4"
                  disabled={uploading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Associated Rituals
                </label>
                <textarea
                  value={formData.rituals_associated}
                  onChange={(e) => setFormData(prev => ({ ...prev, rituals_associated: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  rows="4"
                  disabled={uploading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Best Time to Visit
                </label>
                <input
                  type="text"
                  value={formData.best_time_to_visit}
                  onChange={(e) => setFormData(prev => ({ ...prev, best_time_to_visit: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  disabled={uploading}
                />
              </div>
            </div>
          );

        case 'practical':
          return (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visiting Hours
                </label>
                <input
                  type="text"
                  value={formData.visiting_hours}
                  onChange={(e) => setFormData(prev => ({ ...prev, visiting_hours: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  disabled={uploading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dress Code
                </label>
                <textarea
                  value={formData.dress_code}
                  onChange={(e) => setFormData(prev => ({ ...prev, dress_code: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  rows="3"
                  disabled={uploading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Accessibility Information
                </label>
                <textarea
                  value={formData.accessibility_info}
                  onChange={(e) => setFormData(prev => ({ ...prev, accessibility_info: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  rows="3"
                  disabled={uploading}
                />
              </div>
            </div>
          );

        case 'media':
          return (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video URL
                </label>
                <input
                  type="url"
                  value={formData.video_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, video_url: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  placeholder="https://youtube.com/embed/..."
                  disabled={uploading}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_featured"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData(prev => ({ ...prev, is_featured: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    disabled={uploading}
                  />
                  <label htmlFor="is_featured" className="ml-2 text-sm text-gray-700">
                    Featured Destination
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    disabled={uploading}
                  />
                  <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                    Active
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Order
                </label>
                <input
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData(prev => ({ ...prev, display_order: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black text-sm"
                  disabled={uploading}
                />
              </div>
            </div>
          );

        default:
          return null;
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-6xl max-h-[95vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
            <h2 className="text-xl font-semibold text-gray-900">Create New Destination</h2>
            <button
              type="button"
              onClick={handleCloseModal}
              className="text-gray-400 hover:text-gray-600 p-1"
              disabled={uploading}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b sticky top-[73px] bg-white z-10">
            <div className="flex overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => !uploading && setActiveTab(tab)}
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${activeTab === tab
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                  disabled={uploading}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            <form id="destination-form" onSubmit={handleSubmit} className="space-y-6">
              {renderTabContent()}
            </form>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t mt-6 sticky bottom-0 bg-white">
              <div className="flex space-x-2">
                {tabs.map((tab, index) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => !uploading && setActiveTab(tab)}
                    className={`w-3 h-3 rounded-full ${activeTab === tab ? 'bg-blue-600' : 'bg-gray-300'}`}
                    title={tab.charAt(0).toUpperCase() + tab.slice(1)}
                    disabled={uploading}
                  />
                ))}
              </div>

              <div className="flex space-x-2">
                {currentTabIndex > 0 && (
                  <button
                    type="button"
                    onClick={handlePrevTab}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                    disabled={uploading}
                  >
                    Previous
                  </button>
                )}

                {currentTabIndex < tabs.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextTab}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    disabled={uploading}
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="destination-form"
                    disabled={uploading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-sm"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Create Destination</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const EditModal = () => {
    const [formData, setFormData] = useState(initialFormData);
    const [uploading, setUploading] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');
    const [formErrors, setFormErrors] = useState({});
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [galleryPreviews, setGalleryPreviews] = useState([]);
    const [mainImagePreview, setMainImagePreview] = useState(null);

    const mainImageInputRef = useRef(null);
    const galleryInputRef = useRef(null);

    useEffect(() => {
      if (selectedDestination) {
        setFormData({
          name: selectedDestination.name || '',
          destination_type: selectedDestination.destination_type || 'hajj',
          ziyarat_type: selectedDestination.ziyarat_type || '',
          short_description: selectedDestination.short_description || '',
          detailed_description: selectedDestination.detailed_description || '',
          image: null, // Keep null unless changed
          location: selectedDestination.location || '',
          city: selectedDestination.city || '',
          country: selectedDestination.country || 'Saudi Arabia',
          historical_significance: selectedDestination.historical_significance || '',
          prayers_recommended: selectedDestination.prayers_recommended || '',
          rituals_associated: selectedDestination.rituals_associated || '',
          best_time_to_visit: selectedDestination.best_time_to_visit || '',
          visiting_hours: selectedDestination.visiting_hours || '',
          dress_code: selectedDestination.dress_code || '',
          accessibility_info: selectedDestination.accessibility_info || '',
          video_url: selectedDestination.video_url || '',
          is_featured: selectedDestination.is_featured || false,
          display_order: selectedDestination.display_order || 0,
          is_active: selectedDestination.is_active || true
        });
        setMainImagePreview(selectedDestination.image_url);
        // Note: Handling existing gallery images would require more logic, skipping for now to keep simple
      }
    }, []);

    const validateForm = () => {
      const errors = {};
      if (!formData.name.trim()) errors.name = 'Destination name is required';
      if (!formData.short_description.trim()) errors.short_description = 'Short description is required';
      if (!formData.country) errors.country = 'Country is required';
      setFormErrors(errors);
      return Object.keys(errors).length === 0;
    };

    const handleMainImageSelect = (e) => {
      const file = e.target.files[0];
      if (file) {
        if (!file.type.startsWith('image/')) {
          showNotification('Please select only image files', 'error');
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          showNotification('File size must be less than 10MB', 'error');
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => setMainImagePreview(reader.result);
        reader.readAsDataURL(file);
        setFormData(prev => ({ ...prev, image: file }));
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!validateForm()) {
        showNotification('Please fill all required fields', 'error');
        return;
      }
      setUploading(true);
      try {
        const updatedDestination = await updateDestination(selectedDestination.id, formData);
        setDestinations(destinations.map(d => d.id === selectedDestination.id ? updatedDestination : d));
        setShowEditModal(false);
        showNotification('Destination updated successfully');
      } catch (error) {
        showNotification('Failed to update destination', 'error');
      } finally {
        setUploading(false);
      }
    };

    const tabs = ['basic', 'location', 'religious', 'practical', 'media'];
    const currentTabIndex = tabs.indexOf(activeTab);

    // Reuse renderTabContent logic but referencing local state/handlers
    // Since we can't easily reuse the JSX from UploadModal without refactoring, I will simplify and inline the structure
    // or just copy the renderTabContent since it uses closure variables. 
    // Actually, renderTabContent depends on formData, setFormData, loading, etc. which are local to the component.
    // So I need to duplicate the renderTabContent logic here or refactor.
    // Given the constraints, I will duplicate the render logic for EditModal.

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-6xl max-h-[95vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
            <h2 className="text-xl font-semibold text-gray-900">Edit Destination</h2>
            <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600 p-1">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="border-b sticky top-[73px] bg-white z-10">
            <div className="flex overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => !uploading && setActiveTab(tab)}
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${activeTab === tab ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  disabled={uploading}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            <form id="edit-destination-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Tab */}
              {activeTab === 'basic' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Destination Name *</label>
                      <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" disabled={uploading} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                      <div className="grid grid-cols-3 gap-2">
                        {destinationTypes.map(type => (
                          <button key={type.value} type="button" onClick={() => setFormData({ ...formData, destination_type: type.value })} className={`p-3 rounded-lg border text-black ${formData.destination_type === type.value ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}>{type.label}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Short Description *</label>
                      <textarea value={formData.short_description} onChange={e => setFormData({ ...formData, short_description: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" rows="3" disabled={uploading} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Main Image</label>
                    <div className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer" onClick={() => mainImageInputRef.current?.click()}>
                      {mainImagePreview ? <img src={mainImagePreview} className="max-h-48 mx-auto rounded" /> : <Upload className="mx-auto w-12 h-12 text-gray-400" />}
                      <input ref={mainImageInputRef} type="file" accept="image/*" onChange={handleMainImageSelect} className="hidden" />
                    </div>
                  </div>
                </div>
              )}

              {/* Location Tab */}
              {activeTab === 'location' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <input type="text" placeholder="Address" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" />
                    <input type="text" placeholder="City" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" />
                    <select value={formData.country} onChange={e => setFormData({ ...formData, country: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black">
                      {countries.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <textarea placeholder="Detailed Description" value={formData.detailed_description} onChange={e => setFormData({ ...formData, detailed_description: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" rows="10" />
                  </div>
                </div>
              )}

              {/* Religious Tab */}
              {activeTab === 'religious' && (
                <div className="space-y-4">
                  <textarea placeholder="Historical Significance" value={formData.historical_significance} onChange={e => setFormData({ ...formData, historical_significance: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" rows="3" />
                  <textarea placeholder="Prayers" value={formData.prayers_recommended} onChange={e => setFormData({ ...formData, prayers_recommended: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" rows="3" />
                  <textarea placeholder="Rituals" value={formData.rituals_associated} onChange={e => setFormData({ ...formData, rituals_associated: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" rows="3" />
                  <input type="text" placeholder="Best Time to Visit" value={formData.best_time_to_visit} onChange={e => setFormData({ ...formData, best_time_to_visit: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" />
                </div>
              )}

              {/* Practical Tab */}
              {activeTab === 'practical' && (
                <div className="space-y-4">
                  <input type="text" placeholder="Visiting Hours" value={formData.visiting_hours} onChange={e => setFormData({ ...formData, visiting_hours: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" />
                  <textarea placeholder="Dress Code" value={formData.dress_code} onChange={e => setFormData({ ...formData, dress_code: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" rows="3" />
                  <textarea placeholder="Accessibility" value={formData.accessibility_info} onChange={e => setFormData({ ...formData, accessibility_info: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" rows="3" />
                </div>
              )}

              {/* Media Tab */}
              {activeTab === 'media' && (
                <div className="space-y-4">
                  <input type="url" placeholder="Video URL" value={formData.video_url} onChange={e => setFormData({ ...formData, video_url: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" />
                  <div className="flex gap-4">
                    <label className="flex items-center"><input type="checkbox" checked={formData.is_featured} onChange={e => setFormData({ ...formData, is_featured: e.target.checked })} className="mr-2" /> Featured</label>
                    <label className="flex items-center"><input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} className="mr-2" /> Active</label>
                  </div>
                  <input type="number" placeholder="Display Order" value={formData.display_order} onChange={e => setFormData({ ...formData, display_order: parseInt(e.target.value) })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-black" />
                </div>
              )}
            </form>

            <div className="flex justify-between pt-6 border-t mt-6 sticky bottom-0 bg-white">
              <div className="flex space-x-2">
                {tabs.map(tab => <div key={tab} className={`w-3 h-3 rounded-full ${activeTab === tab ? 'bg-blue-600' : 'bg-gray-300'}`} />)}
              </div>
              <div className="flex space-x-2">
                {currentTabIndex > 0 && <button type="button" onClick={() => setActiveTab(tabs[currentTabIndex - 1])} className="px-4 py-2 bg-gray-100 rounded-lg">Previous</button>}
                {currentTabIndex < tabs.length - 1 ? (
                  <button type="button" onClick={() => setActiveTab(tabs[currentTabIndex + 1])} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Next</button>
                ) : (
                  <button type="submit" form="edit-destination-form" className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Update Destination</button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ViewModal = () => {
    if (!selectedDestination) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
            <h2 className="text-xl font-semibold text-gray-900">Destination Details</h2>
            <button
              onClick={() => setShowViewModal(false)}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row gap-6">
              <img
                src={selectedDestination.image_url}
                alt={selectedDestination.name}
                className="w-full md:w-1/3 h-64 object-cover rounded-lg shadow-md"
              />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-gray-900">{selectedDestination.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${selectedDestination.destination_type === 'hajj' ? 'bg-purple-100 text-purple-800' :
                    selectedDestination.destination_type === 'umrah' ? 'bg-green-100 text-green-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                    {selectedDestination.destination_type.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center text-gray-600">
                  <MapPin className="w-5 h-5 mr-2" />
                  <span>{selectedDestination.city}, {selectedDestination.country}</span>
                </div>

                <p className="text-gray-600">{selectedDestination.short_description}</p>

                <div className="flex gap-4 pt-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <Eye className="w-4 h-4 mr-1" />
                    {selectedDestination.view_count || 0} Views
                  </div>
                  {selectedDestination.is_featured && (
                    <div className="flex items-center text-sm text-yellow-600">
                      <Star className="w-4 h-4 mr-1 fill-current" />
                      Featured
                    </div>
                  )}
                  {selectedDestination.is_active ? (
                    <div className="flex items-center text-sm text-green-600">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Active
                    </div>
                  ) : (
                    <div className="flex items-center text-sm text-red-600">
                      <EyeOff className="w-4 h-4 mr-1" />
                      Inactive
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Religious Info */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3 border-b pb-2">Religious Significance</h4>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-700 mb-1">Historical Context</h5>
                  <p className="text-gray-600 text-sm whitespace-pre-line">{selectedDestination.historical_significance || 'N/A'}</p>
                </div>
                <div>
                  <h5 className="font-medium text-gray-700 mb-1">Rituals</h5>
                  <p className="text-gray-600 text-sm whitespace-pre-line">{selectedDestination.rituals_associated || 'N/A'}</p>
                </div>
                <div className="md:col-span-2">
                  <h5 className="font-medium text-gray-700 mb-1">Recommended Prayers</h5>
                  <p className="text-gray-600 text-sm whitespace-pre-line">{selectedDestination.prayers_recommended || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Practical Info */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3 border-b pb-2">Practical Information</h4>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h5 className="font-medium text-gray-700 mb-1">Best Time to Visit</h5>
                  <p className="text-gray-600 text-sm">{selectedDestination.best_time_to_visit || 'N/A'}</p>
                </div>
                <div>
                  <h5 className="font-medium text-gray-700 mb-1">Visiting Hours</h5>
                  <p className="text-gray-600 text-sm">{selectedDestination.visiting_hours || 'N/A'}</p>
                </div>
                <div>
                  <h5 className="font-medium text-gray-700 mb-1">Dress Code</h5>
                  <p className="text-gray-600 text-sm">{selectedDestination.dress_code || 'N/A'}</p>
                </div>
                <div className="md:col-span-3">
                  <h5 className="font-medium text-gray-700 mb-1">Accessibility</h5>
                  <p className="text-gray-600 text-sm">{selectedDestination.accessibility_info || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Detailed Description */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3 border-b pb-2">Full Description</h4>
              <p className="text-gray-600 text-sm whitespace-pre-line leading-relaxed">
                {selectedDestination.detailed_description || 'No detailed description available.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };



  const filteredDestinations = filterDestinations();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center space-x-2 max-w-sm ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-sm break-words">{notification.message}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>

          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Destination Management</h1>
                <p className="text-gray-600 mt-1">Manage Hajj, Umrah, and Ziyarat destinations</p>
              </div>
              <button
                onClick={() => setShowUploadModal(true)}
                className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Destination
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Destinations</p>
                  <p className="text-2xl font-bold text-gray-900">{destinations.length}</p>
                </div>
                <Globe className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active</p>
                  <p className="text-2xl font-bold text-green-600">
                    {destinations.filter(d => d.is_active).length}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Featured</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {destinations.filter(d => d.is_featured).length}
                  </p>
                </div>
                <Star className="w-8 h-8 text-purple-500" />
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {destinations.reduce((sum, d) => sum + (d.view_count || 0), 0)}
                  </p>
                </div>
                <Eye className="w-8 h-8 text-orange-500" />
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div className="flex flex-col gap-4">
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search destinations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>

                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="hajj">Hajj</option>
                  <option value="umrah">Umrah</option>
                  <option value="ziyarat">Ziyarat</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="featured">Featured</option>
                </select>
              </div>
            </div>
          </div>

          {/* Destinations List */}
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Destination
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDestinations.map((destination) => (
                  <tr key={destination.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={destination.image_url}
                          alt={destination.name}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{destination.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${destination.destination_type === 'hajj'
                        ? 'bg-purple-100 text-purple-800'
                        : destination.destination_type === 'umrah'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                        }`}>
                        {destination.destination_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {destination.city}, {destination.country}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {destination.view_count || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {destination.is_active && (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            Active
                          </span>
                        )}
                        {destination.is_featured && (
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => handleViewDestination(destination)}
                          className="text-blue-600 hover:text-blue-900"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditDestination(destination)}
                          className="text-green-600 hover:text-green-900"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(destination.id)}
                          className={`${destination.is_active ? 'text-green-600' : 'text-gray-400'} hover:text-gray-900`}
                          title={destination.is_active ? "Deactivate" : "Activate"}
                        >
                          {destination.is_active ? <CheckCircle className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(destination.id)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="Toggle Featured"
                        >
                          <Star className={`w-4 h-4 ${destination.is_featured ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => copyImageUrl(destination)}
                          className="text-gray-600 hover:text-gray-900"
                          title="Copy Image URL"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDestination(destination.id)}
                          className="text-red-600 hover:text-red-900"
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

            {filteredDestinations.length === 0 && (
              <div className="text-center py-12">
                <Globe className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No destinations found</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating a new destination.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Modals */}
      {showUploadModal && <UploadModal />}
      {showEditModal && <EditModal />}
      {showViewModal && <ViewModal />}
    </div >
  );

};
export default DestinationManagement;