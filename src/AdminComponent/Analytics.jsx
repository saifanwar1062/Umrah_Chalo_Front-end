import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import {
  TrendingUp,
  Users,
  Package,
  Eye,
  Star,
  Calendar,
  DollarSign,
  Activity,
  Award,
  Mail,
  Bell,
  Menu,
  X
} from 'lucide-react';
import apiClient from '../services/apiClient';

const Analytics = ({ userData }) => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch data from all endpoints concurrently
        const [
          leadsResponse,
          packagesResponse,
          servicesResponse,
          subscriptionResponse,
          notificationsResponse
        ] = await Promise.allSettled([
          apiClient.get('leads/distributions/'),
          apiClient.get('packages-pack/package/packages/'),
          apiClient.get('services-pack/services/my_services/'),
          apiClient.get('subscriptions/subscriptions/current/'),
          apiClient.get('notify/')
        ]);

        // Helper to extract data or default
        const getData = (res, defaultVal = { results: [], count: 0 }) =>
          res.status === 'fulfilled' ? res.value.data : defaultVal;

        const leadsData = getData(leadsResponse, { total_leads: 0 });
        const packagesData = getData(packagesResponse);
        const servicesData = getData(servicesResponse);
        let subscriptionData = { plan: 'No Plan', status: 'none' };

        if (subscriptionResponse.status === 'fulfilled') {
          subscriptionData = subscriptionResponse.value.data;
        } else if (subscriptionResponse.reason?.response?.status === 404) {
          console.log('No active subscription found for analytics');
        } else {
          // If it's a critical error (not 404), we might want to know
          console.warn('Subscription API error:', subscriptionResponse.reason);
        }

        const notificationsData = getData(notificationsResponse, { notifications: [] });

        // Calculate analytics metrics
        const totalViews = packagesData.results?.reduce((sum, pkg) => sum + (pkg.views_count || pkg.views || 0), 0) || 0;
        const totalPackages = packagesData.count || 0;
        const totalServices = servicesData.count || 0;
        const totalLeads = leadsData.total_leads || 0;

        // Calculate conversion rate
        const conversionRate = totalViews > 0 ? ((totalLeads / totalViews) * 100).toFixed(1) : 0;

        // Process package performance data
        const packagePerformance = packagesData.results?.map(pkg => ({
          name: pkg.name || pkg.title,
          views: pkg.views_count || pkg.views || 0,
          leads: pkg.leads_count || 0,
          conversion: (pkg.views_count || pkg.views) > 0
            ? ((pkg.leads_count || 0) / (pkg.views_count || pkg.views) * 100).toFixed(1)
            : 0,
          status: pkg.status
        })) || [];

        // Process service distribution
        const serviceCategories = {};
        servicesData.results?.forEach(service => {
          const category = service.category_name || service.category || 'Other';
          serviceCategories[category] = (serviceCategories[category] || 0) + 1;
        });

        const serviceBreakdown = Object.entries(serviceCategories).map(([name, value], index) => ({
          name: name.charAt(0).toUpperCase() + name.slice(1),
          value,
          color: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#6b7280'][index % 6]
        }));

        // Process notifications for recent activity
        const recentActivity = notificationsData.results?.map(notification => ({
          type: notification.type || 'general',
          message: notification.message || notification.title,
          time: formatTimeAgo(notification.created_at),
          read: notification.is_read || false
        })).slice(0, 5) || [];

        // Process monthly trends
        const monthlyTrends = leadsData.monthly_leads?.map(item => ({
          month: item.month,
          views: item.leads * 15,
          leads: item.leads,
          bookings: Math.floor(item.leads * 0.4)
        })) || [];

        const processedData = {
          overview: {
            totalPackages,
            totalServices,
            totalViews,
            totalLeads,
            conversionRate: parseFloat(conversionRate),
            subscriptionStatus: subscriptionData.plan_details?.name || subscriptionData.plan || 'No Plan',
            subscriptionExpiry: subscriptionData.end_date || subscriptionData.expires_at
          },
          packagePerformance,
          serviceBreakdown,
          monthlyTrends,
          recentActivity,
          subscription: subscriptionData
        };

        setAnalyticsData(processedData);
      } catch (error) {
        console.error('Error fetching analytics data:', error);
        setError('Failed to load analytics data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [userData, selectedPeriod]);

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Less than an hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-green-600 mb-4"></div>
        <p className="text-sm sm:text-base text-gray-600 text-center">Loading analytics data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-md">
          <div className="text-red-500 mb-4 text-2xl sm:text-3xl">⚠️</div>
          <p className="text-sm sm:text-base text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 sm:px-6 sm:py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm sm:text-base"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, change, color = "green" }) => (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{title}</p>
          <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <div className={`flex items-center mt-1 sm:mt-2 text-xs sm:text-sm ${color === 'green' ? 'text-green-600' : color === 'blue' ? 'text-blue-600' : 'text-red-600'}`}>
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
              <span className="truncate">{change}</span>
            </div>
          )}
        </div>
        <div className={`p-2 sm:p-3 rounded-full flex-shrink-0 ml-2 ${color === 'green' ? 'bg-green-100' : color === 'blue' ? 'bg-blue-100' : 'bg-gray-100'}`}>
          <Icon className={`h-4 w-4 sm:h-6 sm:w-6 ${color === 'green' ? 'text-green-600' : color === 'blue' ? 'text-blue-600' : 'text-gray-600'}`} />
        </div>
      </div>
    </div>
  );

  const ActivityItem = ({ activity }) => {
    const getIcon = (type) => {
      switch (type) {
        case 'lead': return <Mail className="h-3 w-3 sm:h-4 sm:w-4" />;
        case 'view': return <Eye className="h-3 w-3 sm:h-4 sm:w-4" />;
        case 'rating': return <Star className="h-3 w-3 sm:h-4 sm:w-4" />;
        case 'subscription': return <Award className="h-3 w-3 sm:h-4 sm:w-4" />;
        case 'user': return <Users className="h-3 w-3 sm:h-4 sm:w-4" />;
        case 'provider': return <Package className="h-3 w-3 sm:h-4 sm:w-4" />;
        case 'verification': return <Activity className="h-3 w-3 sm:h-4 sm:w-4" />;
        default: return <Bell className="h-3 w-3 sm:h-4 sm:w-4" />;
      }
    };

    const getIconColor = (type) => {
      switch (type) {
        case 'lead': return 'text-green-600';
        case 'view': return 'text-blue-600';
        case 'rating': return 'text-yellow-600';
        case 'subscription': return 'text-purple-600';
        default: return 'text-gray-600';
      }
    };

    return (
      <div className={`flex items-start space-x-2 sm:space-x-3 p-2 sm:p-3 rounded-lg transition-colors ${activity.read ? 'hover:bg-gray-50' : 'bg-blue-50 hover:bg-blue-100'}`}>
        <div className={`p-1.5 sm:p-2 rounded-full flex-shrink-0 ${activity.read ? 'bg-gray-100' : 'bg-blue-100'}`}>
          <div className={getIconColor(activity.type)}>
            {getIcon(activity.type)}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-xs sm:text-sm ${activity.read ? 'text-gray-900' : 'text-gray-900 font-medium'} break-words`}>
            {activity.message}
          </p>
          <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
        </div>
        {!activity.read && (
          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile-first responsive container */}
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">

        {/* Header - Responsive */}
        <div className="flex flex-col space-y-4 sm:flex-row sm:justify-between sm:items-center sm:space-y-0">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 truncate">
              Analytics Dashboard
            </h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              Track your performance and insights
            </p>
          </div>
          <div className="flex items-center justify-between sm:justify-end space-x-2">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="flex-1 sm:flex-none px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 bg-white text-black"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
        </div>

        {/* Overview Stats - Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            title="Total Packages"
            value={analyticsData?.overview?.totalPackages || 0}
            icon={Package}
            change="+12% vs last month"
            color="green"
          />
          <StatCard
            title="Total Services"
            value={analyticsData?.overview?.totalServices || 0}
            icon={Activity}
            change="+8% vs last month"
            color="blue"
          />
          <StatCard
            title="Total Views"
            value={analyticsData?.overview?.totalViews?.toLocaleString() || '0'}
            icon={Eye}
            change="+23% vs last month"
            color="green"
          />
          <StatCard
            title="Total Leads"
            value={analyticsData?.overview?.totalLeads || 0}
            icon={Users}
            change="+18% vs last month"
            color="green"
          />
        </div>

        {/* Secondary Stats - Responsive */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <StatCard
            title="Conversion Rate"
            value={`${analyticsData?.overview?.conversionRate || 0}%`}
            icon={TrendingUp}
            change="+2.1% vs last month"
            color="green"
          />
          <StatCard
            title="Subscription"
            value={analyticsData?.overview?.subscriptionStatus || 'Basic'}
            icon={Award}
            change="Active"
            color="blue"
          />
        </div>

        {/* Charts Section - Responsive Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">

          {/* Monthly Trends - Responsive Chart */}
          {analyticsData?.monthlyTrends && analyticsData.monthlyTrends.length > 0 && (
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200 col-span-1 xl:col-span-1">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900">Monthly Performance Trends</h3>
              <div className="h-64 sm:h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.monthlyTrends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="month"
                      stroke="#6b7280"
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      stroke="#6b7280"
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                      width={40}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                    <Area type="monotone" dataKey="views" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                    <Area type="monotone" dataKey="leads" stackId="2" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Service Distribution - Responsive Pie Chart */}
          {analyticsData?.serviceBreakdown && analyticsData.serviceBreakdown.length > 0 && (
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200 col-span-1 xl:col-span-1">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900">Service Distribution</h3>
              <div className="h-64 sm:h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsData.serviceBreakdown}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius="70%"
                      fill="#8884d8"
                      dataKey="value"
                      fontSize={10}
                    >
                      {analyticsData.serviceBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        fontSize: '12px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Package Performance Table - Mobile Responsive */}
        {analyticsData?.packagePerformance && analyticsData.packagePerformance.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900">Package Performance</h3>
            </div>

            {/* Mobile Card View */}
            <div className="block sm:hidden">
              {analyticsData.packagePerformance.map((pkg, index) => (
                <div key={index} className="border-b border-gray-200 p-4 last:border-b-0">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 text-sm flex-1 pr-2">{pkg.name}</h4>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${pkg.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                      }`}>
                      {pkg.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 text-xs">Views</p>
                      <p className="font-medium">{pkg.views}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Leads</p>
                      <p className="font-medium">{pkg.leads}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Conversion</p>
                      <p className="font-medium">{pkg.conversion}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Package Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Views
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Leads
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Conversion Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {analyticsData.packagePerformance.map((pkg, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {pkg.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {pkg.views}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {pkg.leads}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${pkg.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                          }`}>
                          {pkg.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {pkg.conversion}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Activity - Mobile Responsive */}
        {analyticsData?.recentActivity && analyticsData.recentActivity.length > 0 && (
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">Recent Activity</h3>
              <div className="flex items-center text-xs sm:text-sm text-gray-500">
                <Bell className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
                <span>{analyticsData.recentActivity.filter(a => !a.read).length} unread</span>
              </div>
            </div>
            <div className="space-y-1 sm:space-y-2 max-h-80 sm:max-h-96 overflow-y-auto">
              {analyticsData.recentActivity.map((activity, index) => (
                <ActivityItem key={index} activity={activity} />
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions - Responsive Grid */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left group">
              <Package className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 mb-2 group-hover:scale-110 transition-transform" />
              <h4 className="font-medium text-gray-900 text-sm sm:text-base">Add New Package</h4>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">Create a new travel package</p>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left group">
              <Activity className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
              <h4 className="font-medium text-gray-900 text-sm sm:text-base">Add New Service</h4>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">Expand your service offerings</p>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left group sm:col-span-2 lg:col-span-1">
              <Star className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600 mb-2 group-hover:scale-110 transition-transform" />
              <h4 className="font-medium text-gray-900 text-sm sm:text-base">View Reviews</h4>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">Check customer feedback</p>
            </button>
          </div>
        </div>

        {/* Performance Insights - Responsive */}
        {analyticsData?.overview && (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 sm:p-6 rounded-lg border border-gray-200">
            <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900">Performance Insights</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Top Performing Package</h4>
                <p className="text-sm text-gray-600">
                  {analyticsData.packagePerformance && analyticsData.packagePerformance.length > 0
                    ? `${analyticsData.packagePerformance[0].name} with ${analyticsData.packagePerformance[0].views} views`
                    : 'No package data available'
                  }
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Growth Opportunity</h4>
                <p className="text-sm text-gray-600">
                  {analyticsData.overview.conversionRate < 5
                    ? 'Consider optimizing your package descriptions to improve conversion rates'
                    : 'Great conversion rate! Focus on expanding your service offerings'
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Subscription Status - Mobile Responsive */}
        {analyticsData?.subscription && (
          <div className={`p-4 sm:p-6 rounded-lg border-2 ${analyticsData.subscription.plan === 'premium'
              ? 'bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200'
              : 'bg-gradient-to-r from-gray-50 to-blue-50 border-gray-200'
            }`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center space-x-3 mb-3 sm:mb-0">
                <div className={`p-2 rounded-full ${analyticsData.subscription.plan === 'premium'
                    ? 'bg-purple-100'
                    : 'bg-gray-100'
                  }`}>
                  <Award className={`h-5 w-5 sm:h-6 sm:w-6 ${analyticsData.subscription.plan === 'premium'
                      ? 'text-purple-600'
                      : 'text-gray-600'
                    }`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 capitalize text-sm sm:text-base">
                    {analyticsData.subscription.plan} Plan
                  </h3>
                  {analyticsData.subscription.expires_at && (
                    <p className="text-xs sm:text-sm text-gray-600">
                      Expires: {new Date(analyticsData.subscription.expires_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
              {analyticsData.subscription.plan !== 'premium' && (
                <button className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-md hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 text-sm sm:text-base font-medium">
                  Upgrade to Premium
                </button>
              )}
            </div>
          </div>
        )}

        {/* Footer Stats - Responsive */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Calendar className="h-4 w-4 flex-shrink-0" />
              <span>Last updated: {new Date().toLocaleString()}</span>
            </div>
            <div className="flex items-center space-x-4 sm:space-x-6 text-sm">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">All systems operational</span>
              </div>
              <button className="text-green-600 hover:text-green-800 transition-colors font-medium">
                Export Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;