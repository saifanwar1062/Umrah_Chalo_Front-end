import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Package, 
  TrendingUp, 
  DollarSign, 
  Eye, 
  UserCheck, 
  Calendar,
  MapPin,
  Star,
  Activity,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const PlatformAnalytics = ({ userData }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('7days');
  const [expandedCard, setExpandedCard] = useState(null);

  // Mock data - replace with actual API calls
  const [analyticsData, setAnalyticsData] = useState({
    totalUsers: 2456,
    totalProviders: 189,
    totalPackages: 1234,
    totalBookings: 567,
    revenue: 125000,
    avgRating: 4.7,
    topServices: [
      { name: 'Visa', count: 234, revenue: 45000 },
      { name: 'Hotel', count: 189, revenue: 67000 },
      { name: 'Transport', count: 156, revenue: 23000 },
      { name: 'Air Tickets', count: 123, revenue: 89000 },
      { name: 'Umrah Kit', count: 98, revenue: 12000 }
    ],
    userTrends: [
      { date: '2025-01-11', users: 120, providers: 15, bookings: 25 },
      { date: '2025-01-12', users: 135, providers: 18, bookings: 32 },
      { date: '2025-01-13', users: 145, providers: 20, bookings: 28 },
      { date: '2025-01-14', users: 165, providers: 22, bookings: 35 },
      { date: '2025-01-15', users: 180, providers: 25, bookings: 42 },
      { date: '2025-01-16', users: 195, providers: 28, bookings: 38 },
      { date: '2025-01-17', users: 210, providers: 30, bookings: 45 }
    ],
    subscriptionData: [
      { name: 'Free', value: 45, count: 85 },
      { name: 'Basic', value: 35, count: 66 },
      { name: 'Premium', value: 20, count: 38 }
    ],
    topProviders: [
      { name: 'Al-Haram Tours', bookings: 45, rating: 4.9, revenue: 23000 },
      { name: 'Mecca Travel', bookings: 38, rating: 4.8, revenue: 19000 },
      { name: 'Hajj Services', bookings: 32, rating: 4.7, revenue: 16000 },
      { name: 'Sacred Journey', bookings: 28, rating: 4.6, revenue: 14000 }
    ],
    servicePerformance: [
      { service: 'Visa', applications: 456, success: 89 },
      { service: 'Hotel', bookings: 234, satisfaction: 92 },
      { service: 'Transport', bookings: 189, satisfaction: 88 },
      { service: 'Air Tickets', bookings: 167, satisfaction: 91 },
      { service: 'Umrah Guide', bookings: 123, satisfaction: 95 }
    ]
  });

  const colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

  const MetricCard = ({ title, value, change, icon: Icon, trend = 'up', description }) => (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className="p-3 bg-green-100 rounded-lg">
            <Icon className="w-6 h-6 text-green-600" />
          </div>
          <div className="ml-4">
            <h3 className="text-sm font-medium text-gray-600">{title}</h3>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        </div>
        {change && (
          <div className={`flex items-center ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            <TrendingUp className="w-4 h-4 mr-1" />
            <span className="text-sm font-medium">{change}</span>
          </div>
        )}
      </div>
      {description && (
        <p className="text-xs text-gray-500">{description}</p>
      )}
    </div>
  );

  const ServiceCard = ({ service, isExpanded, onToggle }) => (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
      <div 
        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => onToggle(service.name)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Package className="w-5 h-5 text-green-600 mr-3" />
            <div>
              <h4 className="font-medium text-gray-900">{service.name}</h4>
              <p className="text-sm text-gray-600">{service.count} packages</p>
            </div>
          </div>
          <div className="flex items-center">
            <span className="text-lg font-bold text-gray-900 mr-2">
              ₹{service.revenue.toLocaleString()}
            </span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </div>
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-gray-100">
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Active Packages</p>
              <p className="text-xl font-bold text-green-600">{service.count}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Revenue</p>
              <p className="text-xl font-bold text-blue-600">₹{service.revenue.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Platform Analytics</h1>
          <p className="text-gray-600">Monitor your Umrah Chalo platform performance and insights</p>
          
          {/* Timeframe Selector */}
          <div className="mt-4 flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            <select 
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
              <option value="1year">Last Year</option>
            </select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Users"
            value={analyticsData.totalUsers.toLocaleString()}
            change="+12%"
            icon={Users}
            description="Active pilgrims on platform"
          />
          <MetricCard
            title="Service Providers"
            value={analyticsData.totalProviders.toLocaleString()}
            change="+8%"
            icon={UserCheck}
            description="Verified providers"
          />
          <MetricCard
            title="Total Packages"
            value={analyticsData.totalPackages.toLocaleString()}
            change="+15%"
            icon={Package}
            description="Active packages"
          />
          <MetricCard
            title="Total Revenue"
            value={`₹${analyticsData.revenue.toLocaleString()}`}
            change="+23%"
            icon={DollarSign}
            description="Platform revenue"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* User Growth Chart */}
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
              User Growth Trends
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData.userTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke="#10B981" strokeWidth={2} />
                <Line type="monotone" dataKey="providers" stroke="#3B82F6" strokeWidth={2} />
                <Line type="monotone" dataKey="bookings" stroke="#F59E0B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Subscription Distribution */}
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Activity className="w-5 h-5 text-blue-600 mr-2" />
              Subscription Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analyticsData.subscriptionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analyticsData.subscriptionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Services */}
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Star className="w-5 h-5 text-yellow-600 mr-2" />
            Top Performing Services
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analyticsData.topServices.map((service) => (
              <ServiceCard
                key={service.name}
                service={service}
                isExpanded={expandedCard === service.name}
                onToggle={setExpandedCard}
              />
            ))}
          </div>
        </div>

        {/* Provider Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Providers */}
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <UserCheck className="w-5 h-5 text-green-600 mr-2" />
              Top Providers
            </h3>
            <div className="space-y-4">
              {analyticsData.topProviders.map((provider, index) => (
                <div key={provider.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold mr-3">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{provider.name}</p>
                      <div className="flex items-center text-sm text-gray-600">
                        <Star className="w-4 h-4 text-yellow-400 mr-1" />
                        {provider.rating}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{provider.bookings} bookings</p>
                    <p className="text-sm text-green-600">₹{provider.revenue.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Service Performance */}
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Activity className="w-5 h-5 text-blue-600 mr-2" />
              Service Performance
            </h3>
            <div className="space-y-4">
              {analyticsData.servicePerformance.map((service) => (
                <div key={service.service} className="border-b border-gray-100 pb-4 last:border-b-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-gray-900">{service.service}</p>
                    <span className="text-sm text-gray-600">
                      {service.applications || service.bookings} {service.applications ? 'applications' : 'bookings'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${service.success || service.satisfaction}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {service.success || service.satisfaction}% {service.success ? 'success rate' : 'satisfaction'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformAnalytics;