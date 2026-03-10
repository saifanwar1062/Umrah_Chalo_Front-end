import React, { useState, useEffect } from 'react';
import {
    Check,
    X,
    Info,
    Zap,
    Shield,
    Search,
    Users,
    Package,
    PieChart,
    CreditCard,
    ChevronDown,
    ArrowRight,
    TrendingUp,
    Loader2,
    MapPin,
    Plus,
    Star,
    Globe,
    Clock,
    Award,
    Target,
    BarChart3,
    Mail,
    Phone,
    MessageCircle,
    Building2,
    Calendar,
    CheckCircle2,
    AlertCircle,
    Crown,
    Rocket,
    Sparkles,
    Gem,
    Layers,
    Settings,
    Headphones,
    ShieldCheck,
    BadgeCheck,
    LineChart,
    ZapOff
} from 'lucide-react';
import apiClient from '../services/apiClient';
import AlertModal from '../services/AlertModal';

const PlansPage = () => {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedBilling, setSelectedBilling] = useState('daily');
    const [hoveredPlan, setHoveredPlan] = useState(null);

    // Growth Plan & Selection state
    const [user, setUser] = useState(() => {
        try {
            const userStr = localStorage.getItem('user');
            return userStr ? JSON.parse(userStr) : null;
        } catch (e) {
            return null;
        }
    });
    const [creditPacks, setCreditPacks] = useState([]);
    const [packsLoading, setPacksLoading] = useState(false);
    const [showPincodeModal, setShowPincodeModal] = useState(false);
    const [selectedPlanForPincodes, setSelectedPlanForPincodes] = useState(null);
    const [selectedPincodes, setSelectedPincodes] = useState([]);
    const [pincodeInput, setPincodeInput] = useState('');
    const [pincodeSearch, setPincodeSearch] = useState('');
    const [pincodeSearchResults, setPincodeSearchResults] = useState([]);
    const [isSearchingPincodes, setIsSearchingPincodes] = useState(false);
    const [pincodeSuggestions, setPincodeSuggestions] = useState([]);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [loadingPlanId, setLoadingPlanId] = useState(null);

    // Alert Modal State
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

    const closeAlertModal = () => {
        setAlertModal(prev => ({ ...prev, isOpen: false }));
    };

    useEffect(() => {
        fetchPlans();
        fetchUser();
        fetchCreditPacks();
        fetchSuggestions();
    }, []);

    const fetchUser = async () => {
        try {
            const res = await apiClient.get('authenticate/profile/user/');
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
        } catch (err) {
            // Only set to null if it's a 401/403 (auth error)
            if (err.response?.status === 401 || err.response?.status === 403) {
                setUser(null);
                localStorage.removeItem('user');
            }
        }
    };

    const fetchCreditPacks = async () => {
        try {
            setPacksLoading(true);
            const res = await apiClient.get('subscriptions/credit-packs/');
            setCreditPacks(Array.isArray(res.data) ? res.data : res.data.results || []);
        } catch (err) {
            console.error('Error fetching credit packs:', err);
        } finally {
            setPacksLoading(false);
        }
    };

    const fetchSuggestions = async () => {
        try {
            const res = await apiClient.get('subscriptions/growth-areas/suggestions/');
            setPincodeSuggestions(Array.isArray(res.data) ? res.data : res.data.results || []);
        } catch (err) {
            console.warn('Failed to fetch suggestions');
        }
    };

    // Handle Pincode Search
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (pincodeSearch.length >= 3) {
                setIsSearchingPincodes(true);
                try {
                    const res = await apiClient.get(`core/pincodes/suggestions/?q=${pincodeSearch}`);
                    setPincodeSearchResults(res.data.results || res.data);
                } catch (err) {
                    console.error('Pincode search failed');
                }
                setIsSearchingPincodes(false);
            } else {
                setPincodeSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [pincodeSearch]);

    const fetchPlans = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get('subscriptions/plans/');
            const fetchedPlans = res.data.results || [];

            // Sort plans: Basic, Ultra Premium, Growth
            const sortedPlans = [...fetchedPlans].sort((a, b) => {
                const order = { 'basic': 1, 'ultra_premium': 2, 'growth': 3 };
                return (order[a.plan_type] || 999) - (order[b.plan_type] || 999);
            });

            setPlans(sortedPlans);
        } catch (err) {
            console.error('Error fetching plans:', err);
            setError('Failed to load plans. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddPincode = () => {
        if (!pincodeInput) return;
        if (pincodeInput.length !== 6) {
            showAlertModal({ title: 'Invalid Pincode', message: 'Pincode must be 6 digits.', type: 'warning' });
            return;
        }
        if (selectedPincodes.includes(pincodeInput)) {
            return;
        }
        setSelectedPincodes([...selectedPincodes, pincodeInput]);
        setPincodeInput('');
    };

    const getTotalPrice = (plan) => {
        if (plan.plan_type === 'growth') {
            return plan.price * (selectedPincodes.length || 1);
        }
        return plan.price;
    };

    const handlePlanClick = (plan) => {
        if (!user) {
            showAlertModal({
                title: 'Authentication Required',
                message: 'Please login to choose a subscription plan. Would you like to go to the login page?',
                type: 'info',
                showCancel: true,
                confirmText: 'Go to Login',
                cancelText: 'Stay Here',
                onConfirm: () => {
                    window.location.href = '/login';
                }
            });
            return;
        }

        if (plan.plan_type === 'growth') {
            setSelectedPlanForPincodes(plan);
            setShowPincodeModal(true);
        } else {
            initiatePayment(plan);
        }
    };

    const initiatePayment = async (plan) => {
        try {
            setPaymentLoading(true);
            setLoadingPlanId(plan.id);

            const totalAmount = getTotalPrice(plan);
            const isTopup = plan.plan_type === 'topup';

            const paymentData = {
                subscription: null, // New subscription or addon
                payment_method: 'razorpay',
                amount: totalAmount,
                currency: 'INR',
                purpose: isTopup ? 'addon' : 'subscription',
                description: isTopup ? `Credit Top-up: ${plan.name}` : `Payment for ${plan.name} plan`,
                metadata: {
                    plan_id: !isTopup ? plan.id : null,
                    pack_id: isTopup ? plan.id : null,
                    addon_type: isTopup ? 'credits' : null,
                    addon_amount: isTopup ? plan.credits : null,
                    pincodes: plan.plan_type === 'growth' ? selectedPincodes : [],
                    base_price: plan.price,
                    pincode_count: plan.plan_type === 'growth' ? selectedPincodes.length : 0
                }
            };

            const orderResponse = await apiClient.post('payments/create/', paymentData);

            if (typeof window.Razorpay === 'undefined') {
                const script = document.createElement('script');
                script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                script.async = true;
                script.onload = () => openRazorpay(orderResponse.data, plan, totalAmount);
                document.body.appendChild(script);
            } else {
                openRazorpay(orderResponse.data, plan, totalAmount);
            }

        } catch (err) {
            console.error('Payment initiation failed:', err);
            showAlertModal({ title: 'Error', message: 'Failed to initiate payment. Please try again.', type: 'error' });
        } finally {
            setPaymentLoading(false);
            setLoadingPlanId(null);
        }
    };

    const openRazorpay = (paymentData, plan, totalAmount) => {
        const options = {
            key: 'rzp_test_ZI5G0k0dQJfr79', // Should use env var
            amount: totalAmount * 100,
            currency: 'INR',
            name: 'Umrah chalo',
            description: `${plan.name} Subscription`,
            order_id: paymentData.gateway_order.id,
            handler: async function (response) {
                try {
                    await apiClient.post(`payments/${paymentData.gateway_order.notes.payment_id}/verify/`, {
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature
                    });
                    showAlertModal({
                        title: 'Success',
                        message: 'Subscription activated successfully!',
                        type: 'success',
                        onConfirm: () => {
                            window.location.href = '/dashboard/subscription';
                        }
                    });
                } catch (error) {
                    showAlertModal({ title: 'Payment Error', message: 'Payment verification failed.', type: 'error' });
                }
            },
            prefill: {
                name: user?.full_name,
                email: user?.email,
            },
            theme: { color: '#3B82F6' },
            modal: {
                ondismiss: function () {
                    apiClient.post(`payments/${paymentData.id}/cancel/`).catch(err => console.error(err));
                }
            }
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Calculate daily price (assuming 30 days per month)
    const calculateDailyPrice = (monthlyPrice) => {
        return Math.round(monthlyPrice / 30);
    };

    const getPlanIcon = (plan) => {
        if (plan.plan_type === 'basic') return Rocket;
        if (plan.plan_type === 'growth') return Crown;
        if (plan.plan_type === 'ultra_premium') return Gem;
        return Package;
    };

    const getPlanGradient = (plan) => {
        if (plan.is_growth_plan) {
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
        if (plan.is_growth_plan) return 'white';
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
                available: plan.verified_seal,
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
                available: plan.credits_included > 0,
                icon: Sparkles,
                value: `${plan.credits_included} credits`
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

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-24 w-24 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Rocket className="h-10 w-10 text-blue-600 animate-pulse" />
                        </div>
                    </div>
                    <p className="mt-6 text-base text-gray-500 font-normal">Loading plans for you...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md text-center">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-medium text-gray-800 mb-2">Unable to load plans</h2>
                    <p className="text-gray-500 mb-6">{error}</p>
                    <button
                        onClick={fetchPlans}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                <div className="relative max-w-7xl mx-auto px-4 pt-20 pb-16 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto">
                        <h1 className="text-4xl md:text-5xl font-light text-gray-900 mb-4 tracking-tight">
                            Choose your plan
                        </h1>
                        <p className="text-lg text-gray-500 font-light max-w-2xl mx-auto">
                            Simple, transparent pricing. Pay only for what you need.
                        </p>
                    </div>
                </div>
            </div>

            {/* Plans Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
                    {plans.map((plan, index) => {
                        const Icon = getPlanIcon(plan);
                        const accentColor = getPlanAccentColor(plan);
                        const features = getFeaturesList(plan);
                        const isHovered = hoveredPlan === plan.id;
                        const dailyPrice = calculateDailyPrice(plan.price);

                        return (
                            <div
                                key={plan.id}
                                className="group relative h-full"
                                onMouseEnter={() => setHoveredPlan(plan.id)}
                                onMouseLeave={() => setHoveredPlan(null)}
                            >
                                {/* Card Container */}
                                <div className="relative h-full flex flex-col bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden border border-gray-100">

                                    {/* Gradient Border Animation */}
                                    <div className={`absolute inset-0 bg-gradient-to-r ${getPlanGradient(plan)} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl`} style={{ padding: '2px' }}>
                                        <div className="absolute inset-0 bg-white rounded-3xl"></div>
                                    </div>

                                    {/* Card Content */}
                                    <div className="relative flex flex-col h-full p-8">

                                        {/* Popular Badge - Only for Growth Plan */}
                                        {plan.is_growth_plan && (
                                            <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 z-10">
                                                <div className="bg-gradient-to-r from-amber-400 to-orange-400 text-white px-6 py-2 rounded-full text-xs font-medium shadow-lg flex items-center whitespace-nowrap tracking-wide">
                                                    <Crown className="w-3 h-3 mr-1" />
                                                    MOST POPULAR

                                                </div>
                                            </div>
                                        )}

                                        {/* Plan Icon and Name */}
                                        <div className="text-center mb-6">
                                            <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${getPlanGradient(plan)} bg-opacity-10 mb-3`}>
                                                <Icon className={`w-6 h-6 text-${accentColor}-600`} />
                                            </div>
                                            <h3 className={`text-xl font-medium ${plan.is_growth_plan ? 'text-amber-600' :
                                                plan.plan_type === 'basic' ? 'text-blue-600' :
                                                    'text-purple-600'
                                                }`}>
                                                {plan.name}
                                            </h3>
                                            <p className="text-xs text-gray-400 mt-1 capitalize tracking-wide">
                                                {plan.plan_type.replace('_', ' ')} Plan
                                            </p>
                                        </div>

                                        {/* Price Section - Daily Pricing */}
                                        <div className="text-center mb-6 pb-6 border-b border-gray-100">
                                            <div className="flex items-baseline justify-center">
                                                <span className="text-4xl font-light text-gray-800">
                                                    {formatCurrency(dailyPrice)}
                                                </span>
                                                <span className="text-gray-400 ml-2 text-sm">/day</span>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-2">
                                                ₹{plan.price.toLocaleString('en-IN')} billed monthly • Cancel anytime
                                            </p>
                                        </div>

                                        {/* CTA Button */}
                                        <button
                                            onClick={() => handlePlanClick(plan)}
                                            disabled={loadingPlanId === plan.id}
                                            className={`w-full py-3 px-6 rounded-xl font-medium text-base transition-all transform hover:scale-105 relative overflow-hidden group/btn disabled:opacity-50 disabled:cursor-not-allowed ${plan.is_growth_plan
                                                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white shadow-sm hover:shadow-lg'
                                                : plan.plan_type === 'basic'
                                                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-sm hover:shadow-lg'
                                                    : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm hover:shadow-lg'
                                                }`}>
                                            <span className="relative z-10 flex items-center justify-center">
                                                {loadingPlanId === plan.id ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                        Processing...
                                                    </>
                                                ) : (
                                                    <>
                                                        Get Started
                                                        <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                                                    </>
                                                )}
                                            </span>
                                            <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-20 transition-opacity"></div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Credit Top-up Packs Section */}
            <div className="mt-1 mb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-light text-gray-900 tracking-tight">Need more credits?</h2>
                    <p className="mt-2 text-gray-500 text-sm sm:text-base max-w-2xl mx-auto">
                        Boost your business visibility with instant credit top-ups.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {packsLoading ? (
                        <div className="col-span-full py-12 flex justify-center">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                    ) : creditPacks.length > 0 ? (
                        creditPacks.map((pack) => (
                            <div key={pack.id} className="group relative bg-white p-6 rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 text-center flex flex-col">
                                {pack.savings_text && (
                                    <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg z-10">
                                        {pack.savings_text} % discount
                                    </div>
                                )}
                                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 mx-auto text-blue-600 group-hover:scale-110 transition-transform">
                                    <Zap className="w-6 h-6" />
                                </div>
                                <h4 className="font-bold text-gray-900">{pack.name}</h4>
                                <div className="mt-2 text-3xl font-black text-gray-900">
                                    {pack.credits} <span className="text-xs font-normal text-gray-400">Credits</span>
                                </div>
                                <div className="mt-1 text-blue-600 font-bold mb-6">
                                    ₹{pack.price.toLocaleString('en-IN')}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-12 text-center text-gray-400 italic bg-white/50 rounded-2xl border border-dashed border-gray-200">
                            No credit packs available at the moment.
                        </div>
                    )}
                </div>
            </div>

            {/* Feature Comparison Table */}
            <div className="bg-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-light text-gray-800 mb-3 tracking-tight">Compare Features</h2>
                        <p className="text-base text-gray-500 font-light max-w-2xl mx-auto">
                            Everything you need to know at a glance.
                        </p>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="py-2 px-6 text-left text-sm font-medium text-gray-600 uppercase tracking-wider">Features</th>
                                    {plans.map((plan) => (
                                        <th key={plan.id} className="py-5 px-6 text-center">
                                            <div className="space-y-1">
                                                <div className={`text-base font-medium ${plan.is_growth_plan ? 'text-amber-600' :
                                                    plan.plan_type === 'basic' ? 'text-blue-600' : 'text-purple-600'
                                                    }`}>
                                                    {plan.name}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    {formatCurrency(calculateDailyPrice(plan.price))}/day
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
                                        <td className="py-3 px-6 text-sm text-gray-600">
                                            {feature.name}
                                        </td>
                                        {plans.map((plan) => (
                                            <td key={plan.id} className="py-3 px-6 text-center">
                                                {feature.type === 'boolean' ? (
                                                    plan[feature.key] ? (
                                                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                                                    ) : (
                                                        <X className="w-4 h-4 text-gray-300 mx-auto" />
                                                    )
                                                ) : feature.type === 'credits' ? (
                                                    <span className="text-sm text-gray-600">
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

            {/* Add custom scrollbar styles */}
            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #888;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #555;
                }
            `}</style>
            {/* Pincode Selection Modal */}
            {showPincodeModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden transform transition-all max-h-[90vh] flex flex-col">
                        <div className="bg-gradient-to-r from-teal-600 to-green-600 p-6 text-white text-center flex-shrink-0">
                            <MapPin className="w-10 h-10 mx-auto mb-2 opacity-90" />
                            <h3 className="text-xl font-bold font-['Inter']">Configure Growth Plan</h3>
                            <p className="text-teal-50 opacity-90 text-sm mt-1">
                                Select your target areas to boost visibility.
                            </p>
                        </div>

                        <div className="p-6 overflow-y-auto flex-grow custom-scrollbar">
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

                            {/* Suggestions */}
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
                                                className={`flex flex-col items-start px-3 py-2 bg-gray-50 border rounded-lg transition-all text-left ${selectedPincodes.includes(suggestion.pincode)
                                                    ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500'
                                                    : 'border-gray-200 hover:border-teal-500'
                                                    }`}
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
                                        <span className="text-sm font-semibold text-teal-900">₹{selectedPlanForPincodes.price.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex items-center justify-between mb-3 border-b border-teal-200 pb-2">
                                        <span className="text-sm text-teal-800">Total Areas</span>
                                        <span className="text-sm font-semibold text-teal-900">x {selectedPincodes.length || 1}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-base font-bold text-teal-900">Total Amount</span>
                                        <span className="text-lg font-black text-teal-600">
                                            ₹{getTotalPrice(selectedPlanForPincodes).toLocaleString('en-IN')}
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
                                        showAlertModal({ title: 'Selection Missing', message: 'Please select at least one target area.', type: 'warning' });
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
        </div>
    );
};

export default PlansPage;