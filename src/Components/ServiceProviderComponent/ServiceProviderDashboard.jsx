import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Users,
  Package,
  Bell,
  Star,
  Eye,
  Calendar,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  AlertCircle,
  Info,
  Coins,
  Zap
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { fetchCreditWallet } from '../../services/growthPlanService';
import { Link } from 'react-router-dom';

const ServiceProviderDashboard = ({ userData, onMenuSelect }) => {
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalPackages: 0,
      activePackages: 0,
      totalServices: 0,
      totalLeads: 0,
      newLeads: 0,
      totalViews: 0,
      averageRating: 0,
      subscriptionStatus: 'free'
    },
    recentLeads: [],
    packages: [],
    services: [],
    notifications: [],
    subscriptionInfo: null,
    profileData: null
  });

  const [creditWallet, setCreditWallet] = useState(null);
  const [isGrowthPlan, setIsGrowthPlan] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        leadsResponse,
        packagesResponse,
        servicesResponse,
        subscriptionResponse,
        notificationsResponse,
        profileResponse
      ] = await Promise.allSettled([
        apiClient.get('leads/distributions/'),
        apiClient.get('packages-pack/package/packages/'),
        apiClient.get('services-pack/services/my_services/'),
        apiClient.get('subscriptions/subscriptions/current/'),
        apiClient.get('notify/'),
        apiClient.get('authenticate/providers/service-provider/me/')
      ]);

      // Fetch credit wallet in parallel (non-blocking)
      fetchCreditWallet().then(walletResult => {
        if (walletResult.success && walletResult.data) {
          setCreditWallet(walletResult.data);
        }
      });

      // Leads
      const leads = leadsResponse.status === 'fulfilled' ? leadsResponse.value.data.results : [];
      const newLeads = leads.filter(lead => {
        const leadDate = new Date(lead.created_at || lead.applied_date);
        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
        return leadDate >= threeDaysAgo;
      });

      // Packages
      const packages = packagesResponse.status === 'fulfilled'
        ? packagesResponse.value.data.results || []
        : [];
      const activePackages = packages.filter(pkg => pkg.status === 'active' || pkg.is_active);

      // Services
      const services = servicesResponse.status === 'fulfilled'
        ? servicesResponse.value.data.results || []
        : [];

      // Subscription

      const subscription = subscriptionResponse.status === 'fulfilled'
        ? subscriptionResponse.value.data
        : null;

      // Check growth plan status
      const planType = subscription?.plan_details?.plan_type || '';
      setIsGrowthPlan(subscription?.plan_details?.is_growth_plan || planType === 'growth');
      // Notifications
      const notifications = notificationsResponse.status === 'fulfilled'
        ? notificationsResponse.value.data.results || []
        : [];

      // Total views (aggregate from both)
      const totalViews = [
        ...packages.map(pkg => pkg.views_count || 0),
        ...services.map(srv => srv.views_count || 0)
      ].reduce((sum, v) => sum + v, 0);

      // Average rating (handle both rating formats)
      const ratingsData = [
        ...packages.map(pkg => parseFloat(pkg.rating || pkg.average_rating || 0)),
        ...services.map(srv => parseFloat(srv.average_rating || srv.rating || 0))
      ].filter(r => !isNaN(r));
      const averageRating = ratingsData.length
        ? ratingsData.reduce((sum, r) => sum + r, 0) / ratingsData.length
        : 0;

      // Subscription days left
      let daysLeft = 0;
      if (subscription?.end_date) {
        const expiryDate = new Date(subscription.end_date);
        const today = new Date();
        daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
      }

      const dashboardStats = {
        stats: {
          totalPackages: packages.length,
          activePackages: activePackages.length,
          totalServices: services.length,
          totalLeads: leads.length,
          newLeads: newLeads.length,
          totalViews,
          averageRating: parseFloat(averageRating.toFixed(1)),
          subscriptionStatus: subscription?.plan_details?.name || 'free'
        },
        recentLeads: leads.slice(0, 3).map(lead => ({
          id: lead.id,
          customerName: lead.lead_details.full_name || 'N/A',
          email: lead.lead_details.email || 'N/A',
          phone: lead.lead_details.phone || 'N/A',
          packageType: lead.lead_details.package_type || lead.lead_details.service_type || 'General',
          packageName: lead.lead_details.title || lead.lead_details.service_name || 'N/A',
          appliedDate: lead.lead_details.created_at
            ? new Date(lead.created_at).toISOString().split('T')[0]
            : 'N/A',
          status: lead.lead_details.status || 'new',
          services: lead.lead_details.services || []
        })),
        packages: packages.slice(0, 3).map(pkg => ({
          id: pkg.id,
          name: pkg.name || pkg.title,
          views: pkg.views_count || 0,
          leads: pkg.leads_count || 0,
          rating: parseFloat(pkg.rating || pkg.average_rating || 0),
          status: pkg.status || (pkg.is_active ? 'active' : 'inactive'),
          price: pkg.final_price
            ? `₹${Number(pkg.final_price).toLocaleString()}`
            : 'N/A'
        })),
        services,
        notifications: notifications.slice(0, 3).map(notification => ({
          id: notification.id,
          type: notification.type || 'general',
          message: notification.message || notification.title,
          time: notification.created_at ? getTimeAgo(notification.created_at) : 'N/A',
          read: notification.is_read || false
        })),
        subscriptionInfo: subscription
          ? {
            plan: subscription.plan_details?.name || 'free',
            status: subscription.status || 'active',
            expiryDate: subscription.end_date
              ? new Date(subscription.end_date).toLocaleDateString()
              : 'N/A',
            daysLeft: daysLeft,
            days_remaining: subscription.days_remaining
          }
          : {
            plan: 'free',
            status: 'active',
            expiryDate: 'N/A',
            daysLeft: 0
          },
        profileData: profileResponse.status === 'fulfilled' ? profileResponse.value.data : null
      };

      setDashboardData(dashboardStats);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch dashboard data from APIs
  useEffect(() => {


    fetchDashboardData();
  }, [userData]);

  // Helper function to calculate time ago
  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return date.toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'contacted': return 'bg-yellow-100 text-yellow-800';
      case 'converted': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSubscriptionBadge = (plan) => {
    switch (plan?.toLowerCase()) {
      case 'premium': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'basic': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pro': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <span className="ml-3 text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">

        <h1 className="text-2xl font-bold text-gray-900">
          Welcome , {dashboardData.profileData?.business_name || userData?.full_name || 'Service Provider'}
        </h1>
      </div>

      {/* Growth Plan Active Banner */}
      {isGrowthPlan && (
        <div className="bg-gradient-to-r from-green-50 to-teal-50 border border-green-300 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Zap className="h-5 w-5 text-green-600" />
            <div>
              <p className="text-green-800 font-semibold">⚡ Growth Plan Active</p>
              <p className="text-green-700 text-sm">
                Your business is boosted in search results. Credits remaining:{' '}
                <span className="font-bold">{creditWallet?.balance ?? '—'}</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => onMenuSelect('subscription')}
            className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Manage
          </button>
        </div>
      )}

      {/* Subscription Status Alerts */}
      {!dashboardData.subscriptionInfo || dashboardData.subscriptionInfo.plan === 'free' ? (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Info className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-blue-800 font-medium">No Active Subscription</p>
              <p className="text-blue-700 text-sm">
                Subscribe to a plan to start receiving leads and uploading your services.
              </p>
            </div>
          </div>
          <button
            onClick={() => onMenuSelect('subscription')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Show Plans
          </button>
        </div>
      ) : dashboardData.subscriptionInfo.daysLeft <= 0 || dashboardData.subscriptionInfo.status === 'expired' ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <div>
              <p className="text-red-800 font-medium">Subscription Expired</p>
              <p className="text-red-700 text-sm">
                Your subscription has expired. Please renew to continue accessing premium features.
              </p>
            </div>
          </div>
          <button
            onClick={() => onMenuSelect('subscription')}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
          >
            Renew Now
          </button>
        </div>
      ) : dashboardData.subscriptionInfo.daysLeft <= 30 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <div>
              <p className="text-yellow-800 font-medium">Subscription Expiring Soon</p>
              <p className="text-yellow-700 text-sm">
                Your {dashboardData.subscriptionInfo.plan} subscription expires in {dashboardData.subscriptionInfo.daysLeft} days.
              </p>
            </div>
          </div>
          <button
            onClick={() => onMenuSelect('subscription')}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg text-sm font-medium hover:bg-yellow-700 transition-colors"
          >
            Renew Early
          </button>
        </div>
      )}

      {/* Complete Profile Alert */}
      {(!dashboardData.profileData?.business_name || !dashboardData.profileData?.business_type || !dashboardData.profileData?.government_id_number) && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-blue-800 font-medium">
                Complete Your Business Profile
              </p>
              <p className="text-blue-700 text-sm">
                Please add your business name and type to start uploading services and packages.
              </p>
            </div>
          </div>
          <button
            onClick={() => onMenuSelect('profile')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Complete Now
          </button>
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Packages</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData.stats.totalPackages}</p>
              <p className="text-sm text-blue-600">{dashboardData.stats.activePackages} active</p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Services</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData.stats.totalServices}</p>
              <p className="text-sm text-green-600">Offered by you</p>
            </div>
            <Activity className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Leads</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData.stats.totalLeads}</p>
              <p className="text-sm text-purple-600">+{dashboardData.stats.newLeads} new</p>
            </div>
            <Users className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Rating</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData.stats.averageRating}</p>
              <div className="flex items-center mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${star <= Math.floor(dashboardData.stats.averageRating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                      }`}
                  />
                ))}
              </div>
            </div>
            <Star className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Credit Balance Card */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Credit Balance</p>
            <p className="text-2xl font-bold text-gray-900">
              {creditWallet != null ? creditWallet.balance ?? 0 : '—'}
            </p>
            <p className="text-sm text-teal-600">
              {isGrowthPlan ? '⚡ Growth Plan' : 'No Growth Plan'}
            </p>
          </div>
          <Zap className="h-8 w-8 text-teal-600" />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Leads</h2>
              <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {dashboardData.stats.newLeads} New
              </span>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {dashboardData.recentLeads.length > 0 ? (
              dashboardData.recentLeads.map((lead) => (
                <div key={lead.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900">{lead.customerName}</h3>
                      <p className="text-sm text-gray-600 mt-1">{lead.packageName}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-xs text-gray-500">{lead.email}</span>
                        <span className="text-xs text-gray-500">{lead.phone}</span>
                      </div>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xs text-gray-500">{lead.appliedDate}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(lead.status)}`}>
                          {lead.status}
                        </span>
                      </div>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      View Details
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>No leads found</p>
              </div>
            )}
          </div>
        </div>

        {/* Package Performance */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Package Performance</h2>
            <button
              onClick={() => onMenuSelect('packages')}
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-200">
            {dashboardData.packages.length > 0 ? (
              dashboardData.packages.map((pkg) => (
                <div key={pkg.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900">{pkg.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{pkg.price}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <div className="flex items-center space-x-1">
                          <Eye className="h-4 w-4 text-gray-400" />
                          <span className="text-xs text-gray-500">{pkg.views} views</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4 text-gray-400" />
                          <span className="text-xs text-gray-500">{pkg.leads} leads</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-xs text-gray-500">{pkg.rating}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(pkg.status)}`}>
                      {pkg.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>No packages found</p>
              </div>
            )}
          </div>
        </div>

        {/* Service Performance */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Service Performance</h2>
            <button
              onClick={() => onMenuSelect('packages')}
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-200">
            {dashboardData.services.length > 0 ? (
              dashboardData.services.slice(0, 3).map((srv) => (
                <div key={srv.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900">{srv.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">₹{Number(srv.price).toLocaleString()} / {srv.price_per}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <div className="flex items-center space-x-1">
                          <Activity className="h-4 w-4 text-gray-400" />
                          <span className="text-xs text-gray-500">{srv.category_name}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Eye className="h-4 w-4 text-gray-400" />
                          <span className="text-xs text-gray-500">{srv.views_count || 0} views</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-xs text-gray-500">{srv.average_rating || 0}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(srv.status)}`}>
                      {srv.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                <Activity className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>No services found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notifications & Subscription Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notifications */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Recent Notifications</h2>
            <button
              onClick={() => onMenuSelect('notifications')}
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-200">
            {dashboardData.notifications.length > 0 ? (
              dashboardData.notifications.map((notification) => (
                <div key={notification.id} className={`p-6 ${!notification.read ? 'bg-blue-50' : ''}`}>
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {notification.type === 'lead' && <Users className="h-5 w-5 text-blue-600" />}
                      {notification.type === 'subscription' && <Calendar className="h-5 w-5 text-yellow-600" />}
                      {notification.type === 'rating' && <Star className="h-5 w-5 text-yellow-600" />}
                      {notification.type === 'general' && <Bell className="h-5 w-5 text-gray-600" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{notification.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                    </div>
                    {!notification.read && (
                      <div className="flex-shrink-0">
                        <div className="h-2 w-2 bg-blue-600 rounded-full"></div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>No notifications found</p>
              </div>
            )}
          </div>
        </div>

        {/* Subscription Info */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Subscription Details</h2>
          </div>
          <div className="p-6">
            {!dashboardData.subscriptionInfo || dashboardData.subscriptionInfo.plan === 'free' ? (
              <div className="text-center py-8">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-6 font-medium">No active subscription found</p>
                <button
                  onClick={() => onMenuSelect('subscription')}
                  className="inline-block w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-center"
                >
                  View Subscription Plans
                </button>
              </div>
            ) : dashboardData.subscriptionInfo.daysLeft <= 0 || dashboardData.subscriptionInfo.status === 'expired' ? (
              <div className="text-center py-8">
                <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
                <p className="text-red-600 mb-2 font-bold">Subscription Expired</p>
                <p className="text-gray-600 mb-6 text-sm">Please renew your plan to continue using our services.</p>
                <button
                  onClick={() => onMenuSelect('subscription')}
                  className="inline-block w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors text-center"
                >
                  Renew Now
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-gray-600">Current Plan</span>
                  <span className={`text-sm px-3 py-1 rounded-full border ${getSubscriptionBadge(dashboardData.subscriptionInfo?.plan)}`}>
                    {dashboardData.subscriptionInfo?.plan?.toUpperCase() || 'No Plan'}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className="flex items-center space-x-1">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-600">
                      {dashboardData.subscriptionInfo?.status || 'Active'}
                    </span>
                  </span>
                </div>
                {dashboardData.subscriptionInfo?.expiryDate !== 'N/A' && (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-600">Expires On</span>
                      <span className="text-sm text-gray-900">{dashboardData.subscriptionInfo?.expiryDate}</span>
                    </div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-sm text-gray-600">Days Left</span>
                      <span className={`text-sm font-bold ${dashboardData.subscriptionInfo?.daysLeft <= 7 ? 'text-red-600' : 'text-gray-900'}`}>
                        {dashboardData.subscriptionInfo?.daysLeft} days
                      </span>
                    </div>
                  </>
                )}
                <button
                  onClick={() => onMenuSelect('subscription')}
                  className="inline-block w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors text-center"
                >
                  Upgrade or Extend Plan
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div >
  );
};

export default ServiceProviderDashboard;