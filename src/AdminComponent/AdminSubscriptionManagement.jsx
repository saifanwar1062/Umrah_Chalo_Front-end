import React, { useState, useEffect } from 'react';
import {
  Search,
  Calendar,
  CreditCard,
  AlertCircle,
  CheckCircle,
  Shield,
  XCircle,
  RefreshCw,
  DollarSign,
  Users,
  TrendingUp,
  Zap,
  Package,
  Eye,
  Edit,
  Download,
  Filter,
  MoreVertical,
  Bell,
  AlertTriangle,
  Crown,
  Star,
  Settings,
  Plus,
  Trash2,
  Save,
  Gem,
  X
} from 'lucide-react';
import apiClient from '../services/apiClient';
import AlertModal from '../services/AlertModal';

const AdminSubscriptionManagement = ({ userData }) => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlan, setFilterPlan] = useState('all');
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [activeTab, setActiveTab] = useState('subscriptions'); // 'subscriptions' or 'plans'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    totalSubscriptions: 0,
    activeSubscriptions: 0,
    expiringSubscriptions: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    newSubscriptions: 0
  });
  const [updateLoading, setUpdateLoading] = useState(false);
  const [alerts, setAlerts] = useState([]);

  // Credit Pack state
  const [creditPacks, setCreditPacks] = useState([]);
  const [showPackModal, setShowPackModal] = useState(false);
  const [editingPack, setEditingPack] = useState(null);
  const [packForm, setPackForm] = useState({
    name: '',
    credits: 100,
    price: '',
    savings_text: '',
    is_active: true
  });

  // Plan form state
  const [planForm, setPlanForm] = useState({
    name: '',
    plan_type: 'basic',
    duration_months: 1,
    price: '',
    description: '',
    can_upload_packages: true,
    priority_listing: false,
    badge_display: false,
    lead_notifications: true,
    analytics_access: false,
    max_packages: 10,
    unlimited_business_types: false,
    cross_business_leads: false,
    unlimited_uploads: false,
    featured_in_all_categories: false,
    dedicated_support: false,
    verified_seal: false,
    iata_verify_stamp: false,
    lead_catalogue: false,
    online_catalogue: false,
    guaranteed_leads: false,
    is_growth_plan: false,
    credits_included: 0,
    features: [],
    is_active: true
  });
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
  const [newFeature, setNewFeature] = useState('');

  useEffect(() => {
    if (activeTab === 'subscriptions') {
      fetchSubscriptionData();
    } else if (activeTab === 'plans') {
      fetchPlans();
    } else if (activeTab === 'credit_packs') {
      fetchCreditPacks();
    }
    fetchAlerts();
  }, [currentPage, filterStatus, filterPlan, activeTab]);

  useEffect(() => {
    filterSubscriptions();
  }, [subscriptions, searchTerm]);

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        ...(filterStatus !== 'all' && { status: filterStatus }),
        ...(filterPlan !== 'all' && { plan_type: filterPlan })
      });

      const response = await apiClient.get(`subscriptions/subscriptions/?${params}`);
      const data = response.data;
      console.log('Fetched subscription data:', data);
      setSubscriptions(data.results || []);
      setTotalPages(Math.ceil((data.count || 0) / 50));

      // Calculate stats
      calculateStats(data.results || []);

    } catch (err) {
      setError('Failed to load subscription data');
      console.error('Error fetching subscriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('subscriptions/plans/');
      setPlans(response.data.results || response.data);
    } catch (err) {
      setError('Failed to load plans');
      console.error('Error fetching plans:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCreditPacks = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('subscriptions/credit-packs/');
      setCreditPacks(response.data.results || response.data);

    } catch (err) {
      setError('Failed to load credit packs');
      console.error('Error fetching credit packs:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await apiClient.get('subscriptions/alerts/?sent=false');
      setAlerts(response.data.results || response.data);
    } catch (err) {
      console.error('Error fetching alerts:', err);
    }
  };

  const calculateStats = (subscriptionData) => {
    const totalSubscriptions = subscriptionData.length;
    const activeSubscriptions = subscriptionData.filter(sub => sub.status === 'active').length;
    const expiringSubscriptions = subscriptionData.filter(sub =>
      sub.is_active && sub.days_remaining <= 7
    ).length;

    const totalRevenue = subscriptionData.reduce((sum, sub) =>
      sum + parseFloat(sub.amount_paid || 0), 0
    );

    // Calculate monthly revenue (subscriptions created this month)
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = subscriptionData
      .filter(sub => {
        const createdDate = new Date(sub.created_at);
        return createdDate.getMonth() === currentMonth &&
          createdDate.getFullYear() === currentYear;
      })
      .reduce((sum, sub) => sum + parseFloat(sub.amount_paid || 0), 0);

    const newSubscriptions = subscriptionData.filter(sub => {
      const createdDate = new Date(sub.created_at);
      const daysDiff = (new Date() - createdDate) / (1000 * 60 * 60 * 24);
      return daysDiff <= 30;
    }).length;

    setStats({
      totalSubscriptions,
      activeSubscriptions,
      expiringSubscriptions,
      totalRevenue,
      monthlyRevenue,
      newSubscriptions
    });
  };

  const filterSubscriptions = () => {
    let filtered = subscriptions;

    if (searchTerm) {
      filtered = filtered.filter(sub =>
        sub.user_details?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.user_details?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.plan_details?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredSubscriptions(filtered);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlanColor = (planType) => {
    switch (planType) {
      case 'ultra_premium':
        return 'bg-red-100 text-red-800';   // you can change this color
      case 'premium':
        return 'bg-purple-100 text-purple-800';
      case 'basic':
        return 'bg-blue-100 text-blue-800';
      case 'growth':
        return 'bg-indigo-100 text-indigo-800';
      case 'free':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };


  const getPlanIcon = (planType) => {
    switch (planType) {
      case 'ultra_premium':
        return <Gem className="h-4 w-4" />; // icon for ultra premium
      case 'premium':
        return <Crown className="h-4 w-4" />;
      case 'basic':
        return <Star className="h-4 w-4" />;
      case 'growth':
        return <TrendingUp className="h-4 w-4" />;
      case 'free':
        return <Package className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  // Plan Management Functions
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    try {
      setUpdateLoading(true);
      const planData = {
        ...planForm,
        price: parseFloat(planForm.price),
        features: planForm.features
      };

      if (editingPlan) {
        await apiClient.put(`subscriptions/plans/${editingPlan.id}/`, planData);
        showAlertModal({
          title: 'Success',
          message: `Plan updated successfully`,
          type: 'success'
        });
      } else {
        await apiClient.post('subscriptions/plans/', planData);
        showAlertModal({
          title: 'Success',
          message: 'Plan created successfully',
          type: 'success'
        });
      }

      setShowPlanModal(false);
      setEditingPlan(null);
      resetPlanForm();
      fetchPlans();
    } catch (err) {
      showAlertModal({
        title: 'Error',
        message: 'Failed to save plan',
        type: 'error'
      });
      console.error('Error saving plan:', err);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleEditPlan = (plan) => {
    setEditingPlan(plan);
    setPlanForm({
      name: plan.name,
      plan_type: plan.plan_type,
      duration_months: plan.duration_months,
      price: plan.price.toString(),
      description: plan.description,
      can_upload_packages: plan.can_upload_packages,
      priority_listing: plan.priority_listing,
      badge_display: plan.badge_display,
      lead_notifications: plan.lead_notifications,
      analytics_access: plan.analytics_access,
      max_packages: plan.max_packages,
      unlimited_business_types: plan.unlimited_business_types || false,
      cross_business_leads: plan.cross_business_leads || false,
      unlimited_uploads: plan.unlimited_uploads || false,
      featured_in_all_categories: plan.featured_in_all_categories || false,
      dedicated_support: plan.dedicated_support || false,
      verified_seal: plan.verified_seal || false,
      iata_verify_stamp: plan.iata_verify_stamp || false,
      lead_catalogue: plan.lead_catalogue || false,
      online_catalogue: plan.online_catalogue || false,
      guaranteed_leads: plan.guaranteed_leads || false,
      is_growth_plan: plan.is_growth_plan || false,
      credits_included: plan.credits_included || 0,
      features: plan.features || [],
      is_active: plan.is_active
    });
    setShowPlanModal(true);
  };

  const handleDeletePlan = async (planId) => {

    try {
      setUpdateLoading(true);
      await apiClient.delete(`subscriptions/plans/${planId}/`);

      showAlertModal({
        title: 'Success',
        message: "Plan deleted successfully",
        type: 'success'
      });
      fetchPlans();
    } catch (err) {
      showAlertModal({
        title: 'Error',
        message: 'Failed to delete plan',
        type: 'error'
      });
      console.error('Error deleting plan:', err);
    } finally {
      setUpdateLoading(false);
    }
  };

  const resetPlanForm = () => {
    setPlanForm({
      name: '',
      plan_type: 'basic',
      duration_months: 1,
      price: '',
      description: '',
      can_upload_packages: true,
      priority_listing: false,
      badge_display: false,
      lead_notifications: true,
      analytics_access: false,
      max_packages: 10,
      unlimited_business_types: false,
      cross_business_leads: false,
      unlimited_uploads: false,
      featured_in_all_categories: false,
      dedicated_support: false,
      verified_seal: false,
      iata_verify_stamp: false,
      lead_catalogue: false,
      online_catalogue: false,
      guaranteed_leads: false,
      is_growth_plan: false,
      credits_included: 0,
      features: [],
      is_active: true
    });
    setNewFeature('');
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setPlanForm(prev => ({
        ...prev,
        features: [...prev.features, newFeature.trim()]
      }));
      setNewFeature('');
    }
  };

  const removeFeature = (index) => {
    setPlanForm(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  // Credit Pack Management Functions
  const resetPackForm = () => {
    setPackForm({
      name: '',
      credits: 100,
      price: '',
      savings_text: '',
      is_active: true
    });
    setEditingPack(null);
  };

  const handleCreatePack = async (e) => {
    if (e) e.preventDefault();
    try {
      setUpdateLoading(true);
      const url = editingPack
        ? `subscriptions/credit-packs/${editingPack.id}/`
        : 'subscriptions/credit-packs/';
      const method = editingPack ? 'patch' : 'post';

      const res = await apiClient[method](url, packForm);

      if (editingPack) {
        setCreditPacks(prev => prev.map(p => p.id === editingPack.id ? res.data : p));
        showAlertModal({ title: 'Success', message: 'Credit pack updated successfully!', type: 'success' });
      } else {
        setCreditPacks(prev => [...prev, res.data]);
        showAlertModal({ title: 'Success', message: 'Credit pack created successfully!', type: 'success' });
      }

      setShowPackModal(false);
      resetPackForm();
    } catch (err) {
      console.error('Failed to save credit pack:', err);
      showAlertModal({ title: 'Error', message: 'Failed to save credit pack. Please try again.', type: 'error' });
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleEditPack = (pack) => {
    setEditingPack(pack);
    setPackForm({
      name: pack.name,
      credits: pack.credits,
      price: pack.price,
      savings_text: pack.savings_text || '',
      is_active: pack.is_active
    });
    setShowPackModal(true);
  };

  const handleDeletePack = async (packId) => {
    showAlertModal({
      title: 'Confirm Delete',
      message: 'Are you sure you want to delete this credit pack?',
      type: 'warning',
      showCancel: true,
      onConfirm: async () => {
        try {
          setUpdateLoading(true);
          await apiClient.delete(`subscriptions/credit-packs/${packId}/`);
          setCreditPacks(prev => prev.filter(p => p.id !== packId));
          showAlertModal({ title: 'Success', message: 'Credit pack deleted successfully!', type: 'success' });
        } catch (err) {
          console.error('Failed to delete credit pack:', err);
          showAlertModal({ title: 'Error', message: 'Failed to delete credit pack.', type: 'error' });
        } finally {
          setUpdateLoading(false);
        }
      }
    });
  };

  // Subscription Management Functions
  const handleUpdateStatus = async (subscriptionId, newStatus) => {
    try {
      setUpdateLoading(true);
      await apiClient.patch(`subscriptions/subscriptions/${subscriptionId}/update_status/`, {
        status: newStatus
      });
      await fetchSubscriptionData();
      showAlertModal({
        title: 'Success',
        message: 'Subscription status updated successfully',
        type: 'success'
      });
    } catch (err) {
      showAlertModal({
        title: 'Error',
        message: 'Failed to update subscription status',
        type: 'error'
      });
      console.error('Error updating status:', err);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleRenewSubscription = async (subscriptionId, planId) => {
    try {
      setUpdateLoading(true);
      await apiClient.post(`subscriptions/subscriptions/${subscriptionId}/renew/`, {
        plan_id: planId,
        auto_renew: true
      });
      await fetchSubscriptionData();
      showAlertModal({
        title: 'Success',
        message: 'Subscription renewed successfully',
        type: 'success'
      });
    } catch (err) {
      showAlertModal({
        title: 'Error',
        message: 'Failed to renew subscription',
        type: 'error'
      });
      console.error('Error renewing subscription:', err);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleCancelSubscription = async (subscriptionId) => {
    if (!confirm('Are you sure you want to cancel this subscription?')) return;

    try {
      setUpdateLoading(true);
      await apiClient.post(`subscriptions/subscriptions/${subscriptionId}/cancel/`);
      await fetchSubscriptionData();
      showAlertModal({
        title: 'Success',
        message: 'Subscription cancelled successfully',
        type: 'success'
      });
    } catch (err) {
      showAlertModal({
        title: 'Error',
        message: 'Failed to cancel subscription',
        type: 'error'
      });
      console.error('Error cancelling subscription:', err);
    } finally {
      setUpdateLoading(false);
    }
  };

  const exportSubscriptions = async () => {
    try {
      const response = await apiClient.get('subscriptions/subscriptions/', {
        params: { export: 'csv' }
      });
      // Handle CSV download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `subscriptions_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    } catch (err) {
      showAlertModal({
        title: 'Error',
        message: 'Failed to export subscriptions',
        type: 'error'
      });
      console.error('Export error:', err);
    }
  };

  if (loading && subscriptions.length === 0 && plans.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading subscription data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Subscription Management</h1>
          <p className="text-gray-600">Manage service provider subscriptions and billing</p>
        </div>
        <div className="flex space-x-3">
          {activeTab === 'plans' && (
            <button
              onClick={() => {
                resetPlanForm();
                setShowPlanModal(true);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center shadow-sm transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add New Plan
            </button>
          )}
          {activeTab === 'credit_packs' && (
            <button
              onClick={() => {
                resetPackForm();
                setShowPackModal(true);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center shadow-sm transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add New Pack
            </button>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('subscriptions')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'subscriptions'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Subscriptions
            </button>
            <button
              onClick={() => setActiveTab('plans')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'plans'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Subscription Plans
            </button>
            <button
              onClick={() => setActiveTab('credit_packs')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'credit_packs'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Credit Packs
            </button>
          </nav>
        </div>
      </div>

      {/* Alerts Banner */}
      {alerts.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex">
            <Bell className="w-5 h-5 text-yellow-400 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">System Alerts</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>{alerts.length} pending notifications require attention</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'subscriptions' && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-500">Total Subscriptions</span>
                <Users className="h-5 w-5 text-blue-500" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{stats.totalSubscriptions}</div>
              <div className="mt-2 text-sm text-gray-600">
                <span className="text-green-600 font-medium">+{stats.newSubscriptions}</span> since last month
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-500">Active Now</span>
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{stats.activeSubscriptions}</div>
              <div className="mt-2 text-sm text-gray-600">
                <span className="text-yellow-600 font-medium">{stats.expiringSubscriptions}</span> expiring soon
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-500">Total Revenue</span>
                <DollarSign className="h-5 w-5 text-purple-500" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</div>
              <div className="mt-2 text-sm text-gray-600">
                <span className="text-purple-600 font-medium">{formatCurrency(stats.monthlyRevenue)}</span> this month
              </div>
            </div>
          </div>

          {/* 🔍 Search & Filter */}
          <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by provider name, email, or plan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
                <option value="growth">Growth Plan</option>
              </select>

              <select
                value={filterPlan}
                onChange={(e) => setFilterPlan(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 text-black focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Plans</option>
                {plans.map(plan => (
                  <option key={plan.id} value={plan.plan_type}>
                    {plan.name}
                  </option>
                ))}
              </select>

              <button
                onClick={exportSubscriptions}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </button>
            </div>
          </div>

          {/* Subscriptions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSubscriptions.map((subscription) => (
              <div key={subscription.id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{subscription.user_details?.full_name || 'N/A'}</h3>
                      <p className="text-sm text-gray-500">{subscription.user_details?.email || 'N/A'}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(subscription.status)}`}>
                      {subscription.status?.toUpperCase()}
                    </span>
                  </div>

                  {/* Plan & Duration */}
                  <div className="mb-3">
                    <div className="flex items-center mb-1">
                      {getPlanIcon(subscription.plan_details?.plan_type)}
                      <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getPlanColor(subscription.plan_details?.plan_type)}`}>
                        {subscription.plan_details?.plan_type?.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(subscription.start_date).toLocaleDateString()} - {new Date(subscription.end_date).toLocaleDateString()}
                    </div>
                    <p className={`text-sm mt-1 ${subscription.days_remaining <= 0 ? 'text-red-600' : subscription.days_remaining <= 7 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {subscription.days_remaining <= 0
                        ? `Expired ${Math.abs(subscription.days_remaining)} days ago`
                        : `${subscription.days_remaining} days remaining`}
                    </p>
                  </div>

                  {/* Payment Info */}
                  <div className="mb-3 text-sm">
                    <div className="flex items-center text-gray-900">
                      <CreditCard className="h-4 w-4 mr-1" />
                      {formatCurrency(subscription.amount_paid)}
                    </div>
                    <p className="text-gray-500">{subscription.plan_details?.duration_months} months</p>
                    {subscription.payment_id && (
                      <p className="text-xs text-gray-400">{subscription.payment_id}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setSelectedSubscription(subscription);
                        setShowDetails(true);
                      }}
                      className="text-blue-600 hover:text-blue-900"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    {subscription.status === 'pending' && (
                      <button
                        onClick={() => handleUpdateStatus(subscription.id, 'active')}
                        disabled={updateLoading}
                        className="text-green-600 hover:text-green-900"
                        title="Activate"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </button>
                    )}

                    {(subscription.status === 'expired' || subscription.is_expired) && (
                      <button
                        onClick={() => handleRenewSubscription(subscription.id, subscription.plan)}
                        disabled={updateLoading}
                        className="text-green-600 hover:text-green-900"
                        title="Renew"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    )}

                    {subscription.status === 'active' && (
                      <button
                        onClick={() => handleCancelSubscription(subscription.id)}
                        disabled={updateLoading}
                        className="text-red-600 hover:text-red-900"
                        title="Cancel"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}


      {activeTab === 'plans' && (
        <>
          {/* Plans Header */}
          <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Subscription Plans</h2>
                <p className="text-sm text-gray-600">Manage available subscription plans</p>
              </div>
              <button
                onClick={() => {
                  resetPlanForm();
                  setEditingPlan(null);
                  setShowPlanModal(true);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Plan
              </button>
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div key={plan.id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      {getPlanIcon(plan.plan_type)}
                      <h3 className="ml-2 text-lg font-semibold text-gray-900">{plan.name}</h3>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPlanColor(plan.plan_type)}`}>
                      {plan.plan_type?.toUpperCase()}
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="text-3xl font-bold text-gray-900">
                      {formatCurrency(plan.price)}
                      <span className="text-sm font-normal text-gray-500">
                        /{plan.duration_months} month{plan.duration_months > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4">{plan.description}</p>

                  {/* Plan Features */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm">
                      <Package className="h-4 w-4 mr-2 text-gray-400" />
                      <span className='text-green-600'>Max {plan.max_packages} packages</span>
                    </div>
                    <div className="flex items-center text-sm ">
                      <CreditCard className="h-4 w-4 mr-2 text-gray-400" />
                      <span className='text-green-600'>{plan.credits_included} Credits Included</span>
                    </div>
                    {plan.can_upload_packages && (
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span>Package uploads</span>
                      </div>
                    )}
                    {plan.priority_listing && (
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span>Priority listing</span>
                      </div>
                    )}
                    {plan.badge_display && (
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span>Badge display</span>
                      </div>
                    )}
                    {plan.lead_notifications && (
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span>Lead notifications</span>
                      </div>
                    )}
                    {plan.analytics_access && (
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <span>Analytics access</span>
                      </div>
                    )}
                    {plan.verified_seal && (
                      <div className="flex items-center text-sm text-green-600">
                        <Shield className="h-4 w-4 mr-2" />
                        <span>Verified Seal</span>
                      </div>
                    )}
                    {plan.guaranteed_leads && (
                      <div className="flex items-center text-sm text-purple-600">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        <span>Guaranteed Leads</span>
                      </div>
                    )}
                    {plan.is_growth_plan && (
                      <div className="flex items-center text-sm font-bold text-purple-700">
                        <Zap className="h-4 w-4 mr-2" />
                        <span>Growth Plan Active</span>
                      </div>
                    )}
                    {plan.plan_type === 'ultra_premium' && (
                      <div className="mt-2 pt-2 border-t border-red-200">
                        <p className="text-xs font-bold text-red-600 mb-1">Ultra Premium Features:</p>
                        <div className="grid grid-cols-1 gap-1">
                          {plan.unlimited_business_types && <span className="text-xs text-red-700 font-medium flex items-center"><Gem className="h-3 w-3 mr-1" /> Unlimited Business Types</span>}
                          {plan.cross_business_leads && <span className="text-xs text-red-700 font-medium flex items-center"><Users className="h-3 w-3 mr-1" /> Cross-Business Leads</span>}
                          {plan.unlimited_uploads && <span className="text-xs text-red-700 font-medium flex items-center"><Package className="h-3 w-3 mr-1" /> Unlimited Uploads</span>}
                          {plan.featured_in_all_categories && <span className="text-xs text-red-700 font-medium flex items-center"><Zap className="h-3 w-3 mr-1" /> Featured in All Categories</span>}
                          {plan.dedicated_support && <span className="text-xs text-red-700 font-medium flex items-center"><Shield className="h-3 w-3 mr-1" /> Dedicated Support</span>}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Custom Features */}
                  {plan.features && plan.features.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Additional Features:</h4>
                      <ul className="space-y-1">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center text-sm text-gray-600">
                            <CheckCircle className="h-3 w-3 mr-2 text-green-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Plan Status */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${plan.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditPlan(plan)}
                      className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 flex items-center justify-center"
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePlan(plan.id)}
                      disabled={updateLoading}
                      className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'credit_packs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-12">
          {creditPacks.length === 0 ? (
            <div className="col-span-full py-12 text-center bg-white rounded-xl border border-dashed border-gray-300">
              <Zap className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No credit packs available. Create one to get started.</p>
            </div>
          ) : (
            creditPacks.map((pack) => (
              <div key={pack.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                    <Zap className="h-6 w-6" />
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEditPack(pack)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePack(pack.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-1 tracking-tight">{pack.name}</h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-3xl font-black text-gray-900">{pack.credits}</span>
                  <span className="text-sm font-medium text-gray-500 ml-1">Credits</span>
                </div>

                <div className="flex items-center justify-between py-3 border-t border-gray-50">
                  <span className="text-sm text-gray-500">Price</span>
                  <span className="text-lg font-bold text-blue-600">{formatCurrency(pack.price)}</span>
                </div>

                {pack.savings_text && (
                  <div className="mt-2 text-xs font-semibold text-green-600 bg-green-50 py-1 px-3 rounded-full inline-block">
                    {pack.savings_text}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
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
      {/* Subscription Details Modal */}
      {showDetails && selectedSubscription && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Subscription Details</h2>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* User Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Provider Information</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Name</label>
                        <p className="text-sm text-gray-900">
                          {selectedSubscription.user_details?.full_name}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Email</label>
                        <p className="text-sm text-gray-900">{selectedSubscription.user_details?.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">User ID</label>
                        <p className="text-sm text-gray-900">{selectedSubscription.user?.id}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Subscription ID</label>
                        <p className="text-sm text-gray-900">{selectedSubscription.id}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Plan Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Plan Details</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Plan Name</label>
                        <p className="text-sm text-gray-900">{selectedSubscription.plan_details?.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Plan Type</label>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPlanColor(selectedSubscription.plan_details?.plan_type)}`}>
                          {selectedSubscription.plan_details?.plan_type?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Duration</label>
                        <p className="text-sm text-gray-900">{selectedSubscription.plan_details?.duration_months} months</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Price</label>
                        <p className="text-sm text-gray-900">{formatCurrency(selectedSubscription.amount_paid)}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Credits Included</label>
                        <p className="text-sm text-gray-900">{selectedSubscription.plan_details?.credits_included || 0}</p>
                      </div>
                    </div>
                    {(selectedSubscription.plan_details?.plan_type === 'ultra_premium') && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-sm font-bold text-red-600 mb-2">Ultra Premium Features Enabled:</p>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedSubscription.plan_details?.unlimited_business_types && <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">Unlimited Business Types</span>}
                          {selectedSubscription.plan_details?.cross_business_leads && <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">Cross-Business Leads</span>}
                          {selectedSubscription.plan_details?.unlimited_uploads && <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">Unlimited Uploads</span>}
                          {selectedSubscription.plan_details?.featured_in_all_categories && <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">Featured in All Categories</span>}
                          {selectedSubscription.plan_details?.dedicated_support && <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">Dedicated Support</span>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Growth Plan Areas (Geo-fencing) */}
                {selectedSubscription.plan_details?.plan_type === 'growth' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Geo-Fencing Areas (Pincodes)</h3>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      {selectedSubscription.growth_areas && selectedSubscription.growth_areas.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {selectedSubscription.growth_areas.map((code) => (
                            <span key={code} className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-xs font-medium">
                              {code}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic">No areas defined</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Subscription Status */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Status & Timeline</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Status</label>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedSubscription.status)}`}>
                          {selectedSubscription.status?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Auto Renewal</label>
                        <p className="text-sm text-gray-900">
                          {selectedSubscription.auto_renew ? 'Enabled' : 'Disabled'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Start Date</label>
                        <p className="text-sm text-gray-900">
                          {new Date(selectedSubscription.start_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">End Date</label>
                        <p className="text-sm text-gray-900">
                          {new Date(selectedSubscription.end_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Days Remaining</label>
                        <p className={`text-sm ${selectedSubscription.days_remaining <= 0 ? 'text-red-600' :
                          selectedSubscription.days_remaining <= 7 ? 'text-yellow-600' : 'text-green-600'
                          }`}>
                          {selectedSubscription.days_remaining <= 0
                            ? `Expired ${Math.abs(selectedSubscription.days_remaining)} days ago`
                            : `${selectedSubscription.days_remaining} days remaining`
                          }
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Created</label>
                        <p className="text-sm text-gray-900">
                          {new Date(selectedSubscription.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Information */}
                {selectedSubscription.payment_id && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Information</h3>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700">Payment ID</label>
                          <p className="text-sm text-gray-900">{selectedSubscription.payment_id}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700">Amount Paid</label>
                          <p className="text-sm text-gray-900">{formatCurrency(selectedSubscription.amount_paid)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex space-x-3">
                {selectedSubscription.status === 'pending' && (
                  <button
                    onClick={() => {
                      handleUpdateStatus(selectedSubscription.id, 'active');
                      setShowDetails(false);
                    }}
                    disabled={updateLoading}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Activate
                  </button>
                )}

                {(selectedSubscription.status === 'expired' || selectedSubscription.is_expired) && (
                  <button
                    onClick={() => {
                      handleRenewSubscription(selectedSubscription.id, selectedSubscription.plan);
                      setShowDetails(false);
                    }}
                    disabled={updateLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center disabled:opacity-50"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Renew
                  </button>
                )}

                {selectedSubscription.status === 'active' && (
                  <button
                    onClick={() => {
                      handleCancelSubscription(selectedSubscription.id);
                      setShowDetails(false);
                    }}
                    disabled={updateLoading}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel
                  </button>
                )}

                <button
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Plan Creation/Edit Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingPlan ? 'Edit Plan' : 'Create New Plan'}
                </h2>
                <button
                  onClick={() => {
                    setShowPlanModal(false);
                    setEditingPlan(null);
                    resetPlanForm();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleCreatePlan} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Plan Name *
                    </label>
                    <input
                      type="text"
                      value={planForm.name}
                      onChange={(e) => setPlanForm(prev => ({ ...prev, name: e.target.value }))}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="e.g., Basic Plan"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Plan Type *
                    </label>
                    <select
                      value={planForm.plan_type}
                      onChange={(e) => setPlanForm(prev => ({ ...prev, plan_type: e.target.value }))}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    >
                      <option value="free">Free</option>
                      <option value="basic">Basic</option>
                      <option value="premium">Premium</option>
                      <option value="ultra_premium">Ultra Premium</option>
                      <option value="growth">Growth Plan</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (Months) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="36"
                      value={planForm.duration_months}
                      onChange={(e) => setPlanForm(prev => ({ ...prev, duration_months: parseInt(e.target.value) }))}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={planForm.price}
                      onChange={(e) => setPlanForm(prev => ({ ...prev, price: e.target.value }))}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={planForm.description}
                    onChange={(e) => setPlanForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    placeholder="Brief description of the plan"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Packages
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={planForm.max_packages}
                    onChange={(e) => setPlanForm(prev => ({ ...prev, max_packages: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Credits Included
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={planForm.credits_included}
                    onChange={(e) => setPlanForm(prev => ({ ...prev, credits_included: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  />
                </div>

                {/* Features */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Plan Features</h3>

                  <div className="grid grid-cols-2 gap-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.can_upload_packages}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, can_upload_packages: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Can Upload Packages</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.priority_listing}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, priority_listing: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Priority Listing</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.badge_display}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, badge_display: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Badge Display</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.lead_notifications}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, lead_notifications: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Lead Notifications</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.analytics_access}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, analytics_access: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Analytics Access</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.verified_seal}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, verified_seal: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Verified Seal</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.iata_verify_stamp}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, iata_verify_stamp: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">IATA Verify Stamp</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.lead_catalogue}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, lead_catalogue: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Lead Catalogue</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.online_catalogue}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, online_catalogue: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Online Catalogue</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.guaranteed_leads}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, guaranteed_leads: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Guaranteed Leads</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.is_growth_plan}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, is_growth_plan: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm font-bold text-purple-600">Is Growth Plan</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={planForm.is_active}
                        onChange={(e) => setPlanForm(prev => ({ ...prev, is_active: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Active Plan</span>
                    </label>
                  </div>

                  {planForm.plan_type === 'ultra_premium' && (
                    <div className="mt-4 p-4 bg-red-50 rounded-lg space-y-4 border border-red-100">
                      <h4 className="text-sm font-bold text-red-800 flex items-center">
                        <Gem className="w-4 h-4 mr-2" />
                        Ultra Premium Exclusive Features
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={planForm.unlimited_business_types}
                            onChange={(e) => setPlanForm(prev => ({ ...prev, unlimited_business_types: e.target.checked }))}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-700">Unlimited Business Types</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={planForm.cross_business_leads}
                            onChange={(e) => setPlanForm(prev => ({ ...prev, cross_business_leads: e.target.checked }))}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-700">Cross-Business Leads</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={planForm.unlimited_uploads}
                            onChange={(e) => setPlanForm(prev => ({ ...prev, unlimited_uploads: e.target.checked }))}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-700">Unlimited Uploads</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={planForm.featured_in_all_categories}
                            onChange={(e) => setPlanForm(prev => ({ ...prev, featured_in_all_categories: e.target.checked }))}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-700">Featured in All Categories</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={planForm.dedicated_support}
                            onChange={(e) => setPlanForm(prev => ({ ...prev, dedicated_support: e.target.checked }))}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-700">Dedicated Support</span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                {/* Custom Features */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Features
                  </label>
                  <div className="flex space-x-2 mb-2">
                    <input
                      type="text"
                      value={newFeature}
                      onChange={(e) => setNewFeature(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Add a feature"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                    />
                    <button
                      type="button"
                      onClick={addFeature}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Add
                    </button>
                  </div>

                  {planForm.features.length > 0 && (
                    <div className="space-y-2">
                      {planForm.features.map((feature, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                          <span className="text-sm text-gray-700">{feature}</span>
                          <button
                            type="button"
                            onClick={() => removeFeature(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Buttons */}
                <div className="flex space-x-3 pt-6">
                  <button
                    type="submit"
                    disabled={updateLoading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center disabled:opacity-50"
                  >
                    {updateLoading ? (
                      <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    {editingPlan ? 'Update Plan' : 'Create Plan'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowPlanModal(false);
                      setEditingPlan(null);
                      resetPlanForm();
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Credit Pack Modal */}
      {
        showPackModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[60]">
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
              <div className="p-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {editingPack ? 'Edit Credit Pack' : 'Create New Credit Pack'}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">Configure your credit top-up offering</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowPackModal(false);
                      resetPackForm();
                    }}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleCreatePack} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Pack Name *
                    </label>
                    <input
                      type="text"
                      value={packForm.name}
                      onChange={(e) => setPackForm(prev => ({ ...prev, name: e.target.value }))}
                      required
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400 outline-none transition-all"
                      placeholder="e.g., Starter Pack"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        Credits *
                      </label>
                      <div className="relative">
                        <Zap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="number"
                          min="1"
                          value={packForm.credits}
                          onChange={(e) => setPackForm(prev => ({ ...prev, credits: parseInt(e.target.value) }))}
                          required
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 outline-none transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        Price (₹) *
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={packForm.price}
                          onChange={(e) => setPackForm(prev => ({ ...prev, price: e.target.value }))}
                          required
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400 outline-none transition-all"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Savings Text (Optional)
                    </label>
                    <input
                      type="text"
                      value={packForm.savings_text}
                      onChange={(e) => setPackForm(prev => ({ ...prev, savings_text: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400 outline-none transition-all"
                      placeholder="e.g., Get 10% Extra"
                    />
                  </div>

                  <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl flex items-center">
                    <input
                      type="checkbox"
                      id="pack-active"
                      checked={packForm.is_active}
                      onChange={(e) => setPackForm(prev => ({ ...prev, is_active: e.target.checked }))}
                      className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded-lg cursor-pointer"
                    />
                    <label htmlFor="pack-active" className="ml-3 block text-sm font-medium text-gray-700 cursor-pointer">
                      Pack is Active and Visible
                    </label>
                  </div>

                  <div className="mt-8 flex gap-3">
                    <button
                      type="submit"
                      disabled={updateLoading}
                      className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 font-bold"
                    >
                      {updateLoading ? (
                        <div className="flex items-center justify-center">
                          <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                          Saving...
                        </div>
                      ) : editingPack ? 'Update Pack' : 'Create Pack'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPackModal(false);
                        resetPackForm();
                      }}
                      className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )
      }

      {/* Loading Overlay */}
      {
        updateLoading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg flex items-center">
              <RefreshCw className="w-6 h-6 animate-spin mr-3 text-blue-600" />
              <span className="text-gray-700">Processing...</span>
            </div>
          </div>
        )
      }

      {/* Error State */}
      {
        error && (
          <div className="fixed bottom-6 right-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg z-50">
            <div className="flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-4 text-red-600 hover:text-red-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default AdminSubscriptionManagement;