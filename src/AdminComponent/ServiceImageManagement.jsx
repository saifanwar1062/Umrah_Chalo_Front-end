import React, { useState, useEffect, useRef } from 'react';
import {
  Plus, Edit, Trash2, Search, Filter, Eye, Upload, X,
  Image as ImageIcon, Folder, Grid, List, ChevronDown,
  Download, Copy, CheckCircle, AlertCircle, Loader2, Menu
} from 'lucide-react';
import apiClient from '../services/apiClient';

const ServiceImageManagement = () => {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('list');
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notification, setNotification] = useState(null);
  const [totalStorage, setTotalStorage] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const fileInputRef = useRef(null);

  // API Functions
  const fetchCategories = async () => {
    try {
      const response = await apiClient.get('services-pack/categories/');
      setCategories(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      showNotification('Failed to load categories', 'error');
    }
  };

  const fetchImages = async () => {
    try {
      setLoading(true);
      let url = 'services-pack/images/';
      const params = new URLSearchParams();

      if (searchTerm) {
        params.append('search', searchTerm);
      }
      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await apiClient.get(url);
      const imagesData = response.data.results || response.data;

      // Calculate total storage
      const storage = imagesData.reduce((total, img) => {
        const sizeInBytes = img.image?.size || 0;
        return total + sizeInBytes;
      }, 0);
      setTotalStorage(storage);

      setImages(imagesData);
    } catch (error) {
      console.error('Error fetching images:', error);
      showNotification('Failed to load images', 'error');
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (formData) => {
    try {
      // Create FormData for file upload
      const uploadData = new FormData();
      uploadData.append('name', formData.name);
      uploadData.append('alt_text', formData.alt_text);
      uploadData.append('category', formData.category);
      uploadData.append('image', formData.file);
      uploadData.append('is_active', true);

      const response = await apiClient.post('services-pack/images/', uploadData, {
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
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const updateImage = async (imageId, formData) => {
    try {
      const response = await apiClient.patch(`services-pack/images/${imageId}/`, {
        name: formData.name,
        alt_text: formData.alt_text,
        category: formData.category,
        is_active: formData.is_active,
      });
      return response.data;
    } catch (error) {
      console.error('Error updating image:', error);
      throw error;
    }
  };

  const deleteImage = async (imageId) => {
    try {
      await apiClient.delete(`services-pack/images/${imageId}/`);
    } catch (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  };

  const toggleImageStatus = async (imageId, currentStatus) => {
    try {
      const response = await apiClient.patch(`services-pack/images/${imageId}/`, {
        is_active: !currentStatus,
      });
      return response.data;
    } catch (error) {
      console.error('Error toggling image status:', error);
      throw error;
    }
  };

  // Initial data loading
  useEffect(() => {
    const loadInitialData = async () => {
      await Promise.all([fetchCategories(), fetchImages()]);
    };
    loadInitialData();
  }, []);

  // Fetch images when search or filter changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchImages();
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [searchTerm, selectedCategory]);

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
      if (file.size > 5 * 1024 * 1024) {
        showNotification('File size must be less than 5MB', 'error');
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

  const handleDeleteImage = async (imageId) => {
    if (window.confirm('Are you sure you want to delete this image?')) {
      try {
        await deleteImage(imageId);
        setImages(images.filter(img => img.id !== imageId));
        showNotification('Image deleted successfully');
      } catch (error) {
        showNotification('Failed to delete image', 'error');
      }
    }
  };

  const handleToggleStatus = async (imageId) => {
    const image = images.find(img => img.id === imageId);
    try {
      const updatedImage = await toggleImageStatus(imageId, image.is_active);
      setImages(images.map(img =>
        img.id === imageId ? updatedImage : img
      ));
      showNotification('Image status updated');
    } catch (error) {
      showNotification('Failed to update image status', 'error');
    }
  };

  const copyImageUrl = (image) => {
    const imageUrl = image.image_url || image.image;
    navigator.clipboard.writeText(imageUrl);
    showNotification('Image URL copied to clipboard');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const UploadModal = () => {
    const [formData, setFormData] = useState({
      name: '',
      alt_text: '',
      category: '',
      file: null
    });
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setFormData({ ...formData, file });
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(file);
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!formData.file) {
        showNotification('Please select a file', 'error');
        return;
      }

      setUploading(true);
      setUploadProgress(0);

      try {
        const newImage = await uploadImage(formData);
        setImages([newImage, ...images]);
        setShowUploadModal(false);
        showNotification('Image uploaded successfully');
      } catch (error) {
        showNotification('Failed to upload image', 'error');
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 sm:p-6 border-b">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Upload New Image</h2>
            <button
              onClick={() => setShowUploadModal(false)}
              className="text-gray-400 hover:text-gray-600 p-1"
              disabled={uploading}
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6 text-black">
            {/* File Upload Area */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                Select Image
              </label>

              <div
                className={`border-2 border-dashed rounded-lg p-4 sm:p-8 text-center transition-colors cursor-pointer ${
                  dragActive ? 'border-green-500 bg-green-50' : 'border-gray-300'
                }`}
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                {preview ? (
                  <div className="space-y-2 sm:space-y-4">
                    <img
                      src={preview}
                      alt="Preview"
                      className="max-h-32 sm:max-h-48 mx-auto rounded-lg"
                    />
                    <button
                      type="button"
                      className="text-green-600 hover:text-green-700 font-medium text-sm sm:text-base"
                      disabled={uploading}
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 sm:space-y-4">
                    <Upload className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400 mx-auto" />
                    <div>
                      <span className="text-green-600 hover:text-green-700 font-medium text-sm sm:text-base">
                        Click to upload
                      </span>
                      <p className="text-gray-500 text-sm">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-400">PNG, JPG, GIF up to 5MB</p>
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
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                  placeholder="Enter image name"
                  required
                  disabled={uploading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                  required
                  disabled={uploading}
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alt Text
                </label>
                <input
                  type="text"
                  value={formData.alt_text}
                  onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                  placeholder="Describe the image for accessibility"
                  disabled={uploading}
                />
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
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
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
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm sm:text-base"
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading || !formData.file || !formData.name || !formData.category}
                className="px-4 sm:px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-sm sm:text-base"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload Image</span>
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
      name: selectedImage?.name || '',
      alt_text: selectedImage?.alt_text || '',
      category: selectedImage?.category?.id?.toString() || '',
      is_active: selectedImage?.is_active || true
    });
    const [updating, setUpdating] = useState(false);

    const handleSubmit = async (e) => {
      e.preventDefault();
      setUpdating(true);

      try {
        const updatedImage = await updateImage(selectedImage.id, formData);
        setImages(images.map(img =>
          img.id === selectedImage.id ? updatedImage : img
        ));
        setShowEditModal(false);
        setSelectedImage(null);
        showNotification('Image updated successfully');
      } catch (error) {
        showNotification('Failed to update image', 'error');
      } finally {
        setUpdating(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-lg max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 sm:p-6 border-b">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Edit Image</h2>
            <button
              onClick={() => setShowEditModal(false)}
              className="text-gray-400 hover:text-gray-600 p-1"
              disabled={updating}
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
            {/* Image Preview */}
            <div className="text-center">
              <img
                src={selectedImage?.image_url || selectedImage?.image}
                alt={selectedImage?.alt_text}
                className="max-h-24 sm:max-h-32 mx-auto rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Image Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-black text-sm"
                required
                disabled={updating}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-black text-sm"
                required
                disabled={updating}
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alt Text
              </label>
              <input
                type="text"
                value={formData.alt_text}
                onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-black text-sm"
                placeholder="Describe the image for accessibility"
                disabled={updating}
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                disabled={updating}
              />
              <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                Active
              </label>
            </div>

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
                disabled={updating || !formData.name || !formData.category}
                className="px-4 sm:px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-sm"
              >
                {updating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <span>Update Image</span>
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-2 sm:top-4 right-2 sm:right-4 z-50 p-3 sm:p-4 rounded-lg shadow-lg flex items-center space-x-2 max-w-xs sm:max-w-sm ${
          notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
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
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Service Images</h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage your service image library</p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center justify-center px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
            <span className="hidden xs:inline">Upload Image</span>
            <span className="xs:hidden">Upload</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
        <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Total Images</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{images.length}</p>
            </div>
            <ImageIcon className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Active</p>
              <p className="text-lg sm:text-2xl font-bold text-green-600">
                {images.filter(img => img.is_active).length}
              </p>
            </div>
            <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Categories</p>
              <p className="text-lg sm:text-2xl font-bold text-purple-600">{categories.length}</p>
            </div>
            <Folder className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" />
          </div>
        </div>
        <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-gray-600">Storage</p>
              <p className="text-sm sm:text-2xl font-bold text-orange-600">{formatFileSize(totalStorage)}</p>
            </div>
            <Upload className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 mb-4 sm:mb-6">
        <div className="flex flex-col gap-3 sm:gap-4">
          {/* Mobile filter toggle and view controls */}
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
                className={`p-1.5 rounded-md transition-colors text-black ${
                  viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors text-black ${
                  viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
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
                placeholder="Search images..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="appearance-none bg-white border border-gray-300 text-black rounded-lg px-3 sm:px-4 py-2 pr-8 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm min-w-0"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* View Mode Toggle - Desktop */}
            <div className="hidden sm:flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors text-black ${
                  viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors text-black ${
                  viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Images Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
          {images.map(image => (
            <div key={image.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow group">
              <div className="relative aspect-square">
                <img
                  src={image.image_url || image.image}
                  alt={image.alt_text}
                  className="w-full h-full object-cover rounded-t-lg"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-t-lg flex items-center justify-center space-x-1 sm:space-x-2">
                  <button
                    onClick={() => copyImageUrl(image)}
                    className="p-1.5 sm:p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                    title="Copy URL"
                  >
                    <Copy className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedImage(image);
                      setShowEditModal(true);
                    }}
                    className="p-1.5 sm:p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                  </button>
                  <button
                    onClick={() => handleDeleteImage(image.id)}
                    className="p-1.5 sm:p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                  </button>
                </div>
                {!image.is_active && (
                  <div className="absolute top-2 left-2 bg-red-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium">
                    Inactive
                  </div>
                )}
              </div>

              <div className="p-2 sm:p-3 lg:p-4">
                <div className="flex items-start justify-between mb-1 sm:mb-2">
                  <h3 className="font-medium text-gray-900 truncate flex-1 text-xs sm:text-sm lg:text-base">{image.name}</h3>
                  <button
                    onClick={() => handleToggleStatus(image.id)}
                    className={`ml-1 sm:ml-2 w-3 h-3 sm:w-4 sm:h-4 rounded-full flex-shrink-0 ${
                      image.is_active ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                    title={image.is_active ? 'Active' : 'Inactive'}
                  />
                </div>

                <div className="space-y-0.5 sm:space-y-1 text-xs sm:text-sm text-gray-500">
                  <p className="truncate">{image.category_name || image.category?.name}</p>
                  <p>{image.image?.size ? formatFileSize(image.image.size) : 'N/A'}</p>
                  <p>{new Date(image.created_at).toLocaleDateString()}</p>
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
              {images.map(image => (
                <div key={image.id} className="p-3 hover:bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <img
                      src={image.image_url || image.image}
                      alt={image.alt_text}
                      className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-sm font-medium text-gray-900 truncate">{image.name}</h3>
                        <button
                          onClick={() => handleToggleStatus(image.id)}
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ml-2 ${
                            image.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {image.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </div>
                      <div className="text-xs text-gray-500 space-y-0.5">
                        <p>{image.category_name || image.category?.name}</p>
                        <p>{image.image?.size ? formatFileSize(image.image.size) : 'N/A'} • {new Date(image.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center space-x-3 mt-2">
                        <button
                          onClick={() => copyImageUrl(image)}
                          className="text-blue-600 hover:text-blue-900 text-xs"
                          title="Copy URL"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedImage(image);
                            setShowEditModal(true);
                          }}
                          className="text-green-600 hover:text-green-900 text-xs"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteImage(image.id)}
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
                    Image
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {images.map(image => (
                  <tr key={image.id} className="hover:bg-gray-50">
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                      <img
                        src={image.image_url || image.image}
                        alt={image.alt_text}
                        className="w-10 h-10 lg:w-12 lg:h-12 object-cover rounded-lg"
                      />
                    </td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 max-w-[150px] lg:max-w-xs truncate">{image.name}</div>
                        <div className="text-sm text-gray-500 truncate max-w-[150px] lg:max-w-xs">{image.alt_text}</div>
                      </div>
                    </td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="max-w-[100px] lg:max-w-none truncate block">
                        {image.category_name || image.category?.name}
                      </span>
                    </td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {image.image?.size ? formatFileSize(image.image.size) : 'N/A'}
                    </td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleStatus(image.id)}
                        className={`inline-flex items-center px-2 lg:px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          image.is_active
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-red-100 text-red-800 hover:bg-red-200'
                        }`}
                      >
                        {image.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="hidden lg:inline">{new Date(image.created_at).toLocaleDateString()}</span>
                      <span className="lg:hidden">{new Date(image.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-1 lg:space-x-2">
                        <button
                          onClick={() => copyImageUrl(image)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="Copy URL"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedImage(image);
                            setShowEditModal(true);
                          }}
                          className="text-green-600 hover:text-green-900 p-1"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteImage(image.id)}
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
      {images.length === 0 && !loading && (
        <div className="text-center py-8 sm:py-12">
          <ImageIcon className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No images found</h3>
          <p className="text-gray-500 mb-4 sm:mb-6 text-sm sm:text-base px-4">
            {searchTerm || selectedCategory !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Get started by uploading your first image'
            }
          </p>
          {!searchTerm && selectedCategory === 'all' && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Upload Image
            </button>
          )}
        </div>
      )}

      {/* Drag and Drop Overlay */}
      {dragActive && (
        <div
          className="fixed inset-0 bg-green-500/20 border-4 border-dashed border-green-500 z-40 flex items-center justify-center p-4"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="text-center">
            <Upload className="w-12 h-12 sm:w-16 sm:h-16 text-green-600 mx-auto mb-4" />
            <p className="text-lg sm:text-2xl font-semibold text-green-600">Drop images here to upload</p>
          </div>
        </div>
      )}

      {/* Modals */}
      {showUploadModal && <UploadModal />}
      {showEditModal && selectedImage && <EditModal />}
    </div>
  );
};

export default ServiceImageManagement;