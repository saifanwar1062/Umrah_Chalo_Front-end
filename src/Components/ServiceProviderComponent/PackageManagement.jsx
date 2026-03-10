import React, { useState, useEffect } from 'react';
import { Edit, Trash2, Eye, Search, Filter, CheckCircle, Clock, XCircle, Package, Settings, AlertCircle, Star, X } from 'lucide-react';
import apiClient from '../../services/apiClient';
import AlertModal from '../../services/AlertModal';

const PackageManagement = ({ userData }) => {
  const [activeTab, setActiveTab] = useState('packages');
  const [packages, setPackages] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);

  // Fetch data based on active tab
  useEffect(() => {
    fetchData();
    if (activeTab === 'services') {
      fetchCategories();
    }
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'packages') {
        await fetchPackages();
      } else {
        await fetchServices();
      }
    } catch (error) {
      setError('Failed to fetch data. Please try again.');
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPackages = async () => {
    try {
      const response = await apiClient.get('packages-pack/package/packages/');
      setPackages(response.data.results || response.data || []);
    } catch (error) {
      console.error('Error fetching packages:', error);
      throw error;
    }
  };

  const fetchServices = async () => {
    try {
      const response = await apiClient.get('services-pack/services/my_services/');
      setServices(response.data.results || response.data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      throw error;
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await apiClient.get('services-pack/categories/');
      setCategories(response.data.results || response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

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
  const showAlertModal = (options) => {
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
  };

  // Helper function to close alert modal
  const closeAlertModal = () => {
    setAlertModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleDelete = async (id, type) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) {
      return;
    }

    try {
      const endpoint = type === 'package'
        ? `packages-pack/package/packages/${id}/`
        : `services-pack/services/${id}/`;

      await apiClient.delete(endpoint);

      if (type === 'package') {
        setPackages(packages.filter(pkg => pkg.id !== id));
      } else {
        setServices(services.filter(svc => svc.id !== id));
      }

      showAlertModal({
        title: 'Success',
        message: `${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`,
        type: 'success'
      });
    } catch (error) {
      console.error(`Error deleting ${type}:`, error);
      showAlertModal({
        title: 'Error',
        message: `Failed to delete ${type}. Please try again.`,
        type: 'error'
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'draft': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'published': return <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />;
      case 'pending': return <Clock className="w-3 h-3 sm:w-4 sm:h-4" />;
      case 'rejected': return <XCircle className="w-3 h-3 sm:w-4 sm:h-4" />;
      default: return <Clock className="w-3 h-3 sm:w-4 sm:h-4" />;
    }
  };

  const currentData = activeTab === 'packages' ? packages : services;
  const filteredData = currentData.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Mobile Card Component
  const MobileCard = ({ item }) => (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4 shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-900 text-sm truncate flex-1 mr-2">
          {item.name || item.title}
        </h3>
        <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
          {getStatusIcon(item.status)}
          <span className="capitalize">{item.status}</span>
        </div>
      </div>

      <div className="space-y-2 text-xs text-gray-600">
        <div className="flex justify-between">
          <span>Type:</span>
          <span className="text-gray-900 capitalize">
            {(item.package_type || item.service_type)?.replace('_', ' ')}
          </span>
        </div>

        <div className="flex justify-between">
          <span>Price:</span>
          <div className="text-right">
            <div className="font-medium text-gray-900">
              ₹{(item.price || item.base_price)?.toLocaleString()}
            </div>
            {item.original_price && (
              <div className="text-gray-500 line-through text-xs">
                ₹{parseFloat(item.original_price).toLocaleString()}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between">
          <span>Location:</span>
          <span className="text-gray-900">
            {item.city && item.state ? `${item.city}, ${item.state}` : item.city || item.state || 'N/A'}
          </span>
        </div>

        {activeTab === 'services' && item.category_name && (
          <div className="flex justify-between">
            <span>Category:</span>
            <span className="text-gray-900">{item.category_name}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end space-x-3 mt-4 pt-3 border-t border-gray-100">
        <button
          onClick={() => {
            setSelectedItem(item);
            setShowViewModal(true);
          }}
          className="text-blue-600 hover:text-blue-800 p-1"
          title="View Details"
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setSelectedItem(item);
            setShowEditForm(true);
          }}
          className="text-green-600 hover:text-green-800 p-1"
          title="Edit"
        >
          <Edit className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleDelete(item.id, activeTab.slice(0, -1))}
          className="text-red-600 hover:text-red-800 p-1"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const ViewModal = ({ item, onClose }) => {
    if (!item) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
        <div className="bg-white rounded-lg w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
          <div className="p-4 sm:p-6 border-b flex justify-between items-center sticky top-0 bg-white">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              {activeTab === 'packages' ? 'Package Details' : 'Service Details'}
            </h2>
            <button
              onClick={onClose}
              className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white p-2 rounded-lg shadow-md hover:from-purple-600 hover:to-indigo-600 transition duration-300"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-500">Name/Title</label>
                <p className="text-sm sm:text-base text-gray-800 font-medium break-words">{item.name || item.title}</p>
              </div>

              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-500">Type</label>
                <p className="text-sm sm:text-base text-gray-800 capitalize">
                  {activeTab === 'packages'
                    ? item.package_type?.replace('_', ' ')
                    : item.service_type?.replace('_', ' ')
                  }
                </p>
              </div>

              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-500">Price</label>
                <div>
                  <p className="text-sm sm:text-base text-gray-800 font-medium">
                    ₹{(item.price || item.base_price)?.toLocaleString()}
                  </p>
                  {item.original_price && (
                    <span className="text-xs sm:text-sm text-gray-500 line-through">
                      ₹{parseFloat(item.original_price).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-500">Status</label>
                <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                  {getStatusIcon(item.status)}
                  <span className="capitalize">{item.status}</span>
                </div>
              </div>
            </div>

            {/* Service specific fields */}
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-500">Category</label>
                  <p className="text-sm sm:text-base text-gray-800 break-words">{item.category_name || 'N/A'}</p>
                </div>

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-500">Duration</label>
                  <p className="text-sm sm:text-base text-gray-800">{item.duration || 'N/A'} days</p>
                </div>

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-500">Price Per</label>
                  <p className="text-sm sm:text-base text-gray-800 capitalize">{item.price_per || 'N/A'}</p>
                </div>

                {item.discount_percentage && (
                  <div>
                    <label className="text-xs sm:text-sm font-medium text-gray-500">Discount</label>
                    <p className="text-sm sm:text-base text-gray-800">{item.discount_percentage}%</p>
                  </div>
                )}
              </div>
            )}

            {/* Package specific fields */}
            {activeTab === 'packages' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-500">Duration</label>
                  <p className="text-sm sm:text-base text-gray-800">{item.duration_days || 'N/A'} days</p>
                </div>

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-500">Max Capacity</label>
                  <p className="text-sm sm:text-base text-gray-800">{item.max_capacity || 'N/A'}</p>
                </div>
              </div>
            )}

            {/* Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-500">City</label>
                <p className="text-sm sm:text-base text-gray-800 break-words">{item.city || 'N/A'}</p>
              </div>

              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-500">State</label>
                <p className="text-sm sm:text-base text-gray-800 break-words">{item.state || 'N/A'}</p>
              </div>
            </div>

            {/* Description */}
            {(item.description || item.short_description) && (
              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-500">Description</label>
                <p className="text-sm sm:text-base text-gray-800 mt-1 break-words">
                  {item.description || item.short_description}
                </p>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 border-t">
              <div className="text-center">
                <p className="text-lg sm:text-2xl font-bold text-gray-800">{item.views_count || 0}</p>
                <p className="text-xs sm:text-sm text-gray-500">Views</p>
              </div>
              <div className="text-center">
                <p className="text-lg sm:text-2xl font-bold text-gray-800">{item.average_rating || 0}</p>
                <p className="text-xs sm:text-sm text-gray-500">Rating</p>
              </div>
              <div className="text-center">
                <p className="text-lg sm:text-2xl font-bold text-gray-800">{item.total_reviews || 0}</p>
                <p className="text-xs sm:text-sm text-gray-500">Reviews</p>
              </div>
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-2 pt-4 border-t">
              {item.is_featured && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                  <Star className="w-3 h-3 mr-1" />
                  Featured
                </span>
              )}
              {item.is_popular && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                  Popular
                </span>
              )}
              {item.is_premium && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                  Premium
                </span>
              )}
            </div>

            {/* Dates */}
            <div className="text-xs sm:text-sm text-gray-500 pt-4 border-t space-y-2 sm:space-y-0 sm:flex sm:justify-between">
              <div className="space-y-1">
                <p>Created: {new Date(item.created_at).toLocaleDateString()}</p>
                <p>Updated: {new Date(item.updated_at).toLocaleDateString()}</p>
              </div>
              <button
                onClick={onClose}
                className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-semibold px-4 sm:px-5 py-2 rounded-lg shadow-md hover:from-purple-600 hover:to-indigo-600 transition duration-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const PackageForm = ({ package: pkg, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
      name: pkg?.name || "",
      package_type: pkg?.package_type || "umrah",
      base_price: pkg?.base_price || "",
      duration_days: pkg?.duration_days || "",
      description: pkg?.description || "",
      max_capacity: pkg?.max_capacity || "",
      city: pkg?.city || "",
      state: pkg?.state || "",
      country: pkg?.country || "India",
    });

    const packageTypes = [
      { value: 'umrah', label: 'Umrah Package' },
      { value: 'hajj', label: 'Hajj Package' },
      { value: 'ziyarat', label: 'Ziyarat Package' },
      { value: 'custom', label: 'Custom Package' }
    ];

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        const endpoint = `packages-pack/package/packages/${pkg.id}/`;
        const response = await apiClient.patch(endpoint, formData);

        setPackages(packages.map(p => p.id === pkg.id ? response.data : p));
        showAlertModal({
          title: 'Success',
          message: 'Package updated successfully!',
          type: 'success'
        });
        onClose();
      } catch (error) {
        console.error('Error updating package:', error);
        showAlertModal({
          title: 'Error',
          message: 'Failed to update package. Please try again.',
          type: 'error'
        });
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
        <div className="bg-white rounded-lg w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
          <div className="p-4 sm:p-6 border-b sticky top-0 bg-white">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Edit Package</h2>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Package Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Package Type</label>
                <select
                  value={formData.package_type}
                  onChange={(e) => setFormData({ ...formData, package_type: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {packageTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Base Price (₹)</label>
                <input
                  type="number"
                  value={formData.base_price}
                  onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Duration (Days)</label>
                <input
                  type="number"
                  value={formData.duration_days}
                  onChange={(e) => setFormData({ ...formData, duration_days: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>



              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Max Capacity</label>
                <input
                  type="number"
                  value={formData.max_capacity}
                  onChange={(e) => setFormData({ ...formData, max_capacity: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2 sm:p-3 text-sm border rounded-lg h-24 text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                placeholder="Describe your package..."
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50 transition duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
              >
                Update Package
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const ServiceForm = ({ service: svc, onClose }) => {
    const [formData, setFormData] = useState({
      title: svc?.title || '',
      service_type: svc?.service_type || 'visa',
      category: svc?.category?.id || '',
      price: svc?.price || '',
      original_price: svc?.original_price || '',
      short_description: svc?.short_description || '',
      is_featured: svc?.is_featured || false
    });

    const serviceTypes = [
      { value: 'visa', label: 'Visa Service' },
      { value: 'hotel', label: 'Hotel Booking' },
      { value: 'transport', label: 'Transport Service' },
      { value: 'food', label: 'Food Service' },
      { value: 'air_ticket', label: 'Air Ticket' },
      { value: 'laundry', label: 'Laundry Service' },
      { value: 'guide', label: 'Guide Service' }
    ];

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        const endpoint = `services-pack/services/${svc.id}/`;
        const response = await apiClient.put(endpoint, formData);

        setServices(services.map(s => s.id === svc.id ? response.data : s));
        showAlertModal({
          title: 'Success',
          message: 'Service updated successfully!',
          type: 'success'
        });
        onClose();
      } catch (error) {
        console.error('Error updating service:', error);
        showAlertModal({
          title: 'Error',
          message: 'Failed to update service. Please try again.',
          type: 'error'
        });
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
        <div className="bg-white rounded-lg w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
          <div className="p-4 sm:p-6 border-b sticky top-0 bg-white">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Edit Service</h2>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Service Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Service Type</label>
                <select
                  value={formData.service_type}
                  onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {serviceTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Original Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.original_price}
                  onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                  className="w-full p-2 sm:p-3 text-sm border rounded-lg text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>


            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">Short Description</label>
              <textarea
                value={formData.short_description}
                onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                className="w-full p-2 sm:p-3 text-sm border rounded-lg h-24 text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                placeholder="Brief description of your service..."
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="mr-2 w-4 h-4"
              />
              <label className="text-sm text-gray-700">Featured Service</label>
            </div>

            <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-50 transition duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
              >
                Update Service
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
    <div className="p-3 sm:p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Package & Service Management</h1>
        <p className="text-sm sm:text-base text-gray-600">Manage your packages and services</p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm mb-4 sm:mb-6">
        <div className="flex border-b overflow-x-auto">
          <button
            onClick={() => setActiveTab('packages')}
            className={`px-4 sm:px-6 py-3 font-medium text-sm flex items-center space-x-2 whitespace-nowrap ${activeTab === 'packages'
              ? 'border-b-2 border-green-500 text-green-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <Package className="w-4 h-4" />
            <span>Packages</span>
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`px-4 sm:px-6 py-3 font-medium text-sm flex items-center space-x-2 whitespace-nowrap ${activeTab === 'services'
              ? 'border-b-2 border-green-500 text-green-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <Settings className="w-4 h-4" />
            <span>Services</span>
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 sm:px-4 py-3 rounded mb-4 flex items-center text-sm">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mb-4 sm:mb-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Total {activeTab}</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{currentData.length}</p>
            </div>
            <div className="text-green-600">
              <Package className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Published</p>
              <p className="text-lg sm:text-2xl font-bold text-green-600">
                {currentData.filter(item => item.status === 'published').length}
              </p>
            </div>
            <div className="text-green-600">
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Pending</p>
              <p className="text-lg sm:text-2xl font-bold text-yellow-600">
                {currentData.filter(item => item.status === 'pending').length}
              </p>
            </div>
            <div className="text-yellow-600">
              <Clock className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-lg sm:text-2xl font-bold text-red-600">
                {currentData.filter(item => item.status === 'rejected').length}
              </p>
            </div>
            <div className="text-red-600">
              <XCircle className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 mb-4 sm:mb-6">
        <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 sm:py-3 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="flex-1 sm:flex-none px-3 py-2 sm:py-3 text-sm border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="pending">Pending</option>
              <option value="draft">Draft</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Card View (visible on small screens) */}
      <div className="block lg:hidden">
        {filteredData.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="text-gray-500">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">No {activeTab} found</p>
            </div>
          </div>
        ) : (
          <div>
            {filteredData.map((item) => (
              <MobileCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* Desktop Table View (visible on large screens) */}
      <div className="hidden lg:block bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {activeTab === 'packages' ? 'Package Name' : 'Service Title'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No {activeTab} found
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {item.name || item.title}
                      </div>
                      {activeTab === 'services' && item.category_name && (
                        <div className="text-sm text-gray-500">
                          {item.category_name}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900 capitalize">
                        {(item.package_type || item.service_type)?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ₹{(item.price || item.base_price)?.toLocaleString()}
                      </div>
                      {item.original_price && (
                        <div className="text-sm text-gray-500 line-through">
                          ₹{parseFloat(item.original_price).toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {getStatusIcon(item.status)}
                        <span className="capitalize">{item.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.city && item.state ? `${item.city}, ${item.state}` : item.city || item.state || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setShowViewModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setShowEditForm(true);
                          }}
                          className="text-green-600 hover:text-green-900 p-1"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, activeTab.slice(0, -1))}
                          className="text-red-600 hover:text-red-900 p-1"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alert Modal */}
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

      {/* Modals */}
      {showViewModal && (
        <ViewModal
          item={selectedItem}
          onClose={() => {
            setShowViewModal(false);
            setSelectedItem(null);
          }}
        />
      )}

      {showEditForm && selectedItem && (
        activeTab === 'packages' ? (
          <PackageForm
            package={selectedItem}
            onClose={() => {
              setShowEditForm(false);
              setSelectedItem(null);
            }}
          />
        ) : (
          <ServiceForm
            service={selectedItem}
            onClose={() => {
              setShowEditForm(false);
              setSelectedItem(null);
            }}
          />
        )
      )}
    </div>
  );
};

export default PackageManagement;