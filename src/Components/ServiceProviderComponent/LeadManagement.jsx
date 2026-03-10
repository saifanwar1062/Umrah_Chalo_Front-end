import React, { useState, useEffect } from 'react';
import { Search, Filter, Phone, Mail, Calendar, MapPin, Star, Eye, MessageSquare, User, Package, AlertCircle, X, ChevronDown, Menu } from 'lucide-react';
import apiClient from '../../services/apiClient';
import AlertModal from '../../services/AlertModal';

const LeadManagement = ({ userData }) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedLead, setSelectedLead] = useState(null);
  const [stats, setStats] = useState({});
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'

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

  // API Functions using your existing apiClient
  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get lead distributions for the service provider
      const response = await apiClient.get('leads/distributions/', {
        params: {
          ordering: '-sent_at',
          page_size: 100
        }
      });

      // Transform API data to match component structure
      const transformedLeads = response.data.results.map(distribution => ({
        id: distribution.id,
        leadId: distribution.lead.id,
        customerName: distribution.lead_details.full_name,
        email: distribution.lead_details.email,
        phone: distribution.lead_details.phone,
        packageName: distribution.lead_details.package_details?.name ||
          distribution.lead_details.service_details?.name ||
          'Custom Request',
        packageType: distribution.lead_details.lead_type,
        price: distribution.quoted_price || distribution.lead_details.package_details?.price || 0,
        status: getLeadStatus(distribution),
        priority: distribution.lead_details.priority || 'medium',
        date: distribution.lead_details.preferred_date,
        location: distribution.lead_details.departure_city,
        requirements: distribution.lead_details.special_requirements ||
          distribution.lead_details.custom_message ||
          'No specific requirements',
        createdAt: distribution.lead_details.created_at,
        sentAt: distribution.sent_at,
        viewedAt: distribution.viewed_at,
        respondedAt: distribution.responded_at,
        responseMessage: distribution.response_message,
        quotedPrice: distribution.quoted_price,
        distributionStatus: distribution.status,
        leadDetails: distribution.lead_details,
        notes: [] // Will be loaded separately
      }));

      setLeads(transformedLeads);
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError('Failed to fetch leads. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await apiClient.get('leads/leads/stats/');
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const markLeadViewed = async (distributionId) => {
    try {
      await apiClient.post(`leads/distributions/${distributionId}/mark_viewed/`);
      fetchLeads();
    } catch (err) {
      console.error('Error marking lead as viewed:', err);
    }
  };

  const respondToLead = async (distributionId, responseData) => {
    try {
      const response = await apiClient.post(`leads/distributions/${distributionId}/respond/`, responseData);
      return response.data;
    } catch (err) {
      console.error('Error responding to lead:', err);
      throw err;
    }
  };

  const updateLeadStatus = async (leadId, status) => {
    try {
      const endpoint = `leads/leads/${leadId}/mark_${status}/`;
      const response = await apiClient.post(endpoint);
      return response.data;
    } catch (err) {
      console.error('Error updating lead status:', err);
      throw err;
    }
  };

  const addNote = async (leadId, noteText, isPrivate = false) => {
    try {
      const response = await apiClient.post('leads/notes/', {
        lead: leadId,
        note: noteText,
        is_private: isPrivate
      });
      return response.data;
    } catch (err) {
      console.error('Error adding note:', err);
      throw err;
    }
  };

  const fetchNotesForLead = async (leadId) => {
    try {
      const response = await apiClient.get(`leads/notes/by_lead/?lead_id=${leadId}`);
      return response.data;
    } catch (err) {
      console.error('Error fetching notes:', err);
      return [];
    }
  };

  // Helper function to determine lead status based on distribution data
  const getLeadStatus = (distribution) => {
    if (distribution.status === 'responded') return 'converted';
    if (distribution.status === 'ignored') return 'lost';
    if (distribution.viewed_at && !distribution.responded_at) return 'contacted';
    return 'new';
  };

  useEffect(() => {
    fetchLeads();
    fetchStats();
  }, []);

  // Detect screen size and auto-switch view mode
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setViewMode('grid');
      } else {
        setViewMode('table');
      }
    };

    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return 'text-blue-600 bg-blue-100';
      case 'contacted': return 'text-yellow-600 bg-yellow-100';
      case 'converted': return 'text-green-600 bg-green-100';
      case 'lost': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.packageName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || lead.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Lead Card Component for mobile/grid view
  const LeadCard = ({ lead }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 space-y-3">
      <div className="flex justify-between items-start">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{lead.customerName}</h3>
          <p className="text-sm text-gray-500 truncate">{lead.packageName}</p>
        </div>
        <div className="flex flex-col items-end space-y-1">
          <span className={`px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getStatusColor(lead.status)}`}>
            {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
          </span>
          <span className={`px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getPriorityColor(lead.priority)}`}>
            {lead.priority}
          </span>
        </div>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center">
          <Mail className="w-3 h-3 mr-2 flex-shrink-0" />
          <span className="truncate">{lead.email}</span>
        </div>
        <div className="flex items-center">
          <Phone className="w-3 h-3 mr-2 flex-shrink-0" />
          <span className="truncate">{lead.phone}</span>
        </div>
        {lead.date && (
          <div className="flex items-center">
            <Calendar className="w-3 h-3 mr-2 flex-shrink-0" />
            <span className="truncate">{lead.date}</span>
          </div>
        )}
        {lead.quotedPrice && (
          <div className="font-medium text-gray-900">
            ₹{lead.quotedPrice.toLocaleString()}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedLead(lead)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <a
            href={`tel:${lead.phone}`}
            className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors"
            title="Call Customer"
          >
            <Phone className="w-4 h-4" />
          </a>
          <a
            href={`mailto:${lead.email}`}
            className="p-2 text-purple-600 hover:bg-purple-50 rounded-full transition-colors"
            title="Email Customer"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>
        <div className="text-xs text-gray-500">
          {new Date(lead.createdAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );

  const LeadDetailModal = ({ lead, onClose }) => {
    const [newNote, setNewNote] = useState('');
    const [leadStatus, setLeadStatus] = useState(lead.status);
    const [responseMessage, setResponseMessage] = useState(lead.responseMessage || '');
    const [quotedPrice, setQuotedPrice] = useState(lead.quotedPrice || '');
    const [leadNotes, setLeadNotes] = useState([]);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
      if (!lead.viewedAt) {
        markLeadViewed(lead.id);
      }
      fetchNotesForLead(lead.leadId).then(setLeadNotes);
    }, []);

    const handleAddNote = async () => {
      if (newNote.trim()) {
        try {
          const noteData = await addNote(lead.leadId, newNote, true);
          setLeadNotes([...leadNotes, noteData]);
          setNewNote('');
        } catch (err) {
          showAlertModal({
            title: 'Error',
            message: 'Failed to add note. Please try again.',
            type: 'error'
          });
        }
      }
    };

    const handleRespondToLead = async () => {
      try {
        setUpdating(true);

        if (responseMessage || quotedPrice) {
          await respondToLead(lead.id, {
            response_message: responseMessage,
            quoted_price: quotedPrice ? parseFloat(quotedPrice) : null
          });
        }

        if (leadStatus !== lead.status && leadStatus !== 'new') {
          await updateLeadStatus(lead.leadId, leadStatus);
        }

        await fetchLeads();
        onClose();
      } catch (err) {
        showAlertModal({
          title: 'Error',
          message: 'Failed to update lead. Please try again.',
          type: 'error'
        });
      } finally {
        setUpdating(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50 text-black">
        <div className="bg-white rounded-lg w-full max-w-4xl max-h-[95vh] overflow-hidden flex flex-col">
          {/* Modal Header */}
          <div className="p-4 sm:p-6 border-b flex-shrink-0">
            <div className="flex justify-between items-center">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Lead Details</h2>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(lead.status)}`}>
                  {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                </span>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(lead.priority)}`}>
                  {lead.priority}
                </span>
                <button
                  onClick={onClose}
                  className="ml-2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Modal Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
            {/* Customer Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center text-sm sm:text-base">
                <User className="w-4 h-4 mr-2" />
                Customer Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600">Name</label>
                  <p className="font-medium text-sm sm:text-base break-words">{lead.customerName}</p>
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600">Email</label>
                  <p className="font-medium text-sm sm:text-base break-all">{lead.email}</p>
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600">Phone</label>
                  <p className="font-medium text-sm sm:text-base">{lead.phone}</p>
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600">Location</label>
                  <p className="font-medium text-sm sm:text-base break-words">{lead.location || 'Not specified'}</p>
                </div>
              </div>
            </div>

            {/* Package Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center text-sm sm:text-base">
                <Package className="w-4 h-4 mr-2" />
                Request Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600">Package/Service</label>
                  <p className="font-medium text-sm sm:text-base break-words">{lead.packageName}</p>
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600">Type</label>
                  <p className="font-medium text-sm sm:text-base capitalize">{lead.packageType.replace('_', ' ')}</p>
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600">Preferred Date</label>
                  <p className="font-medium text-sm sm:text-base">{lead.date || 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600">Budget Range</label>
                  <p className="font-medium text-sm sm:text-base">{lead.leadDetails.budget_range || 'Not specified'}</p>
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div>
              <label className="text-xs sm:text-sm font-medium text-gray-600 mb-2 block">Customer Requirements</label>
              <p className="bg-gray-50 p-3 sm:p-4 rounded-lg text-sm sm:text-base break-words">{lead.requirements}</p>
            </div>

            {/* Response Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-600 mb-1 block">Status</label>
                <select
                  value={leadStatus}
                  onChange={(e) => setLeadStatus(e.target.value)}
                  className="w-full p-2 sm:p-3 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={updating}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="converted">Converted</option>
                  <option value="lost">Lost</option>
                </select>
              </div>
              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-600 mb-1 block">Quoted Price (₹)</label>
                <input
                  type="number"
                  value={quotedPrice}
                  onChange={(e) => setQuotedPrice(e.target.value)}
                  placeholder="Enter quoted price"
                  className="w-full p-2 sm:p-3 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={updating}
                />
              </div>
            </div>

            {/* Response Message */}
            <div>
              <label className="text-xs sm:text-sm font-medium text-gray-600 mb-1 block">Response Message</label>
              <textarea
                value={responseMessage}
                onChange={(e) => setResponseMessage(e.target.value)}
                placeholder="Enter your response to the customer..."
                rows={3}
                className="w-full p-2 sm:p-3 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                disabled={updating}
              />
            </div>

            {/* Notes */}
            <div>
              <h3 className="font-semibold mb-3 text-sm sm:text-base">Notes</h3>
              <div className="space-y-2 mb-4 max-h-32 sm:max-h-40 overflow-y-auto">
                {leadNotes.map(note => (
                  <div key={note.id} className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs sm:text-sm break-words">{note.note}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(note.created_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a private note..."
                  className="flex-1 p-2 sm:p-3 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={updating}
                />
                <button
                  onClick={handleAddNote}
                  className="px-4 py-2 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm sm:text-base font-medium transition-colors"
                  disabled={updating}
                >
                  Add Note
                </button>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex-shrink-0 p-4 sm:p-6 border-t bg-gray-50">
            <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 sm:py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-sm sm:text-base font-medium transition-colors"
                disabled={updating}
              >
                Cancel
              </button>
              <button
                onClick={handleRespondToLead}
                className="px-4 py-2 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm sm:text-base font-medium transition-colors"
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Update Lead'}
              </button>
            </div>
          </div>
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

  if (error) {
    return (
      <div className="p-4 sm:p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0" />
            <p className="text-red-800 text-sm sm:text-base">{error}</p>
          </div>
          <button
            onClick={fetchLeads}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 space-y-3 sm:space-y-0">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Lead Management</h1>
        <div className="flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
          <div className="bg-gray-100 px-2 sm:px-3 py-1 rounded-full">
            Total: {stats.total_leads || leads.length}
          </div>
          <div className="bg-blue-100 px-2 sm:px-3 py-1 rounded-full">
            New: {stats.pending_leads || leads.filter(l => l.status === 'new').length}
          </div>
          <div className="bg-green-100 px-2 sm:px-3 py-1 rounded-full">
            Converted: {stats.converted_leads || leads.filter(l => l.status === 'converted').length}
          </div>
          <div className="bg-purple-100 px-2 sm:px-3 py-1 rounded-full">
            Rate: {stats.conversion_rate || 0}%
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-900 text-sm sm:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-2 sm:space-x-3">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 sm:py-3 border border-gray-300 rounded-lg text-gray-900 text-sm sm:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-0"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </select>
          </div>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block">
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Request
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLeads.map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{lead.customerName}</div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Mail className="w-3 h-3 mr-1" />
                          <span className="truncate max-w-xs">{lead.email}</span>
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Phone className="w-3 h-3 mr-1" />
                          {lead.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 max-w-xs truncate">{lead.packageName}</div>
                        <div className="text-sm text-gray-500">
                          {lead.quotedPrice ? `₹${lead.quotedPrice.toLocaleString()}` : 'Not quoted'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(lead.status)}`}>
                        {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(lead.priority)}`}>
                        {lead.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {lead.date || 'Not specified'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedLead(lead)}
                          className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a
                          href={`tel:${lead.phone}`}
                          className="text-green-600 hover:text-green-900 p-1 hover:bg-green-50 rounded transition-colors"
                          title="Call Customer"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                        <a
                          href={`mailto:${lead.email}`}
                          className="text-purple-600 hover:text-purple-900 p-1 hover:bg-purple-50 rounded transition-colors"
                          title="Email Customer"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Mobile Grid View */}
      <div className="md:hidden">
        <div className="grid gap-4">
          {filteredLeads.map(lead => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      </div>

      {/* No Results Message */}
      {filteredLeads.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="max-w-md mx-auto">
            <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
              <Search className="h-12 w-12" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">No leads found</h3>
            <p className="text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria.' 
                : 'No leads available at the moment.'}
            </p>
          </div>
        </div>
      )}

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

      {/* Lead Detail Modal */}
      {selectedLead && (
        <LeadDetailModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
        />
      )}
    </div>
  );
};

export default LeadManagement;