import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Check, X, Calendar, MapPin, Star, Users, Package, AlertCircle, CheckCircle, Clock, Menu } from 'lucide-react';
import apiClient from '../services/apiClient';
import AlertModal from '../services/AlertModal';

const AdminPackageManagement = ({ userData }) => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('published');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const serviceTypes = [
    "Complete Package", "Visa", "Hotel", "Transport", "Food",
    "Laundry", "Air Ticket", "Umrah Guide", "Umrah Kit", "Jam Jam Water"
  ];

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

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch services
      const servicesResponse = await apiClient.get('/services-pack/services/admin-services/');
      const servicesData = servicesResponse.data.results || servicesResponse.data || [];

      // Fetch packages
      let packagesData = [];
      try {
        const packagesResponse = await apiClient.get('/packages-pack/package/admin/packages/');
        packagesData = packagesResponse.data.results || packagesResponse.data || [];
      } catch (packageError) {
        console.warn('Could not fetch packages:', packageError);
      }

      // Transform services data
      const transformedServices = servicesData.map(service => ({
        ...service,
        type: 'service',
        item_type: 'Service',
        provider_name: service.provider?.business_name || service.provider?.company_name || service.provider?.name || 'Unknown Provider',
        provider_id: service.provider?.id,
        verification_status: service.status || service.verification_status || 'pending',
        submittedAt: service.created_at,
        price: service.price || 0,
        duration: service.duration || 'Variable',
        category: service.category?.name || service.service_type_display || 'General',
        images: service.images || [],
        location: service.city || service.location || service.service_area || 'Not specified',
        max_capacity: service.max_capacity || service.capacity || service.seat_availability,
        features: service.features || [],
        inclusions: service.inclusions || [],
        exclusions: service.exclusions || [],
        rating: service.rating || service.average_rating || 0,
        totalBookings: service.total_bookings || service.booking_count || 0,
        title: service.title || service.name || service.service_name || 'Unnamed Service'
      }));

      // Transform packages data
      const transformedPackages = packagesData.map(pkg => ({
        ...pkg,
        type: 'package',
        item_type: 'Package',
        provider_name: pkg.provider?.business_name || pkg.provider?.name || 'Unknown Provider',
        provider_id: pkg.provider?.id,
        verification_status: pkg.verification_status || pkg.status || 'pending',
        submittedAt: pkg.created_at,
        price: pkg.price || pkg.base_price || 0,
        duration: `${pkg.duration_days || pkg.duration || 0} days`,
        category: pkg.category?.name || pkg.package_type || 'Travel Package',
        images: pkg.images || [],
        location: pkg.destination || pkg.departure_city || 'Not specified',
        max_travelers: pkg.max_travelers || pkg.capacity,
        min_travelers: pkg.min_travelers,
        features: pkg.features || [],
        inclusions: pkg.inclusions || [],
        rating: pkg.rating || pkg.average_rating || 0,
        totalBookings: pkg.total_bookings || pkg.booking_count || 0,
        title: pkg.title || pkg.name || pkg.package_name || 'Unnamed Package'
      }));

      // Combine all data
      const combinedData = [...transformedServices, ...transformedPackages];

      // Filter to show only published items by default
      const publishedItems = combinedData.filter(item => {
        const status = item.verification_status || item.status;
        return status === 'published' || status === 'verified' || status === 'active';
      });

      setItems(combinedData);
      setFilteredItems(publishedItems);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to fetch data. Please try again.');
      setItems([]);
      setFilteredItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter items based on search and filters
  useEffect(() => {
    let filtered = items;

    // Filter by status first
    if (statusFilter !== 'all') {
      filtered = filtered.filter(item => {
        const status = item.verification_status || item.status;
        if (statusFilter === 'published') {
          return status === 'published' || status === 'verified' || status === 'active';
        }
        return status === statusFilter;
      });
    }

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        (item.title?.toLowerCase().includes(searchLower)) ||
        (item.name?.toLowerCase().includes(searchLower)) ||
        (item.provider_name?.toLowerCase().includes(searchLower)) ||
        (item.description?.toLowerCase().includes(searchLower))
      );
    }

    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(item => item.type === typeFilter);
    }

    setFilteredItems(filtered);
  }, [searchTerm, statusFilter, typeFilter, items]);

  // Handle view details
  const handleViewDetails = async (itemId) => {
    const item = items.find(item => item.id === itemId);
    if (!item) return;

    // If it's a service, fetch detailed service data
    if (item.type === 'service') {
      try {
        const response = await apiClient.get(`services-pack/services/get-service-by-id/?id=${itemId}`);
        setSelectedItem(response.data);
      } catch (error) {
        console.error('Error fetching service details:', error);
        setSelectedItem(item);
      }
    } else {
      // For packages, try to fetch detailed data or use cached
      try {
        const response = await apiClient.get(`packages-pack/packages/get-package-by-id/?id=${itemId}`);
        setSelectedItem(response.data);
      } catch (error) {
        console.error('Error fetching package details:', error);
        setSelectedItem(item);
      }
    }

    setActionType('view');
    setShowModal(true);
  };

  const handleItemAction = async (itemId, action) => {
    const item = items.find(item => item.id === itemId);
    if (!item) return;

    if (action === 'view') {
      handleViewDetails(itemId);
      return;
    }

    setSelectedItem(item);
    setActionType(action);
    setShowModal(true);
  };

  const confirmAction = async () => {
    if (!selectedItem || actionType === 'view') return;

    try {
      const endpoint = selectedItem.type === 'service'
        ? `/services-pack/services/${selectedItem.id}/`
        : `/packages-pack/packages/${selectedItem.id}/`;

      const newStatus = actionType === 'approve' ? 'published' : 'rejected';
      const updateData = {
        verification_status: newStatus,
        status: newStatus,
        ...(actionType === 'reject' && { rejection_reason: rejectionReason })
      };

      await apiClient.patch(endpoint, updateData);

      // Update local state
      const updatedItems = items.map(item => {
        if (item.id === selectedItem.id) {
          return {
            ...item,
            verification_status: newStatus,
            status: newStatus,
            ...(actionType === 'reject' && { rejection_reason: rejectionReason })
          };
        }
        return item;
      });

      setItems(updatedItems);
      setShowModal(false);
      setRejectionReason('');
      showAlertModal({
        title: 'Success',
        message: `${selectedItem.item_type} ${actionType === 'approve' ? 'approved' : 'rejected'} successfully!`,
        type: 'success'
      });

    } catch (error) {
      showAlertModal({
        title: 'Error',
        message: 'An error occurred while processing the request.',
        type: 'error'
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'published':
      case 'verified':
      case 'active': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return <Clock className="w-3 h-3 sm:w-4 sm:h-4" />;
      case 'published':
      case 'verified':
      case 'active': return <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />;
      case 'rejected': return <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4" />;
      default: return <Package className="w-3 h-3 sm:w-4 sm:h-4" />;
    }
  };

  const getImageUrl = (item) => {
    if (item.images && item.images.length > 0) {
      const firstImage = item.images[0];
      if (typeof firstImage === 'string') return firstImage;
      if (firstImage?.image) return firstImage.image;
      if (firstImage?.url) return firstImage.url;
    }
    return "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400";
  };

  const stats = {
    total: items.length,
    published: items.filter(item => {
      const status = item.verification_status || item.status;
      return status === 'published' || status === 'verified' || status === 'active';
    }).length,
    pending: items.filter(item => {
      const status = item.verification_status || item.status;
      return status === 'pending';
    }).length,
    rejected: items.filter(item => {
      const status = item.verification_status || item.status;
      return status === 'rejected';
    }).length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-green-600 mx-auto"></div>
          <span className="mt-2 sm:mt-4 text-sm sm:text-base text-gray-600">Loading packages and services...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] px-4">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 sm:w-12 sm:h-12 text-red-500 mx-auto mb-2 sm:mb-4" />
          <p className="text-red-600 mb-2 sm:mb-4 text-sm sm:text-base">{error}</p>
          <button
            onClick={fetchData}
            className="px-3 py-2 sm:px-4 sm:py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm sm:text-base"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 lg:p-6 max-w-full min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-6 lg:mb-8 text-center">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
            Package & Service Management
          </h1>
          <p className="text-xs sm:text-sm lg:text-base text-gray-600">
            Manage published packages and services from providers
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 lg:gap-6 mb-4 sm:mb-6 lg:mb-8">
          <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Total Items</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Package className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Published</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600">{stats.published}</p>
              </div>
              <CheckCircle className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-green-500" />
            </div>
          </div>
          <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Pending</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-yellow-500" />
            </div>
          </div>
          <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Rejected</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <AlertCircle className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-red-500" />
            </div>
          </div>
        </div>

        {/* Search Bar - Always visible on mobile */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search packages, services, or providers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-3 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
            />
          </div>
        </div>

        {/* Mobile Filter Toggle */}
        <div className="md:hidden mb-4">
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="flex items-center justify-center w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
            <span className="ml-auto text-xs">
              {showMobileFilters ? '−' : '+'}
            </span>
          </button>
        </div>

        {/* Filters */}
        <div className={`bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm border mb-4 sm:mb-6 transition-all duration-200 ${
          showMobileFilters ? 'block' : 'hidden md:block'
        }`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 sm:px-4 py-2 sm:py-2 border border-gray-300 rounded-lg focus:ring-2 text-black focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
            >
              <option value="published">Published Only</option>
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 sm:px-4 py-2 sm:py-2 border border-gray-300 rounded-lg focus:ring-2 text-black focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
            >
              <option value="all">All Types</option>
              <option value="package">Packages</option>
              <option value="service">Services</option>
            </select>
          </div>
        </div>

        {/* Items List */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          {filteredItems.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <Package className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-3 sm:mb-4" />
              <p className="text-gray-500 text-base sm:text-lg">No items found</p>
              <p className="text-gray-400 text-sm sm:text-base">Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Provider</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bookings</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredItems.map((item) => (
                      <tr key={`${item.type}-${item.id}`} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-12 w-12">
                              <img
                                className="h-12 w-12 rounded-lg object-cover"
                                src={getImageUrl(item)}
                                alt={item.title}
                                onError={(e) => {
                                  e.target.src = "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400";
                                }}
                              />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{item.title}</div>
                              <div className="text-sm text-gray-500">
                                {item.item_type} • {item.category}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{item.provider_name}</div>
                          <div className="text-sm text-gray-500">ID: {item.provider_id}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.verification_status || item.status)}`}>
                            {getStatusIcon(item.verification_status || item.status)}
                            <span className="ml-1 capitalize">{item.verification_status || item.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ₹{item.price ? item.price.toLocaleString() : '0'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.totalBookings || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleItemAction(item.id, 'view')}
                              className="text-blue-600 hover:text-blue-900"
                              title="View Details"
                            >
                              <Eye className="w-5 h-5" />
                            </button>
                            {(item.verification_status === 'pending' || item.status === 'pending') && (
                              <>
                                <button
                                  onClick={() => handleItemAction(item.id, 'approve')}
                                  className="text-green-600 hover:text-green-900"
                                  title="Approve"
                                >
                                  <Check className="w-5 h-5" />
                                </button>
                                <button
                                  onClick={() => handleItemAction(item.id, 'reject')}
                                  className="text-red-600 hover:text-red-900"
                                  title="Reject"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="lg:hidden">
                {filteredItems.map((item) => (
                  <div key={`${item.type}-${item.id}`} className="border-b border-gray-200 p-4">
                    <div className="flex space-x-3">
                      <div className="flex-shrink-0">
                        <img
                          className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg object-cover"
                          src={getImageUrl(item)}
                          alt={item.title}
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400";
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-sm sm:text-base font-medium text-gray-900 truncate">
                              {item.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-500">
                              {item.item_type} • {item.category}
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600 mt-1">
                              Provider: {item.provider_name}
                            </p>
                          </div>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.verification_status || item.status)}`}>
                            {getStatusIcon(item.verification_status || item.status)}
                            <span className="ml-1 capitalize">{item.verification_status || item.status}</span>
                          </span>
                        </div>
                        
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex space-x-4">
                            <span className="text-sm font-medium text-gray-900">
                              ₹{item.price ? item.price.toLocaleString() : '0'}
                            </span>
                            <span className="text-sm text-gray-500">
                              {item.totalBookings || 0} bookings
                            </span>
                          </div>
                          
                          <div className="flex space-x-1 sm:space-x-2">
                            <button
                              onClick={() => handleItemAction(item.id, 'view')}
                              className="p-1.5 sm:p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                            {(item.verification_status === 'pending' || item.status === 'pending') && (
                              <>
                                <button
                                  onClick={() => handleItemAction(item.id, 'approve')}
                                  className="p-1.5 sm:p-2 text-green-600 hover:text-green-900 hover:bg-green-50 rounded"
                                  title="Approve"
                                >
                                  <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                                </button>
                                <button
                                  onClick={() => handleItemAction(item.id, 'reject')}
                                  className="p-1.5 sm:p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded"
                                  title="Reject"
                                >
                                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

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

        {/* Action Modal */}
        {showModal && selectedItem && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  {actionType === 'approve' ? `Approve ${selectedItem.item_type}` :
                    actionType === 'reject' ? `Reject ${selectedItem.item_type}` : `${selectedItem.item_type} Details`}
                </h3>
              </div>

              {/* Modal Content */}
              <div className="px-4 sm:px-6 py-4">
                {actionType === 'view' ? (
                  <div className="space-y-4 sm:space-y-6">
                    {/* Item Image */}
                    {selectedItem.images && selectedItem.images.length > 0 && (
                      <div className="w-full">
                        <img
                          className="w-full h-48 sm:h-64 object-cover rounded-lg"
                          src={getImageUrl(selectedItem)}
                          alt={selectedItem.title}
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400";
                          }}
                        />
                      </div>
                    )}

                    {/* Basic Information */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700">Title</p>
                        <p className="text-sm sm:text-base text-gray-900 mt-1">{selectedItem.title}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700">Provider</p>
                        <p className="text-sm sm:text-base text-gray-900 mt-1">{selectedItem.provider_name}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700">Price</p>
                        <p className="text-sm sm:text-base text-gray-900 mt-1">₹{selectedItem.price?.toLocaleString() || '0'}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700">Duration</p>
                        <p className="text-sm sm:text-base text-gray-900 mt-1">{selectedItem.duration}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700">Location</p>
                        <p className="text-sm sm:text-base text-gray-900 mt-1">{selectedItem.location}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700">Category</p>
                        <p className="text-sm sm:text-base text-gray-900 mt-1">
                          {selectedItem.category?.name || selectedItem.category}
                        </p>
                      </div>
                      {selectedItem.max_travelers && (
                        <div>
                          <p className="text-xs sm:text-sm font-medium text-gray-700">Max Travelers</p>
                          <p className="text-sm sm:text-base text-gray-900 mt-1">{selectedItem.max_travelers}</p>
                        </div>
                      )}
                      {selectedItem.max_capacity && (
                        <div>
                          <p className="text-xs sm:text-sm font-medium text-gray-700">Max Capacity</p>
                          <p className="text-sm sm:text-base text-gray-900 mt-1">{selectedItem.max_capacity}</p>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    {selectedItem.description && (
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700 mb-2">Description</p>
                        <p className="text-sm sm:text-base text-gray-900 leading-relaxed">{selectedItem.description}</p>
                      </div>
                    )}

                    {/* Inclusions */}
                    {selectedItem.inclusions && selectedItem.inclusions.length > 0 && (
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700 mb-2">Inclusions</p>
                        <ul className="text-sm sm:text-base text-gray-900 list-disc list-inside space-y-1">
                          {selectedItem.inclusions.map((inclusion, index) => (
                            <li key={index} className="leading-relaxed">{inclusion}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Exclusions */}
                    {selectedItem.exclusions && selectedItem.exclusions.length > 0 && (
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700 mb-2">Exclusions</p>
                        <ul className="text-sm sm:text-base text-gray-900 list-disc list-inside space-y-1">
                          {selectedItem.exclusions.map((exclusion, index) => (
                            <li key={index} className="leading-relaxed">{exclusion}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Features */}
                    {selectedItem.features && selectedItem.features.length > 0 && (
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700 mb-2">Features</p>
                        <ul className="text-sm sm:text-base text-gray-900 list-disc list-inside space-y-1">
                          {selectedItem.features.map((feature, index) => (
                            <li key={index} className="leading-relaxed">{feature}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                      <div className="text-center">
                        <p className="text-lg sm:text-xl font-semibold text-gray-900">
                          {selectedItem.rating || 0}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-500">Rating</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg sm:text-xl font-semibold text-gray-900">
                          {selectedItem.totalBookings || 0}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-500">Total Bookings</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <img
                        className="h-12 w-12 sm:h-16 sm:w-16 rounded-lg object-cover"
                        src={getImageUrl(selectedItem)}
                        alt={selectedItem.title}
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400";
                        }}
                      />
                      <div>
                        <p className="text-sm sm:text-base font-medium text-gray-900">{selectedItem.title}</p>
                        <p className="text-xs sm:text-sm text-gray-600">
                          Provider: {selectedItem.provider_name}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-600">
                          Price: ₹{selectedItem.price?.toLocaleString() || '0'}
                        </p>
                      </div>
                    </div>

                    {actionType === 'reject' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Rejection Reason *
                        </label>
                        <textarea
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black text-sm sm:text-base"
                          rows="4"
                          placeholder="Please provide a reason for rejection..."
                          required
                        />
                      </div>
                    )}

                    {actionType === 'approve' && (
                      <div className="bg-green-50 border border-green-200 rounded-md p-3 sm:p-4">
                        <p className="text-sm sm:text-base text-green-800">
                          Are you sure you want to approve this {selectedItem.item_type.toLowerCase()}? 
                          It will be published and visible to all users.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-4 sm:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setRejectionReason('');
                  }}
                  className="w-full sm:w-auto px-4 py-2 text-gray-600 hover:text-gray-800 text-sm sm:text-base border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  {actionType === 'view' ? 'Close' : 'Cancel'}
                </button>
                {actionType !== 'view' && (
                  <button
                    onClick={confirmAction}
                    disabled={actionType === 'reject' && !rejectionReason.trim()}
                    className={`w-full sm:w-auto px-4 py-2 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base ${
                      actionType === 'approve'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {actionType === 'approve' ? 'Approve' : 'Reject'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPackageManagement;