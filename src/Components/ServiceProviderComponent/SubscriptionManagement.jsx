import React, { useState, useEffect } from 'react';
import {
  Crown,
  Star,
  Check,
  CheckCircle,
  Download,
  X,
  Calendar,
  Bell,
  Package,
  Loader2,
  ChevronDown,
  Users,
  BarChart3,
  Shield,
  Zap,
  AlertTriangle,
  CreditCard,
  RefreshCw,
  DollarSign,
  Clock,
  Trash2,
  Plus,
  Wallet,
  ArrowRight,
  TrendingUp,
  BadgeCheck,
  ShieldCheck,
  LineChart,
  Sparkles,
  Layers,
  Search,
  Eye, XCircle, Receipt,
  MapPin,
  ArrowLeft,
  Gem,
  Rocket,
  Building2
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import AlertModal from '../../services/AlertModal';
import {
  fetchCreditWallet,
  fetchCreditTransactions,
  fetchGrowthAreas,
  createGrowthArea,
  deleteGrowthArea,
  fetchPincodeSuggestions,
  searchMasterPincodes
} from '../../services/growthPlanService';

// Mock Razorpay loader for demonstration
const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const SubscriptionManagement = ({ userData = { name: 'User', email: 'user@example.com' } }) => {
  const [plans, setPlans] = useState([]);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [featureUsage, setFeatureUsage] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('plans');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingPlanId, setLoadingPlanId] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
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

  // Growth Plan state
  const [creditWallet, setCreditWallet] = useState(null);
  const [creditTransactions, setCreditTransactions] = useState([]);
  const [growthAreas, setGrowthAreas] = useState([]);
  const [pincodeSuggestions, setPincodeSuggestions] = useState([]);
  const [deletingAreaId, setDeletingAreaId] = useState(null);
  const [showPincodeModal, setShowPincodeModal] = useState(false);
  const [pincodeInput, setPincodeInput] = useState('');
  const [selectedPincodes, setSelectedPincodes] = useState([]);
  const [selectedPlanForPincodes, setSelectedPlanForPincodes] = useState(null);

  const [hoveredPlan, setHoveredPlan] = useState(null);
  const [growthLoading, setGrowthLoading] = useState(false);
  const [areaForm, setAreaForm] = useState({
    pincode: '',
    city: '',
    state: ''
  });
  const [areaSubmitting, setAreaSubmitting] = useState(false);
  const [pincodeSearch, setPincodeSearch] = useState('');
  const [pincodeSearchResults, setPincodeSearchResults] = useState([]);
  const [isSearchingPincodes, setIsSearchingPincodes] = useState(false);
  const [creditPacks, setCreditPacks] = useState([]);
  const [packsLoading, setPacksLoading] = useState(false);

  // Helper functions from PlansPage.jsx
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getDailyPrice = (planOrSub) => {
    const price = planOrSub.price || planOrSub.amount_paid || planOrSub.amount || 0;
    const duration = planOrSub.duration_months || planOrSub.duration || planOrSub.plan_details?.duration_months || 1;
    return Math.round(price / (duration * 30));
  };

  const getPlanIconForUI = (plan) => {
    if (plan.plan_type === 'basic') return Rocket;
    if (plan.plan_type === 'growth') return Crown;
    if (plan.plan_type === 'ultra_premium') return Gem;
    return Package;
  };

  const getPlanGradient = (plan) => {
    if (plan.plan_type === 'growth' || plan.is_growth_plan) {
      return 'from-amber-400 via-orange-500 to-pink-500';
    }
    switch (plan.plan_type) {
      case 'basic':
        return 'from-blue-400 to-cyan-500';
      case 'ultra_premium':
        return 'from-purple-500 to-indigo-600';
      default:
        return 'from-emerald-400 to-teal-500';
    }
  };

  const getPlanAccentColor = (plan) => {
    if (plan.plan_type === 'growth' || plan.is_growth_plan) return 'white';
    switch (plan.plan_type) {
      case 'basic': return 'white';
      case 'ultra_premium': return 'white';
      default: return 'white';
    }
  };

  const getFeaturesList = (plan) => {
    return [
      {
        name: 'Package Uploads',
        available: plan.can_upload_packages,
        icon: Package,
        value: plan.max_packages ? `Up to ${plan.max_packages}` : 'Unlimited'
      },
      {
        name: 'Priority Listing',
        available: plan.priority_listing,
        icon: TrendingUp,
        highlight: plan.priority_listing
      },
      {
        name: 'Verified Badge',
        available: plan.verified_seal || plan.badge_display,
        icon: BadgeCheck
      },
      {
        name: 'Lead Notifications',
        available: plan.lead_notifications,
        icon: Zap
      },
      {
        name: 'Analytics Access',
        available: plan.analytics_access,
        icon: LineChart
      },
      {
        name: 'Guaranteed Leads',
        available: plan.guaranteed_leads,
        icon: Users,
        highlight: plan.guaranteed_leads
      },
      {
        name: 'Online Catalogue',
        available: plan.online_catalogue,
        icon: Layers
      },
      {
        name: 'Credits Included',
        available: (plan.credits_included || 0) > 0,
        icon: Sparkles,
        value: `${plan.credits_included || 0} credits`
      },
      {
        name: 'IATA Verification',
        available: plan.iata_verify_stamp,
        icon: ShieldCheck
      },
      {
        name: 'Cross Business Leads',
        available: plan.cross_business_leads,
        icon: Users
      },
      {
        name: 'Featured Categories',
        available: plan.featured_in_all_categories,
        icon: Star
      },
      {
        name: 'Unlimited Uploads',
        available: plan.unlimited_uploads,
        icon: Package
      },
      {
        name: 'Business Types',
        available: plan.unlimited_business_types,
        icon: Building2,
        value: plan.unlimited_business_types ? 'Unlimited' : 'Limited'
      }
    ].filter(feature => feature.available || feature.name === 'Package Uploads' || feature.name === 'Credits Included');
  };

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

  const handleAddPincode = () => {
    if (!pincodeInput) return;
    if (pincodeInput.length !== 6) {
      showAlertModal({ title: 'Invalid Pincode', message: 'Pincode must be 6 digits.', type: 'warning' });
      return;
    }
    if (selectedPincodes.includes(pincodeInput)) {
      showAlertModal({ title: 'Duplicate', message: 'This pincode is already added.', type: 'warning' });
      return;
    }
    setSelectedPincodes([...selectedPincodes, pincodeInput]);
    setPincodeInput('');
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch subscription plans
      try {
        const plansRes = await apiClient.get('subscriptions/plans/');
        const fetchedPlans = Array.isArray(plansRes.data) ? plansRes.data : plansRes.data.results || [];

        // Sort plans: basic first, then ultra_premium, then growth
        const sortedPlans = [...fetchedPlans].sort((a, b) => {
          const order = { 'basic': 1, 'ultra_premium': 2, 'growth': 3 };
          return (order[a.plan_type] || 999) - (order[b.plan_type] || 999);
        });
        setPlans(sortedPlans);
      } catch (err) {
        console.warn('Failed to fetch plans:', err);
        setPlans([]);
      }

      // Fetch current subscription
      try {
        const currentRes = await apiClient.get('subscriptions/subscriptions/current/');
        setCurrentSubscription(currentRes.data);
      } catch (err) {
        console.warn('No current subscription found');
        setCurrentSubscription(null);
      }

      // Fetch feature usage summary
      try {
        const summaryRes = await apiClient.get('subscriptions/features/summary/');
        setFeatureUsage(Array.isArray(summaryRes.data) ? summaryRes.data : []);
      } catch (err) {
        console.warn('Failed to fetch feature usage:', err);
        setFeatureUsage([]);
      }

      // Fetch payment history
      try {
        const paymentsRes = await apiClient.get('payments/list/');
        setPayments(Array.isArray(paymentsRes.data) ? paymentsRes.data : paymentsRes.data.results || []);
      } catch (err) {
        console.warn('Failed to fetch payments:', err);
        setPayments([]);
      }

      // Fetch payment methods
      try {
        const methodsRes = await apiClient.get('payments/methods/');
        setPaymentMethods(Array.isArray(methodsRes.data) ? methodsRes.data : methodsRes.data.results || []);
      } catch (err) {
        console.warn('Failed to fetch payment methods:', err);
        setPaymentMethods([]);
      }

    } catch (err) {
      setError('Failed to load subscription data. Please try again.');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch Growth Plan data separately (so it doesn't block main subscription load)
  const fetchGrowthPlanData = async () => {
    setGrowthLoading(true);
    const [walletRes, areasRes, suggestionsRes] = await Promise.all([
      fetchCreditWallet(),
      fetchGrowthAreas(),
      fetchPincodeSuggestions()
    ]);

    // Fetch dynamic credit packs
    try {
      setPacksLoading(true);
      const packsRes = await apiClient.get('subscriptions/credit-packs/');
      setCreditPacks(Array.isArray(packsRes.data) ? packsRes.data : packsRes.data.results || []);
    } catch (err) {
      console.warn('Failed to fetch credit packs, using defaults');
    } finally {
      setPacksLoading(false);
    }

    if (walletRes.success && walletRes.data) {
      setCreditWallet(walletRes.data);
      // Fetch transactions if we have a wallet id
      if (walletRes.data.id) {
        const txRes = await fetchCreditTransactions(walletRes.data.id);
        if (txRes.success) setCreditTransactions(txRes.data);
      }
    }
    if (areasRes.success) setGrowthAreas(areasRes.data);
    if (suggestionsRes.success) setPincodeSuggestions(suggestionsRes.data);
    setGrowthLoading(false);
  };

  // Handle Master Pincode Search
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (pincodeSearch.length >= 3) {
        setIsSearchingPincodes(true);
        const res = await searchMasterPincodes(pincodeSearch);
        if (res.success) {
          setPincodeSearchResults(res.data.results || res.data);
        }
        setIsSearchingPincodes(false);
      } else {
        setPincodeSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [pincodeSearch]);



  const initiateTopup = async (packId, credits, price) => {
    try {
      setPaymentLoading(true);

      // Create payment order for credit top-up
      const paymentData = {
        payment_method: 'razorpay',
        amount: price,
        currency: 'INR',
        purpose: 'addon',
        description: `Top-up for ${credits} credits`,
        metadata: {
          addon_type: 'credits',
          addon_amount: credits,
          pack_id: packId
        }
      };

      const orderResponse = await apiClient.post('payments/create/', paymentData);

      // Load Razorpay script
      const razorpayLoaded = await loadRazorpay();
      if (!razorpayLoaded) {
        throw new Error('Failed to load Razorpay payment gateway');
      }

      // Configure Razorpay options
      const options = {
        key: 'rzp_test_ZI5G0k0dQJfr79',
        amount: price * 100, // Amount in paise
        currency: 'INR',
        name: 'Umrah chalo ',
        description: `Purchase ${credits} Credits`,
        order_id: orderResponse.data.gateway_order.id,
        handler: async function (response) {
          try {
            // Verify payment with backend
            await apiClient.post(`payments/${orderResponse.data.gateway_order.notes.payment_id}/verify/`, {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature
            });

            // Refresh all data
            await fetchData();
            await fetchGrowthPlanData();

            showAlertModal({
              title: 'Success',
              message: `Successfully added ${credits} credits to your wallet!`,
              type: 'success'
            });
          } catch (error) {
            console.error('Payment verification failed:', error);
            showAlertModal({
              title: 'Error',
              message: 'Payment verification failed. Please contact support.',
              type: 'error'
            });
          }
        },
        prefill: {
          name: userData.name,
          email: userData.email,
          contact: userData.phone || '9999999999'
        },
        theme: {
          color: '#14B8A6' // Teal for Growth Plan
        },
        modal: {
          ondismiss: function () {
            console.log('Top-up payment modal closed by user');
            apiClient.post(`payments/${orderResponse.data.id}/cancel/`)
              .then(() => fetchData())
              .catch(err => console.error('Failed to mark payment as failed:', err));
            setPaymentLoading(false);
            showAlertModal({
              title: 'Payment Cancelled',
              message: 'You closed the payment window. No amount was deducted.',
              type: 'warning'
            });
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (err) {
      console.error('Top-up initiation failed:', err);
      showAlertModal({
        title: 'Error',
        message: 'Failed to initiate recharge. Please try again.',
        type: 'error'
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  const getTotalPrice = (plan) => {
    if (plan.plan_type === 'growth') {
      return plan.price * (selectedPincodes.length || 1);
    }
    return plan.price;
  };

  const initiatePayment = async (plan) => {
    try {
      setPaymentLoading(true);
      setLoadingPlanId(plan.id);

      const totalAmount = getTotalPrice(plan);

      // Create payment order
      const paymentData = {
        subscription: currentSubscription?.id,
        payment_method: 'razorpay',
        amount: totalAmount,
        currency: 'INR',
        purpose: currentSubscription ? 'upgrade' : 'subscription',
        description: `Payment for ${plan.plan_type} plan`,
        metadata: {
          plan_id: plan.id,
          pincodes: plan.plan_type === 'growth' ? selectedPincodes : [],
          base_price: plan.price,
          pincode_count: plan.plan_type === 'growth' ? selectedPincodes.length : 0
        }
      };

      const orderResponse = await apiClient.post('payments/create/', paymentData);

      // Load Razorpay script
      const razorpayLoaded = await loadRazorpay();
      if (!razorpayLoaded) {
        throw new Error('Failed to load Razorpay payment gateway');
      }

      const paymentRes = orderResponse.data;

      // Configure Razorpay options
      const options = {
        key: 'rzp_test_ZI5G0k0dQJfr79', // Replace with your actual Razorpay key
        amount: totalAmount * 100, // Amount in paise
        currency: 'INR',
        name: 'Umrah chalo',
        description: `${plan.plan_type.charAt(0).toUpperCase() + plan.plan_type.slice(1)} Plan Subscription`,
        order_id: orderResponse.data.gateway_order.id,
        handler: async function (response) {
          try {
            // Verify payment with backend
            await apiClient.post(`payments/${orderResponse.data.gateway_order.notes.payment_id}/verify/`, {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature
            });

            // Refresh all data after successful payment
            await fetchData();
            showAlertModal({
              title: 'Success',
              message: 'Payment successful! Your subscription has been activated.',
              type: 'success'
            });
            setActiveTab('current'); // Switch to current subscription tab
            setSelectedPincodes([]); // Clear selection
          } catch (error) {
            console.error('Payment verification failed:', error);
            showAlertModal({
              title: 'Error',
              message: 'Payment verification failed. Please contact support if money was deducted.',
              type: 'error'
            });
          }
        },
        prefill: {
          name: userData.name,
          email: userData.email,
          contact: userData.phone || '9999999999'
        },
        theme: {
          color: '#3B82F6'
        },
        modal: {
          ondismiss: function () {
            console.log('Subscription payment modal closed by user');
            apiClient.post(`payments/${paymentRes.id}/cancel/`)
              .catch(err => console.error('Failed to mark payment as failed:', err));
            setLoadingPlanId(null);
            showAlertModal({
              title: 'Payment Cancelled',
              message: 'You closed the payment window. Your subscription was not changed.',
              type: 'warning'
            });
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (err) {
      console.error('Payment initiation failed:', err);
      showAlertModal({
        title: 'Error',
        message: 'Failed to initiate payment. Please try again.',
        type: 'error'
      });
    } finally {
      setPaymentLoading(false);
      setLoadingPlanId(null);
    }
  };

  const downloadReceipt = async (paymentId) => {
    try {
      const response = await apiClient.get(`payments/${paymentId}/receipt/`);
      const r = response.data.receipt;

      const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleString('en-IN', {
          day: '2-digit', month: 'long', year: 'numeric',
          hour: '2-digit', minute: '2-digit', hour12: true
        });
      };

      const capitalize = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

      const purposeLabel = {
        subscription: 'New Subscription',
        upgrade: 'Plan Upgrade',
        renewal: 'Subscription Renewal',
        addon: 'Add-on / Credit Top-up'
      }[r.purpose] || capitalize(r.purpose);

      const receiptHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Receipt – Umrah Chalo</title>
  <style>
    /* ── A4 page setup ── */
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }

    /* Screen preview: centred card */
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #e8edf4;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      min-height: 100vh;
      padding: 24px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Card = A4 dimensions */
    .page {
      background: white;
      width: 210mm;
      min-height: 297mm;
      display: flex;
      flex-direction: column;
      border-radius: 8px;
      box-shadow: 0 6px 32px rgba(0,0,0,0.14);
      overflow: hidden;
    }

    /* ── HEADER ── */
    .header {
      background: linear-gradient(135deg, #1a1a6e 0%, #2563eb 58%, #06b6d4 100%);
      padding: 22px 32px 20px;
      color: white;
      flex-shrink: 0;
    }
    .header-top { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; }
    .brand { display:flex; align-items:center; gap:10px; }
    .brand-icon { width:40px; height:40px; background:white; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }
    .brand-name { font-size:18px; font-weight:800; letter-spacing:-0.4px; }
    .brand-tagline { font-size:10px; opacity:0.8; margin-top:1px; }
    .receipt-badge { background:rgba(255,255,255,0.18); border:1px solid rgba(255,255,255,0.3); border-radius:6px; padding:4px 12px; font-size:11px; font-weight:700; letter-spacing:1px; text-transform:uppercase; white-space:nowrap; }
    .success-row { display:flex; align-items:center; gap:12px; }
    .check-circle { width:36px; height:36px; background:#22c55e; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .check-circle svg { width:18px; height:18px; stroke:white; fill:none; stroke-width:3; stroke-linecap:round; stroke-linejoin:round; }
    .amount-label { font-size:11px; opacity:0.85; margin-bottom:2px; }
    .amount-value { font-size:30px; font-weight:900; letter-spacing:-1px; line-height:1; }
    .amount-currency { font-size:17px; font-weight:600; opacity:0.85; margin-right:2px; }

    /* ── BODY ── */
    .body { padding: 20px 32px; flex: 1; }

    .plan-chip { display:inline-flex; align-items:center; gap:7px; background:linear-gradient(90deg,#ede9fe,#dbeafe); color:#4338ca; border-radius:999px; padding:4px 14px 4px 9px; font-size:12px; font-weight:700; margin-bottom:18px; }
    .plan-dot { width:7px; height:7px; background:#4f46e5; border-radius:50%; flex-shrink:0; }

    .section-title { font-size:9px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#94a3b8; margin-bottom:7px; }

    /* Two-column layout for detail cards */
    .cards-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px; }
    .cards-grid .detail-card { margin-bottom:0; }

    .detail-card { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 14px; margin-bottom:12px; }
    .detail-row { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; padding:5px 0; border-bottom:1px solid #f1f5f9; }
    .detail-row:last-child { border-bottom:none; padding-bottom:0; }
    .detail-label { font-size:11px; color:#64748b; white-space:nowrap; }
    .detail-value { font-size:11px; color:#1e293b; font-weight:600; text-align:right; word-break:break-all; }
    .detail-value.mono { font-family:'Courier New',monospace; font-size:10.5px; }
    .detail-value.big { color:#1d4ed8; font-size:13px; }

    .status-pill { display:inline-flex; align-items:center; gap:4px; background:#dcfce7; color:#15803d; border-radius:999px; padding:2px 8px; font-size:11px; font-weight:700; }
    .status-dot { width:5px; height:5px; background:#22c55e; border-radius:50%; }

    .divider { height:1px; background:linear-gradient(90deg,transparent,#e2e8f0,transparent); margin:14px 0; }

    .notice { font-size:9.5px; color:#94a3b8; text-align:center; line-height:1.6; }
    .notice strong { color:#64748b; }

    /* ── FOOTER ── */
    .footer { background:#f8fafc; border-top:1px solid #e2e8f0; padding:12px 32px; display:flex; align-items:center; justify-content:space-between; flex-shrink:0; }
    .footer-note { font-size:10px; color:#94a3b8; }
    .footer-support { font-size:10px; color:#64748b; }
    .footer-support a { color:#2563eb; text-decoration:none; font-weight:600; }

    /* ── PRINT RULES ── */
    @media print {
      body { background:white; padding:0; display:block; }
      .page { box-shadow:none; border-radius:0; width:210mm; min-height:297mm; page-break-after:avoid; }
    }
  </style>
</head>
<body>
  <div class="page">

    <!-- HEADER -->
    <div class="header">
      <div class="header-top">
        <div class="brand">
          <div class="brand-icon">🕌</div>
          <div>
            <div class="brand-name">Umrah Chalo</div>
            <div class="brand-tagline">Your Trusted Umrah Partner</div>
          </div>
        </div>
        <div class="receipt-badge">Official Receipt</div>
      </div>
      <div class="success-row">
        <div class="check-circle">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div>
          <div class="amount-label">Payment Successful</div>
          <div class="amount-value"><span class="amount-currency">₹</span>${parseFloat(r.total_amount || r.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
        </div>
      </div>
    </div>

    <!-- BODY -->
    <div class="body">

      <div class="plan-chip">
        <div class="plan-dot"></div>
        ${r.subscription_plan || 'Subscription'} &mdash; ${purposeLabel}
      </div>

      <!-- Two columns: Transaction + References -->
      <div class="cards-grid">
        <div>
          <div class="section-title">Transaction Details</div>
          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">Status</span>
              <span class="detail-value"><span class="status-pill"><span class="status-dot"></span>Completed</span></span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Amount</span>
              <span class="detail-value">₹${parseFloat(r.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            ${parseFloat(r.processing_fee) > 0 ? `
            <div class="detail-row">
              <span class="detail-label">Processing Fee</span>
              <span class="detail-value">₹${parseFloat(r.processing_fee).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>` : ''}
            <div class="detail-row">
              <span class="detail-label">Total Paid</span>
              <span class="detail-value big">₹${parseFloat(r.total_amount || r.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Currency</span>
              <span class="detail-value">${r.currency || 'INR'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Method</span>
              <span class="detail-value">${r.payment_method || 'Razorpay'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Paid On</span>
              <span class="detail-value">${formatDate(r.completed_at)}</span>
            </div>
          </div>
        </div>

        <div>
          <div class="section-title">Reference IDs</div>
          <div class="detail-card">
            <div class="detail-row">
              <span class="detail-label">Receipt No.</span>
              <span class="detail-value mono">#${r.payment_id}</span>
            </div>
            ${r.gateway_payment_id ? `
            <div class="detail-row">
              <span class="detail-label">Payment ID</span>
              <span class="detail-value mono">${r.gateway_payment_id}</span>
            </div>` : ''}
            ${r.gateway_order_id ? `
            <div class="detail-row">
              <span class="detail-label">Order ID</span>
              <span class="detail-value mono">${r.gateway_order_id}</span>
            </div>` : ''}
          </div>

          <div class="section-title">Customer Info</div>
          <div class="detail-card" style="margin-bottom:0">
            <div class="detail-row">
              <span class="detail-label">Email</span>
              <span class="detail-value" style="font-size:10px">${r.user_email || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Plan</span>
              <span class="detail-value">${r.subscription_plan || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Purpose</span>
              <span class="detail-value">${purposeLabel}</span>
            </div>
            ${r.description ? `
            <div class="detail-row">
              <span class="detail-label">Description</span>
              <span class="detail-value" style="font-size:10px">${r.description}</span>
            </div>` : ''}
          </div>
        </div>
      </div><!-- /cards-grid -->

      <div class="divider"></div>
      <p class="notice">
        This is an official digital receipt issued by Umrah Chalo.<br/>
        For any queries, contact <strong>support@umrahchalo.com</strong>
      </p>

    </div><!-- /body -->

    <!-- FOOTER -->
    <div class="footer">
      <div class="footer-note">Generated on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
      <div class="footer-support">
        <a href="mailto:support@umrahchalo.com">support@umrahchalo.com</a>
      </div>
    </div>

  </div><!-- /page -->

  <script>
    window.onload = function () { window.print(); }
  </script>
</body>
</html>`;

      const receiptWindow = window.open('', '_blank');
      if (receiptWindow) {
        receiptWindow.document.write(receiptHTML);
        receiptWindow.document.close();
      } else {
        showAlertModal({
          title: 'Popup Blocked',
          message: 'Please allow popups for this site to download the receipt.',
          type: 'warning'
        });
      }
    } catch (error) {
      console.error('Receipt download failed:', error);
      showAlertModal({
        title: 'Error',
        message: 'Failed to generate receipt. Please try again.',
        type: 'error'
      });
    }
  };

  const getPlanIcon = (planType) => {
    switch (planType?.toLowerCase()) {
      case 'free': return <Package className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'basic': return <Star className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'premium': return <Crown className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'ultra_premium': return <Zap className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'growth': return <Zap className="w-5 h-5 sm:w-6 sm:h-6" />;
      default: return <Package className="w-5 h-5 sm:w-6 sm:h-6" />;
    }
  };

  const getPlanColor = (planType) => {
    switch (planType?.toLowerCase()) {
      case 'free': return 'bg-gray-50 border-gray-200 hover:border-gray-300 text-black';
      case 'basic': return 'bg-blue-50 border-blue-200 hover:border-blue-300 text-black';
      case 'premium': return 'bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 hover:border-purple-300 text-black';
      case 'ultra_premium': return 'bg-gradient-to-br from-red-50 to-orange-50 border-red-200 hover:border-red-300 text-black';
      case 'growth': return 'bg-gradient-to-br from-green-50 to-teal-50 border-teal-200 hover:border-teal-400 text-black';
      default: return 'bg-gray-50 border-gray-200 text-black';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success':
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
      case 'canceled':
        return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success':
      case 'paid':
        return <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />;
      case 'pending':
      case 'processing':
        return <Clock className="w-3 h-3 sm:w-4 sm:h-4" />;
      case 'failed':
      case 'error':
        return <XCircle className="w-3 h-3 sm:w-4 sm:h-4" />;
      case 'cancelled':
      case 'canceled':
        return <X className="w-3 h-3 sm:w-4 sm:h-4" />;
      default: return <Clock className="w-3 h-3 sm:w-4 sm:h-4" />;
    }
  };

  const filteredPayments = Array.isArray(payments)
    ? payments.filter(payment => {
      const matchesFilter = paymentFilter === 'all' || payment.status?.toLowerCase() === paymentFilter;
      const matchesSearch =
        payment.gateway_payment_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.amount?.toString().includes(searchTerm) ||
        payment.description?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesSearch;
    })
    : [];

  const tabs = [
    { id: 'plans', label: 'Plans', shortLabel: 'Plans', icon: Package },
    { id: 'current', label: 'Current Plan', shortLabel: 'Current', icon: Shield },
    { id: 'payments', label: 'Payment History', shortLabel: 'Payments', icon: CreditCard },
    { id: 'usage', label: 'Usage Analytics', shortLabel: 'Usage', icon: BarChart3 },
    ...(currentSubscription?.plan_details?.plan_type === 'growth' || currentSubscription?.plan_type === 'growth'
      ? [{ id: 'growth', label: 'Growth Plan', shortLabel: 'Growth', icon: Zap }]
      : [])
  ];

  // Load growth data when growth tab is opened
  useEffect(() => {
    if (activeTab === 'growth' && !creditWallet && !growthLoading) {
      fetchGrowthPlanData();
    }
  }, [activeTab]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 text-sm sm:text-base">Loading subscription data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto p-4 sm:p-6">
          <AlertTriangle className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-4 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Something went wrong</h3>
          <p className="text-red-600 mb-4 text-sm sm:text-base">{error}</p>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
          >
            <RefreshCw className="w-4 h-4 inline mr-2" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="py-2 sm:py-4">
          <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                Subscription Management
              </h1>
            </div>
            {currentSubscription && (
              <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                <div className="text-left sm:text-right">
                  <p className="text-xs sm:text-sm text-gray-500">Current Plan</p>
                  <p className="font-semibold text-blue-600 capitalize text-sm sm:text-base">
                    {currentSubscription.plan_details?.plan_type || currentSubscription.plan_type || 'N/A'}
                  </p>
                </div>
                <div className={`px - 2 sm: px - 3 py - 1 rounded - full text - xs sm: text - sm font - medium inline - block w - fit ${currentSubscription.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  } `}>
                  {(currentSubscription.status || 'inactive').toUpperCase()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* Mobile Tab Dropdown */}
        <div className="sm:hidden mb-6">
          <div className="relative">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-left flex items-center justify-between"
            >
              <div className="flex items-center">
                {(() => {
                  const activeTabData = tabs.find(tab => tab.id === activeTab);
                  const Icon = activeTabData?.icon;
                  return (
                    <>
                      {Icon && <Icon className="w-4 h-4 mr-2" />}
                      <span className="font-medium">{activeTabData?.label}</span>
                    </>
                  );
                })()}
              </div>
              <ChevronDown className={`w - 4 h - 4 transition - transform ${isMobileMenuOpen ? 'rotate-180' : ''} `} />
            </button>

            {isMobileMenuOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w - full px - 4 py - 3 text - left flex items - center hover: bg - gray - 50 ${activeTab === tab.id ? 'text-blue-600 bg-blue-50' : 'text-gray-700'
                        } `}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Tab Navigation */}
        <div className="border-b border-gray-200 mb-6 sm:mb-8 hidden sm:block">
          <nav className="-mb-px flex space-x-2 sm:space-x-4 lg:space-x-8 overflow-x-auto">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items - center py - 2 px - 1 border - b - 2 font - medium text - sm whitespace - nowrap min - w - 0 ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                    } `}
                >
                  <Icon className="w-4 h-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Subscription Plans Tab */}
        {activeTab === 'plans' && (
          <div>
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-gray-900 tracking-tight">Choose your plan</h2>
              <p className="mt-4 text-gray-500 font-light text-sm sm:text-lg max-w-2xl mx-auto">
                Simple, transparent pricing. Pay only for what you need.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
              {plans.length > 0 ? plans.map((plan) => {
                const Icon = getPlanIconForUI(plan);
                const accentColor = getPlanAccentColor(plan);
                const features = getFeaturesList(plan);
                const isHovered = hoveredPlan === plan.id;
                const dailyPrice = getDailyPrice(plan);
                const isCurrentPlan = currentSubscription?.plan_details?.id === plan.id || currentSubscription?.plan === plan.id;

                return (
                  <div
                    key={plan.id}
                    className="group relative h-full"
                    onMouseEnter={() => setHoveredPlan(plan.id)}
                    onMouseLeave={() => setHoveredPlan(null)}
                  >
                    {/* Card Container */}
                    <div className={`relative h-full flex flex-col bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden border border-gray-100 ${isCurrentPlan ? 'ring-2 ring-blue-500' : ''}`}>

                      {/* Gradient Border Animation */}
                      <div className={`absolute inset-0 bg-gradient-to-r ${getPlanGradient(plan)} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl`} style={{ padding: '2px' }}>
                        <div className="absolute inset-0 bg-white rounded-3xl"></div>
                      </div>

                      {/* Card Content */}
                      <div className="relative flex flex-col h-full p-8">

                        {/* Popular Badge - Only for Growth Plan */}
                        {(plan.plan_type === 'growth' || plan.is_growth_plan) && (
                          <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 z-10">
                            <div className="bg-gradient-to-r from-amber-400 to-orange-400 text-white px-6 py-2 rounded-full text-xs font-medium shadow-lg flex items-center whitespace-nowrap tracking-wide">
                              <Crown className="w-3 h-3 mr-1" />
                              MOST POPULAR
                              <Sparkles className="w-3 h-3 ml-1" />
                            </div>
                          </div>
                        )}

                        {/* Plan Icon and Name */}
                        <div className="text-center mb-6">
                          <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${getPlanGradient(plan)} bg-opacity-10 mb-3`}>
                            <Icon className={`w-6 h-6 text-${accentColor}-600`} />
                          </div>
                          <h3 className={`text-xl font-medium ${plan.plan_type === 'growth' || plan.is_growth_plan ? 'text-amber-600' :
                            plan.plan_type === 'basic' ? 'text-blue-600' :
                              'text-purple-600'
                            }`}>
                            {plan.name || plan.plan_type}
                          </h3>
                          <p className="text-xs text-gray-400 mt-1 capitalize tracking-wide">
                            {plan.plan_type.replace('_', ' ')} Plan
                          </p>
                        </div>

                        {/* Price Section - Daily Pricing */}
                        <div className="text-center mb-6 pb-6 border-b border-gray-100">
                          <div className="flex items-baseline justify-center text-black">
                            <span className="text-4xl font-light">
                              {formatCurrency(dailyPrice)}
                            </span>
                            <span className="text-gray-400 ml-2 text-sm">/day</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-2">
                            ₹{plan.price.toLocaleString('en-IN')} billed monthly
                          </p>
                        </div>

                        {/* CTA Button */}
                        {isCurrentPlan ? (
                          <div className="w-full bg-green-50 text-green-700 text-center py-3 rounded-xl font-medium text-base flex items-center justify-center border border-green-100">
                            <Shield className="w-4 h-4 mr-2" />
                            Current Plan
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              if (plan.plan_type === 'growth') {
                                setSelectedPlanForPincodes(plan);
                                setShowPincodeModal(true);
                              } else {
                                initiatePayment(plan);
                              }
                            }}
                            disabled={loadingPlanId === plan.id}
                            className={`w-full py-3 px-6 rounded-xl font-medium text-base transition-all transform hover:scale-105 relative overflow-hidden group/btn disabled:opacity-50 disabled:cursor-not-allowed ${plan.plan_type === 'growth' || plan.is_growth_plan
                              ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white shadow-sm hover:shadow-lg'
                              : plan.plan_type === 'basic'
                                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-sm hover:shadow-lg'
                                : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm hover:shadow-lg'
                              }`}
                          >
                            <span className="relative z-10 flex items-center justify-center">
                              {loadingPlanId === plan.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  {currentSubscription ? 'Upgrade Plan' : 'Get Started'}
                                  <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                                </>
                              )}
                            </span>
                            <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-20 transition-opacity"></div>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <div className="col-span-full text-center py-12">
                  <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Plans Available</h3>
                  <p className="text-gray-600">Subscription plans will be displayed here</p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
              {plans.length > 0 ? plans.map((plan) => {
                const Icon = getPlanIconForUI(plan);
                const accentColor = getPlanAccentColor(plan);
                const features = getFeaturesList(plan);
                const isHovered = hoveredPlan === plan.id;
                const dailyPrice = getDailyPrice(plan);
                const isCurrentPlan = currentSubscription?.plan_details?.id === plan.id || currentSubscription?.plan === plan.id;

                return (
                  <div
                    key={plan.id}
                    className="group relative h-full"
                    onMouseEnter={() => setHoveredPlan(plan.id)}
                    onMouseLeave={() => setHoveredPlan(null)}
                  >
                    {/* Card Container */}
                    <div className={`relative h - full flex flex - col bg - white rounded - 3xl shadow - sm hover: shadow - xl transition - all duration - 500 overflow - hidden border border - gray - 100 ${isCurrentPlan ? 'ring-2 ring-blue-500' : ''} `}>

                      {/* Gradient Border Animation */}
                      <div className={`absolute inset - 0 bg - gradient - to - r ${getPlanGradient(plan)} opacity - 0 group - hover: opacity - 100 transition - opacity duration - 500 rounded - 3xl`} style={{ padding: '2px' }}>
                        <div className="absolute inset-0 bg-white rounded-3xl"></div>
                      </div>

                      {/* Card Content */}
                      <div className="relative flex flex-col h-full p-8">

                        {/* Popular Badge - Only for Growth Plan */}
                        {(plan.plan_type === 'growth' || plan.is_growth_plan) && (
                          <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 z-10">
                            <div className="bg-gradient-to-r from-amber-400 to-orange-400 text-white px-6 py-2 rounded-full text-xs font-medium shadow-lg flex items-center whitespace-nowrap tracking-wide">
                              <Crown className="w-3 h-3 mr-1" />
                              MOST POPULAR
                              <Sparkles className="w-3 h-3 ml-1" />
                            </div>
                          </div>
                        )}

                        {/* Plan Icon and Name */}
                        <div className="text-center mb-6">
                          <div className={`inline - flex p - 3 rounded - xl bg - gradient - to - r ${getPlanGradient(plan)} bg - opacity - 10 mb - 3`}>
                            <Icon className={`w - 6 h - 6 text - ${accentColor} -600`} />
                          </div>
                          <h3 className={`text - xl font - medium ${plan.plan_type === 'growth' || plan.is_growth_plan ? 'text-amber-600' :
                            plan.plan_type === 'basic' ? 'text-blue-600' :
                              'text-purple-600'
                            } `}>
                            {plan.name || plan.plan_type}
                          </h3>
                          <p className="text-xs text-gray-400 mt-1 capitalize tracking-wide">
                            {plan.plan_type.replace('_', ' ')} Plan
                          </p>
                        </div>

                        {/* Price Section - Daily Pricing */}
                        <div className="text-center mb-6 pb-6 border-b border-gray-100">
                          <div className="flex items-baseline justify-center text-black">
                            <span className="text-4xl font-light">
                              {formatCurrency(dailyPrice)}
                            </span>
                            <span className="text-gray-400 ml-2 text-sm">/day</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-2">
                            ₹{plan.price.toLocaleString('en-IN')} billed monthly
                          </p>
                        </div>

                        {/* CTA Button */}
                        {isCurrentPlan ? (
                          <div className="w-full bg-green-50 text-green-700 text-center py-3 rounded-xl font-medium text-base flex items-center justify-center border border-green-100">
                            <Shield className="w-4 h-4 mr-2" />
                            Current Plan
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              if (plan.plan_type === 'growth') {
                                setSelectedPlanForPincodes(plan);
                                setShowPincodeModal(true);
                              } else {
                                initiatePayment(plan);
                              }
                            }}
                            disabled={loadingPlanId === plan.id}
                            className={`w - full py - 3 px - 6 rounded - xl font - medium text - base transition - all transform hover: scale - 105 relative overflow - hidden group / btn disabled: opacity - 50 disabled: cursor - not - allowed ${plan.plan_type === 'growth' || plan.is_growth_plan
                              ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white shadow-sm hover:shadow-lg'
                              : plan.plan_type === 'basic'
                                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-sm hover:shadow-lg'
                                : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm hover:shadow-lg'
                              } `}
                          >
                            <span className="relative z-10 flex items-center justify-center">
                              {loadingPlanId === plan.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  {currentSubscription ? 'Upgrade Plan' : 'Get Started'}
                                  <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                                </>
                              )}
                            </span>
                            <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-20 transition-opacity"></div>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <div className="col-span-full text-center py-12">
                  <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Plans Available</h3>
                  <p className="text-gray-600">Subscription plans will be displayed here</p>
                </div>
              )}
            </div>

            {/* Feature Comparison Table */}
            <div className="mt-2 bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm">
              <div className="p-8 border-b border-gray-100 text-center">
                <h2 className="text-2xl font-light text-gray-800 tracking-tight">Compare Features</h2>
                <p className="mt-2 text-gray-500 font-light text-sm">Everything you need to know at a glance.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-2 px-6 text-left text-sm font-medium text-gray-600 uppercase tracking-wider">Features</th>
                      {plans.map((plan) => (
                        <th key={plan.id} className="py-5 px-6 text-center">
                          <div className="space-y-1">
                            <div className={`text - base font - medium ${plan.plan_type === 'growth' || plan.is_growth_plan ? 'text-amber-600' :
                              plan.plan_type === 'basic' ? 'text-blue-600' : 'text-purple-600'
                              } `}>
                              {plan.name || plan.plan_type}
                            </div>
                            <div className="text-xs text-gray-400">
                              {formatCurrency(getDailyPrice(plan))}/day
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {[
                      { key: 'can_upload_packages', name: 'Package Uploads', type: 'boolean' },
                      { key: 'priority_listing', name: 'Priority Listing', type: 'boolean' },
                      { key: 'verified_seal', name: 'Verified Badge', type: 'boolean' },
                      { key: 'guaranteed_leads', name: 'Guaranteed Leads', type: 'boolean' },
                      { key: 'analytics_access', name: 'Analytics Access', type: 'boolean' },
                      { key: 'online_catalogue', name: 'Online Catalogue', type: 'boolean' },
                      { key: 'lead_notifications', name: 'Lead Notifications', type: 'boolean' },
                      { key: 'credits_included', name: 'Credits Included', type: 'credits' },
                      { key: 'iata_verify_stamp', name: 'IATA Verification', type: 'boolean' },
                      { key: 'cross_business_leads', name: 'Cross Business Leads', type: 'boolean' },
                      { key: 'featured_in_all_categories', name: 'Featured Categories', type: 'boolean' },
                      { key: 'unlimited_uploads', name: 'Unlimited Uploads', type: 'boolean' },
                      { key: 'unlimited_business_types', name: 'Unlimited Business Types', type: 'boolean' },
                    ].map((feature) => (
                      <tr key={feature.key} className="hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-6 text-sm text-gray-600 font-medium">
                          {feature.name}
                        </td>
                        {plans.map((plan) => (
                          <td key={plan.id} className="py-4 px-6 text-center">
                            {feature.type === 'boolean' ? (
                              (plan[feature.key] || (feature.key === 'verified_seal' && plan.badge_display)) ? (
                                <div className="flex justify-center">
                                  <div className="bg-green-100 p-1 rounded-full">
                                    <Check className="w-3.5 h-3.5 text-green-600" />
                                  </div>
                                </div>
                              ) : (
                                <div className="flex justify-center">
                                  <X className="w-4 h-4 text-gray-200" />
                                </div>
                              )
                            ) : feature.type === 'credits' ? (
                              <span className="text-sm font-medium text-gray-700">
                                {plan[feature.key] > 0 ? `${plan[feature.key]} credits` : '—'}
                              </span>
                            ) : (
                              <span className="text-sm text-gray-600">
                                {plan[feature.key] || '—'}
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Current Subscription Tab */}
        {activeTab === 'current' && (
          <div className="max-w-4xl mx-auto">
            {currentSubscription ? (
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between mb-6">
                  <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">Current Subscription</h2>
                  <span className={`px - 2 sm: px - 3 py - 1 rounded - full text - xs sm: text - sm font - medium inline - block w - fit ${currentSubscription.status === 'active' ? 'bg-green-100 text-green-800' :
                    currentSubscription.status === 'expired' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    } `}>
                    {(currentSubscription.status || 'inactive').toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 text-black">
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Plan Details</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600 text-sm sm:text-base">Duration:</span>
                        <span className="font-medium text-sm sm:text-base">
                          {currentSubscription.plan_details?.duration_months || currentSubscription.duration || 'N/A'} months
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 text-sm sm:text-base">Amount Paid:</span>
                        <span className="font-medium text-sm sm:text-base">₹{currentSubscription.amount_paid || currentSubscription.amount || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 text-sm sm:text-base">Daily Cost:</span>
                        <span className="font-bold text-blue-600 text-sm sm:text-base">{formatCurrency(getDailyPrice(currentSubscription))}/day</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 text-sm sm:text-base">Auto Renew:</span>
                        <span className={`font - medium text - sm sm: text - base ${currentSubscription.auto_renew ? 'text-green-600' : 'text-red-600'} `}>
                          {currentSubscription.auto_renew ? 'Yes' : 'No'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Subscription Period</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600 text-sm sm:text-base">Start Date:</span>
                        <span className="font-medium text-sm sm:text-base">
                          {currentSubscription.start_date
                            ? new Date(currentSubscription.start_date).toLocaleDateString()
                            : 'N/A'
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 text-sm sm:text-base">End Date:</span>
                        <span className="font-medium text-sm sm:text-base">
                          {currentSubscription.end_date
                            ? new Date(currentSubscription.end_date).toLocaleDateString()
                            : 'N/A'
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 text-sm sm:text-base">Days Remaining:</span>
                        <span className={`font - medium text - sm sm: text - base ${(currentSubscription.days_remaining || 0) > 30 ? 'text-green-600' :
                          (currentSubscription.days_remaining || 0) > 7 ? 'text-yellow-600' : 'text-red-600'
                          } `}>
                          {currentSubscription.days_remaining || 0} days
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 sm:mt-8 pt-6 border-t border-gray-200 text-black">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Plan Features</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="flex items-center">
                      <Package className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mr-2 sm:mr-3 flex-shrink-0" />
                      <span className="text-sm sm:text-base">Max Packages: {currentSubscription.plan_details?.max_packages || 'Unlimited'}</span>
                    </div>
                    {currentSubscription.plan_details?.priority_listing && (
                      <div className="flex items-center">
                        <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 mr-2 sm:mr-3 flex-shrink-0" />
                        <span className="text-sm sm:text-base">Priority Listing</span>
                      </div>
                    )}
                    {currentSubscription.plan_details?.badge_display && (
                      <div className="flex items-center">
                        <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 mr-2 sm:mr-3 flex-shrink-0" />
                        <span className="text-sm sm:text-base">Premium Badge</span>
                      </div>
                    )}
                    {currentSubscription.plan_details?.analytics_access && (
                      <div className="flex items-center">
                        <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mr-2 sm:mr-3 flex-shrink-0" />
                        <span className="text-sm sm:text-base">Advanced Analytics</span>
                      </div>
                    )}
                    {(currentSubscription.plan_details?.plan_type === 'ultra_premium' || currentSubscription.plan_type === 'ultra_premium') && (
                      <>
                        <div className="flex items-center">
                          <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 mr-2 sm:mr-3 flex-shrink-0" />
                          <span className="text-sm sm:text-base">Unlimited Business Types</span>
                        </div>
                        <div className="flex items-center">
                          <Users className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 mr-2 sm:mr-3 flex-shrink-0" />
                          <span className="text-sm sm:text-base">Cross-Business Leads</span>
                        </div>
                        <div className="flex items-center">
                          <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 mr-2 sm:mr-3 flex-shrink-0" />
                          <span className="text-sm sm:text-base">Dedicated Support</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                  <button
                    onClick={() => setActiveTab('plans')}
                    className="flex-1 bg-blue-600 text-white py-2 sm:py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm sm:text-base"
                  >
                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 inline mr-2" />
                    Upgrade Plan
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 sm:py-12">
                <CreditCard className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Active Subscription</h3>
                <p className="text-gray-600 mb-6 text-sm sm:text-base">Choose a plan to get started with premium features</p>
                <button
                  onClick={() => setActiveTab('plans')}
                  className="bg-blue-600 text-white py-2 sm:py-3 px-4 sm:px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm sm:text-base"
                >
                  View Plans
                </button>
              </div>
            )}
          </div>
        )}

        {/* Payment History Tab */}
        {activeTab === 'payments' && (
          <div className="max-w-6xl mx-auto text-black">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between mb-6">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">Payment History</h2>
                <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:space-x-4">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search payments..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-auto text-sm sm:text-base"
                    />
                  </div>
                  <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    className="px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-auto text-sm sm:text-base"
                  >
                    <option value="all">All Payments</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {filteredPayments.length > 0 ? (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Payment ID
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Description
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredPayments.map((payment) => (
                          <tr key={payment.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                              {payment.gateway_payment_id || payment.id}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {payment.created_at
                                ? new Date(payment.created_at).toLocaleDateString()
                                : 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              ₹{payment.amount}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`inline - flex items - center px - 2.5 py - 0.5 rounded - full text - xs font - medium ${getStatusColor(payment.status)} `}
                              >
                                {getStatusIcon(payment.status)}
                                <span className="ml-1 capitalize">{payment.status || 'Unknown'}</span>
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                              {payment.description || 'Subscription payment'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-2">
                                {payment.status === 'completed' && (
                                  <button
                                    onClick={() => downloadReceipt(payment.id)}
                                    className="text-blue-600 hover:text-blue-900 transition-colors"
                                    title="Download Receipt"
                                  >
                                    <Download className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  onClick={() => setSelectedPayment(payment)}
                                  className="text-gray-600 hover:text-gray-900 transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card View */}
                  <div className="lg:hidden space-y-4">
                    {filteredPayments.map((payment) => (
                      <div key={payment.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <span className={`inline - flex items - center px - 2 py - 1 rounded - full text - xs font - medium ${getStatusColor(payment.status)} `}>
                              {getStatusIcon(payment.status)}
                              <span className="ml-1 capitalize">{payment.status || 'Unknown'}</span>
                            </span>
                          </div>
                          <div className="flex space-x-2">
                            {payment.status === 'completed' && (
                              <button
                                onClick={() => downloadReceipt(payment.id)}
                                className="text-blue-600 hover:text-blue-900 transition-colors p-1"
                                title="Download Receipt"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedPayment(payment)}
                              className="text-gray-600 hover:text-gray-900 transition-colors p-1"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Payment ID:</span>
                            <span className="text-sm font-mono text-gray-900 break-all">
                              {payment.gateway_payment_id || payment.id}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Amount:</span>
                            <span className="text-sm font-medium text-gray-900">₹{payment.amount}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Date:</span>
                            <span className="text-sm text-gray-900">
                              {payment.created_at
                                ? new Date(payment.created_at).toLocaleDateString()
                                : 'N/A'}
                            </span>
                          </div>
                          {payment.description && (
                            <div className="pt-2">
                              <span className="text-sm text-gray-600">Description:</span>
                              <p className="text-sm text-gray-900 mt-1">{payment.description}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 sm:py-12">
                  <Receipt className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Payments Found</h3>
                  <p className="text-gray-600 text-sm sm:text-base">
                    {searchTerm || paymentFilter !== 'all'
                      ? 'No payments match your search criteria'
                      : 'Your payment history will appear here'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Payment Detail Modal */}
        {selectedPayment && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedPayment(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Payment Details</h2>
                  <p className="text-sm text-gray-500 mt-0.5">ID: #{selectedPayment.id}</p>
                </div>
                <button
                  onClick={() => setSelectedPayment(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Banner */}
              <div className={`px - 6 py - 3 text - sm font - semibold flex items - center gap - 2 ${selectedPayment.status === 'completed' ? 'bg-green-50 text-green-700 border-b border-green-100' :
                selectedPayment.status === 'failed' ? 'bg-red-50 text-red-700 border-b border-red-100' :
                  selectedPayment.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-b border-yellow-100' :
                    'bg-gray-50 text-gray-700 border-b border-gray-100'
                } `}>
                {getStatusIcon(selectedPayment.status)}
                <span className="capitalize">{selectedPayment.status || 'Unknown'}</span>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                {/* Amount Section */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Amount Paid</p>
                  <p className="text-3xl font-black text-gray-900">₹{selectedPayment.total_amount || selectedPayment.amount}</p>
                  {parseFloat(selectedPayment.processing_fee) > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      Base: ₹{selectedPayment.amount} + Fee: ₹{selectedPayment.processing_fee}
                    </p>
                  )}
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500 mb-1">Purpose</p>
                    <p className="text-sm font-semibold text-gray-900 capitalize">{selectedPayment.purpose || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500 mb-1">Currency</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedPayment.currency || 'INR'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500 mb-1">Payment Method</p>
                    <p className="text-sm font-semibold text-gray-900 capitalize">
                      {selectedPayment.payment_method?.name || selectedPayment.payment_method?.type || 'N/A'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500 mb-1">Subscription Plan</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedPayment.subscription_plan || 'N/A'}</p>
                  </div>
                </div>

                {/* Gateway Info */}
                {(selectedPayment.gateway_payment_id || selectedPayment.gateway_order_id) && (
                  <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Gateway Info</p>
                    {selectedPayment.gateway_payment_id && (
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-xs text-gray-500 shrink-0">Payment ID</span>
                        <span className="text-xs font-mono text-gray-800 break-all text-right">{selectedPayment.gateway_payment_id}</span>
                      </div>
                    )}
                    {selectedPayment.gateway_order_id && (
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-xs text-gray-500 shrink-0">Order ID</span>
                        <span className="text-xs font-mono text-gray-800 break-all text-right">{selectedPayment.gateway_order_id}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Timestamps */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Timeline</p>
                  <div className="flex justify-between">
                    <span className="text-xs text-gray-500">Initiated</span>
                    <span className="text-xs text-gray-800">
                      {selectedPayment.initiated_at
                        ? new Date(selectedPayment.initiated_at).toLocaleString()
                        : selectedPayment.created_at
                          ? new Date(selectedPayment.created_at).toLocaleString()
                          : 'N/A'}
                    </span>
                  </div>
                  {selectedPayment.completed_at && (
                    <div className="flex justify-between">
                      <span className="text-xs text-gray-500">Completed</span>
                      <span className="text-xs text-green-700">{new Date(selectedPayment.completed_at).toLocaleString()}</span>
                    </div>
                  )}
                  {selectedPayment.failed_at && (
                    <div className="flex justify-between">
                      <span className="text-xs text-gray-500">Failed At</span>
                      <span className="text-xs text-red-700">{new Date(selectedPayment.failed_at).toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                {selectedPayment.description && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Description</p>
                    <p className="text-sm text-gray-800">{selectedPayment.description}</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex gap-3 p-6 pt-0">
                {selectedPayment.status === 'completed' && (
                  <button
                    onClick={() => downloadReceipt(selectedPayment.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-semibold"
                  >
                    <Download className="w-4 h-4" />
                    Download Receipt
                  </button>
                )}
                <button
                  onClick={() => setSelectedPayment(null)}
                  className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors text-sm font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Usage Analytics Tab */}
        {activeTab === 'usage' && (
          <div className="max-w-6xl mx-auto text-black">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-6">Usage Analytics</h2>

              {featureUsage.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {featureUsage.map((usage, index) => (
                    <div key={index} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-blue-100">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 capitalize">
                          {usage.feature_name || `Feature ${index + 1} `}
                        </h3>
                        <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 flex-shrink-0" />
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600 text-sm sm:text-base">Used:</span>
                          <span className="font-bold text-blue-600 text-sm sm:text-base">
                            {usage.used_count || usage.usage_count || 0}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 text-sm sm:text-base">Limit:</span>
                          <span className="font-medium text-sm sm:text-base">
                            {usage.limit_count || usage.feature_limit || 'Unlimited'}
                          </span>
                        </div>
                        {usage.limit_count && (
                          <div className="mt-4">
                            <div className="flex justify-between text-xs sm:text-sm mb-1">
                              <span>Usage</span>
                              <span>{Math.round((usage.used_count / usage.limit_count) * 100)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h - 2 rounded - full ${(usage.used_count / usage.limit_count) > 0.8 ? 'bg-red-500' :
                                  (usage.used_count / usage.limit_count) > 0.6 ? 'bg-yellow-500' : 'bg-green-500'
                                  } `}
                                style={{ width: `${Math.min((usage.used_count / usage.limit_count) * 100, 100)}% ` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>

                      {usage.reset_date && (
                        <div className="mt-4 pt-4 border-t border-blue-200">
                          <div className="flex items-center text-xs sm:text-sm text-gray-600">
                            <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                            <span className="break-words">Resets on {new Date(usage.reset_date).toLocaleDateString()}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 sm:py-12">
                  <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Usage Data</h3>
                  <p className="text-gray-600 text-sm sm:text-base">Usage analytics will be displayed here once you start using features</p>
                </div>
              )}

              {currentSubscription && (
                <div className="mt-6 sm:mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 sm:p-4 border border-green-100">
                      <div className="flex items-center">
                        <div className="bg-green-100 rounded-lg p-2 mr-3 flex-shrink-0">
                          <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm text-gray-600">Days Active</p>
                          <p className="text-base sm:text-lg font-bold text-green-600">
                            {currentSubscription.start_date
                              ? Math.floor((new Date() - new Date(currentSubscription.start_date)) / (1000 * 60 * 60 * 24))
                              : 0
                            }
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-3 sm:p-4 border border-blue-100">
                      <div className="flex items-center">
                        <div className="bg-blue-100 rounded-lg p-2 mr-3 flex-shrink-0">
                          <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm text-gray-600">Daily Cost</p>
                          <p className="text-base sm:text-lg font-bold text-blue-600">
                            {formatCurrency(getDailyPrice(currentSubscription))}/day
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                      <div className="flex items-center">
                        <div className="bg-purple-100 rounded-lg p-2 mr-3 flex-shrink-0">
                          <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm text-gray-600">Plan Type</p>
                          <p className="text-base sm:text-lg font-bold text-purple-600 capitalize truncate">
                            {currentSubscription.plan_details?.plan_type || 'Basic'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-3 sm:p-4 border border-orange-100">
                      <div className="flex items-center">
                        <div className="bg-orange-100 rounded-lg p-2 mr-3 flex-shrink-0">
                          <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm text-gray-600">Days Left</p>
                          <p className="text-base sm:text-lg font-bold text-orange-600">
                            {currentSubscription.days_remaining || 0}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ─── Growth Plan Tab ─────────────────────────────────────────────── */}
      {activeTab === 'growth' && (
        <div className="max-w-5xl mx-auto space-y-8">
          {growthLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-teal-600 mr-3" />
              <span className="text-gray-600">Loading Growth Plan data...</span>
            </div>
          ) : (
            <>
              {/* Credit Wallet Card */}
              <div className="bg-gradient-to-br from-teal-500 to-green-500 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-white/20 rounded-xl p-3">
                      <Wallet className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <p className="text-teal-100 text-sm">Credit Balance</p>
                      <p className="text-4xl font-bold">
                        {creditWallet != null ? (creditWallet.balance ?? 0) : '—'}
                      </p>

                      <div className="mt-2 bg-white/10 rounded p-2 text-[10px] leading-tight flex items-start gap-1.5 opacity-90 border border-white/10">
                        <Star className="w-3 h-3 flex-shrink-0 text-yellow-300" />
                        <span>PRO TIP: Keep your balance above 10 credits to maintain priority visibility in search results.</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    {creditWallet ? (
                      <>
                        <p className="text-teal-100 text-xs">Total Earned</p>
                        <p className="font-semibold text-lg">{creditWallet.total_credits_earned ?? 0}</p>
                        <p className="text-teal-100 text-xs mt-2">Total Spent</p>
                        <p className="font-semibold text-lg">{creditWallet.total_credits_spent ?? 0}</p>
                      </>
                    ) : (
                      <p className="text-teal-100 text-sm">No wallet found.<br />Subscribe to a Growth Plan to get credits.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Recharge Hub */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Sparkles className="w-6 h-6 text-teal-600" />
                      Credit Recharge Hub
                    </h3>
                    <p className="text-gray-500 text-sm mt-1">Boost your visibility with instant credit top-ups</p>
                  </div>
                  <div className="hidden sm:block">
                    <div className="flex items-center gap-2 bg-teal-50 px-3 py-1.5 rounded-full border border-teal-100">
                      <TrendingUp className="w-4 h-4 text-teal-600" />
                      <span className="text-xs font-semibold text-teal-700">1 Credit = 1 Impression</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {packsLoading ? (
                    <div className="col-span-full py-12 flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <Loader2 className="w-8 h-8 animate-spin text-teal-500 mb-2" />
                      <p className="text-gray-500 text-sm">Loading available credit packs...</p>
                    </div>
                  ) : creditPacks.length > 0 ? (
                    creditPacks.map((pack, idx) => {
                      // Map icon string to component
                      const iconMap = {
                        'rocket': Rocket,
                        'zap': Zap,
                        'trending-up': TrendingUp,
                        'crown': Crown,
                        'sparkles': Sparkles,
                        'gem': Gem
                      };
                      const PackIcon = iconMap[pack.icon_type?.toLowerCase()] || Zap;

                      return (
                        <div
                          key={pack.id || idx}
                          className="relative group p-4 rounded-2xl border border-gray-100 bg-white hover:border-teal-200 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center"
                        >
                          {pack.savings_text && (
                            <div className="absolute -top-2 -right-2 bg-teal-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg z-10">
                              {pack.savings_text}
                            </div>
                          )}
                          <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center mb-3 text-teal-600 group-hover:scale-110 transition-transform">
                            <PackIcon className="w-6 h-6" />
                          </div>
                          <h4 className="font-bold text-gray-900 text-sm">{pack.name}</h4>
                          <div className="mt-2 text-2xl font-black text-gray-900">
                            {pack.credits} <span className="text-xs font-normal text-gray-400">Credits</span>
                          </div>
                          <div className="mt-1 text-teal-600 font-bold">
                            {formatCurrency(pack.price)}
                          </div>
                          <button
                            onClick={() => initiateTopup(pack.id, pack.credits, pack.price)}
                            className="mt-4 w-full py-2 bg-white border border-teal-600 text-teal-600 rounded-xl text-xs font-bold hover:bg-teal-600 hover:text-white transition-all transform active:scale-95 flex items-center justify-center gap-2"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Recharge Now
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full py-12 flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <Package className="w-12 h-12 text-gray-300 mb-2" />
                      <p className="text-gray-500 text-sm">No credit packs currently available.</p>
                    </div>
                  )}
                </div>

                <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-800 leading-relaxed">
                    <strong>Boost Protection</strong>: Our system uses advanced IP protection and session tracking to ensure you only pay for unique, real engagements from genuine pilgrims.
                  </div>
                </div>
              </div>

              {/* Credit Transaction History */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-teal-600" />
                  Credit Transaction History
                </h3>
                {creditTransactions.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Balance After</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {creditTransactions.map(tx => (
                          <tr key={tx.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <span className={`inline - flex items - center px - 2 py - 0.5 rounded - full text - xs font - medium ${tx.transaction_type === 'debit'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                                } `}>
                                {tx.transaction_type === 'debit' ? '−' : '+'} {tx.description || tx.transaction_type}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                              {tx.transaction_type === 'debit' ? '-' : '+'}{tx.amount}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">{tx.balance_after ?? '—'}</td>
                            <td className="px-4 py-3 text-xs text-gray-500">
                              {tx.created_at ? new Date(tx.created_at).toLocaleString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Receipt className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">No credit transactions yet.</p>
                  </div>
                )}
              </div>

              {/* Growth Plan Area Manager */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-teal-600" />
                  Geo-Fencing Areas
                </h3>
                <p className="text-sm text-gray-500 mb-5">
                  Define the pincode areas where you want to be boosted in search results.
                </p>

                {/* Pincode Suggestions */}
                {pincodeSuggestions.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Suggested for Your Area
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {pincodeSuggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => setAreaForm({
                            pincode: suggestion.pincode,
                            city: suggestion.city,
                            state: suggestion.state
                          })}
                          className="flex flex-col items-start px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg hover:border-teal-500 hover:bg-teal-50 transition-all text-left"
                        >
                          <span className="text-sm font-bold text-gray-900">{suggestion.pincode}</span>
                          <span className="text-[10px] text-gray-500 truncate max-w-[100px]">{suggestion.area_name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Search Pincodes */}
                <div className="mb-6 relative">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Search className="w-4 h-4 text-blue-500" />
                    Find and Add Any Area
                  </h4>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search by pincode, area or city..."
                      value={pincodeSearch}
                      onChange={(e) => setPincodeSearch(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl px-10 py-3 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-sm text-black"
                    />
                    <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                    {isSearchingPincodes && (
                      <Loader2 className="absolute right-3 top-3.5 w-4 h-4 animate-spin text-teal-500" />
                    )}
                  </div>

                  {/* Search Results Dropdown */}
                  {pincodeSearchResults.length > 0 && (
                    <div className="absolute z-50 left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                      {pincodeSearchResults.map((result, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setAreaForm({
                              pincode: result.pincode,
                              city: result.city,
                              state: result.state
                            });
                            setPincodeSearchResults([]);
                            setPincodeSearch('');
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center justify-between border-b border-gray-100 last:border-0"
                        >
                          <div>
                            <div className="font-bold text-gray-900">{result.pincode}</div>
                            <div className="text-xs text-gray-500">{result.area_name}, {result.city}</div>
                          </div>
                          <Plus className="w-4 h-4 text-teal-600" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Area Form */}
                <div className="bg-gray-50 rounded-xl p-4 mb-5">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Add New Area</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-black">
                    <input
                      type="text"
                      placeholder="Pincode *"
                      value={areaForm.pincode}
                      onChange={e => setAreaForm(f => ({ ...f, pincode: e.target.value }))}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                    <input
                      type="text"
                      placeholder="City"
                      value={areaForm.city}
                      onChange={e => setAreaForm(f => ({ ...f, city: e.target.value }))}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={areaForm.state}
                      onChange={e => setAreaForm(f => ({ ...f, state: e.target.value }))}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    disabled={!areaForm.pincode || areaSubmitting}
                    onClick={async () => {
                      if (!areaForm.pincode) return;
                      setAreaSubmitting(true);
                      const res = await createGrowthArea(areaForm);
                      if (res.success) {
                        setGrowthAreas(prev => [...prev, res.data]);
                        setAreaForm({ pincode: '', city: '', state: '' });
                        showAlertModal({ title: 'Area Added', message: 'Growth area added successfully.', type: 'success' });
                      } else {
                        showAlertModal({ title: 'Error', message: res.error || 'Failed to add area.', type: 'error' });
                      }
                      setAreaSubmitting(false);
                    }}
                    className="mt-3 flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {areaSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Add Area
                  </button>
                </div>

                {/* Areas List */}
                {growthAreas.length > 0 ? (
                  <div className="space-y-2">
                    {growthAreas.map(area => (
                      <div key={area.id} className="flex items-center justify-between bg-teal-50 rounded-xl px-4 py-3 border border-teal-100">
                        <div className="flex items-center gap-3">
                          <MapPin className="w-4 h-4 text-teal-600" />
                          <div>
                            <span className="font-semibold text-gray-900 text-sm">{area.pincode}</span>
                            {(area.city || area.state) && (
                              <span className="text-gray-500 text-xs ml-2">{[area.city, area.state].filter(Boolean).join(', ')}</span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            setDeletingAreaId(area.id);
                            const res = await deleteGrowthArea(area.id);
                            if (res.success) {
                              setGrowthAreas(prev => prev.filter(a => a.id !== area.id));
                            } else {
                              showAlertModal({ title: 'Error', message: res.error, type: 'error' });
                            }
                            setDeletingAreaId(null);
                          }}
                          disabled={deletingAreaId === area.id}
                          className="text-red-400 hover:text-red-600 transition-colors p-1 rounded"
                        >
                          {deletingAreaId === area.id
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <MapPin className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                    <p className="text-gray-500 text-sm">No areas defined yet. Add a pincode above.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Pincode Selection Modal for Growth Plan */}
      {showPincodeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden transform transition-all max-h-[90vh] flex flex-col">
            <div className="bg-gradient-to-r from-teal-600 to-green-600 p-6 text-white text-center flex-shrink-0">
              <MapPin className="w-10 h-10 mx-auto mb-2 opacity-90" />
              <h3 className="text-xl font-bold">Configure Growth Plan</h3>
              <p className="text-teal-50 opacity-90 text-sm mt-1">
                Select your target areas to boost visibility.
              </p>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-grow">
              {/* Search Section */}
              <div className="mb-6 relative">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Search & Add Areas
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search pincode or city..."
                    value={pincodeSearch}
                    onChange={(e) => setPincodeSearch(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-10 py-3 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-sm text-black"
                  />
                  <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                  {isSearchingPincodes && (
                    <Loader2 className="absolute right-3 top-3.5 w-4 h-4 animate-spin text-teal-500" />
                  )}
                </div>

                {/* Search Results */}
                {pincodeSearchResults.length > 0 && (
                  <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                    {pincodeSearchResults.map((result, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          if (!selectedPincodes.includes(result.pincode)) {
                            setSelectedPincodes([...selectedPincodes, result.pincode]);
                          }
                          setPincodeSearchResults([]);
                          setPincodeSearch('');
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center justify-between border-b border-gray-100 last:border-0"
                      >
                        <div className="text-black">
                          <div className="font-bold">{result.pincode}</div>
                          <div className="text-xs text-gray-500">{result.area_name}, {result.city}</div>
                        </div>
                        <Plus className="w-4 h-4 text-teal-600" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Suggestions Section */}
              {pincodeSuggestions.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Suggested for You
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {pincodeSuggestions.slice(0, 6).map((suggestion, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          if (!selectedPincodes.includes(suggestion.pincode)) {
                            setSelectedPincodes([...selectedPincodes, suggestion.pincode]);
                          }
                        }}
                        className={`flex flex - col items - start px - 3 py - 2 bg - gray - 50 border rounded - lg transition - all text - left ${selectedPincodes.includes(suggestion.pincode)
                          ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500'
                          : 'border-gray-200 hover:border-teal-500'
                          } `}
                      >
                        <span className="text-sm font-bold text-gray-900">{suggestion.pincode}</span>
                        <span className="text-[10px] text-gray-500">{suggestion.city}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Manual Input */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Add Manually
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength="6"
                    placeholder="6-digit pincode"
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPincode())}
                    className="flex-1 border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-teal-500 outline-none text-sm text-black"
                  />
                  <button
                    onClick={handleAddPincode}
                    className="bg-teal-600 text-white px-4 py-2 rounded-xl hover:bg-teal-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Selected Pincodes */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Selected Areas ({selectedPincodes.length})
                </label>
                {selectedPincodes.length > 0 ? (
                  <div className="flex flex-wrap gap-2 p-3 border border-gray-100 rounded-xl bg-gray-50 max-h-32 overflow-y-auto">
                    {selectedPincodes.map((code) => (
                      <div key={code} className="bg-white border border-teal-200 text-teal-700 px-3 py-1.5 rounded-full text-sm font-medium flex items-center shadow-sm">
                        {code}
                        <button
                          onClick={() => setSelectedPincodes(p => p.filter(c => c !== code))}
                          className="ml-2 text-teal-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-2xl">
                    <p className="text-gray-400 text-sm italic">Choose at least one area to proceed</p>
                  </div>
                )}
              </div>

              {/* Pricing Summary */}
              {selectedPlanForPincodes && (
                <div className="bg-teal-50 rounded-2xl p-4 border border-teal-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-teal-800">Base Price (Per Area)</span>
                    <span className="text-sm font-semibold text-teal-900">{formatCurrency(selectedPlanForPincodes.price)}</span>
                  </div>
                  <div className="flex items-center justify-between mb-3 border-b border-teal-200 pb-2">
                    <span className="text-sm text-teal-800">Total Areas</span>
                    <span className="text-sm font-semibold text-teal-900">x {selectedPincodes.length || 1}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-teal-900">Total Amount</span>
                    <span className="text-lg font-black text-teal-600">
                      {formatCurrency(getTotalPrice(selectedPlanForPincodes))}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3 flex-shrink-0">
              <button
                onClick={() => {
                  setShowPincodeModal(false);
                  setSelectedPincodes([]);
                  setPincodeInput('');
                  setPincodeSearch('');
                }}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 font-semibold hover:bg-white transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (selectedPincodes.length === 0) {
                    showAlertModal({ title: 'Requirement', message: 'Please select at least one target area.', type: 'warning' });
                    return;
                  }
                  setShowPincodeModal(false);
                  initiatePayment(selectedPlanForPincodes);
                }}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-teal-600 to-green-600 text-white rounded-xl font-semibold shadow-lg shadow-teal-100 hover:shadow-teal-200 transition-all text-sm"
              >
                Confirm & Pay
              </button>
            </div>
          </div>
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

      {/* Add custom scrollbar styles */}
      <style jsx>{`
  .custom - scrollbar:: -webkit - scrollbar {
  width: 4px;
}
        .custom - scrollbar:: -webkit - scrollbar - track {
  background: #f1f1f1;
  border - radius: 4px;
}
        .custom - scrollbar:: -webkit - scrollbar - thumb {
  background: #888;
  border - radius: 4px;
}
        .custom - scrollbar:: -webkit - scrollbar - thumb:hover {
  background: #555;
}
`}</style>
    </div>
  );
};

export default SubscriptionManagement;