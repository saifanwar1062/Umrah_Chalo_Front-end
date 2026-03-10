import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, CheckCircle, XCircle, AlertCircle, Phone, Mail, Building, MapPin, Star, Users, Package, Calendar, MoreVertical, FileText, CreditCard, Download, ExternalLink } from 'lucide-react';
import apiClient from '../services/apiClient';

const ProviderManagement = ({ userData }) => {
  const [providers, setProviders] = useState([]);
  const [filteredProviders, setFilteredProviders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchProviders = async () => {
    try {
      setLoading(true);

      // Call your actual API
      const response = await apiClient.get('authenticate/admin/service-providers/');
      
      // Handle different response structures
      let providersData = [];
      if (Array.isArray(response.data)) {
        providersData = response.data;
      } else if (response.data && Array.isArray(response.data.results)) {
        // Handle paginated response
        providersData = response.data.results;
      } else if (response.data && typeof response.data === 'object') {
        // Handle single object response
        providersData = [response.data];
      }

      // Transform backend data to match frontend expectations
      const transformedProviders = providersData.map(provider => ({
        id: provider.id || provider.user?.id,
        name: provider.user_full_name || provider.user?.user_full_name || provider.user?.username || 'N/A',
        email: provider.user_email || provider.user?.user_email || provider.business_email || 'N/A',
        phone: provider.user_phone || provider.user?.user_phone || 'N/A',
        company: provider.business_name || 'N/A',
        businessType: provider.business_type || 'N/A',
        status: provider.verification_status || 'pending',
        address: `${provider.business_address || ''}, ${provider.business_city || ''}, ${provider.business_state || ''}, ${provider.business_country || ''}`.replace(/^,\s*|,\s*$/g, '') || 'N/A',
        joinDate: provider.created_at || new Date().toISOString(),
        isActive: provider.is_active || false,
        isFeatured: provider.is_featured || false,
        isVerified: provider.verification_status === 'verified',
        
        // Contact information fields for verification
        government_id_type: provider.government_id_type || null,
        government_id_number: provider.government_id_number || null,
        business_city: provider.business_city || null,
        business_state: provider.business_state || null,
        business_email: provider.business_email || null,
        business_phone: provider.business_phone || null,
        
        // Stats from your model
        stats: {
          totalServices: provider.total_packages || 0,
          activeLeads: provider.total_leads || 0,
          completedBookings: provider.total_bookings || 0,
          rating: parseFloat(provider.average_rating || 0).toFixed(1),
          totalReviews: provider.total_reviews || 0,
          totalEarnings: 0 // You might need to calculate this separately
        },
        
        // Business details
        businessInfo: {
          name: provider.business_name || 'N/A',
          type: provider.business_type || 'N/A',
          description: provider.business_description || 'N/A',
          logo: provider.business_logo || null,
          email: provider.business_email || 'N/A',
          phone: provider.business_phone || 'N/A',
          address: provider.business_address || 'N/A',
          city: provider.business_city || 'N/A',
          state: provider.business_state || 'N/A',
          country: provider.business_country || 'N/A',
          pincode: provider.business_pincode || 'N/A'
        },
        
        // Legal information
        legalInfo: {
          govIdType: provider.government_id_type || 'N/A',
          govIdNumber: provider.government_id_number || 'N/A',
          govIdDocument: provider.government_id_document || null,
          gstNumber: provider.gst_number || 'N/A',
          gstCertificate: provider.gst_certificate || null,
          tradeLicenseNumber: provider.trade_license_number || 'N/A',
          tradeLicenseDocument: provider.trade_license_document || null
        },
        
        // Verification details
        verification: {
          status: provider.verification_status || 'pending',
          notes: provider.verification_notes || '',
          verifiedBy: provider.verified_by || null,
          verifiedAt: provider.verified_at || null,
          // For document verification status
          identity: provider.government_id_document ? 'uploaded' : 'pending',
          business: provider.trade_license_document ? 'uploaded' : 'pending',
          gst: provider.gst_certificate ? 'uploaded' : (provider.gst_number ? 'pending' : 'not_applicable')
        },
        
        // Document status
        documents: {
          govId: provider.government_id_document ? 'uploaded' : 'pending',
          businessLicense: provider.trade_license_document ? 'uploaded' : 'pending',
          gstCertificate: provider.gst_certificate ? 'uploaded' : (provider.gst_number ? 'pending' : 'not_provided')
        },
        
        // User location info
        location: provider.user?.has_location ? {
          latitude: provider.user.latitude,
          longitude: provider.user.longitude,
          address: provider.user.location_address,
          updatedAt: provider.user.location_updated_at
        } : null,
        
        // Subscription info (you might need to add this to your model or calculate separately)
        subscription: {
          plan: 'basic', // Default, you might need to add this field
          status: provider.is_active ? 'active' : 'inactive',
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // Default 30 days from now
        }
      }));

      console.log('Transformed providers:', providersData);
      setProviders(transformedProviders);
      setFilteredProviders(transformedProviders);

    } catch (error) {
      console.error('Error fetching providers:', error);
      // Set empty array on error to prevent filter issues
      setProviders([]);
      setFilteredProviders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  useEffect(() => {
    let filtered = providers;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(provider =>
        provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.businessType.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(provider => provider.status === filterStatus);
    }

    setFilteredProviders(filtered);
  }, [searchTerm, filterStatus, providers]);

  const handleStatusChange = async (providerId, newStatus) => {
    try {
      // Call API to update status
      await apiClient.patch(`authenticate/admin/service-providers/${providerId}/`, {
        verification_status: newStatus
      });
      
      // Update local state
      setProviders(prev => prev.map(provider => 
        provider.id === providerId 
          ? { ...provider, status: newStatus, verification: { ...provider.verification, status: newStatus } }
          : provider
      ));
    } catch (error) {
      console.error('Error updating provider status:', error);
      // You might want to show an error message to the user here
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'verified': return <CheckCircle size={16} className="text-green-600" />;
      case 'pending': return <AlertCircle size={16} className="text-yellow-600" />;
      case 'rejected': return <XCircle size={16} className="text-red-600" />;
      default: return <AlertCircle size={16} className="text-gray-600" />;
    }
  };

  const getVerificationStatus = (verification) => {
    if (!verification) return 'incomplete';
    
    const statuses = [verification.identity, verification.status];
    if (statuses.every(status => status === 'verified' || status === 'uploaded')) return 'verified';
    if (statuses.some(status => status === 'rejected')) return 'rejected';
    if (statuses.some(status => status === 'pending' || status === 'uploaded')) return 'pending';
    return 'incomplete';
  };

  const getBusinessTypeLabel = (businessType) => {
    const typeLabels = {
      'individual': 'Individual',
      'company': 'Company',
      'agency': 'Travel Agency',
      'visa': 'Visa Services',
      'hotels': 'Hotels',
      'transport': 'Transport',
      'food': 'Food Services',
      'laundry': 'Laundry Services',
      'air_ticket_group_fare_umrah': 'Air Ticket Group Fare Umrah',
      'umrah_guide': 'Umrah Guide',
      'umrah_kit': 'Umrah Kit',
      'jam_jam_water': 'Jam Jam Water',
      'hajj_package': 'Hajj Package',
      'umrah_packages': 'Umrah Packages',
      'full_package': 'Full Package'
    };
    return typeLabels[businessType] || businessType;
  };

  // Check if contact information is complete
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

  // Handle document viewing/downloading
  const handleViewDocument = (documentUrl, documentName) => {
    if (!documentUrl) return;
    
    // Open in new tab for viewing PDFs and images
    window.open(documentUrl, '_blank');
  };

  // Handle document download
  const handleDownloadDocument = async (documentUrl, documentName) => {
    if (!documentUrl) return;
    
    try {
      const response = await fetch(documentUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = documentName || 'document';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading document:', error);
      // Fallback: open in new tab
      window.open(documentUrl, '_blank');
    }
  };

  const ProviderCard = ({ provider }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <Building size={20} className="text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{provider.name}</h3>
            <p className="text-sm text-gray-600">{provider.company}</p>
            <p className="text-xs text-gray-500">{getBusinessTypeLabel(provider.businessType)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(provider.status)}`}>
            {provider.status}
          </span>
          {provider.isFeatured && (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Mail size={14} />
          <span className="truncate">{provider.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Phone size={14} />
          <span className="truncate">{provider.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin size={14} />
          <span className="truncate">{provider.businessInfo.city}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar size={14} />
          Joined {new Date(provider.joinDate).toLocaleDateString()}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="font-semibold text-gray-900">{provider.stats.totalServices}</div>
          <div className="text-xs text-gray-600">Packages</div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-gray-900">{provider.stats.activeLeads}</div>
          <div className="text-xs text-gray-600">Leads</div>
        </div>
        <div className="text-center">
          <div className="font-semibold text-gray-900">{provider.stats.completedBookings}</div>
          <div className="text-xs text-gray-600">Bookings</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <Star size={12} className="text-yellow-500 fill-current" />
            <span className="font-semibold text-gray-900">{provider.stats.rating}</span>
          </div>
          <div className="text-xs text-gray-600">({provider.stats.totalReviews})</div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Verification:</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            getVerificationStatus(provider.verification) === 'verified' 
              ? 'bg-green-100 text-green-800'
              : getVerificationStatus(provider.verification) === 'rejected'
              ? 'bg-red-100 text-red-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {getVerificationStatus(provider.verification)}
          </span>
        </div>
        {isContactVerified(provider) ? (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle size={14} />
            Contact Complete
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
            <AlertCircle size={14} />
            Contact Incomplete
          </span>
        )}
      </div>

      <button
        onClick={() => {
          setSelectedProvider(provider);
          setIsDetailsOpen(true);
        }}
        className="w-full flex items-center justify-center gap-2 text-sm text-blue-600 hover:text-blue-700 py-2 rounded-lg hover:bg-blue-50 transition-colors"
      >
        <Eye size={16} />
        View Details
      </button>

      {provider.status === 'pending' && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => handleStatusChange(provider.id, 'verified')}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 text-sm font-medium transition-colors"
          >
            Approve
          </button>
          <button
            onClick={() => handleStatusChange(provider.id, 'rejected')}
            className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 text-sm font-medium transition-colors"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );

  const ProviderDetailsModal = ({ provider, isOpen, onClose }) => {
    if (!isOpen || !provider) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 text-black">
        <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Provider Details</h2>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle size={24} />
              </button>
            </div>

            {/* Contact Completeness Alert */}
            {!isContactVerified(provider) && (
              <div className="mb-6 p-4 bg-orange-50 border-l-4 border-orange-500 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-orange-800 mb-2">Contact Information Incomplete</h4>
                    <p className="text-sm text-orange-700">This provider is missing the following required fields:</p>
                    <ul className="mt-2 space-y-1 text-sm text-orange-700">
                      {!provider.government_id_type && <li>• Government ID Type</li>}
                      {!provider.government_id_number && <li>• Government ID Number</li>}
                      {!provider.business_city && <li>• Business City</li>}
                      {!provider.business_state && <li>• Business State</li>}
                      {!provider.business_email && <li>• Business Email</li>}
                      {!provider.business_phone && <li>• Business Phone</li>}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <p className="text-sm text-gray-900">{provider.user_full_name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Business Name</label>
                    <p className="text-sm text-gray-900">{provider.businessInfo.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Business Type</label>
                    <p className="text-sm text-gray-900">{getBusinessTypeLabel(provider.businessType)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Business Email</label>
                    <p className="text-sm text-gray-900">{provider.businessInfo.email || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Business Phone</label>
                    <p className="text-sm text-gray-900">{provider.businessInfo.phone || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Legal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Legal Information</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Government ID Type</label>
                    <p className="text-sm text-gray-900">{provider.legalInfo.govIdType}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Government ID Number</label>
                    <p className="text-sm text-gray-900">{provider.legalInfo.govIdNumber}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">GST Number</label>
                    <p className="text-sm text-gray-900">{provider.legalInfo.gstNumber || 'Not Provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Trade License Number</label>
                    <p className="text-sm text-gray-900">{provider.legalInfo.tradeLicenseNumber || 'Not Provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Full Address</label>
                    <p className="text-sm text-gray-900">{provider.address}</p>
                  </div>
                </div>
              </div>

              {/* Statistics */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Performance Statistics</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="font-semibold text-xl text-blue-600">{provider.stats.totalServices}</div>
                      <div className="text-sm text-blue-600">Total Packages</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="font-semibold text-xl text-green-600">{provider.stats.activeLeads}</div>
                      <div className="text-sm text-green-600">Total Leads</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="font-semibold text-xl text-purple-600">{provider.stats.completedBookings}</div>
                      <div className="text-sm text-purple-600">Total Bookings</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <div className="font-semibold text-xl text-yellow-600">{provider.stats.rating}</div>
                      <div className="text-sm text-yellow-600">Avg Rating ({provider.stats.totalReviews} reviews)</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Join Date</label>
                    <p className="text-sm text-gray-900">{new Date(provider.joinDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(provider.status)}`}>
                        {provider.status}
                      </span>
                      {provider.isActive && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Active
                        </span>
                      )}
                      {provider.isFeatured && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Document Status */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Document Status</h3>
                <div className="space-y-3">
                  {/* Government ID */}
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <FileText size={18} className="text-blue-600" />
                        <div>
                          <span className="text-sm font-medium text-gray-900 block">Government ID - {provider.legalInfo.govIdType}</span>
                          <span className="text-xs text-gray-600">ID: {provider.legalInfo.govIdNumber}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        provider.documents.govId === 'uploaded' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {provider.documents.govId}
                      </span>
                    </div>
                    {provider.legalInfo.govIdDocument && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDocument(provider.legalInfo.govIdDocument, 'Government_ID')}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors"
                        >
                          <ExternalLink size={16} />
                          View Document
                        </button>
                        <button
                          onClick={() => handleDownloadDocument(provider.legalInfo.govIdDocument, 'Government_ID')}
                          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm font-medium transition-colors"
                        >
                          <Download size={16} />
                          Download
                        </button>
                      </div>
                    )}
                    {!provider.legalInfo.govIdDocument && (
                      <p className="text-sm text-gray-600 italic">No document uploaded</p>
                    )}
                  </div>

                  {/* Trade License */}
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg border border-purple-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <FileText size={18} className="text-purple-600" />
                        <div>
                          <span className="text-sm font-medium text-gray-900 block">Trade License</span>
                          <span className="text-xs text-gray-600">License: {provider.legalInfo.tradeLicenseNumber || 'N/A'}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        provider.documents.businessLicense === 'uploaded' 
                          ? 'bg-green-100 text-green-800'
                          : provider.documents.businessLicense === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {provider.documents.businessLicense}
                      </span>
                    </div>
                    {provider.legalInfo.tradeLicenseDocument && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDocument(provider.legalInfo.tradeLicenseDocument, 'Trade_License')}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium transition-colors"
                        >
                          <ExternalLink size={16} />
                          View Document
                        </button>
                        <button
                          onClick={() => handleDownloadDocument(provider.legalInfo.tradeLicenseDocument, 'Trade_License')}
                          className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 text-sm font-medium transition-colors"
                        >
                          <Download size={16} />
                          Download
                        </button>
                      </div>
                    )}
                    {!provider.legalInfo.tradeLicenseDocument && (
                      <p className="text-sm text-gray-600 italic">No document uploaded</p>
                    )}
                  </div>

                  {/* GST Certificate */}
                  <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <CreditCard size={18} className="text-green-600" />
                        <div>
                          <span className="text-sm font-medium text-gray-900 block">GST Certificate</span>
                          <span className="text-xs text-gray-600">GST: {provider.legalInfo.gstNumber || 'Not Provided'}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        provider.documents.gstCertificate === 'uploaded' 
                          ? 'bg-green-100 text-green-800'
                          : provider.documents.gstCertificate === 'not_provided'
                          ? 'bg-gray-100 text-gray-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {provider.documents.gstCertificate}
                      </span>
                    </div>
                    {provider.legalInfo.gstCertificate && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDocument(provider.legalInfo.gstCertificate, 'GST_Certificate')}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium transition-colors"
                        >
                          <ExternalLink size={16} />
                          View Document
                        </button>
                        <button
                          onClick={() => handleDownloadDocument(provider.legalInfo.gstCertificate, 'GST_Certificate')}
                          className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm font-medium transition-colors"
                        >
                          <Download size={16} />
                          Download
                        </button>
                      </div>
                    )}
                    {!provider.legalInfo.gstCertificate && (
                      <p className="text-sm text-gray-600 italic">No document uploaded</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Notes */}
            {provider.verification.notes && (
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-yellow-800 mb-2">Verification Notes:</h4>
                <p className="text-sm text-yellow-700">{provider.verification.notes}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex gap-3">
              {provider.status === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      handleStatusChange(provider.id, 'verified');
                      onClose();
                    }}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium transition-colors"
                  >
                    Approve Provider
                  </button>
                  <button
                    onClick={() => {
                      handleStatusChange(provider.id, 'rejected');
                      onClose();
                    }}
                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 font-medium transition-colors"
                  >
                    Reject Provider
                  </button>
                </>
              )}
              {provider.status === 'verified' && (
                <button
                  onClick={() => {
                    handleStatusChange(provider.id, 'rejected');
                    onClose();
                  }}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 font-medium transition-colors"
                >
                  Suspend Provider
                </button>
              )}
              {provider.status === 'rejected' && (
                <button
                  onClick={() => {
                    handleStatusChange(provider.id, 'verified');
                    onClose();
                  }}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium transition-colors"
                >
                  Reactivate Provider
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading providers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Provider Management</h1>
        <p className="text-gray-600">Manage and verify service providers on your platform</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Providers</p>
              <p className="text-2xl font-bold text-gray-900">{providers.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Users size={24} className="text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Verified</p>
              <p className="text-2xl font-bold text-green-600">{providers.filter(p => p.status === 'verified').length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle size={24} className="text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{providers.filter(p => p.status === 'pending').length}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertCircle size={24} className="text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-red-600">{providers.filter(p => p.status === 'rejected').length}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <XCircle size={24} className="text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search providers by name, email, company, or business type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProviders.map(provider => (
          <ProviderCard key={provider.id} provider={provider} />
        ))}
      </div>

      {filteredProviders.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Users size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No providers found</h3>
          <p className="text-gray-600">
            {searchTerm || filterStatus !== 'all' 
              ? "Try adjusting your search or filter criteria" 
              : "No service providers have registered yet"
            }
          </p>
        </div>
      )}

      {/* Provider Details Modal */}
      <ProviderDetailsModal
        provider={selectedProvider}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />
    </div>
  );
};

export default ProviderManagement;