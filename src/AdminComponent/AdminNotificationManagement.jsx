import React, { useState, useEffect } from 'react';
import { Bell, Users, Send, AlertCircle, CheckCircle, Clock, RotateCcw, Plus, Filter, Search, Eye, Trash2, BarChart3, Mail, Smartphone, Monitor } from 'lucide-react';
import apiClient from '../services/apiClient';

const AdminNotificationManagement = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [deliveryStats, setDeliveryStats] = useState(null);
  const [notificationLogs, setNotificationLogs] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);

  // Load dashboard data
  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboardStats();
    } else if (activeTab === 'logs') {
      loadNotificationLogs();
      loadDeliveryStats();
    }
  }, [activeTab]);

  const loadDashboardStats = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('notify/admin/notifications/dashboard_stats/');
      setDashboardStats(response.data);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDeliveryStats = async () => {
    try {
      const response = await apiClient.get('notify/logs/delivery_stats/');
      setDeliveryStats(response.data);
    } catch (error) {
      console.error('Failed to load delivery stats:', error);
    }
  };

  const loadNotificationLogs = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('notify/logs/');
      setNotificationLogs(response.data);
    } catch (error) {
      console.error('Failed to load notification logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const resendFailedNotifications = async () => {
    setLoading(true);
    try {
      const response = await apiClient.post('notify/admin/notifications/resend_failed/');
      alert(response.data.message);
      loadDashboardStats();
    } catch (error) {
      alert('Failed to resend notifications');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color.replace('text-', 'bg-').replace('-600', '-100')}`}>
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
      </div>
    </div>
  );

  const BulkNotificationModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
      title: '',
      message: '',
      target_user_type: 'all',
      priority: 'medium',
      send_email: true,
      send_sms: false,
      send_app: true
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
        const response = await apiClient.post('notify/bulk/', formData);
        alert(response.data.message);
        onClose();
        setFormData({
          title: '',
          message: '',
          target_user_type: 'all',
          priority: 'medium',
          send_email: true,
          send_sms: false,
          send_app: true
        });
      } catch (error) {
        alert('Failed to send bulk notification');
      } finally {
        setLoading(false);
      }
    };

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 text-black">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h3 className="text-lg font-semibold mb-4">Send Bulk Notification</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                rows={4}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Users</label>
              <select
                value={formData.target_user_type}
                onChange={(e) => setFormData({...formData, target_user_type: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Users</option>
                <option value="pilgrim">Pilgrims</option>
                <option value="provider">Service Providers</option>
                <option value="admin">Admins</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({...formData, priority: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Channels</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.send_email}
                    onChange={(e) => setFormData({...formData, send_email: e.target.checked})}
                    className="mr-2"
                  />
                  Email
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.send_sms}
                    onChange={(e) => setFormData({...formData, send_sms: e.target.checked})}
                    className="mr-2"
                  />
                  SMS
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.send_app}
                    onChange={(e) => setFormData({...formData, send_app: e.target.checked})}
                    className="mr-2"
                  />
                  App
                </label>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Notification'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const ManualNotificationModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
      user_ids: '',
      notification_type: 'lead_received',
      title: '',
      message: '',
      priority: 'medium',
      channels: {
        send_email: true,
        send_sms: false,
        send_app: true
      }
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
        const payload = {
          ...formData,
          user_ids: formData.user_ids.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id)),
          ...formData.channels
        };
        const response = await apiClient.post('notify/manual/send/', payload);
        alert(response.data.message);
        onClose();
        setFormData({
          user_ids: '',
          notification_type: 'lead_received',
          title: '',
          message: '',
          priority: 'medium',
          channels: {
            send_email: true,
            send_sms: false,
            send_app: true
          }
        });
      } catch (error) {
        alert('Failed to send manual notification');
      } finally {
        setLoading(false);
      }
    };

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 text-black">
        <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
          <h3 className="text-lg font-semibold mb-4">Send Manual Notification</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User IDs (comma-separated)</label>
              <input
                type="text"
                value={formData.user_ids}
                onChange={(e) => setFormData({...formData, user_ids: e.target.value})}
                placeholder="1,2,3,4"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notification Type</label>
              <select
                value={formData.notification_type}
                onChange={(e) => setFormData({...formData, notification_type: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="lead_received">Lead Received</option>
                <option value="subscription_expiry">Subscription Expiry</option>
                <option value="package_approved">Package Approved</option>
                <option value="package_rejected">Package Rejected</option>
                <option value="payment_success">Payment Success</option>
                <option value="welcome">Welcome</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                rows={4}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({...formData, priority: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Channels</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.channels.send_email}
                    onChange={(e) => setFormData({
                      ...formData, 
                      channels: {...formData.channels, send_email: e.target.checked}
                    })}
                    className="mr-2"
                  />
                  Email
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.channels.send_sms}
                    onChange={(e) => setFormData({
                      ...formData, 
                      channels: {...formData.channels, send_sms: e.target.checked}
                    })}
                    className="mr-2"
                  />
                  SMS
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.channels.send_app}
                    onChange={(e) => setFormData({
                      ...formData, 
                      channels: {...formData.channels, send_app: e.target.checked}
                    })}
                    className="mr-2"
                  />
                  App
                </label>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Notification'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const DashboardTab = () => {
    if (loading && !dashboardStats) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    return (
      <div className="space-y-6 text-black">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Notifications"
            value={dashboardStats?.total_notifications?.toLocaleString() || '0'}
            icon={Bell}
            color="text-blue-600"
          />
          <StatCard
            title="Sent Successfully"
            value={dashboardStats?.sent_notifications?.toLocaleString() || '0'}
            icon={CheckCircle}
            color="text-green-600"
          />
          <StatCard
            title="Failed"
            value={dashboardStats?.failed_notifications?.toLocaleString() || '0'}
            icon={AlertCircle}
            color="text-red-600"
          />
          <StatCard
            title="Pending"
            value={dashboardStats?.pending_notifications?.toLocaleString() || '0'}
            icon={Clock}
            color="text-yellow-600"
          />
        </div>

        {/* Success Rate */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Success Rate</h3>
          <div className="flex items-center">
            <div className="flex-1 bg-gray-200 rounded-full h-4">
              <div 
                className="bg-green-500 h-4 rounded-full" 
                style={{ width: `${dashboardStats?.success_rate || 0}%` }}
              ></div>
            </div>
            <span className="ml-4 text-lg font-semibold text-green-600">
              {dashboardStats?.success_rate?.toFixed(1) || '0'}%
            </span>
          </div>
        </div>

        {/* Notification Types */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Notifications by Type</h3>
          <div className="space-y-3">
            {dashboardStats?.type_stats?.map((stat, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm text-gray-600 capitalize">
                  {stat.template__notification_type?.replace('_', ' ')}
                </span>
                <span className="font-medium">{stat.count?.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => setShowBulkModal(true)}
              className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Send className="h-4 w-4 mr-2" />
              Send Bulk
            </button>
            <button
              onClick={() => setShowManualModal(true)}
              className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Manual Send
            </button>
            <button
              onClick={resendFailedNotifications}
              disabled={loading}
              className="flex items-center justify-center px-4 py-3 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Retry Failed
            </button>
          </div>
        </div>
      </div>
    );
  };

  const LogsTab = () => {
    if (loading && notificationLogs.length === 0) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    return (
      <div className="space-y-6 text-black">
        {/* Delivery Stats */}
        {deliveryStats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Email Delivery</h3>
                <Mail className="h-5 w-5 text-blue-600" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total:</span>
                  <span>{deliveryStats.channel_stats.email.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivered:</span>
                  <span className="text-green-600">{deliveryStats.channel_stats.email.delivered.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Failed:</span>
                  <span className="text-red-600">{deliveryStats.channel_stats.email.failed.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">SMS Delivery</h3>
                <Smartphone className="h-5 w-5 text-green-600" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total:</span>
                  <span>{deliveryStats.channel_stats.sms.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivered:</span>
                  <span className="text-green-600">{deliveryStats.channel_stats.sms.delivered.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Failed:</span>
                  <span className="text-red-600">{deliveryStats.channel_stats.sms.failed.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">App Delivery</h3>
                <Monitor className="h-5 w-5 text-purple-600" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total:</span>
                  <span>{deliveryStats.channel_stats.app.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivered:</span>
                  <span className="text-green-600">{deliveryStats.channel_stats.app.delivered.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Failed:</span>
                  <span className="text-red-600">{deliveryStats.channel_stats.app.failed.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Notification Logs Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-semibold">Notification Logs</h3>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  className="pl-9 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button className="p-2 border border-gray-300 rounded-md hover:bg-gray-50">
                <Filter className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Notification
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Recipient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Channel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sent At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Error
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {notificationLogs.map((log) => (<tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {log.notification_title}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{log.recipient}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {log.channel === 'email' && <Mail className="h-4 w-4 mr-2 text-blue-600" />}
                        {log.channel === 'sms' && <Smartphone className="h-4 w-4 mr-2 text-green-600" />}
                        {log.channel === 'app' && <Monitor className="h-4 w-4 mr-2 text-purple-600" />}
                        <span className="text-sm text-gray-900 capitalize">{log.channel}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        log.delivered 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {log.delivered ? 'Delivered' : 'Failed'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(log.sent_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                      {log.error_message || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {notificationLogs.length === 0 && (
            <div className="text-center py-12">
              <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No logs found</h3>
              <p className="text-gray-500">No notification logs to display.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const AnalyticsTab = () => {
    return (
      <div className="space-y-6">
        {/* Activity Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Weekly Activity</h3>
          <div className="h-64 flex items-end justify-between space-x-2">
            {dashboardStats?.recent_activity?.map((activity, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div 
                  className="bg-blue-500 w-full rounded-t"
                  style={{ 
                    height: `${(activity.count / Math.max(...(dashboardStats?.recent_activity?.map(a => a.count) || [1]))) * 200}px`,
                    minHeight: '10px'
                  }}
                ></div>
                <div className="text-xs text-gray-500 mt-2 text-center">
                  {new Date(activity.created_at__date).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </div>
                <div className="text-xs font-medium text-gray-700">
                  {activity.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Delivery Performance</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Overall Delivery Rate</span>
                <span className="font-medium text-green-600">
                  {deliveryStats ? ((deliveryStats.delivered_logs / deliveryStats.total_logs) * 100).toFixed(1) : '0'}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Average Response Time</span>
                <span className="font-medium">2.3s</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Queue Processing</span>
                <span className="font-medium text-blue-600">Real-time</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Channel Performance</h3>
            <div className="space-y-4">
              {deliveryStats && Object.entries(deliveryStats.channel_stats).map(([channel, stats]) => (
                <div key={channel} className="flex justify-between items-center">
                  <div className="flex items-center">
                    {channel === 'email' && <Mail className="h-4 w-4 mr-2 text-blue-600" />}
                    {channel === 'sms' && <Smartphone className="h-4 w-4 mr-2 text-green-600" />}
                    {channel === 'app' && <Monitor className="h-4 w-4 mr-2 text-purple-600" />}
                    <span className="text-sm text-gray-600 capitalize">{channel}</span>
                  </div>
                  <span className="font-medium">
                    {((stats.delivered / stats.total) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Notification Management</h1>
          <p className="text-gray-600 mt-2">Monitor and manage system notifications</p>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'logs', label: 'Logs & Analytics', icon: Eye },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'logs' && <LogsTab />}

        {/* Modals */}
        <BulkNotificationModal 
          isOpen={showBulkModal} 
          onClose={() => setShowBulkModal(false)} 
        />
        <ManualNotificationModal 
          isOpen={showManualModal} 
          onClose={() => setShowManualModal(false)} 
        />
      </div>
    </div>
  );
};

export default AdminNotificationManagement;