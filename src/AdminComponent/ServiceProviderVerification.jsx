import React, { useState, useEffect } from 'react';
import {
  Search, Filter, Eye, Check, X, Calendar, FileText, User, Building,
  AlertCircle, CheckCircle, Clock, Download, Upload, Star, MapPin,
  Phone, Mail, Globe, CreditCard, FileCheck, RefreshCw, ChevronDown,
  Edit, Trash2, ExternalLink, Shield, Award, TrendingUp
} from 'lucide-react';
import apiClient from '../services/apiClient';

const ServiceProviderVerification = ({ userData }) => {
  const [providers, setProviders] = useState([]);
  const [filteredProviders, setFilteredProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [businessTypeFilter, setBusinessTypeFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch providers and stats
  useEffect(() => {
    fetchProviders();
    fetchStats();
  }, []);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: currentPage,
        page_size: itemsPerPage,
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== 'all' && { verification_status: statusFilter }),
        ...(priorityFilter !== 'all' && { priority: priorityFilter }),
        ...(businessTypeFilter !== 'all' && { business_type: businessTypeFilter }),
        ...(cityFilter !== 'all' && { business_city: cityFilter }),
      });

      const data = await apiClient.get(`authenticate/admin/service-providers/?${params}`);
      setProviders(data.data.results || []);
      setFilteredProviders(data.data.results || []);
      setTotalCount(data.data.count || 0);
    } catch (error) {
      console.error('Error fetching providers:', error);
      setError('Failed to load service providers. Please try again.');
      setProviders([]);
      setFilteredProviders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await apiClient.get('authenticate/admin/service-providers/stats/');
      const statsData = response.data;
      setStats(statsData);
      console.log('Stats Data:', statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setStats({
        overview: {
          total_providers: 0,
          active_providers: 0,
          inactive_providers: 0,
          recent_registrations: 0,
          average_rating: 0
        },
        verification_breakdown: [],
        business_type_breakdown: [],
        location_breakdown: [],
        top_performers: {
          top_rated: [],
          most_packages: []
        }
      });
    }
  };

  // Filter providers (for client-side filtering if needed)
  useEffect(() => {
    fetchProviders();
  }, [searchTerm, statusFilter, priorityFilter, businessTypeFilter, cityFilter, currentPage]);

  // Pagination calculations
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // Get unique cities for filter
  const uniqueCities = [...new Set(providers.map(p => p.business_city))].filter(Boolean);

  // Helper functions to get stats data
  const getVerifiedCount = () => {
    const verifiedStat = stats.verification_breakdown?.find(item => item.verification_status === 'verified');
    return verifiedStat?.count || 0;
  };

  const getPendingCount = () => {
    const pendingStat = stats.verification_breakdown?.find(item => item.verification_status === 'pending');
    return pendingStat?.count || 0;
  };

  const getRejectedCount = () => {
    const rejectedStat = stats.verification_breakdown?.find(item => item.verification_status === 'rejected');
    return rejectedStat?.count || 0;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'verified': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'verified': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <AlertCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Check if contact information is verified
  const isContactVerified = (provider) => {
    const requiredFields = [
      provider.government_id_type,
      provider.government_id_number,
      provider.business_city,
      provider.business_state,
      provider.business_email,
      provider.business_phone
    ];
    
    // All fields must be present (not null/undefined/empty string)
    return requiredFields.every(field => field && String(field).trim() !== '');
  };

  const handleAction = (provider, action) => {
    setSelectedProvider(provider);
    setActionType(action);
    setVerificationNotes(provider.verification_notes || '');
    setShowModal(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedProvider) return;

    if (actionType === 'reject' && !verificationNotes.trim()) {
      setError('Rejection reason is required');
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const data = {
        action: actionType === 'approve' ? 'approve' : 'reject',
        verification_notes: verificationNotes.trim(),
      };

      await apiClient.post(`authenticate/providers/${selectedProvider.id}/verify/`, data);

      // Refresh the providers list and stats
      await fetchProviders();
      await fetchStats();

      setShowModal(false);
      setVerificationNotes('');
      setSelectedProvider(null);
      setActionType('');

    } catch (error) {
      console.error('Error updating provider:', error);
      setError('Failed to update provider status. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const downloadDocument = async (documentUrl, fileName) => {
    try {
      const response = await fetch(documentUrl, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download document');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading document:', error);
      setError('Failed to download document. Please try again.');
    }
  };

  // Handle document viewing/opening in new tab
  const handleViewDocument = (documentUrl, documentName) => {
    if (!documentUrl) return;
    window.open(documentUrl, '_blank');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setBusinessTypeFilter('all');
    setCityFilter('all');
    setCurrentPage(1);
  };

  if (loading && providers.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading service providers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}


        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" />
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-auto text-red-500 hover:text-red-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Stats Dashboard */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 mb-8">
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium mb-1">Total</p>
                <p className="text-2xl md:text-3xl font-bold text-gray-900">
                  {stats.overview?.total_providers || 0}
                </p>
              </div>
              <Building className="w-8 h-8 md:w-10 md:h-10 text-indigo-500 group-hover:scale-110 transition-transform duration-200" />
            </div>
          </div>

          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium mb-1">Pending</p>
                <p className="text-2xl md:text-3xl font-bold text-yellow-600">
                  {getPendingCount()}
                </p>
              </div>
              <Clock className="w-8 h-8 md:w-10 md:h-10 text-yellow-500 group-hover:scale-110 transition-transform duration-200" />
            </div>
          </div>

          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium mb-1">Verified</p>
                <p className="text-2xl md:text-3xl font-bold text-green-600">
                  {getVerifiedCount()}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 md:w-10 md:h-10 text-green-500 group-hover:scale-110 transition-transform duration-200" />
            </div>
          </div>

          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium mb-1">Rejected</p>
                <p className="text-2xl md:text-3xl font-bold text-red-600">
                  {getRejectedCount()}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 md:w-10 md:h-10 text-red-500 group-hover:scale-110 transition-transform duration-200" />
            </div>
          </div>

          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium mb-1">Active</p>
                <p className="text-2xl md:text-3xl font-bold text-blue-600">
                  {stats.overview?.active_providers || 0}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 md:w-10 md:h-10 text-blue-500 group-hover:scale-110 transition-transform duration-200" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Filters & Search</h3>
            <div className="flex space-x-2">
              <button
                onClick={clearFilters}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
              >
                <Filter className="w-4 h-4" />
                <span>Clear</span>
              </button>
              <button
                onClick={fetchProviders}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors duration-200"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search providers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 text-gray-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">All Priority</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            <select
              value={businessTypeFilter}
              onChange={(e) => setBusinessTypeFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">All Business Types</option>
              <option value="umrah_packages">Umrah Packages</option>
              <option value="hajj_package">Hajj Package</option>
              <option value="agency">Travel Agency</option>
              <option value="transport">Transport</option>
              <option value="hotels">Hotels</option>
              <option value="visa">Visa Services</option>
              <option value="food">Food Services</option>
            </select>

            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">All Cities</option>
              {uniqueCities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Providers List - Simplified Main View */}
        <div className="space-y-6 mb-8">
          {filteredProviders.map((provider) => (
            <div key={provider.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6">
                {/* Header Row */}
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-4">
                  <div className="flex items-start space-x-4 mb-4 lg:mb-0">
                    <div className="flex-shrink-0 h-16 w-16 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                      <Building className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{provider.business_name || provider.user_full_name}</h3>
                      <p className="text-gray-600 mb-2">{provider.business_city}, {provider.business_state}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(provider.verification_status)}`}>
                          {getStatusIcon(provider.verification_status)}
                          <span className="ml-1 capitalize">{provider.verification_status}</span>
                        </span>
                        {/* Contact Information Verification Status */}
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${isContactVerified(provider)
                            ? 'bg-green-100 text-green-800 border-green-200'
                            : 'bg-red-100 text-red-800 border-red-200'
                          }`}>
                          {isContactVerified(provider) ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Contact Verified
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Contact Incomplete
                            </>
                          )}
                        </span>
                        {provider.priority && (
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(provider.priority)}`}>
                            {provider.priority?.toUpperCase()} PRIORITY
                          </span>
                        )}
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                          {provider.business_type}
                        </span>
                        {provider.is_featured && (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                            <Award className="w-3 h-3 mr-1" />
                            FEATURED
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
                    <button
                      onClick={() => handleAction(provider, 'view')}
                      className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all duration-200"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View Details</span>
                    </button>
                    {provider.verification_status === 'pending' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleAction(provider, 'approve')}
                          className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                        >
                          <Check className="w-4 h-4" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleAction(provider, 'reject')}
                          className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                        >
                          <X className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Basic Contact Info Display */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">{provider.business_email || provider.user_email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">{provider.business_phone|| provider.user_phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Building className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">{provider.business_type || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">Registered: {formatDate(provider.created_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredProviders.length === 0 && !loading && (
          <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-gray-100">
            <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Providers Found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || businessTypeFilter !== 'all' || cityFilter !== 'all'
                ? 'No providers match your current filters. Try adjusting your search criteria.'
                : 'There are no service providers to display at the moment.'
              }
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="text-sm text-gray-600">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} providers
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Previous
              </button>

              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNumber = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${currentPage === pageNumber
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                        }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Enhanced Modal with Complete Provider Details */}
        {showModal && selectedProvider && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {actionType === 'view' && 'Provider Details'}
                    {actionType === 'approve' && 'Approve Provider'}
                    {actionType === 'reject' && 'Reject Provider'}
                  </h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Contact Completeness Alert */}
                {!isContactVerified(selectedProvider) && (
                  <div className="mt-4 p-4 bg-orange-50 border-l-4 border-orange-500 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-orange-800 mb-2">Contact Information Incomplete</h4>
                        <p className="text-sm text-orange-700">This provider is missing the following required fields:</p>
                        <ul className="mt-2 space-y-1 text-sm text-orange-700">
                          {!selectedProvider.government_id_type && <li>• Government ID Type</li>}
                          {!selectedProvider.government_id_number && <li>• Government ID Number</li>}
                          {!selectedProvider.business_city && <li>• Business City</li>}
                          {!selectedProvider.business_state && <li>• Business State</li>}
                          {!selectedProvider.business_email && <li>• Business Email</li>}
                          {!selectedProvider.business_phone && <li>• Business Phone</li>}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 space-y-8">
                {/* Provider Header Info */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 h-20 w-20 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                      <Building className="w-10 h-10 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedProvider.business_name || selectedProvider.user_full_name}</h3>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(selectedProvider.verification_status)}`}>
                          {getStatusIcon(selectedProvider.verification_status)}
                          <span className="ml-1 capitalize">{selectedProvider.verification_status}</span>
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200">
                          {selectedProvider.business_type}
                        </span>
                        {selectedProvider.priority && (
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(selectedProvider.priority)}`}>
                            {selectedProvider.priority?.toUpperCase()} PRIORITY
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600">Registered: {formatDate(selectedProvider.created_at)}</p>
                    </div>
                  </div>
                </div>

                {/* Business Information */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Contact Details */}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <User className="w-5 h-5 mr-2 text-indigo-600" />
                      Contact Information
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Mail className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-600">Business Email</p>
                          <p className="font-medium text-gray-900">{selectedProvider.business_email || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Phone className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-600">Business Phone</p>
                          <p className="font-medium text-gray-900">{selectedProvider.business_phone || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Globe className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-600">Website</p>
                          <p className="font-medium text-gray-900">{selectedProvider.business_website || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                        <div>
                          <p className="text-sm text-gray-600">Business Address</p>
                          <p className="font-medium text-gray-900">
                            {selectedProvider.business_address || 'Not provided'}
                            {selectedProvider.business_city && `, ${selectedProvider.business_city}`}
                            {selectedProvider.business_state && `, ${selectedProvider.business_state}`}
                            {selectedProvider.business_pincode && `, ${selectedProvider.business_pincode}`}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Business Details */}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <Building className="w-5 h-5 mr-2 text-indigo-600" />
                      Business Details
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">Business Type</p>
                        <p className="font-medium text-gray-900">{selectedProvider.business_type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Government id</p>
                        <p className="font-medium text-gray-900">{selectedProvider.government_id_type || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Gov_id Number</p>
                        <p className="font-medium text-gray-900">{selectedProvider.government_id_number || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">PAN Number</p>
                        <p className="font-medium text-gray-900">{selectedProvider.business_pan_number || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Years in Business</p>
                        <p className="font-medium text-gray-900">{selectedProvider.years_in_business || 'Not specified'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Business Description */}
                {selectedProvider.business_description && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                      Business Description
                    </h4>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-700 leading-relaxed">{selectedProvider.business_description}</p>
                    </div>
                  </div>
                )}

                {/* Documents Section */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <FileCheck className="w-5 h-5 mr-2 text-indigo-600" />
                    Verification Documents
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Government ID */}
                    {selectedProvider.government_id_document && (
                      <div className="border-2 border-blue-300 bg-blue-50 rounded-lg p-4">
                        <div className="mb-3">
                          <p className="font-medium text-gray-900">Government ID</p>
                          <p className="text-sm text-gray-600">Type: {selectedProvider.government_id_type}</p>
                          <p className="text-xs text-gray-500">ID: {selectedProvider.government_id_number}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleViewDocument(selectedProvider.government_id_document, 'Government_ID')}
                            className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>View</span>
                          </button>
                          <button
                            onClick={() => downloadDocument(selectedProvider.government_id_document, 'Government_ID.pdf')}
                            className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 text-sm"
                          >
                            <Download className="w-4 h-4" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {selectedProvider.business_license && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">Business License</p>
                            <p className="text-sm text-gray-600">License document</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewDocument(selectedProvider.business_license, 'Business_License')}
                              className="flex items-center space-x-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition-colors"
                            >
                              <ExternalLink className="w-3 h-3" />
                              View
                            </button>
                            <button
                              onClick={() => downloadDocument(selectedProvider.business_license, 'business_license.pdf')}
                              className="flex items-center space-x-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs hover:bg-indigo-200 transition-colors"
                            >
                              <Download className="w-3 h-3" />
                              Download
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedProvider.business_registration_certificate && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">Registration Certificate</p>
                            <p className="text-sm text-gray-600">Business registration</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewDocument(selectedProvider.business_registration_certificate, 'Registration_Certificate')}
                              className="flex items-center space-x-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition-colors"
                            >
                              <ExternalLink className="w-3 h-3" />
                              View
                            </button>
                            <button
                              onClick={() => downloadDocument(selectedProvider.business_registration_certificate, 'registration_certificate.pdf')}
                              className="flex items-center space-x-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs hover:bg-indigo-200 transition-colors"
                            >
                              <Download className="w-3 h-3" />
                              Download
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedProvider.business_pan_card && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">PAN Card</p>
                            <p className="text-sm text-gray-600">Tax identification</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewDocument(selectedProvider.business_pan_card, 'PAN_Card')}
                              className="flex items-center space-x-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition-colors"
                            >
                              <ExternalLink className="w-3 h-3" />
                              View
                            </button>
                            <button
                              onClick={() => downloadDocument(selectedProvider.business_pan_card, 'pan_card.pdf')}
                              className="flex items-center space-x-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs hover:bg-indigo-200 transition-colors"
                            >
                              <Download className="w-3 h-3" />
                              Download
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedProvider.business_gst_certificate && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">GST Certificate</p>
                            <p className="text-sm text-gray-600">Tax registration</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewDocument(selectedProvider.business_gst_certificate, 'GST_Certificate')}
                              className="flex items-center space-x-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition-colors"
                            >
                              <ExternalLink className="w-3 h-3" />
                              View
                            </button>
                            <button
                              onClick={() => downloadDocument(selectedProvider.business_gst_certificate, 'gst_certificate.pdf')}
                              className="flex items-center space-x-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs hover:bg-indigo-200 transition-colors"
                            >
                              <Download className="w-3 h-3" />
                              Download
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bank Details */}
                {(selectedProvider.bank_account_number || selectedProvider.bank_name || selectedProvider.bank_ifsc_code) && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <CreditCard className="w-5 h-5 mr-2 text-indigo-600" />
                      Banking Information
                    </h4>
                    <div className="bg-gray-50 p-4 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Bank Name</p>
                        <p className="font-medium text-gray-900">{selectedProvider.bank_name || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Account Number</p>
                        <p className="font-medium text-gray-900">{selectedProvider.bank_account_number || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">IFSC Code</p>
                        <p className="font-medium text-gray-900">{selectedProvider.bank_ifsc_code || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Verification Notes */}
                {(actionType === 'approve' || actionType === 'reject' || selectedProvider.verification_notes) && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      {actionType === 'reject' ? 'Rejection Reason' : 'Verification Notes'}
                    </h4>
                    {actionType === 'view' ? (
                      selectedProvider.verification_notes ? (
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-gray-700">{selectedProvider.verification_notes}</p>
                        </div>
                      ) : (
                        <p className="text-gray-500 italic">No verification notes available</p>
                      )
                    ) : (
                      <textarea
                        value={verificationNotes}
                        onChange={(e) => setVerificationNotes(e.target.value)}
                        placeholder={
                          actionType === 'reject'
                            ? 'Please provide a reason for rejection...'
                            : 'Add verification notes (optional)...'
                        }
                        className="w-full px-4 py-3 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none h-32"
                        required={actionType === 'reject'}
                      />
                    )}
                  </div>
                )}

                {/* Modal Actions */}
                {actionType !== 'view' && (
                  <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      onClick={() => setShowModal(false)}
                      disabled={actionLoading}
                      className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmAction}
                      disabled={actionLoading || (actionType === 'reject' && !verificationNotes.trim())}
                      className={`px-6 py-3 rounded-lg text-white font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 ${actionType === 'approve'
                          ? 'bg-green-600 hover:bg-green-700 shadow-lg hover:shadow-xl'
                          : 'bg-red-600 hover:bg-red-700 shadow-lg hover:shadow-xl'
                        }`}
                    >
                      {actionLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          {actionType === 'approve' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                          <span>{actionType === 'approve' ? 'Approve Provider' : 'Reject Provider'}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceProviderVerification;