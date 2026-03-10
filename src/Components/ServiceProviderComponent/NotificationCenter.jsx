import React, { useState, useEffect } from 'react';
import { Bell, Mail, MessageSquare, AlertCircle, CheckCircle, Info, X, Search, Filter, Users, Package, CreditCard, Star, Phone, Eye, Trash2, RefreshCw, Menu } from 'lucide-react';
import apiClient from '../../services/apiClient';

// Notification API Service for Service Providers
const notificationAPI = {
  getUserNotifications: () => apiClient.get('notify/'),
  getUnreadNotifications: () => apiClient.get('notify/unread/'),
  markAsRead: (id) => apiClient.post(`notify/${id}/read/`),
  markAllAsRead: () => apiClient.post('notify/mark-all-read/'),
  deleteNotification: (id) => apiClient.delete(`notify/${id}/`),
  getPreferences: () => apiClient.get('notify/preferences/'),
  updatePreferences: (data) => apiClient.put('notify/preferences/', data),
};

const ServiceProviderNotifications = ({ userData }) => {
  const [activeTab, setActiveTab] = useState('notifications');
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters and search
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  
  // Modals
  const [showDetails, setShowDetails] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);

  // Load data on mount
  useEffect(() => {
    loadNotifications();
    loadPreferences();
  }, []);

  // Filter notifications
  useEffect(() => {
    let filtered = notifications;

    if (searchTerm) {
      filtered = filtered.filter(notification =>
        notification.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notification.message?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(notification => 
        notification.template?.notification_type === filterType
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(notification => notification.status === filterStatus);
    }

    setFilteredNotifications(filtered);
  }, [notifications, searchTerm, filterType, filterStatus]);

  // API calls
  const loadNotifications = async () => {
    setLoading(true);
    try {
      const response = await notificationAPI.getUserNotifications();
      setNotifications(response.data.results || response.data || []);
      setError('');
    } catch (err) {
      setError('Failed to load notifications');
      console.error('Load notifications error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPreferences = async () => {
    try {
      const response = await notificationAPI.getPreferences();
      setPreferences(response.data || {});
    } catch (err) {
      console.error('Load preferences error:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationAPI.markAsRead(notificationId);
      setNotifications(notifications.map(notification =>
        notification.id === notificationId
          ? { ...notification, status: 'read', read_at: new Date().toISOString() }
          : notification
      ));
      setSuccess('Notification marked as read');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to mark as read');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications(notifications.map(notification => ({
        ...notification,
        status: 'read',
        read_at: new Date().toISOString()
      })));
      setSuccess('All notifications marked as read');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to mark all as read');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    try {
      await notificationAPI.deleteNotification(notificationId);
      setNotifications(notifications.filter(notification => notification.id !== notificationId));
      setSuccess('Notification deleted');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete notification');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleUpdatePreferences = async (updatedPrefs) => {
    try {
      await notificationAPI.updatePreferences({ 
        user_id: userData.id, 
        ...updatedPrefs 
      });
      setPreferences({ ...preferences, ...updatedPrefs });
      setSuccess('Preferences updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to update preferences');
      setTimeout(() => setError(''), 3000);
    }
  };

  // Utility functions
  const getTypeIcon = (type) => {
    switch (type) {
      case 'lead_received':
        return <Users className="h-4 w-4 sm:h-5 sm:w-5" />;
      case 'subscription_expiry':
      case 'subscription_reminder':
        return <CreditCard className="h-4 w-4 sm:h-5 sm:w-5" />;
      case 'package_approved':
      case 'package_rejected':
      case 'package_upload_reminder':
        return <Package className="h-4 w-4 sm:h-5 sm:w-5" />;
      case 'new_review':
        return <Star className="h-4 w-4 sm:h-5 sm:w-5" />;
      case 'payment_success':
      case 'payment_failed':
        return <CreditCard className="h-4 w-4 sm:h-5 sm:w-5" />;
      case 'verification_complete':
        return <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" />;
      default:
        return <Bell className="h-4 w-4 sm:h-5 sm:w-5" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'lead_received':
        return 'bg-blue-100 text-blue-800';
      case 'subscription_expiry':
      case 'subscription_reminder':
        return 'bg-purple-100 text-purple-800';
      case 'package_approved':
        return 'bg-green-100 text-green-800';
      case 'package_rejected':
        return 'bg-red-100 text-red-800';
      case 'new_review':
        return 'bg-yellow-100 text-yellow-800';
      case 'payment_success':
        return 'bg-green-100 text-green-800';
      case 'payment_failed':
        return 'bg-red-100 text-red-800';
      case 'verification_complete':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-red-600';
      case 'high':
        return 'border-l-red-500';
      case 'medium':
        return 'border-l-yellow-500';
      case 'low':
        return 'border-l-green-500';
      default:
        return 'border-l-gray-300';
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Stats calculations
  const unreadCount = notifications.filter(n => n.status === 'unread').length;
  const highPriorityCount = notifications.filter(n => n.priority === 'high' || n.priority === 'urgent').length;
  const actionRequiredCount = notifications.filter(n => 
    ['package_rejected', 'subscription_expiry', 'verification_complete'].includes(n.template?.notification_type)
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-3 sm:p-4 lg:p-6">
        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">My Notifications</h1>
          <p className="text-sm sm:text-base text-gray-600">View your notifications and manage preferences</p>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-4 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-sm sm:text-base">
            <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 mr-2 flex-shrink-0" />
            <span className="text-red-700 flex-1">{error}</span>
            <button onClick={() => setError('')} className="ml-2 text-red-500 flex-shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg flex items-center text-sm sm:text-base">
            <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 flex-shrink-0" />
            <span className="text-green-700 flex-1">{success}</span>
            <button onClick={() => setSuccess('')} className="ml-2 text-green-500 flex-shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6">
          <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Total</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">{notifications.length}</p>
              </div>
              <div className="bg-blue-100 p-2 sm:p-3 rounded-full">
                <Bell className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Unread</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-red-600">{unreadCount}</p>
              </div>
              <div className="bg-red-100 p-2 sm:p-3 rounded-full">
                <Mail className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">High Priority</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-orange-600">{highPriorityCount}</p>
              </div>
              <div className="bg-orange-100 p-2 sm:p-3 rounded-full">
                <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-3 sm:p-4 lg:p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Action Required</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-600">{actionRequiredCount}</p>
              </div>
              <div className="bg-purple-100 p-2 sm:p-3 rounded-full">
                <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-4 sm:mb-6">
          <nav className="flex space-x-4 sm:space-x-8 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('notifications')}
              className={`py-2 px-1 border-b-2 font-medium text-sm sm:text-base ${
                activeTab === 'notifications'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Notifications
            </button>
            <button
              onClick={() => setActiveTab('preferences')}
              className={`py-2 px-1 border-b-2 font-medium text-sm sm:text-base ${
                activeTab === 'preferences'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Preferences
            </button>
          </nav>
        </div>

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <>
            {/* Search and Filter */}
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm mb-4 sm:mb-6">
              {/* Search Bar */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 sm:py-3 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base"
                />
              </div>

              {/* Mobile Filter Toggle */}
              <div className="flex justify-between items-center mb-4 sm:hidden">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm"
                >
                  <Filter className="h-4 w-4" />
                  <span>Filters</span>
                </button>
              </div>

              {/* Filters */}
              <div className={`${showFilters ? 'block' : 'hidden'} sm:block`}>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-3 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base flex-1 sm:flex-none sm:min-w-[180px]"
                  >
                    <option value="all">All Types</option>
                    <option value="lead_received">Lead Received</option>
                    <option value="subscription_expiry">Subscription Expiry</option>
                    <option value="package_approved">Package Approved</option>
                    <option value="package_rejected">Package Rejected</option>
                    <option value="new_review">New Review</option>
                    <option value="payment_success">Payment Success</option>
                    <option value="verification_complete">Verification</option>
                  </select>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm sm:text-base flex-1 sm:flex-none sm:min-w-[140px]"
                  >
                    <option value="all">All Status</option>
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleMarkAllAsRead}
                    className="px-3 py-2 text-xs sm:text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
                    disabled={loading}
                  >
                    Mark All as Read
                  </button>
                  <button
                    onClick={loadNotifications}
                    className="px-3 py-2 text-xs sm:text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 flex items-center space-x-2 disabled:opacity-50"
                    disabled={loading}
                  >
                    <RefreshCw className={`h-3 w-3 sm:h-4 sm:w-4 ${loading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
                <div className="text-xs sm:text-sm text-gray-500">
                  {filteredNotifications.length} of {notifications.length} notifications
                </div>
              </div>
            </div>

            {/* Notifications List */}
            <div className="space-y-3 sm:space-y-4">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`bg-white rounded-lg shadow-sm border-l-4 ${getPriorityColor(notification.priority)} ${
                    notification.status === 'unread' ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="p-3 sm:p-4 lg:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-3 sm:space-y-0">
                      <div className="flex items-start space-x-3 flex-1 min-w-0">
                        <div className={`p-2 rounded-full ${getTypeColor(notification.template?.notification_type || 'info')} flex-shrink-0`}>
                          {getTypeIcon(notification.template?.notification_type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1 flex-wrap">
                            <h3 className="font-semibold text-gray-900 text-sm sm:text-base break-words">{notification.title}</h3>
                            {notification.status === 'unread' && (
                              <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></span>
                            )}
                            <span className={`px-2 py-1 text-xs rounded-full flex-shrink-0 ${
                              notification.priority === 'urgent' || notification.priority === 'high' 
                                ? 'bg-red-100 text-red-800' 
                                : notification.priority === 'medium' 
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-green-100 text-green-800'
                            }`}>
                              {notification.priority}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-2 text-sm sm:text-base break-words">{notification.message}</p>
                          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-500">
                            <span className="break-all">{formatTimestamp(notification.created_at)}</span>
                            {notification.sent_at && (
                              <>
                                <span className="hidden sm:inline">•</span>
                                <span className="break-all">Sent: {formatTimestamp(notification.sent_at)}</span>
                              </>
                            )}
                            <span className="hidden sm:inline">•</span>
                            <div className="flex items-center space-x-1">
                              <span>Via:</span>
                              {notification.email_sent && <Mail className="h-3 w-3" />}
                              {notification.sms_sent && <Phone className="h-3 w-3" />}
                              {notification.app_sent && <MessageSquare className="h-3 w-3" />}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex items-center space-x-2 sm:flex-col sm:space-x-0 sm:space-y-2 flex-shrink-0">
                        <button
                          onClick={() => {
                            setSelectedNotification(notification);
                            setShowDetails(true);
                            if (notification.status === 'unread') {
                              handleMarkAsRead(notification.id);
                            }
                          }}
                          className="text-blue-600 hover:text-blue-900 text-xs sm:text-sm flex items-center space-x-1 px-2 py-1 rounded hover:bg-blue-50"
                        >
                          <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span className="hidden sm:inline">View</span>
                        </button>
                        {notification.status === 'unread' && (
                          <button
                            onClick={() => handleMarkAsRead(notification.id)}
                            className="text-green-600 hover:text-green-900 text-xs sm:text-sm px-2 py-1 rounded hover:bg-green-50"
                          >
                            <span className="hidden sm:inline">Mark Read</span>
                            <span className="sm:hidden">Read</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteNotification(notification.id)}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {filteredNotifications.length === 0 && !loading && (
              <div className="text-center py-8 sm:py-12">
                <Bell className="mx-auto h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No notifications found</h3>
                <p className="mt-1 text-sm text-gray-500 px-4">
                  {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No notifications available at this time.'}
                </p>
              </div>
            )}
          </>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm text-black">
            <h3 className="text-lg font-semibold mb-6">Notification Preferences</h3>
            
            {preferences && (
              <div className="space-y-6">
                {/* Email Notifications */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-4 text-base sm:text-lg">Email Notifications</h4>
                  <div className="space-y-3">
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={preferences.email_lead_received || false}
                        onChange={(e) => handleUpdatePreferences({ email_lead_received: e.target.checked })}
                        className="mt-1 flex-shrink-0"
                      />
                      <div>
                        <span className="text-sm sm:text-base">New lead notifications</span>
                        <p className="text-xs sm:text-sm text-gray-500">Get notified when you receive new leads</p>
                      </div>
                    </label>
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={preferences.email_subscription_expiry || false}
                        onChange={(e) => handleUpdatePreferences({ email_subscription_expiry: e.target.checked })}
                        className="mt-1 flex-shrink-0"
                      />
                      <div>
                        <span className="text-sm sm:text-base">Subscription expiry reminders</span>
                        <p className="text-xs sm:text-sm text-gray-500">Receive alerts before your subscription expires</p>
                      </div>
                    </label>
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={preferences.email_package_updates || false}
                        onChange={(e) => handleUpdatePreferences({ email_package_updates: e.target.checked })}
                        className="mt-1 flex-shrink-0"
                      />
                      <div>
                        <span className="text-sm sm:text-base">Package approval/rejection updates</span>
                        <p className="text-xs sm:text-sm text-gray-500">Get updates on your package status changes</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* SMS Notifications */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-4 text-base sm:text-lg">SMS Notifications</h4>
                  <div className="space-y-3">
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={preferences.sms_lead_received || false}
                        onChange={(e) => handleUpdatePreferences({ sms_lead_received: e.target.checked })}
                        className="mt-1 flex-shrink-0"
                      />
                      <div>
                        <span className="text-sm sm:text-base">New lead notifications</span>
                        <p className="text-xs sm:text-sm text-gray-500">Get SMS alerts for new leads</p>
                      </div>
                    </label>
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={preferences.sms_urgent_only || false}
                        onChange={(e) => handleUpdatePreferences({ sms_urgent_only: e.target.checked })}
                        className="mt-1 flex-shrink-0"
                      />
                      <div>
                        <span className="text-sm sm:text-base">Urgent notifications only</span>
                        <p className="text-xs sm:text-sm text-gray-500">Only receive SMS for urgent notifications</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* App Notifications */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-4 text-base sm:text-lg">App Notifications</h4>
                  <div className="space-y-3">
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={preferences.app_notifications !== false}
                        onChange={(e) => handleUpdatePreferences({ app_notifications: e.target.checked })}
                        className="mt-1 flex-shrink-0"
                      />
                      <div>
                        <span className="text-sm sm:text-base">Enable app notifications</span>
                        <p className="text-xs sm:text-sm text-gray-500">Receive notifications within the app</p>
                      </div>
                    </label>
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={preferences.app_sound || false}
                        onChange={(e) => handleUpdatePreferences({ app_sound: e.target.checked })}
                        className="mt-1 flex-shrink-0"
                      />
                      <div>
                        <span className="text-sm sm:text-base">Notification sounds</span>
                        <p className="text-xs sm:text-sm text-gray-500">Play sound when notifications arrive</p>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {!preferences && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading preferences...</p>
              </div>
            )}
          </div>
        )}

        {/* Notification Details Modal */}
        {showDetails && selectedNotification && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 p-4">
            <div className="relative top-4 sm:top-20 mx-auto p-4 sm:p-5 border w-full max-w-md sm:max-w-lg shadow-lg rounded-md bg-white">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base sm:text-lg font-semibold">Notification Details</h3>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <p className="text-sm text-gray-900 break-words">{selectedNotification.title}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <p className="text-sm text-gray-900 break-words">{selectedNotification.message}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <p className="text-sm text-gray-900">{selectedNotification.template?.notification_type || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      selectedNotification.priority === 'urgent' || selectedNotification.priority === 'high' 
                        ? 'bg-red-100 text-red-800' 
                        : selectedNotification.priority === 'medium' 
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                    }`}>
                      {selectedNotification.priority}
                    </span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <p className="text-sm text-gray-900">{selectedNotification.status}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
                    <p className="text-sm text-gray-900 break-all">{formatTimestamp(selectedNotification.created_at)}</p>
                  </div>
                </div>
                
                {selectedNotification.sent_at && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sent</label>
                    <p className="text-sm text-gray-900 break-all">{formatTimestamp(selectedNotification.sent_at)}</p>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Channels</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedNotification.email_sent && (
                      <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                        <Mail className="h-3 w-3 mr-1" />
                        Email
                      </span>
                    )}
                    {selectedNotification.sms_sent && (
                      <span className="inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                        <Phone className="h-3 w-3 mr-1" />
                        SMS
                      </span>
                    )}
                    {selectedNotification.app_sent && (
                      <span className="inline-flex items-center px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">
                        <MessageSquare className="h-3 w-3 mr-1" />
                        App
                      </span>
                    )}
                    {!selectedNotification.email_sent && !selectedNotification.sms_sent && !selectedNotification.app_sent && (
                      <span className="text-xs text-gray-500">No delivery channels recorded</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                {selectedNotification.status === 'unread' && (
                  <button
                    onClick={() => {
                      handleMarkAsRead(selectedNotification.id);
                      setShowDetails(false);
                    }}
                    className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Mark as Read
                  </button>
                )}
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 text-sm bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg">
              <div className="flex items-center space-x-3">
                <RefreshCw className="h-5 w-5 sm:h-6 sm:w-6 animate-spin text-green-600" />
                <span className="text-gray-700 text-sm sm:text-base">Loading...</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceProviderNotifications;