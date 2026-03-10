import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Check, X, Calendar, FileText, User, Building, AlertCircle, CheckCircle, Clock, Download, Upload, Package, Star, MapPin, Phone, Mail, Globe, CreditCard, FileCheck, Truck, Image, Users, Tag, Zap, Video, Film } from 'lucide-react';
import apiClient from '../services/apiClient';
import AlertModal from '../services/AlertModal';

const ServicePackageVerification = ({ userData }) => {
  const [activeTab, setActiveTab] = useState('services');
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [filteredPackages, setFilteredPackages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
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

  // Fetch services and packages from API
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
        // Continue without packages if endpoint doesn't exist
      }

      // Transform services data
      const transformedServices = servicesData.map(service => ({
        ...service,
        type: 'service',
        service_type: service.service_type || 'Service',
        provider_name: service.provider?.business_name || service.provider?.company_name || service.provider?.name || 'Unknown Provider',
        provider_id: service.provider?.id,
        verification_status: service.status || service.verification_status || 'pending',
        submittedAt: service.created_at,
        price: service.price || service.base_price || 0,
        duration: service.duration || 'Variable',
        category: service.category?.name || service.service_type_display || 'General',
        images: service.images || [],
        location: service.city || service.location || service.service_area || 'Not specified',
        max_capacity: service.max_capacity || service.capacity || service.seat_availability,
        features: service.features || [],
        inclusions: service.inclusions || [],
        exclusions: service.exclusions || []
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
        inclusions: pkg.inclusions || []
      }));

      setServices(transformedServices);
      setPackages(transformedPackages);
      setFilteredServices(transformedServices);
      setFilteredPackages(transformedPackages);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to fetch data. Please try again.');
      setServices([]);
      setPackages([]);
      setFilteredServices([]);
      setFilteredPackages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter items based on search and filters
  useEffect(() => {
    // Filter services
    let filteredSvcs = services;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filteredSvcs = filteredSvcs.filter(item =>
        (item.title?.toLowerCase().includes(searchLower)) ||
        (item.name?.toLowerCase().includes(searchLower)) ||
        (item.provider_name?.toLowerCase().includes(searchLower)) ||
        (item.description?.toLowerCase().includes(searchLower))
      );
    }
    if (statusFilter !== 'all') {
      filteredSvcs = filteredSvcs.filter(item => {
        const status = item.verification_status || item.status;
        return status === statusFilter;
      });
    }
    setFilteredServices(filteredSvcs);

    // Filter packages
    let filteredPkgs = packages;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filteredPkgs = filteredPkgs.filter(item =>
        (item.title?.toLowerCase().includes(searchLower)) ||
        (item.name?.toLowerCase().includes(searchLower)) ||
        (item.provider_name?.toLowerCase().includes(searchLower)) ||
        (item.description?.toLowerCase().includes(searchLower))
      );
    }
    if (statusFilter !== 'all') {
      filteredPkgs = filteredPkgs.filter(item => {
        const status = item.verification_status || item.status;
        return status === statusFilter;
      });
    }
    setFilteredPackages(filteredPkgs);
  }, [searchTerm, statusFilter, services, packages]);

  // Handle view details
  const handleViewDetails = async (itemId, itemType) => {
    const items = itemType === 'service' ? services : packages;
    const item = items.find(item => item.id === itemId);
    if (!item) return;

    // If it's a service, fetch detailed service data
    if (itemType === 'service') {
      try {
        const response = await apiClient.get(`services-pack/services/get-service-by-id/?id=${itemId}`);
        setSelectedItem(response.data);
      } catch (error) {
        console.error('Error fetching service details:', error);
        setSelectedItem(item); // Fallback to cached data
      }
    } else {
      // For packages, try to fetch detailed data or use cached
      try {
        const response = await apiClient.get(`packages-pack/package/packages/get-package-by-id/?id=${itemId}`);
        setSelectedItem(response.data);
      } catch (error) {
        console.error('Error fetching package details:', error);
        setSelectedItem(item); // Fallback to cached data
      }
    }

    setActionType('view');
    setShowModal(true);
  };

  // Handle approval/rejection actions
  const handleVerificationAction = (itemId, action, itemType) => {
    const items = itemType === 'service' ? services : packages;
    const item = items.find(item => item.id === itemId);
    setSelectedItem(item);
    setActionType(action);
    setVerificationNotes('');
    setShowModal(true);
  };

  // Submit approval/rejection
  const confirmAction = async () => {
    if (!selectedItem || !actionType) return;

    if ((actionType === 'reject' || actionType === 'approve') && !verificationNotes.trim()) {
      setError('Notes are required for this action');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      let payload;
      let endpoint;

      if (selectedItem.type === 'package') {
        // Package endpoints
        if (actionType === 'approve') {
          endpoint = `packages-pack/package/admin/packages/${selectedItem.id}/approve/`;
          payload = { notes: verificationNotes };
        } else if (actionType === 'reject') {
          endpoint = `packages-pack/package/admin/packages/${selectedItem.id}/reject/`;
          payload = { notes: verificationNotes };
        }
      } else {
        // Service endpoints - using the update_status action
        endpoint = `services-pack/services/${selectedItem.id}/update_status/`;

        if (actionType === 'approve') {
          payload = {
            status: 'published',
            verification_status: 'verified',
            notes: verificationNotes
          };
        } else if (actionType === 'reject') {
          payload = {
            status: 'rejected',
            verification_status: 'rejected',
            rejection_reason: verificationNotes,
            notes: verificationNotes
          };
        }
      }

      if (endpoint && payload) {
        await apiClient.post(endpoint, payload);

        // Update local state
        const newStatus = actionType === 'approve' ?
          (selectedItem.type === 'service' ? 'published' : 'approved') :
          'rejected';

        const updateItems = (items) => items.map(item => {
          if (item.id === selectedItem.id) {
            return {
              ...item,
              verification_status: actionType === 'approve' ? 'verified' : 'rejected',
              status: newStatus,
              ...(actionType === 'approve' && {
                verifiedAt: new Date().toISOString(),
                verifiedBy: userData?.name || 'Admin User',
                verification_notes: verificationNotes
              }),
              ...(actionType === 'reject' && {
                rejectedAt: new Date().toISOString(),
                rejectedBy: userData?.name || 'Admin User',
                rejectionReason: verificationNotes,
                rejection_reason: verificationNotes
              })
            };
          }
          return item;
        });

        if (selectedItem.type === 'service') {
          setServices(updateItems);
        } else {
          setPackages(updateItems);
        }

        setShowModal(false);
        setVerificationNotes('');

        // Success feedback
        setError(''); // Clear any previous errors
        showAlertModal({
          title: 'Success',
          message: `${selectedItem.service_type} ${actionType}d successfully!`,
          type: 'success'
        });

      }
    } catch (error) {
      console.error('Error updating verification status:', error);

      let errorMessage = 'Error updating verification status. Please try again.';

      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      }

      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Utility functions
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800';
      case 'verified':
      case 'approved':
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'rejected':
      case 'declined':
        return 'bg-red-100 text-red-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
      case 'under_review':
        return <Clock className="w-4 h-4" />;
      case 'verified':
      case 'approved':
      case 'published':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
      case 'declined':
        return <AlertCircle className="w-4 h-4" />;
      case 'draft':
        return <FileText className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const formatCurrency = (amount) => {
    if (!amount || isNaN(amount)) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const getStats = (items) => ({
    total: items.length,
    pending: items.filter(item => ['pending', 'under_review'].includes((item.verification_status || item.status)?.toLowerCase())).length,
    verified: items.filter(item => ['verified', 'approved', 'published'].includes((item.verification_status || item.status)?.toLowerCase())).length,
    rejected: items.filter(item => ['rejected', 'declined'].includes((item.verification_status || item.status)?.toLowerCase())).length
  });

  const renderItemCard = (item) => (
    <div key={`${item.type}-${item.id}`} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
      <div className="p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left side - Image and basic info */}
          <div className="lg:w-1/3">
            <div className="relative h-48 lg:h-full min-h-[200px] rounded-xl overflow-hidden bg-gray-100">
              {item.featured_image_url ? (
                <img
                  src={item.featured_image_url}
                  alt={item.title || item.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className="w-full h-full flex items-center justify-center" style={item.images && item.images.length > 0 ? { display: 'none' } : {}}>
                {item.type === 'package' ? (
                  <Package className="w-16 h-16 text-gray-400" />
                ) : (
                  <Zap className="w-16 h-16 text-gray-400" />
                )}
              </div>
              <div className="absolute top-3 left-3">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${item.type === 'package' ? 'bg-blue-100 text-blue-800' : 'bg-indigo-100 text-indigo-800'}`}>
                  {item.type === 'package' ? <Package className="w-3 h-3 mr-1" /> : <Zap className="w-3 h-3 mr-1" />}
                  {item.service_type}
                </span>
              </div>
              <div className="absolute top-3 right-3">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.verification_status || item.status)}`}>
                  {getStatusIcon(item.verification_status || item.status)}
                  <span className="ml-1 capitalize">{item.verification_status || item.status}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right side - Details */}
          <div className="lg:w-2/3 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-black mb-2">
                  {item.title || item.name}
                </h3>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Building className="w-4 h-4" />
                    <span>{item.provider_name}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(item.submittedAt)}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(item.price)}
                </p>
                <p className="text-sm text-gray-600">{item.duration}</p>
              </div>
            </div>

            <p className="text-gray-700 line-clamp-2">
              {item.description || item.short_description}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {item.category && (
                <div>
                  <p className="text-xs text-gray-500 font-medium">Category</p>
                  <p className="text-sm font-semibold text-black">{item.category}</p>
                </div>
              )}
              {item.location && (
                <div>
                  <p className="text-xs text-gray-500 font-medium">Location</p>
                  <p className="text-sm font-semibold text-black">{item.location}</p>
                </div>
              )}
              {(item.max_travelers || item.max_capacity) && (
                <div>
                  <p className="text-xs text-gray-500 font-medium">Max Capacity</p>
                  <p className="text-sm font-semibold text-black">{item.max_travelers || item.max_capacity}</p>
                </div>
              )}
              {item.min_travelers && (
                <div>
                  <p className="text-xs text-gray-500 font-medium">Min Required</p>
                  <p className="text-sm font-semibold text-black">{item.min_travelers}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
              <button
                onClick={() => handleViewDetails(item.id, item.type)}
                className="flex items-center justify-center px-6 py-2 bg-gray-100 text-black rounded-lg hover:bg-gray-200 transition-all duration-200"
              >
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </button>
              {['pending', 'under_review'].includes((item.verification_status || item.status)?.toLowerCase()) && (
                <>
                  <button
                    onClick={() => handleVerificationAction(item.id, 'approve', item.type)}
                    className="flex items-center justify-center px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-200"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleVerificationAction(item.id, 'reject', item.type)}
                    className="flex items-center justify-center px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-200"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const currentItems = activeTab === 'services' ? filteredServices : filteredPackages;
  const currentStats = getStats(activeTab === 'services' ? services : packages);

  return (
    <div className="p-4 md:p-6 bg-gradient-to-br from-purple-50 via-white to-pink-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-purple-100 rounded-full">
              <FileCheck className="w-8 h-8 text-purple-600" />
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-black mb-2">
            Admin Verification Center
          </h1>
          <p className="text-gray-600 text-lg">
            Review and verify service provider submissions
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('services')}
              className={`flex-1 flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${activeTab === 'services'
                ? 'bg-white text-purple-600 shadow-md'
                : 'text-gray-600 hover:text-gray-800'
                }`}
            >
              <Zap className="w-5 h-5 mr-2" />
              Services ({services.length})
            </button>
            <button
              onClick={() => setActiveTab('packages')}
              className={`flex-1 flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${activeTab === 'packages'
                ? 'bg-white text-purple-600 shadow-md'
                : 'text-gray-600 hover:text-gray-800'
                }`}
            >
              <Package className="w-5 h-5 mr-2" />
              Packages ({packages.length})
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">
                  Total {activeTab === 'services' ? 'Services' : 'Packages'}
                </p>
                <p className="text-2xl md:text-3xl font-bold text-black">{currentStats.total}</p>
              </div>
              {activeTab === 'services' ? (
                <Zap className="w-8 h-8 md:w-10 md:h-10 text-indigo-500" />
              ) : (
                <Package className="w-8 h-8 md:w-10 md:h-10 text-blue-500" />
              )}
            </div>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Pending</p>
                <p className="text-2xl md:text-3xl font-bold text-yellow-600">{currentStats.pending}</p>
              </div>
              <Clock className="w-8 h-8 md:w-10 md:h-10 text-yellow-500" />
            </div>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Verified</p>
                <p className="text-2xl md:text-3xl font-bold text-green-600">{currentStats.verified}</p>
              </div>
              <CheckCircle className="w-8 h-8 md:w-10 md:h-10 text-green-500" />
            </div>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Rejected</p>
                <p className="text-2xl md:text-3xl font-bold text-red-600">{currentStats.rejected}</p>
              </div>
              <AlertCircle className="w-8 h-8 md:w-10 md:h-10 text-red-500" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 text-black rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl text-black focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="verified">Verified</option>
              <option value="approved">Approved</option>
              <option value="published">Published</option>
              <option value="rejected">Rejected</option>
              <option value="declined">Declined</option>
            </select>
          </div>
        </div>

        {/* Items Grid */}
        <div className="space-y-6 mb-8">
          {currentItems.map(renderItemCard)}
        </div>

        {/* Empty State */}
        {currentItems.length === 0 && !loading && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center">
            {activeTab === 'services' ? (
              <Zap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            ) : (
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            )}
            <h3 className="text-xl font-medium text-black mb-2">
              No {activeTab} found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search criteria or check back later
            </p>
          </div>
        )}

        {/* Verification Modal */}
        {showModal && selectedItem && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-black">
                    {actionType === 'approve' ? `Approve ${selectedItem.service_type}` :
                      actionType === 'reject' ? `Reject ${selectedItem.service_type}` :
                        `${selectedItem.service_type} Details`}
                  </h3>
                  <button
                    onClick={() => { setShowModal(false); setError(''); }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-all duration-200"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                {actionType === 'view' ? (
                  // View Details Content
                  <div className="space-y-8">
                    {/* Basic Information */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Left Column - Images and Basic Info */}
                      <div className="space-y-6">
                        {/* Image Gallery */}
                        {selectedItem.images && selectedItem.images.length > 0 && (
                          <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-black">Images</h4>
                            <div className="grid grid-cols-2 gap-4">
                              {selectedItem.images.slice(0, 4).map((image, index) => (
                                <div key={index} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                                  <img
                                    src={typeof image === 'object' ? (image.image || image.url) : image}
                                    alt={`${selectedItem.title || selectedItem.name} - Image ${index + 1}`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      e.target.nextSibling.style.display = 'flex';
                                    }}
                                  />
                                  <div className="w-full h-full flex items-center justify-center" style={{ display: 'none' }}>
                                    <Image className="w-8 h-8 text-gray-400" />
                                  </div>
                                </div>
                              ))}
                            </div>
                            {selectedItem.images.length > 4 && (
                              <p className="text-sm text-gray-600">
                                +{selectedItem.images.length - 4} more images
                              </p>
                            )}
                          </div>
                        )}

                        {/* Provider's Own Images */}
                        {selectedItem.provider_images && selectedItem.provider_images.length > 0 && (
                          <div className="space-y-4 pt-4 border-t border-gray-100">
                            <h4 className="text-lg font-semibold text-black flex items-center">
                              <Image className="w-5 h-5 mr-2 text-purple-600" />
                              Provider's Personal Images
                            </h4>
                            <div className="grid grid-cols-2 gap-4">
                              {selectedItem.provider_images.map((img, index) => (
                                <div key={index} className="aspect-square rounded-xl overflow-hidden bg-gray-100 shadow-sm border border-gray-200">
                                  <img
                                    src={img.image}
                                    alt={`Provider Image ${index + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Provider's Video */}
                        {selectedItem.video && (
                          <div className="space-y-4 pt-4 border-t border-gray-100">
                            <h4 className="text-lg font-semibold text-black flex items-center">
                              <Film className="w-5 h-5 mr-2 text-purple-600" />
                              Provider's Personal Video
                            </h4>
                            <div className="rounded-xl overflow-hidden bg-black aspect-video shadow-lg border border-gray-200">
                              <video
                                controls
                                className="w-full h-full"
                                poster={selectedItem.featured_image_url || (selectedItem.images?.[0]?.image)}
                              >
                                <source src={selectedItem.video} type="video/mp4" />
                                Your browser does not support the video tag.
                              </video>
                            </div>
                          </div>
                        )}

                        {/* Provider Information */}
                        <div className="bg-gray-50 p-6 rounded-xl">
                          <h4 className="text-lg font-semibold text-black mb-4 flex items-center">
                            <Building className="w-5 h-5 mr-2" />
                            Provider Information
                          </h4>
                          <div className="space-y-3">
                            <div>
                              <p className="text-sm text-gray-600">Provider Name</p>
                              <p className="font-semibold text-black">{selectedItem.provider_name}</p>
                            </div>
                            {selectedItem.provider?.email && (
                              <div>
                                <p className="text-sm text-gray-600">Email</p>
                                <p className="font-semibold text-black">{selectedItem.provider.email}</p>
                              </div>
                            )}
                            {selectedItem.provider?.phone && (
                              <div>
                                <p className="text-sm text-gray-600">Phone</p>
                                <p className="font-semibold text-black">{selectedItem.provider.phone}</p>
                              </div>
                            )}
                            {selectedItem.provider?.website && (
                              <div>
                                <p className="text-sm text-gray-600">Website</p>
                                <a
                                  href={selectedItem.provider.website}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold text-blue-600 hover:text-blue-800"
                                >
                                  {selectedItem.provider.website}
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Column - Details */}
                      <div className="space-y-6">
                        <div>
                          <h4 className="text-2xl font-bold text-black mb-2">
                            {selectedItem.title || selectedItem.name}
                          </h4>
                          <div className="flex items-center space-x-4 mb-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedItem.verification_status || selectedItem.status)}`}>
                              {getStatusIcon(selectedItem.verification_status || selectedItem.status)}
                              <span className="ml-1 capitalize">{selectedItem.verification_status || selectedItem.status}</span>
                            </span>
                            <span className="text-sm text-gray-600">
                              Submitted: {formatDate(selectedItem.submittedAt)}
                            </span>
                          </div>
                        </div>

                        {/* Pricing and Duration */}
                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <p className="text-sm text-gray-600 mb-1">Price</p>
                            <p className="text-3xl font-bold text-green-600">
                              {formatCurrency(selectedItem.price)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 mb-1">Duration</p>
                            <p className="text-xl font-semibold text-black">{selectedItem.duration}</p>
                          </div>
                        </div>

                        {/* Key Details */}
                        <div className="grid grid-cols-2 gap-6">
                          {selectedItem.category && (
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Category</p>
                              <p className="font-semibold text-black">{selectedItem.category.name}</p>
                            </div>
                          )}
                          {selectedItem.location && (
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Location</p>
                              <p className="font-semibold text-black">{selectedItem.location}</p>
                            </div>
                          )}
                          {(selectedItem.max_travelers || selectedItem.max_capacity) && (
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Max Capacity</p>
                              <p className="font-semibold text-black">{selectedItem.max_travelers || selectedItem.max_capacity}</p>
                            </div>
                          )}
                          {selectedItem.min_travelers && (
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Min Required</p>
                              <p className="font-semibold text-black">{selectedItem.min_travelers}</p>
                            </div>
                          )}
                        </div>

                        {/* Description */}
                        {(selectedItem.description || selectedItem.short_description) && (
                          <div>
                            <h5 className="text-lg font-semibold text-black mb-2">Description</h5>
                            <p className="text-gray-700 leading-relaxed">
                              {selectedItem.description || selectedItem.short_description}
                            </p>
                          </div>
                        )}

                        {/* Features */}
                        {selectedItem.features && selectedItem.features.length > 0 && (
                          <div>
                            <h5 className="text-lg font-semibold text-black mb-3">Features</h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {selectedItem.features.map((feature, index) => (
                                <div key={index} className="flex items-center space-x-2">
                                  <Star className="w-4 h-4 text-yellow-500" />
                                  <span className="text-sm text-gray-700">{feature.title || feature.name || JSON.stringify(feature)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Inclusions */}
                        {selectedItem.inclusions && selectedItem.inclusions.length > 0 && (
                          <div>
                            <h5 className="text-lg font-semibold text-black mb-3">Inclusions</h5>
                            <div className="space-y-2">
                              {selectedItem.inclusions.map((inclusion, index) => (
                                <div key={index} className="flex items-start space-x-2">
                                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-sm text-gray-700">{inclusion.title || inclusion.name || JSON.stringify(inclusion)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Exclusions */}
                        {selectedItem.exclusions && selectedItem.exclusions.length > 0 && (
                          <div>
                            <h5 className="text-lg font-semibold text-black mb-3">Exclusions</h5>
                            <div className="space-y-2">
                              {selectedItem.exclusions.map((exclusion, index) => (
                                <div key={index} className="flex items-start space-x-2">
                                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-sm text-gray-700">
                                    {exclusion.title || exclusion.name || JSON.stringify(exclusion)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Previous Verification Notes */}
                    {(selectedItem.verification_notes || selectedItem.rejection_reason) && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                        <h5 className="text-lg font-semibold text-black mb-2">Previous Notes</h5>
                        <p className="text-gray-700">
                          {selectedItem.verification_notes || selectedItem.rejection_reason}
                        </p>
                        {selectedItem.verifiedBy && (
                          <p className="text-sm text-gray-600 mt-2">
                            By: {selectedItem.verifiedBy} on {formatDate(selectedItem.verifiedAt)}
                          </p>
                        )}
                        {selectedItem.rejectedBy && (
                          <p className="text-sm text-gray-600 mt-2">
                            By: {selectedItem.rejectedBy} on {formatDate(selectedItem.rejectedAt)}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  // Approval/Rejection Form
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${actionType === 'approve' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                        {actionType === 'approve' ? (
                          <Check className="w-8 h-8 text-green-600" />
                        ) : (
                          <X className="w-8 h-8 text-red-600" />
                        )}
                      </div>
                      <h4 className="text-xl font-semibold text-black mb-2">
                        {actionType === 'approve' ? 'Approve' : 'Reject'} {selectedItem.service_type}
                      </h4>
                      <p className="text-gray-600">
                        {selectedItem.title || selectedItem.name}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-black mb-2">
                        {actionType === 'approve' ? 'Verification Notes' : 'Rejection Reason'} *
                      </label>
                      <textarea
                        value={verificationNotes}
                        onChange={(e) => setVerificationNotes(e.target.value)}
                        placeholder={actionType === 'approve'
                          ? 'Add any notes about the approval...'
                          : 'Please provide a reason for rejection...'
                        }
                        rows={4}
                        className="w-full p-4 border border-gray-300 rounded-xl text-black focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                        required
                      />
                    </div>

                    {error && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                        <div className="flex items-center">
                          <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                          <p className="text-red-700">{error}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-4 pt-6 border-t border-gray-200">
                      <button
                        onClick={() => { setShowModal(false); setError(''); }}
                        className="flex-1 px-6 py-3 bg-gray-100 text-black rounded-xl hover:bg-gray-200 transition-all duration-200 font-medium"
                        disabled={submitting}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={confirmAction}
                        disabled={submitting || !verificationNotes.trim()}
                        className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${actionType === 'approve'
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-red-500 text-white hover:bg-red-600'
                          }`}
                      >
                        {submitting ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Processing...
                          </div>
                        ) : (
                          `Confirm ${actionType === 'approve' ? 'Approval' : 'Rejection'}`
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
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
    </div>
  );
};

export default ServicePackageVerification;