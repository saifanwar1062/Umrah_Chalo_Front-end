import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Package, 
  Building, 
  TrendingUp, 
  DollarSign, 
  Activity, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  Star,
  Eye,
  UserCheck,
  Settings,
  BarChart3,
  Shield,
  Bell,
  Calendar,
  RefreshCw
} from 'lucide-react';
import apiClient from '../services/apiClient';

const SuperAdminDashboard = ({ userData }) => {
  const [dashboardData, setDashboardData] = useState({
    platformStats: {
      totalUsers: 0,
      totalProviders: 0,
      totalPackages: 0,
      totalServices: 0,
      totalLeads: 0,
      activeSubscriptions: 0,
      pendingVerifications: 0,
      monthlyGrowth: 0
    },
    providers: [],
    packages: [],
    services: [],
    leads: [],
    subscriptions: [],
    userStats: {
      total: 0,
      active: 0,
      verified: 0,
      new_today: 0,
      new_this_week: 0,
      new_this_month: 0
    },
    providerStats: {
      total: 0,
      active: 0,
      verified: 0,
      pending: 0,
      featured: 0
    }
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setError(null);
      const requests = [
        apiClient.get('authenticate/admin/dashboard/'),
        apiClient.get('authenticate/admin/service-providers/'),
        apiClient.get('packages-pack/package/admin/packages/'),
        apiClient.get('services-pack/services/admin-services/'),
        apiClient.get('leads/leads/?page=1&ordering=-created_at'),
        apiClient.get('subscriptions/subscriptions/')
      ];

      const [
        dashboardResponse,
        providersResponse,
        packagesResponse,
        servicesResponse,
        leadsResponse,
        subscriptionsResponse
      ] = await Promise.all(requests);

      // Process dashboard stats
      const dashboardStats = dashboardResponse.data;
      
      // Process providers data
      const providersData = providersResponse.data;
      const topProviders = providersData.results?.slice(0, 5) || [];
      
      // Process packages data
      const packagesData = packagesResponse.data;
      const totalPackages = packagesData.count || 0;
      const pendingPackages = packagesData.results?.filter(pkg => pkg.verification_status === 'pending') || [];
      
      // Process services data
      const servicesData = servicesResponse.data;
      const totalServices = servicesData.count || 0;
      
      // Process leads data
      const leadsData = leadsResponse.data;
      const totalLeads = leadsData.count || 0;
      const recentLeads = leadsData.results?.slice(0, 4) || [];
      
      // Process subscriptions data
      const subscriptionsData = subscriptionsResponse.data;
      const activeSubscriptions = subscriptionsData.count || 0;

      // Calculate subscription distribution
      const subscriptionStats = subscriptionsData.results?.reduce((acc, sub) => {
        const plan = sub.subscription_plan?.toLowerCase() || 'free';
        acc[plan] = (acc[plan] || 0) + 1;
        return acc;
      }, { free: 0, basic: 0, premium: 0 }) || { free: 0, basic: 0, premium: 0 };

      setDashboardData({
        platformStats: {
          totalUsers: dashboardStats.users?.total || 0,
          totalProviders: dashboardStats.providers?.total || 0,
          totalPackages: totalPackages,
          totalServices: totalServices,
          totalLeads: totalLeads,
          activeSubscriptions: activeSubscriptions,
          pendingVerifications: dashboardStats.providers?.pending || 0,
          monthlyGrowth: calculateGrowth(dashboardStats.users?.new_this_month, dashboardStats.users?.total)
        },
        providers: topProviders,
        packages: packagesData.results || [],
        services: servicesData.results || [],
        leads: recentLeads,
        subscriptions: subscriptionsData.results || [],
        userStats: dashboardStats.users || {},
        providerStats: dashboardStats.providers || {},
        subscriptionStats: subscriptionStats,
        pendingPackages: pendingPackages
      });

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateGrowth = (current, total) => {
    if (!total || total === 0) return 0;
    return ((current / total) * 100).toFixed(1);
  };

  const refreshData = async () => {
    setRefreshing(true);
    await fetchDashboardData();
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getActivityIcon = (type) => {
    switch (type) {
      case 'lead': return <Users className="h-4 w-4" />;
      case 'package': return <Package className="h-4 w-4" />;
      case 'subscription': return <DollarSign className="h-4 w-4" />;
      case 'provider': return <Building className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getVerificationStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'verified': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'in_review': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    } else if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(0)}K`;
    }
    return `₹${amount}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return `${Math.floor(diffInMinutes / 1440)} days ago`;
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
          <AlertTriangle className="h-8 w-8 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Super Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Platform overview and management</p>
        </div>
        <button 
          onClick={refreshData}
          disabled={refreshing}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData.platformStats.totalUsers.toLocaleString()}</p>
              <p className="text-sm text-green-600">+{dashboardData.platformStats.monthlyGrowth}% this month</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Service Providers</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData.platformStats.totalProviders}</p>
              <p className="text-sm text-yellow-600">{dashboardData.platformStats.pendingVerifications} pending</p>
            </div>
            <Building className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Packages</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData.platformStats.totalPackages}</p>
              <p className="text-sm text-gray-500">Active listings</p>
            </div>
            <Package className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Services</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardData.platformStats.totalServices}</p>
              <p className="text-sm text-green-600">Available services</p>
            </div>
            <Settings className="h-8 w-8 text-indigo-600" />
          </div>
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">User Statistics</h3>
            <Users className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Active Users</span>
              <span className="text-sm font-medium text-green-600">{dashboardData.userStats.active}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Verified Users</span>
              <span className="text-sm font-medium text-blue-600">{dashboardData.userStats.verified}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">New Today</span>
              <span className="text-sm font-medium text-gray-900">{dashboardData.userStats.new_today}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">New This Week</span>
              <span className="text-sm font-medium text-purple-600">{dashboardData.userStats.new_this_week}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Provider Statistics</h3>
            <Building className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Active Providers</span>
              <span className="text-sm font-medium text-green-600">{dashboardData.providerStats.active}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Verified</span>
              <span className="text-sm font-medium text-blue-600">{dashboardData.providerStats.verified}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Pending</span>
              <span className="text-sm font-medium text-yellow-600">{dashboardData.providerStats.pending}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Featured</span>
              <span className="text-sm font-medium text-purple-600">{dashboardData.providerStats.featured}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Subscription Distribution</h3>
            <BarChart3 className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Free</span>
              <span className="text-sm font-medium text-gray-900">{dashboardData.subscriptionStats.free}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Basic</span>
              <span className="text-sm font-medium text-blue-600">{dashboardData.subscriptionStats.basic}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Premium</span>
              <span className="text-sm font-medium text-purple-600">{dashboardData.subscriptionStats.premium}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Leads</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {dashboardData.leads.length > 0 ? (
              dashboardData.leads.map((lead) => (
                <div key={lead.id} className="p-6">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-8 w-8 bg-blue-100 rounded-full text-blue-600">
                        {getActivityIcon('lead')}
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">
                        New lead from {lead.customer_name || 'Customer'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {lead.customer_phone} • {getTimeAgo(lead.created_at)}
                      </p>
                      {lead.package_name && (
                        <p className="text-xs text-blue-600 mt-1">Package: {lead.package_name}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                No recent leads found
              </div>
            )}
          </div>
        </div>

        {/* Top Performing Providers */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Top Performing Providers</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {dashboardData.providers.length > 0 ? (
              dashboardData.providers.map((provider, index) => (
                <div key={provider.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <div className="flex items-center justify-center h-8 w-8 bg-green-100 rounded-full text-green-600 font-semibold">
                          {index + 1}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">{provider.business_name}</h3>
                        <p className="text-xs text-gray-500">
                          {provider.total_packages} packages • {provider.total_reviews} reviews
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center space-x-1">
                            <Star className="h-3 w-3 text-yellow-400 fill-current" />
                            <span className="text-xs text-gray-500">{provider.average_rating}</span>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${getVerificationStatusColor(provider.verification_status)}`}>
                            {provider.verification_status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{provider.business_city}</p>
                      <p className="text-xs text-gray-500">{provider.business_type}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                No providers found
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Verification Queue */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Package Verification Queue</h2>
            <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {dashboardData.pendingPackages.length} Pending
            </span>
          </div>
        </div>
        <div className="divide-y divide-gray-200">
          {dashboardData.pendingPackages.length > 0 ? (
            dashboardData.pendingPackages.slice(0, 5).map((pkg) => (
              <div key={pkg.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900">{pkg.name || pkg.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Provider: {pkg.provider_name || 'N/A'}
                    </p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-xs text-gray-500">
                        Submitted: {formatDate(pkg.created_at)}
                      </span>
                      {pkg.price && (
                        <span className="text-xs text-gray-500">
                          Price: {formatCurrency(pkg.price)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${getVerificationStatusColor(pkg.verification_status)}`}>
                      {pkg.verification_status}
                    </span>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Review
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-gray-500">
              No packages pending verification
            </div>
          )}
        </div>
      </div>

      {/* Platform Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Leads</h3>
            <Eye className="h-5 w-5 text-gray-400" />
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">{dashboardData.platformStats.totalLeads}</p>
            <p className="text-sm text-gray-500 mt-1">Generated leads</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Active Subscriptions</h3>
            <Shield className="h-5 w-5 text-gray-400" />
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">{dashboardData.platformStats.activeSubscriptions}</p>
            <p className="text-sm text-gray-500 mt-1">Paid subscriptions</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Growth Rate</h3>
            <TrendingUp className="h-5 w-5 text-gray-400" />
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">+{dashboardData.platformStats.monthlyGrowth}%</p>
            <p className="text-sm text-gray-500 mt-1">Monthly growth</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Platform Health</h3>
            <Activity className="h-5 w-5 text-gray-400" />
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">98%</p>
            <p className="text-sm text-gray-500 mt-1">Uptime</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;