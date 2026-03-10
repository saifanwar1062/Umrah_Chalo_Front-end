import React, { useState } from 'react';
import {
  Home,
  Package,
  Users,
  Bell,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  CreditCard,
  BarChart3,
  Shield,
  UserCheck,
  Calendar,
  Mail,
  Star,
  Upload,
  Eye,
  DollarSign,
  TrendingUp,
  UserPlus,
  CheckCircle,
  XCircle,
  Activity,
  Zap
} from 'lucide-react';

const Sidebar = ({ userRole, userData, onMenuSelect, activeMenu, creditBalance = null, isGrowthPlan = false }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  // Service Provider Menu Items
  const serviceProviderMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'packages', label: 'My Packages', icon: Package },
    { id: 'leads', label: 'Leads', icon: Users },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'upload', label: 'Upload Service', icon: Upload },
    { id: 'profile', label: 'Profile', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  // Super Admin Menu Items
  const superAdminMenuItems = [
    { id: 'dashboard', label: 'Admin Dashboard', icon: Home },
    { id: 'users', label: 'Users Management', icon: Users },
    { id: 'providers', label: 'Service Providers', icon: UserCheck },
    { id: 'packages', label: 'Package Management', icon: Package },
    { id: 'servicepackageverification', label: 'Package Verification ', icon: Shield },
    { id: 'serviceproviderverification', label: 'Provider Verification ', icon: Shield },
    { id: 'leads', label: 'Lead Management', icon: FileText },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    { id: 'service-image', label: 'Service image', icon: FileText },
    { id: 'banner-management', label: 'Banner Manage', icon: TrendingUp },
    { id: 'destination-management', label: 'Destination', icon: UserCheck },
    { id: 'analytics', label: 'Platform Analytics', icon: TrendingUp },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const menuItems = userRole === 'super_admin' ? superAdminMenuItems : serviceProviderMenuItems;

  const getSubscriptionBadge = () => {
    if (userRole === 'service_provider' && userData?.subscription) {
      const { plan, status } = userData.subscription;
      const badgeColor = plan === 'premium' ? 'bg-yellow-500' : 'bg-green-500';
      return (
        <div className={`${badgeColor} text-white text-xs px-2 py-1 rounded-full`}>
          {plan.toUpperCase()}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`bg-gradient-to-b from-green-800 to-green-900 text-white transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'
      } min-h-screen flex flex-col`}>

      {/* Header */}
      <div className="p-4 border-b border-green-700">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <span className="text-green-800 font-bold text-lg">🕌</span>
              </div>
              <div>
                <h2 className="text-lg font-bold">Umrah Chalo</h2>
                <p className="text-xs text-green-200">
                  {userRole === 'super_admin' ? 'Super Admin' : 'Service Provider'}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 hover:bg-green-700 rounded-md transition-colors"
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>
      </div>

      {/* User Info */}
      {!isCollapsed && (
        <div className="p-4 border-b border-green-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold">
                {userData?.full_name?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{userData?.full_name || 'User'}</p>
              <p className="text-xs text-green-200">{userData?.email || 'user@example.com'}</p>
              {getSubscriptionBadge()}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 py-4">
        <ul className="space-y-2 px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;

            return (
              <li key={item.id}>
                <button
                  onClick={() => onMenuSelect(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-green-700 text-white' 
                      : 'hover:bg-green-700/50 text-green-100'
                    }`}
                >
                  <Icon size={20} />
                  {!isCollapsed && (
                    <span className="text-sm font-medium ">{item.label}</span>
                  )}
                  {/* Credit badge for Subscription item */}
                  {!isCollapsed && item.id === 'subscription' && isGrowthPlan && creditBalance != null && (
                    <span className="flex items-center gap-0.5 bg-teal-500/30 text-teal-200 text-xs px-1.5 py-0.5 rounded-full">
                      <Zap size={10} />
                      {creditBalance}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Subscription Status (Service Provider only) */}
      {userRole === 'service_provider' && !isCollapsed && userData?.subscription && (
        <div className="p-4 border-t border-green-700">
          <div className="bg-green-700/50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Subscription</span>
              <span className={`text-xs px-2 py-1 rounded ${userData.subscription.status === 'active'
                  ? 'bg-green-500 text-white'
                  : 'bg-red-500 text-white'
                }`}>
                {userData.subscription.status}
              </span>
            </div>
            <p className="text-xs text-green-200">
              Plan: {userData.subscription.plan}
            </p>
            {isGrowthPlan && (
              <p className="text-xs text-teal-300 mt-1 flex items-center gap-1">
                <Zap size={10} /> Growth Plan — {creditBalance ?? 0} credits
              </p>
            )}
            <p className="text-xs text-green-200">
              Expires: {userData.subscription.expiryDate}
            </p>
          </div>
        </div>
      )}

      {/* Logout */}
      <div className="p-4 border-t border-green-700">
        <button
          onClick={() => onMenuSelect('logout')}
          className="w-full flex items-center space-x-3 px-3 py-2 text-red-300 hover:bg-red-600/20 rounded-lg transition-colors"
        >
          <LogOut size={20} />
          {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;