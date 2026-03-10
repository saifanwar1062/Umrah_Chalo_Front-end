import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Users, Calendar, DollarSign, ArrowUpDown, Download, RefreshCw, X, Phone, Mail, MapPin, Package, AlertCircle, CheckCircle, Clock, XCircle, Send, UserPlus, BarChart3, TrendingUp, Building2, Target, Settings } from 'lucide-react';
import apiClient from '../services/apiClient';
import AlertModal from '../services/AlertModal';

const AdminLeadManagement = ({ userData }) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedLead, setSelectedLead] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDistributionModal, setShowDistributionModal] = useState(false);
  const [distributionLead, setDistributionLead] = useState(null);
  const [availableProviders, setAvailableProviders] = useState([]);
  const [selectedProviders, setSelectedProviders] = useState([]);
  const [selectedBusinessTypes, setSelectedBusinessTypes] = useState([]);
  const [distributionLoading, setDistributionLoading] = useState(false);
  const [stats, setStats] = useState({
    total_leads: 0,
    pending_leads: 0,
    contacted_leads: 0,
    converted_leads: 0,
    rejected_leads: 0,
    expired_leads: 0,
    conversion_rate: 0,
    response_rate: 0,
    today_leads: 0,
    this_week_leads: 0,
    this_month_leads: 0
  });
  const [distributionSummary, setDistributionSummary] = useState({
    total_leads: 0,
    distributed_leads: 0,
    pending_distribution: 0,
    distribution_rate: 0,
    business_type_stats: []
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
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

  // Business types options
  const BUSINESS_TYPES = [
    { value: 'visa', label: 'Visa' },
    { value: 'hotel', label: 'Hotels' },
    { value: 'transport', label: 'Transport' },
    { value: 'food', label: 'Food' },
    { value: 'laundry', label: 'Laundry' },
    { value: 'air_ticket', label: 'Air Ticket Group Fare Umrah' },
    { value: 'umrah_guide', label: 'Umrah Guide' },
    { value: 'umrah_kit', label: 'Umrah Kit' },
    { value: 'jam_jam_water', label: 'Jam Jam Water' },
    { value: 'hajj_package', label: 'Hajj Package' },
    { value: 'umrah_package', label: 'Umrah Package' },
    { value: 'hajj', label: 'Hajj' },
    { value: 'umrah', label: 'Umrah' },
    { value: 'both', label: 'Hajj & Umrah' }
  ];

  // Fetch all leads (superadmin sees all)
  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: page.toString(),
        ordering: `${sortOrder === 'desc' ? '-' : ''}${sortBy}`
      });

      if (searchTerm) {
        params.append('search', searchTerm);
      }

      if (filterStatus !== 'all') {
        params.append('status', filterStatus);
      }

      if (filterType !== 'all') {
        params.append('lead_type', filterType);
      }

      const response = await apiClient.get(`leads/leads/?${params.toString()}`);

      setLeads(response.data.results || response.data);

      // Handle pagination
      if (response.data.count) {
        setTotalPages(Math.ceil(response.data.count / (response.data.results?.length || 20)));
      }

    } catch (err) {
      console.error('Error fetching leads:', err);
      setError('Failed to fetch leads. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch lead statistics
  const fetchStats = async () => {
    try {
      const response = await apiClient.get('leads/leads/stats/');
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Fetch distribution summary
  const fetchDistributionSummary = async () => {
    try {
      const response = await apiClient.get('leads/leads/distribution_summary/');
      setDistributionSummary(response.data);
    } catch (err) {
      console.error('Error fetching distribution summary:', err);
    }
  };

  // Fetch available providers for distribution
  const fetchAvailableProviders = async () => {
    try {
      const response = await apiClient.get('authentication/service-providers/');
      setAvailableProviders(response.data.results || response.data);
    } catch (err) {
      console.error('Error fetching providers:', err);
    }
  };

  // Fetch lead details
  const fetchLeadDetails = async (leadId) => {
    try {
      const response = await apiClient.get(`leads/leads/${leadId}/`);
      setSelectedLead(response.data);
      setShowModal(true);
    } catch (err) {
      console.error('Error fetching lead details:', err);
      setError('Failed to fetch lead details.');
    }
  };

  // Manual distribution of leads
  const manualDistribute = async (leadId, distributionData) => {
    try {
      setDistributionLoading(true);

      const payload = {
        lead_id: leadId,
        ...distributionData
      };

      const response = await apiClient.post('leads/leads/manual_distribute/', payload);

      setShowDistributionModal(false);
      setDistributionLead(null);
      setSelectedProviders([]);
      setSelectedBusinessTypes([]);

      // Refresh data
      fetchLeads();
      fetchStats();
      fetchDistributionSummary();

      return response.data;
    } catch (err) {
      console.error('Error distributing lead:', err);
      throw err;
    } finally {
      setDistributionLoading(false);
    }
  };

  // Redistribute lead
  const redistributeLead = async (leadId) => {
    try {
      const response = await apiClient.post(`leads/leads/${leadId}/redistribute/`);

      // Refresh data
      fetchLeads();
      fetchStats();
      fetchDistributionSummary();

      return response.data;
    } catch (err) {
      console.error('Error redistributing lead:', err);
      throw err;
    }
  };

  // Update lead status
  const updateLeadStatus = async (leadId, action) => {
    try {
      let endpoint = '';
      switch (action) {
        case 'contacted':
          endpoint = `leads/leads/${leadId}/mark_contacted/`;
          break;
        case 'converted':
          endpoint = `leads/leads/${leadId}/mark_converted/`;
          break;
        case 'rejected':
          endpoint = `leads/leads/${leadId}/mark_rejected/`;
          break;
        default:
          return;
      }

      await apiClient.post(endpoint);
      fetchLeads();
      fetchStats();
    } catch (err) {
      console.error(`Error updating lead status to ${action}:`, err);
      setError(`Failed to mark lead as ${action}.`);
    }
  };

  // Export leads
  const exportLeads = async () => {
    try {
      const params = new URLSearchParams();

      if (searchTerm) params.append('search', searchTerm);
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (filterType !== 'all') params.append('lead_type', filterType);
      params.append('format', 'csv');

      const csvContent = [
        ['Lead ID', 'Customer Name', 'Email', 'Phone', 'Lead Type', 'Status', 'Budget', 'Created Date', 'Preferred Date', 'People', 'Departure City'],
        ...leads.map(lead => [
          lead.id,
          lead.full_name,
          lead.email,
          lead.phone,
          lead.lead_type,
          lead.status,
          lead.budget_range || 'N/A',
          formatDate(lead.created_at),
          formatDate(lead.preferred_date),
          lead.number_of_people,
          lead.departure_city || 'N/A'
        ])
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads_export_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting leads:', err);
      setError('Failed to export leads.');
    }
  };

  // Open distribution modal
  const openDistributionModal = (lead) => {
    setDistributionLead(lead);
    setShowDistributionModal(true);
    fetchAvailableProviders();
  };

  // Handle distribution submission
  const handleDistribute = async () => {
    if (!distributionLead) return;

    try {
      const distributionData = {};

      if (selectedProviders.length > 0) {
        distributionData.provider_ids = selectedProviders;
      }

      if (selectedBusinessTypes.length > 0) {
        distributionData.business_types = selectedBusinessTypes;
      }

      const result = await manualDistribute(distributionLead.id, distributionData);
      showAlertModal({
        title: 'Success',
        message: `Lead successfully distributed to ${result.distributed_to} provider(s)`,
        type: 'success'
      });

    } catch (err) {
      showAlertModal({
        title: 'Error',
        message: 'Failed to distribute lead: ' + (err.response?.data?.error || err.message),
        type: 'error'
      });
    }
  };

  useEffect(() => {
    if (userData?.is_superuser) {
      fetchLeads();
      fetchStats();
      fetchDistributionSummary();
    }
  }, [page, sortBy, sortOrder, filterStatus, filterType, searchTerm, userData]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (page !== 1) {
        setPage(1);
      } else {
        fetchLeads();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'contacted': return 'bg-blue-100 text-blue-800';
      case 'converted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-3 h-3" />;
      case 'contacted': return <Phone className="w-3 h-3" />;
      case 'converted': return <CheckCircle className="w-3 h-3" />;
      case 'rejected': return <XCircle className="w-3 h-3" />;
      case 'expired': return <AlertCircle className="w-3 h-3" />;
      default: return <Clock className="w-3 h-3" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const refreshData = () => {
    fetchLeads();
    fetchStats();
    fetchDistributionSummary();
  };
  // Show access denied for non-superadmin users
  if (!userData?.user_type) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
          <p className="text-sm text-gray-500">This page is only accessible to super administrators.</p>
        </div>
      </div>
    );
  }

  if (loading && leads.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 lg:p-6 max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 space-y-3 sm:space-y-0">
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">Admin Lead Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={refreshData}
            disabled={loading}
            className="flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            onClick={exportLeads}
            className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
          >
            <Download className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <div className="flex items-center">
            <AlertCircle className="w-4 h-4 mr-2" />
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-700 hover:text-red-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}



      {/* Distribution Summary */}
      <div className="bg-white p-4 rounded-lg shadow-sm border mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
          <BarChart3 className="w-5 h-5 mr-2" />
          Distribution Summary
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Total Leads</p>
            <p className="text-xl font-bold text-gray-900">{distributionSummary.total_leads}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Distributed</p>
            <p className="text-xl font-bold text-green-600">{distributionSummary.distributed_leads}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Pending Distribution</p>
            <p className="text-xl font-bold text-orange-600">{distributionSummary.pending_distribution}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Distribution Rate</p>
            <p className="text-xl font-bold text-blue-600">{distributionSummary.distribution_rate}%</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-3 rounded-lg shadow-sm border mb-4">
        <div className="flex flex-col space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 text-black focus:ring-green-500 text-sm"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="contacted">Contacted</option>
              <option value="converted">Converted</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm text-black"
            >
              <option value="all">All Types</option>
              <option value="package">Package</option>
              <option value="service">Service</option>
              <option value="custom">Custom</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm text-black"
            >
              <option value="created_at">Created Date</option>
              <option value="preferred_date">Travel Date</option>
              <option value="full_name">Name</option>
              <option value="status">Status</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-black"
              title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Leads List */}
      <div className="space-y-3">
        {leads.map((lead) => (
          <div key={lead.id} className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="font-semibold text-gray-900 truncate">{lead.full_name}</h3>
                  <span className={`flex items-center px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getStatusColor(lead.status)}`}>
                    {getStatusIcon(lead.status)}
                    <span className="ml-1">{lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}</span>
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    ID: {lead.id}
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Package className="w-3 h-3" />
                  <span className="truncate">{lead.lead_type.charAt(0).toUpperCase() + lead.lead_type.slice(1)}</span>
                  {lead.package_details && (
                    <span className="truncate">- {lead.package_details.name}</span>
                  )}
                  {lead.service_details && (
                    <span className="truncate">- {lead.service_details.name}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 ml-2">
                {lead.budget_range && (
                  <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                    {lead.budget_range}
                  </span>
                )}
                <div className="flex space-x-1">
                  <button
                    onClick={() => fetchLeadDetails(lead.id)}
                    className="text-blue-600 hover:text-blue-900 p-1 rounded"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openDistributionModal(lead)}
                    className="text-green-600 hover:text-green-900 p-1 rounded"
                    title="Distribute Lead"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => redistributeLead(lead.id)}
                    className="text-purple-600 hover:text-purple-900 p-1 rounded"
                    title="Redistribute Lead"
                  >
                    <Target className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Compact Info Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center text-gray-600">
                <Phone className="w-3 h-3 mr-1" />
                <span className="truncate">{lead.phone}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-3 h-3 mr-1" />
                <span>{formatDate(lead.preferred_date)}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Mail className="w-3 h-3 mr-1" />
                <span className="truncate">{lead.email}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Users className="w-3 h-3 mr-1" />
                <span>{lead.number_of_people} people</span>
              </div>
              {lead.departure_city && (
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-3 h-3 mr-1" />
                  <span className="truncate">{lead.departure_city}</span>
                </div>
              )}
              <div className="flex items-center text-gray-600">
                <Clock className="w-3 h-3 mr-1" />
                <span>{formatDate(lead.created_at)}</span>
              </div>
            </div>

            {/* Admin Action buttons */}
            <div className="mt-3 flex flex-wrap gap-2">
              {lead.status === 'pending' && (
                <button
                  onClick={() => updateLeadStatus(lead.id, 'contacted')}
                  className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition-colors"
                >
                  Mark Contacted
                </button>
              )}
              {(lead.status === 'pending' || lead.status === 'contacted') && (
                <>
                  <button
                    onClick={() => updateLeadStatus(lead.id, 'converted')}
                    className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded hover:bg-green-200 transition-colors"
                  >
                    Mark Converted
                  </button>
                  <button
                    onClick={() => updateLeadStatus(lead.id, 'rejected')}
                    className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200 transition-colors"
                  >
                    Mark Rejected
                  </button>
                </>
              )}
              {lead.is_distributed ? (
                <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                  ✓ Distributed
                </span>
              ) : (
                <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded">
                  Pending Distribution
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 mt-6">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="px-3 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className="px-3 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Empty State */}
      {leads.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-lg">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No leads found</h3>
          <p className="mt-1 text-sm text-gray-500">Try adjusting your search or filters.</p>
        </div>
      )}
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
      {/* Distribution Modal */}
      {showDistributionModal && distributionLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Distribute Lead</h2>
                <button
                  onClick={() => setShowDistributionModal(false)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Distribution Modal Content - Continuation */}
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900">{distributionLead.full_name}</h3>
                <p className="text-sm text-gray-600">{distributionLead.email} • {distributionLead.phone}</p>
                <p className="text-sm text-gray-600">{distributionLead.lead_type} • {distributionLead.number_of_people} people</p>
              </div>

              <div className="space-y-6">
                {/* Select Specific Providers */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Specific Providers (Optional)
                  </label>
                  <div className="max-h-40 overflow-y-auto border border-gray-300 rounded-lg p-3">
                    {availableProviders.map((provider) => (
                      <label key={provider.id} className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedProviders.includes(provider.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedProviders([...selectedProviders, provider.id]);
                            } else {
                              setSelectedProviders(selectedProviders.filter(id => id !== provider.id));
                            }
                          }}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-gray-900">{provider.business_name}</span>
                          <p className="text-xs text-gray-500">{provider.business_type} • {provider.location}</p>
                        </div>
                      </label>
                    ))}
                    {availableProviders.length === 0 && (
                      <p className="text-sm text-gray-500 text-center">No providers available</p>
                    )}
                  </div>
                </div>

                {/* Select Business Types */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter by Business Types (Optional)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {BUSINESS_TYPES.map((type) => (
                      <label key={type.value} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedBusinessTypes.includes(type.value)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedBusinessTypes([...selectedBusinessTypes, type.value]);
                            } else {
                              setSelectedBusinessTypes(selectedBusinessTypes.filter(t => t !== type.value));
                            }
                          }}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-sm text-gray-700">{type.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Distribution Info */}
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="flex items-center">
                    <AlertCircle className="w-4 h-4 text-blue-600 mr-2" />
                    <p className="text-sm text-blue-800">
                      {selectedProviders.length > 0
                        ? `Lead will be distributed to ${selectedProviders.length} selected provider(s)`
                        : selectedBusinessTypes.length > 0
                          ? `Lead will be distributed to providers matching selected business types`
                          : "Lead will be distributed to all eligible providers"
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
                <button
                  onClick={() => setShowDistributionModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDistribute}
                  disabled={distributionLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center"
                >
                  {distributionLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Distributing...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Distribute Lead
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lead Details Modal */}
      {showModal && selectedLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 text-black">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 text-black">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Lead Details</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Customer Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <UserPlus className="w-5 h-5 mr-2" />
                    Customer Information
                  </h3>

                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Full Name</label>
                      <p className="text-gray-900">{selectedLead.full_name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Email</label>
                      <p className="text-gray-900">{selectedLead.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Phone</label>
                      <p className="text-gray-900">{selectedLead.phone}</p>
                    </div>
                    {selectedLead.departure_city && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Departure City</label>
                        <p className="text-gray-900">{selectedLead.departure_city}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Lead Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Package className="w-5 h-5 mr-2" />
                    Lead Information
                  </h3>

                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Lead Type</label>
                      <p className="text-gray-900 capitalize">{selectedLead.lead_type}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Status</label>
                      <span className={`inline-flex items-center px-2 py-1 text-sm font-medium rounded-full ${getStatusColor(selectedLead.status)}`}>
                        {getStatusIcon(selectedLead.status)}
                        <span className="ml-1 capitalize">{selectedLead.status}</span>
                      </span>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Number of People</label>
                      <p className="text-gray-900">{selectedLead.number_of_people}</p>
                    </div>
                    {selectedLead.budget_range && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Budget Range</label>
                        <p className="text-gray-900">{selectedLead.budget_range}</p>
                      </div>
                    )}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Preferred Date</label>
                      <p className="text-gray-900">{formatDate(selectedLead.preferred_date)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Created Date</label>
                      <p className="text-gray-900">{formatDate(selectedLead.created_at)}</p>
                    </div>
                  </div>
                </div>

                {/* Package/Service Details */}
                {(selectedLead.package_details || selectedLead.service_details) && (
                  <div className="md:col-span-2 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Building2 className="w-5 h-5 mr-2" />
                      {selectedLead.package_details ? 'Package' : 'Service'} Details
                    </h3>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      {selectedLead.package_details && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900">{selectedLead.package_details.name}</h4>
                          {selectedLead.package_details.description && (
                            <p className="text-sm text-gray-600">{selectedLead.package_details.description}</p>
                          )}
                          {selectedLead.package_details.price && (
                            <p className="text-sm font-medium text-gray-900">Price: ₹{selectedLead.package_details.price}</p>
                          )}
                        </div>
                      )}

                      {selectedLead.service_details && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900">{selectedLead.service_details.name}</h4>
                          {selectedLead.service_details.description && (
                            <p className="text-sm text-gray-600">{selectedLead.service_details.description}</p>
                          )}
                          {selectedLead.service_details.price && (
                            <p className="text-sm font-medium text-gray-900">Price: ₹{selectedLead.service_details.price}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Additional Requirements */}
                {selectedLead.requirements && (
                  <div className="md:col-span-2 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Additional Requirements</h3>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedLead.requirements}</p>
                    </div>
                  </div>
                )}

                {/* Distribution Status */}
                <div className="md:col-span-2 space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Distribution Status</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center">
                        {selectedLead.is_distributed ? (
                          <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                        ) : (
                          <Clock className="w-5 h-5 text-yellow-600 mr-2" />
                        )}
                        <span className="font-medium">
                          {selectedLead.is_distributed ? 'Distributed' : 'Pending Distribution'}
                        </span>
                      </div>
                      {selectedLead.distributed_at && (
                        <span className="text-sm text-gray-600">
                          on {formatDate(selectedLead.distributed_at)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex justify-between items-center mt-6 pt-4 border-t">
                <div className="flex space-x-2">
                  {selectedLead.status === 'pending' && (
                    <button
                      onClick={() => {
                        updateLeadStatus(selectedLead.id, 'contacted');
                        setShowModal(false);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      Mark Contacted
                    </button>
                  )}
                  {(selectedLead.status === 'pending' || selectedLead.status === 'contacted') && (
                    <>
                      <button
                        onClick={() => {
                          updateLeadStatus(selectedLead.id, 'converted');
                          setShowModal(false);
                        }}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        Mark Converted
                      </button>
                      <button
                        onClick={() => {
                          updateLeadStatus(selectedLead.id, 'rejected');
                          setShowModal(false);
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                      >
                        Mark Rejected
                      </button>
                    </>
                  )}
                  {!selectedLead.is_distributed && (
                    <button
                      onClick={() => {
                        setShowModal(false);
                        openDistributionModal(selectedLead);
                      }}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                    >
                      Distribute Lead
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLeadManagement;