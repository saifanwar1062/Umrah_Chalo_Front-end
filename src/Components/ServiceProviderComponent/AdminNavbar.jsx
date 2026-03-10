import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  User, 
  Settings, 
  LogOut, 
  ChevronDown,
  Shield,
  Crown,
  Menu,
  X
} from 'lucide-react';
import apiClient from '../../services/apiClient';

const AdminNavbar = ({ userData, activeMenu, onMenuSelect, onToggleSidebar, isSidebarOpen }) => {
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);

  // Helper function to calculate time ago
  const getTimeAgo = (dateString) => {
    const now = new Date();
    const notificationDate = new Date(dateString);
    const diffInSeconds = Math.floor((now - notificationDate) / 1000);

    if (diffInSeconds < 60) {
      return `${diffInSeconds} seconds ago`;
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days !== 1 ? 's' : ''} ago`;
    }
  };

  // Fetch notifications from API
  const fetchNotifications = async () => {
    try {
      setIsLoadingNotifications(true);
      const response = await apiClient.get('notify/');
      // Transform API response to match component format
      const formattedNotifications = response.data.results.slice(0, 3).map(notification => ({
        id: notification.id,
        type: notification.type || 'general',
        title: notification.title || getNotificationTitle(notification.type),
        message: notification.message || notification.title,
        time: notification.created_at ? getTimeAgo(notification.created_at) : 'N/A',
        unread: !notification.is_read
      }));
      

      setNotifications(formattedNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Fallback to empty array on error
      setNotifications([]);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  // Helper function to generate titles based on notification type
  const getNotificationTitle = (type) => {
    const titles = {
      lead: 'New Lead Received',
      subscription: 'Subscription Update',
      system: 'System Notification',
      general: 'Notification'
    };
    return titles[type] || 'Notification';
  };

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
    
    // Optional: Set up polling for real-time updates
    const pollInterval = setInterval(fetchNotifications, 300000); // Poll every 30 seconds
    
    return () => clearInterval(pollInterval);
  }, []);

  // Mark notification as read
  const markNotificationAsRead = async (notificationId) => {
    try {
      await apiClient.patch(`notify/${notificationId}/`, { is_read: true });
      
      // Update local state
      setNotifications(prevNotifications =>
        prevNotifications.map(notification =>
          notification.id === notificationId
            ? { ...notification, unread: false }
            : notification
        )
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const unreadNotifications = notifications.filter(n => n.unread).length;

  const getPageTitle = () => {
    const titles = {
      dashboard: 'Dashboard',
      packages: 'Package Management',
      leads: 'Lead Management',
      subscription: 'Subscription Management',
      upload: 'Upload Service',
      profile: 'Profile Settings',
      notifications: 'Notification Center',
      analytics: 'Analytics',
      users: 'User Management',
      providers: 'Provider Management',
      verification: 'Verification Queue',
      subscriptions: 'Subscription Management',
      settings: 'System Settings'
    };
    return titles[activeMenu] || 'Dashboard';
  };

  const getRoleIcon = () => {
    if (userData?.role === 'super_admin') {
      return <Crown className="w-4 h-4 text-yellow-500" />;
    }
    return <Shield className="w-4 h-4 text-green-500" />;
  };

  const getRoleLabel = () => {
    if (userData?.role === 'super_admin') {
      return 'Super Admin';
    }
    return 'Service Provider';
  };

  const getSubscriptionBadge = () => {
    if (userData?.role === 'super_admin') return null;
    
    const { subscription } = userData || {};
    if (!subscription) return null;

    const badgeColors = {
      premium: 'bg-purple-100 text-purple-800',
      basic: 'bg-blue-100 text-blue-800',
      free: 'bg-gray-100 text-gray-800'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badgeColors[subscription.plan] || badgeColors.free}`}>
        {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)}
      </span>
    );
  };

  const handleProfileAction = (action) => {
    setIsProfileDropdownOpen(false);
    if (action === 'logout') {
      onMenuSelect('logout');
    } else if (action === 'profile') {
      onMenuSelect('profile');
    } else if (action === 'settings') {
      onMenuSelect('settings');
    }
  };

  const handleNotificationClick = async (notification) => {
    // Mark as read if unread
    if (notification.unread) {
      await markNotificationAsRead(notification.id);
    }
    
    setIsNotificationDropdownOpen(false);
    
    // Handle notification click - navigate to relevant page
    if (notification.type === 'lead') {
      onMenuSelect('leads');
    } else if (notification.type === 'subscription') {
      onMenuSelect('subscription');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search functionality
    console.log('Searching for:', searchQuery);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left section */}
          <div className="flex items-center space-x-4">
            {/* Mobile menu button */}
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {isSidebarOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>

            {/* Page title and breadcrumb */}
            <div className="flex flex-col">
              <h1 className="text-lg font-semibold text-gray-900">
                {getPageTitle()}
              </h1>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                {getRoleIcon()}
                <span>{getRoleLabel()}</span>
                {getSubscriptionBadge()}
              </div>
            </div>
          </div>

         

          {/* Right section */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationDropdownOpen(!isNotificationDropdownOpen)}
                className="relative p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <Bell className="w-6 h-6" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {/* Responsive notification dropdown */}
              {isNotificationDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 md:w-80 lg:w-80 xl:w-96 max-w-[calc(100vw-2rem)] bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium text-gray-900">Notifications</h3>
                      {isLoadingNotifications && (
                        <div className="w-4 h-4 border-2 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
                      )}
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">
                        {isLoadingNotifications ? 'Loading notifications...' : 'No notifications'}
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                            notification.unread ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {notification.title}
                              </p>
                              <p className="text-sm text-gray-500 mt-1 break-words">
                                {notification.message}
                              </p>
                              <p className="text-xs text-gray-400 mt-2">
                                {notification.time}
                              </p>
                            </div>
                            {notification.unread && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 ml-2"></div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-4 text-center">
                    <button
                      onClick={() => {
                        setIsNotificationDropdownOpen(false);
                        onMenuSelect('notifications');
                      }}
                      className="text-sm text-green-600 hover:text-green-700 font-medium"
                    >
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center space-x-3 p-2 text-sm rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-700">
                    {userData?.full_name || 'User'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {userData?.profile?.company || userData?.email}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {/* Profile dropdown menu */}
              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-200">
                    <p className="text-sm font-medium text-gray-900">
                      {userData?.full_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {userData?.email}
                    </p>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => handleProfileAction('profile')}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <User className="w-4 h-4 mr-3" />
                      Profile Settings
                    </button>
                    {userData?.role === 'super_admin' && (
                      <button
                        onClick={() => handleProfileAction('settings')}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Settings className="w-4 h-4 mr-3" />
                        System Settings
                      </button>
                    )}
                    <hr className="my-1" />
                    <button
                      onClick={() => handleProfileAction('logout')}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </nav>
  );
};

export default AdminNavbar;