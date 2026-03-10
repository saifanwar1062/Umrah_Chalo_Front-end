import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Calendar,
    CalendarDays,
    MapPin,
    Users,
    Star,
    Eye,
    Clock,
    CheckCircle,
    XCircle,
    ArrowLeft,
    Phone,
    Mail,
    DollarSign,
    Percent,
    AlertCircle,
    Image as ImageIcon,
    Heart,
    Share2,
    Award,
    Package,
    Droplets,
    CreditCard,
    Hotel,
    Car,
    Plane,
    UtensilsCrossed,
    Shirt,
    BookOpen,
    Globe,
    User,
    Building,
    FileText,
    Info,
    X,
    ShieldCheck,
    TrendingUp,
    Zap,
    Crown,
    BadgeCheck,
    Play,
    Maximize2,
    X as CloseIcon
} from 'lucide-react';
import { revealProviderContact } from '../../services/growthPlanService';
import apiClient from '../../services/apiClient';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const ServiceDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [serviceData, setServiceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedImage, setSelectedImage] = useState(0);
    const [isWishlisted, setIsWishlisted] = useState(false);
    // Login/Booking Modal State
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [selectedService, setSelectedService] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);
    const [showContactInfo, setShowContactInfo] = useState(false);
    const [showMediaModal, setShowMediaModal] = useState(false);
    const [selectedMediaItem, setSelectedMediaItem] = useState(null);
    const transformServiceToPackageData = (service) => {
        if (!service) return null;
        return {
            id: service.id,
            name: service.title,
            description: service.description,
            final_price: service.final_price,
            base_price: service.price,
            duration_days: service.duration_in_days,
            max_capacity: service.max_capacity,
            current_bookings: service.current_bookings,
            start_date: service.start_date,
            end_date: service.end_date,
            city: service.city,
            state: service.country,
            provider: service.provider,
            featured_image: service.featured_image,
            is_featured: service.is_featured,
            rating: service.rating || 4.5,
            reviews_count: service.reviews_count || 0
        };
    };
    const handleViewDetails = (pkg) => {
        navigate(`/services-details/${pkg.id}`);
    };
    useEffect(() => {
        checkUserLoginStatus();
    }, []);

    const checkUserLoginStatus = () => {
        const token = localStorage.getItem('access_token');
        const userData = localStorage.getItem('user');

        if (token && userData) {
            setIsLoggedIn(true);
            try {
                setUser(JSON.parse(userData));
            } catch (e) {
                console.error('Error parsing user data:', e);
                setIsLoggedIn(false);
                setUser(null);
            }
        } else {
            setIsLoggedIn(false);
            setUser(null);
        }
    };

    const handleBookNowClick = (service) => {
        setSelectedService(service);

        if (isLoggedIn) {
            setShowBookingModal(true);
        } else {
            setShowLoginModal(true);
        }
    };

    // Enhanced booking success handler
    const handleBookingSuccess = (response) => {
        console.log('Booking request created successfully:', response);
        setShowBookingModal(false);
        setSelectedService(null);
    };

    // Handle login success from LoginModal
    const handleLoginSuccess = () => {
        console.log('Login successful, checking user status and showing booking modal');
        setShowLoginModal(false);

        // Recheck login status
        checkUserLoginStatus();

        // Show booking modal if service is selected
        if (selectedService) {
            setShowBookingModal(true);
        }
    };

    // Handle login redirect from LoginModal
    const handleLoginRedirect = (path = '/login') => {
        setShowLoginModal(false);
        navigate(path);
    };

    const [contactLoading, setContactLoading] = useState(false);
    const [contactError, setContactError] = useState(null);
    const [revealedPhone, setRevealedPhone] = useState(null);

    const handleViewContactClick = async () => {
        if (!isLoggedIn) {
            setSelectedService(serviceData);
            setShowLoginModal(true);
            return;
        }

        try {
            setContactLoading(true);
            setContactError(null);

            const result = await revealProviderContact(serviceData.provider.id);

            if (result.success) {
                setRevealedPhone(result.data.business_phone);
                setShowContactInfo(true);
            } else {
                setContactError(result.error);
            }
        } catch (err) {
            console.error('Error revealing contact:', err);
            setContactError('Failed to reveal contact details');
        } finally {
            setContactLoading(false);
        }

        // Secondary background lead distribution (optional, backend already deductions credits)
    };

    useEffect(() => {
        fetchServiceDetails();
    }, [id]);

    const fetchServiceDetails = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/services-pack/public/service/?id=${id}`);
            setServiceData(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch service details');
        } finally {
            setLoading(false);
        }
    };

    const getServiceIcon = (serviceType) => {
        const icons = {
            visa: CreditCard,
            hotel: Hotel,
            transport: Car,
            food: UtensilsCrossed,
            laundry: Shirt,
            air_ticket: Plane,
            umrah_guide: BookOpen,
            umrah_kit: Package,
            jam_jam_water: Droplets,
            hajj_package: Award,
            umrah_package: Award
        };
        return icons[serviceType] || Award;
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not specified';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            published: {
                bg: 'bg-green-100',
                text: 'text-green-800',
                border: 'border-green-200',
                icon: CheckCircle
            },
            draft: {
                bg: 'bg-yellow-100',
                text: 'text-yellow-800',
                border: 'border-yellow-200',
                icon: Clock
            },
            inactive: {
                bg: 'bg-red-100',
                text: 'text-red-800',
                border: 'border-red-200',
                icon: XCircle
            }
        };

        const config = statusConfig[status] || statusConfig.draft;
        const Icon = config.icon;

        return (
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
                <Icon className="w-3 h-3 mr-1" />
                {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Draft'}
            </div>
        );
    };

    const getServiceThemeColors = (serviceType) => {
        const themes = {
            umrah_guide: {
                primary: 'emerald',
                secondary: 'teal',
                gradient: 'from-emerald-500 via-emerald-600 to-teal-600',
                bgGradient: 'from-emerald-50 via-white to-teal-50',
                accent: 'from-emerald-100 to-teal-100'
            },
            hajj_package: {
                primary: 'green',
                secondary: 'blue',
                gradient: 'from-green-500 via-green-600 to-blue-600',
                bgGradient: 'from-green-50 via-white to-blue-50',
                accent: 'from-green-100 to-blue-100'
            },
            umrah_package: {
                primary: 'emerald',
                secondary: 'teal',
                gradient: 'from-emerald-500 via-emerald-600 to-teal-600',
                bgGradient: 'from-emerald-50 via-white to-teal-50',
                accent: 'from-emerald-100 to-teal-100'
            },
            hotel: {
                primary: 'blue',
                secondary: 'indigo',
                gradient: 'from-blue-500 via-blue-600 to-indigo-600',
                bgGradient: 'from-blue-50 via-white to-indigo-50',
                accent: 'from-blue-100 to-indigo-100'
            },
            transport: {
                primary: 'purple',
                secondary: 'pink',
                gradient: 'from-purple-500 via-purple-600 to-pink-600',
                bgGradient: 'from-purple-50 via-white to-pink-50',
                accent: 'from-purple-100 to-pink-100'
            }
        };
        return themes[serviceType] || themes.umrah_package;
    };

    const calculateDiscount = (originalPrice, finalPrice) => {
        if (originalPrice && originalPrice > 0) {
            return Math.round(((originalPrice - finalPrice) / originalPrice) * 100);
        }
        return 0;
    };



    const handleWishlist = () => {
        setIsWishlisted(!isWishlisted);
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: serviceData?.title,
                text: serviceData?.short_description,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            console.log('📋 Link copied to clipboard!');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600 mx-auto"></div>
                        <div className="animate-pulse absolute inset-0 rounded-full h-16 w-16 border-4 border-teal-200 border-t-transparent mx-auto"></div>
                    </div>
                    <p className="mt-6 text-gray-600 font-medium">Loading service details...</p>
                    <p className="text-sm text-gray-400">Please wait while we fetch the information</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl max-w-md mx-auto border border-red-100">
                    <div className="bg-red-100 p-4 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                        <AlertCircle className="h-10 w-10 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-3">Unable to Load Service</h2>
                    <p className="text-gray-600 mb-6 leading-relaxed">{error}</p>
                    <div className="space-y-3">
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 font-medium"
                        >
                            Try Again
                        </button>
                        <button
                            onClick={() => navigate(-1)}
                            className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-all duration-200 font-medium"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!serviceData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <div className="bg-gray-100 p-4 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                        <Package className="h-10 w-10 text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-3">Service Not Found</h2>
                    <p className="text-gray-600 mb-6">The service you're looking for doesn't exist or has been removed.</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 font-medium"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const service = serviceData;
    const themeColors = getServiceThemeColors(service.service_type);
    const discountPercentage = calculateDiscount(service.original_price, service.price);
    const ServiceIcon = getServiceIcon(service.service_type);

    return (
        <div className={`min-h-screen bg-gradient-to-br ${themeColors.bgGradient} text-black`}>
            {/* Enhanced Booking Confirmation Modal */}

            {/* Enhanced Header */}
            <div className="bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <button
                            onClick={() => navigate("/")}
                            className="flex items-center text-gray-600 hover:text-gray-800 transition-all duration-200 hover:bg-gray-100 px-3 py-2 rounded-lg group"
                        >
                            <ArrowLeft className="h-5 w-5 mr-2 group-hover:-translate-x-1 transition-transform duration-200" />
                            <span className="hidden sm:inline font-medium">Back to Services</span>
                        </button>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center text-gray-600 bg-gray-100 px-3 py-1 rounded-lg">
                                <Eye className="h-4 w-4 mr-2" />
                                <span className="text-sm font-medium">{service.views_count?.toLocaleString()} views</span>
                            </div>
                            {getStatusBadge(service.status)}
                            <button
                                onClick={handleWishlist}
                                className={`p-2 rounded-full transition-all duration-200 ${isWishlisted
                                    ? 'bg-red-100 text-red-600 shadow-lg scale-110'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105'
                                    }`}
                            >
                                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                            </button>
                            <button
                                onClick={handleShare}
                                className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200 hover:scale-105"
                            >
                                <Share2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Main Details */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Enhanced Service Header */}
                        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden border border-white/20">
                            {/* Premium Image Gallery */}
                            <div className={`relative h-64 sm:h-80 bg-gradient-to-r ${themeColors.gradient} overflow-hidden`}>
                                {service.images && service.images.length > 0 ? (
                                    <div className="relative h-full">
                                        <img
                                            src={service.images[selectedImage]?.image || service.featured_image?.image}
                                            alt={service.title}
                                            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center h-full">
                                        <div className="text-center text-white">
                                            <ServiceIcon className="h-20 w-20 mx-auto mb-4 opacity-70" />
                                            <p className="text-xl font-semibold">
                                                {service.category?.name || 'Premium Service'}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Enhanced Badges */}
                                <div className="absolute top-4 left-4 flex flex-col space-y-2">
                                    {service.is_featured && (
                                        <span className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg backdrop-blur-sm flex items-center">
                                            <Crown className="w-3 h-3 mr-1" />
                                            Featured
                                        </span>
                                    )}
                                    {service.is_popular && (
                                        <span className="bg-gradient-to-r from-green-400 to-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg backdrop-blur-sm flex items-center">
                                            <TrendingUp className="w-3 h-3 mr-1" />
                                            Popular
                                        </span>
                                    )}
                                    {service.is_premium && (
                                        <span className="bg-gradient-to-r from-purple-400 to-purple-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg backdrop-blur-sm flex items-center">
                                            <Zap className="w-3 h-3 mr-1" />
                                            Premium
                                        </span>
                                    )}
                                </div>

                                {discountPercentage > 0 && (
                                    <div className="absolute top-4 right-4">
                                        <div className="bg-red-500 text-white px-4 py-2 rounded-full font-bold shadow-lg transform rotate-3">
                                            {discountPercentage}% OFF
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Enhanced Image Thumbnails */}
                            {service.images && service.images.length > 1 && (
                                <div className="p-6 border-b border-gray-100">
                                    <div className="flex space-x-3 overflow-x-auto scrollbar-hide">
                                        {service.images.map((image, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setSelectedImage(index)}
                                                className={`flex-shrink-0 w-18 h-18 rounded-xl overflow-hidden border-3 transition-all duration-300 ${selectedImage === index
                                                    ? `border-emerald-500 shadow-lg scale-105`
                                                    : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <img
                                                    src={image.image}
                                                    alt={image.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Enhanced Service Info */}
                            <div className="p-6 space-y-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start space-x-4 flex-1">
                                        <div className={`bg-gradient-to-r ${themeColors.accent} p-4 rounded-2xl shadow-lg`}>
                                            <ServiceIcon className={`h-10 w-10 text-emerald-600`} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2 mb-2">
                                                <span className={`inline-block bg-gradient-to-r ${themeColors.accent} text-emerald-800 px-3 py-1 rounded-full text-sm font-semibold`}>
                                                    {service.category?.name}
                                                </span>
                                                {service.provider?.verification_status === 'verified' && (
                                                    <BadgeCheck className="h-5 w-5 text-blue-500" />
                                                )}
                                            </div>
                                            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 capitalize leading-tight">
                                                {service.title}
                                            </h1>
                                        </div>
                                    </div>
                                    <div className="flex items-center ml-4 bg-yellow-50 px-4 py-2 rounded-xl">
                                        <Star className="h-6 w-6 text-yellow-400 mr-2" />
                                        <div className="text-right">
                                            <div className="text-xl font-bold text-gray-800">
                                                {service.average_rating || '0.0'}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {service.total_reviews} reviews
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {service.service_type !== 'air_ticket' ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="flex items-center bg-gray-50 p-3 rounded-xl">
                                            <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                                            <div>
                                                <div className="text-sm text-gray-500">Location</div>
                                                <div className="font-semibold text-gray-800">{service.city}, {service.country}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-gray-50 p-3 rounded-xl">
                                            <Clock className="h-5 w-5 text-gray-400 mr-3" />
                                            <div>
                                                <div className="text-sm text-gray-500">Duration</div>
                                                <div className="font-semibold text-gray-800">{service.duration} days</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-gray-50 p-3 rounded-xl">
                                            <DollarSign className="h-5 w-5 text-gray-400 mr-3" />
                                            <div>
                                                <div className="text-sm text-gray-500">Per {service.price_per}</div>
                                                <div className="font-semibold text-gray-800">{formatPrice(service.price)}</div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-purple-50 border border-purple-200 p-4 rounded-xl">
                                        <div className="flex items-center mb-3">
                                            <Calendar className="h-5 w-5 text-purple-600 mr-2" />
                                            <span className="text-sm font-semibold text-gray-700">Available Flight Dates</span>
                                        </div>
                                        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                                            {service.availabilities && service.availabilities.length > 0 ? (
                                                service.availabilities.map((avail, idx) => (
                                                    <span key={idx} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded font-medium">
                                                        {new Date(avail.date).toLocaleDateString('en-GB')}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-sm text-gray-500">No dates available</span>
                                            )}
                                        </div>
                                        <div className="mt-3 flex items-center">
                                            <MapPin className="h-4 w-4 text-gray-500 mr-2" />
                                            <span className="text-sm text-gray-600">{service.departure_city} → {service.arrival_city}</span>
                                        </div>
                                    </div>
                                )}

                                <p className="text-gray-600 leading-relaxed text-lg mb-2">
                                    {service.short_description}
                                </p>

                                {/* View Contact Info Link */}
                                <div className="mb-4">
                                    {showContactInfo ? (
                                        <div className="flex flex-col space-y-1 animate-in fade-in slide-in-from-top-1 duration-300">
                                            {(revealedPhone || service.provider?.user?.phone) && (
                                                <div className="flex items-center text-emerald-700 font-bold text-xl">
                                                    <Phone className="w-6 h-6 mr-2" />
                                                    {revealedPhone || service.provider.user.phone}
                                                </div>
                                            )}
                                            {!(revealedPhone || service.provider?.user?.phone) && (
                                                <div className="text-sm text-gray-500 italic">Contact details not revealed</div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-start gap-2">
                                            <button
                                                onClick={handleViewContactClick}
                                                disabled={contactLoading}
                                                className="text-emerald-700 font-semibold hover:underline flex items-center transition-all duration-200 text-lg disabled:opacity-50"
                                            >
                                                {contactLoading ? (
                                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                ) : (
                                                    <Phone className="w-5 h-5 mr-2" />
                                                )}
                                                {contactLoading ? 'Revealing...' : 'View Mobile Number'}
                                            </button>

                                            {service.provider?.has_growth_plan && (
                                                <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-2.5 py-1 rounded-full text-xs font-bold border border-green-100">
                                                    <Zap className="w-3 h-3" />
                                                    <span>Growth Plan Provider</span>
                                                </div>
                                            )}

                                            {contactError && (
                                                <p className="text-red-500 text-xs mt-1">{contactError}</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Enhanced Description Section */}
                        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
                            <div className="flex items-center mb-6">
                                <FileText className="h-6 w-6 text-gray-600 mr-3" />
                                <h2 className="text-2xl font-bold text-gray-800">Service Description</h2>
                            </div>
                            <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed">
                                <p>{service.description}</p>
                            </div>
                        </div>

                        {/* Enhanced Features & Inclusions */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Features */}
                            {service.features && service.features.length > 0 && (
                                <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
                                    <div className="flex items-center mb-6">
                                        <Zap className="h-6 w-6 text-emerald-600 mr-3" />
                                        <h3 className="text-xl font-bold text-gray-800">Key Features</h3>
                                    </div>
                                    <div className="space-y-3">
                                        {service.features.map((feature, index) => (
                                            <div key={index} className="flex items-start">
                                                <CheckCircle className="h-5 w-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-700">{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Inclusions */}
                            {service.inclusions && service.inclusions.length > 0 && (
                                <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
                                    <div className="flex items-center mb-6">
                                        <Package className="h-6 w-6 text-blue-600 mr-3" />
                                        <h3 className="text-xl font-bold text-gray-800">Inclusions</h3>
                                    </div>
                                    <div className="space-y-3">
                                        {service.inclusions.map((inclusion, index) => (
                                            <div key={index} className="flex items-start">
                                                <CheckCircle className="h-5 w-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-700">{inclusion}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Exclusions */}
                        {service.exclusions && service.exclusions.length > 0 && (
                            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
                                <div className="flex items-center mb-6">
                                    <XCircle className="h-6 w-6 text-red-600 mr-3" />
                                    <h3 className="text-xl font-bold text-gray-800">Exclusions</h3>
                                </div>
                                <div className="space-y-3">
                                    {service.exclusions.map((exclusion, index) => (
                                        <div key={index} className="flex items-start">
                                            <XCircle className="h-5 w-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                                            <span className="text-gray-700">{exclusion}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Service Specific Details */}
                        {service.service_specific_fields && (
                            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
                                <div className="flex items-center mb-6">
                                    <Info className="h-6 w-6 text-purple-600 mr-3" />
                                    <h3 className="text-xl font-bold text-gray-800">Service Details</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {Object.entries(service.service_specific_fields).map(([key, value]) => (
                                        <div key={key} className="bg-gray-50 p-4 rounded-xl">
                                            <div className="text-sm text-gray-500 capitalize">
                                                {key.replace(/_/g, ' ')}
                                            </div>
                                            <div className="font-semibold text-gray-800">{value}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Provider Media (Images & Video) */}
                        {(service.provider_images?.length > 0 || service.video) && (
                            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center">
                                        <ImageIcon className={`h-6 w-6 text-emerald-600 mr-3`} />
                                        <h2 className="text-2xl font-bold text-gray-800">Media Gallery</h2>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    {/* Video Section */}
                                    {service.video && (
                                        <div className="space-y-3">
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Service Video</h4>
                                            <div
                                                className="relative aspect-video rounded-2xl overflow-hidden cursor-pointer group"
                                                onClick={() => {
                                                    setSelectedMediaItem({ type: 'video', url: service.video });
                                                    setShowMediaModal(true);
                                                }}
                                            >
                                                <video
                                                    className="w-full h-full object-cover"
                                                    src={service.video}
                                                />
                                                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                                                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
                                                        <Play className="w-8 h-8 text-white fill-current" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Images Grid */}
                                    {service.provider_images?.length > 0 && (
                                        <div className="space-y-3">
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Provider Images</h4>
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                {service.provider_images.map((img, idx) => (
                                                    <div
                                                        key={img.id || idx}
                                                        className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-md transition-shadow"
                                                        onClick={() => {
                                                            setSelectedMediaItem({ type: 'image', url: img.image });
                                                            setShowMediaModal(true);
                                                        }}
                                                    >
                                                        <img
                                                            src={img.image}
                                                            alt={img.caption || `Provider image ${idx + 1}`}
                                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                        />
                                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                                            <Maximize2 className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Booking Card */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            {/* Enhanced Booking Card */}
                            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden border border-white/20">
                                {/* Pricing Header - Hide for air_ticket */}
                                {service.service_type !== 'air_ticket' ? (
                                    <div className={`bg-gradient-to-r ${themeColors.gradient} p-6 text-white`}>
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <div className="text-3xl font-bold">
                                                    {formatPrice(service.price)}
                                                </div>
                                                <div className="text-white/80 text-sm">per {service.price_per}</div>
                                            </div>
                                            {service.original_price && service.original_price > service.price && (
                                                <div className="text-right">
                                                    <div className="text-white/70 line-through text-lg">
                                                        {formatPrice(service.original_price)}
                                                    </div>
                                                    <div className="bg-white/20 px-2 py-1 rounded-full text-xs font-bold">
                                                        Save {formatPrice(service.original_price - service.price)}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {service.seat_availability && (
                                            <div className="flex items-center bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                                                <Users className="h-5 w-5 mr-2" />
                                                <span className="text-sm font-medium">
                                                    {service.seat_availability} seats available
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 p-6 text-white">
                                        <div className="mb-4">
                                            <div className="flex items-center mb-2">
                                                <Calendar className="h-5 w-5 mr-2" />
                                                <span className="text-lg font-bold">Available Flight Dates</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                                                {service.availabilities && service.availabilities.length > 0 ? (
                                                    service.availabilities.map((avail, idx) => (
                                                        <span key={idx} className="text-xs bg-white/20 backdrop-blur-sm text-white px-3 py-1.5 rounded-full font-medium">
                                                            {new Date(avail.date).toLocaleDateString('en-GB')}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-sm text-white/70">No dates available</span>
                                                )}
                                            </div>
                                        </div>
                                        {service.seat_availability && (
                                            <div className="flex items-center bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                                                <Users className="h-5 w-5 mr-2" />
                                                <span className="text-sm font-medium">
                                                    {service.seat_availability} seats available
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Booking Details */}
                                <div className="p-6 space-y-6">
                                    {/* Travel Dates */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                            <div className="flex items-center">
                                                <CalendarDays className="h-5 w-5 text-gray-400 mr-3" />
                                                <div>
                                                    <div className="text-sm text-gray-500">Departure</div>
                                                    <div className="font-semibold text-gray-800">
                                                        {service.departure_city}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Flight Details */}
                                    {service.airline && (
                                        <div className="bg-blue-50 p-4 rounded-xl">
                                            <div className="flex items-center mb-3">
                                                <Plane className="h-5 w-5 text-blue-600 mr-2" />
                                                <span className="font-semibold text-gray-800">Flight Details</span>
                                            </div>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Airline:</span>
                                                    <span className="font-medium">{service.airline}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Class:</span>
                                                    <span className="font-medium capitalize">{service.flight_class}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Route:</span>
                                                    <span className="font-medium">{service.flight_from} → {service.flight_to}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Hotel Details */}
                                    {service.hotel_star_rating && (
                                        <div className="bg-purple-50 p-4 rounded-xl">
                                            <div className="flex items-center mb-3">
                                                <Hotel className="h-5 w-5 text-purple-600 mr-2" />
                                                <span className="font-semibold text-gray-800">Accommodation</span>
                                            </div>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Rating:</span>
                                                    <div className="flex items-center">
                                                        {[...Array(service.hotel_star_rating)].map((_, i) => (
                                                            <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Room Type:</span>
                                                    <span className="font-medium capitalize">{service.hotel_room_type}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Provider Verification */}
                                    {service.provider?.verification_status === 'verified' && (
                                        <div className="flex items-center bg-green-50 p-3 rounded-xl">
                                            <ShieldCheck className="h-5 w-5 text-green-600 mr-3" />
                                            <div>
                                                <div className="font-semibold text-green-800">Verified Provider</div>
                                                <div className="text-sm text-green-600">Trusted and authenticated</div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="space-y-3">
                                        <button
                                            onClick={() => handleBookNowClick(service)}

                                            className={`w-full py-4 px-6 rounded-xl font-bold text-lg bg-gradient-to-r ${themeColors.gradient} text-white hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105`}
                                        >
                                            Book Now
                                        </button>

                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={handleWishlist}
                                                className={`py-3 px-4 rounded-xl font-semibold transition-all duration-200 ${isWishlisted
                                                    ? 'bg-red-100 text-red-600 border-2 border-red-200'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-200'
                                                    }`}
                                            >
                                                <Heart className={`w-4 h-4 mx-auto mb-1 ${isWishlisted ? 'fill-current' : ''}`} />
                                                <span className="text-sm">Wishlist</span>
                                            </button>

                                            <button
                                                onClick={handleShare}
                                                className="py-3 px-4 rounded-xl font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200 border-2 border-gray-200"
                                            >
                                                <Share2 className="w-4 h-4 mx-auto mb-1" />
                                                <span className="text-sm">Share</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Additional Info */}
                                    {service.booking_requirements && (
                                        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl">
                                            <div className="flex items-start">
                                                <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
                                                <div>
                                                    <div className="font-semibold text-yellow-800 mb-1">Booking Requirements</div>
                                                    <div className="text-sm text-yellow-700 leading-relaxed">
                                                        {service.booking_requirements}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {selectedService && (
                <BookingConfirmationModal
                    isOpen={showBookingModal}
                    onClose={() => setShowBookingModal(false)}
                    packageData={transformServiceToPackageData(selectedService)}
                    onSuccess={handleBookingSuccess}
                />
            )}

            {selectedService && (
                <LoginModal
                    isOpen={showLoginModal}
                    onClose={() => setShowLoginModal(false)}
                    packageData={transformServiceToPackageData(selectedService)}
                    onLoginSuccess={handleLoginSuccess}
                    onLoginRedirect={handleLoginRedirect}
                />
            )}

            {/* Media Preview Modal */}
            {showMediaModal && selectedMediaItem && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 animate-in fade-in duration-300">
                    <button
                        onClick={() => setShowMediaModal(false)}
                        className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-50 backdrop-blur-md border border-white/10"
                    >
                        <CloseIcon className="w-6 h-6" />
                    </button>

                    <div className="w-full max-w-5xl max-h-[90vh] relative animate-in zoom-in-95 duration-300">
                        {selectedMediaItem.type === 'image' ? (
                            <img
                                src={selectedMediaItem.url}
                                alt="Preview"
                                className="w-full h-full object-contain rounded-lg shadow-2xl"
                            />
                        ) : (
                            <video
                                src={selectedMediaItem.url}
                                controls
                                autoPlay
                                className="w-full h-full object-contain rounded-lg shadow-2xl"
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServiceDetailsPage;