import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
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
    ImageIcon,
    Heart,
    Share2,
    Play,
    Maximize2,
    X,
    Zap,
    Loader2
} from 'lucide-react';
import { revealProviderContact } from '../../services/growthPlanService';
import apiClient from '../../services/apiClient';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';
const PackageDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [packageData, setPackageData] = useState(null);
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
            setSelectedService(packageData);
            setShowLoginModal(true);
            return;
        }

        try {
            setContactLoading(true);
            setContactError(null);

            const result = await revealProviderContact(packageData.provider.id);

            if (result.success) {
                setRevealedPhone(result.data.business_phone);
                setShowContactInfo(true);
            } else {
                setContactError(result.error);
                // Even on error, we might want to show the contact info if it's already in the data as a fallback
                // but for growth plan we should respect the backend response
            }
        } catch (err) {
            console.error('Error revealing contact:', err);
            setContactError('Failed to reveal contact details');
        } finally {
            setContactLoading(false);
        }

        // Keep lead distribution as a secondary background action if needed
        // but the revealProviderContact already triggers credit deduction and potential lead creation on backend
    };

    useEffect(() => {
        fetchPackageDetails();
    }, [id]);

    const fetchPackageDetails = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/packages-pack/public/package/?id=${id}`);
            setPackageData(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch package details');
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getStatusBadge = (status) => {
        const statusColors = {
            published: 'bg-green-100 text-green-800 border-green-200',
            draft: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            inactive: 'bg-red-100 text-red-800 border-red-200'
        };

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[status] || statusColors.draft}`}>
                {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Draft'}
            </span>
        );
    };

    const getAvailabilityColor = (percentage) => {
        if (percentage >= 70) return 'text-green-600';
        if (percentage >= 30) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getPackageThemeColors = (packageType) => {
        if (packageType === 'hajj') {
            return {
                primary: 'green',
                secondary: 'blue',
                gradient: 'from-green-500 to-blue-600',
                bgGradient: 'from-green-50 to-blue-50'
            };
        } else {
            return {
                primary: 'emerald',
                secondary: 'teal',
                gradient: 'from-emerald-500 to-teal-600',
                bgGradient: 'from-emerald-50 to-teal-50'
            };
        }
    };

    const calculateDiscount = (basePrice, finalPrice) => {
        if (basePrice > 0) {
            return Math.round(((basePrice - finalPrice) / basePrice) * 100);
        }
        return 0;
    };


    const handleWishlist = () => {
        setIsWishlisted(!isWishlisted);
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: packageData?.name,
                text: packageData?.description,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            console.log('Link copied to clipboard!');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading package details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
                <div className="text-center bg-white p-8 rounded-lg shadow-lg max-w-md mx-auto">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Package</h2>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    if (!packageData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800">Package not found</h2>
                    <button
                        onClick={() => navigate(-1)}
                        className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const pkg = packageData;
    const isHajj = pkg.package_type === 'hajj';
    const isUmrah = pkg.package_type === 'umrah';
    const themeColors = getPackageThemeColors(pkg.package_type);
    const discountPercentage = calculateDiscount(pkg.base_price, pkg.final_price);

    return (
        <div className={`min-h-screen bg-gradient-to-br ${themeColors.bgGradient} text-black`}>
            {/* Header */}
            <div className="bg-white shadow-sm  sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <button
                            onClick={() => navigate("/")}
                            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
                        >
                            <ArrowLeft className="h-5 w-5 mr-2" />
                            <span className="hidden sm:inline">
                                Back to {isHajj ? 'Hajj' : 'Umrah'} Packages
                            </span>
                        </button>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center text-gray-600">
                                <Eye className="h-4 w-4 mr-1" />
                                <span className="text-sm">{pkg.views_count} views</span>
                            </div>
                            {getStatusBadge(pkg.status)}
                            <button
                                onClick={handleWishlist}
                                className={`p-2 rounded-full transition-colors ${isWishlisted ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                            </button>
                            <button
                                onClick={handleShare}
                                className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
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
                        {/* Package Header */}
                        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                            {/* Image Gallery */}
                            <div className={`relative h-64 sm:h-80 bg-gradient-to-r ${themeColors.gradient}`}>
                                {pkg.featured_image && pkg.featured_image.length > 0 ? (
                                    <img
                                        src={Array.isArray(pkg.featured_image)
                                            ? pkg.featured_image[selectedImage]?.featured_image || pkg.featured_image[selectedImage]
                                            : pkg.featured_image}
                                        alt={pkg.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full">
                                        <div className="text-center text-white">
                                            <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
                                            <p className="text-lg font-medium">
                                                {isHajj ? 'Hajj Package' : 'Umrah Package'}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {pkg.is_featured && (
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                                            ⭐ Featured
                                        </span>
                                    </div>
                                )}
                                <div className="absolute top-4 right-4">
                                    <span className={`px-3 py-1 rounded-full text-white text-sm font-medium ${isHajj ? 'bg-green-600' : 'bg-emerald-600'
                                        }`}>
                                        {isHajj ? 'Hajj' : 'Umrah'} Package
                                    </span>
                                </div>
                            </div>

                            {/* Image Thumbnails */}
                            {pkg.images && pkg.images.length > 1 && (
                                <div className="p-4 border-b">
                                    <div className="flex space-x-2 overflow-x-auto">
                                        {pkg.images.map((image, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setSelectedImage(index)}
                                                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === index
                                                    ? `border-${themeColors.primary}-500`
                                                    : 'border-gray-200'
                                                    }`}
                                            >
                                                <img
                                                    src={image?.image || image}
                                                    alt={`View ${index + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Package Info */}
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 capitalize">
                                        {pkg.name}
                                    </h1>
                                    <div className="flex items-center ml-4">
                                        <Star className="h-5 w-5 text-yellow-400 mr-1" />
                                        <span className="text-lg font-semibold text-gray-700">
                                            {pkg.rating || '0.0'}
                                        </span>
                                        <span className="text-gray-500 ml-1">
                                            ({pkg.reviews_count})
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-4">
                                    <div className="flex items-center">
                                        <MapPin className="h-4 w-4 mr-2" />
                                        <span>{pkg.city}, {pkg.state}, {pkg.country}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Clock className="h-4 w-4 mr-2" />
                                        <span>{pkg.duration_days} days</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Users className="h-4 w-4 mr-2" />
                                        <span>Max {pkg.max_capacity} pilgrims</span>
                                    </div>
                                </div>

                                <p className="text-gray-600 leading-relaxed mb-4">
                                    {pkg.description}
                                </p>

                                {/* View Contact Info Link */}
                                <div className="mb-4">
                                    {showContactInfo ? (
                                        <div className="flex flex-col space-y-1 animate-in fade-in slide-in-from-top-1 duration-300">
                                            {(revealedPhone || packageData.provider?.user?.phone) && (
                                                <div className="flex items-center text-emerald-700 font-bold text-xl">
                                                    <Phone className="w-6 h-6 mr-2" />
                                                    {revealedPhone || packageData.provider.user.phone}
                                                </div>
                                            )}
                                            {!(revealedPhone || packageData.provider?.user?.phone) && (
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

                                            {packageData.provider?.has_growth_plan && (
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


                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <div className="flex items-center mb-4">
                                <Users className={`h-6 w-6 ${isHajj ? 'text-blue-600' : 'text-teal-600'} mr-3`} />
                                <h3 className="text-lg font-semibold text-gray-900">Capacity & Availability</h3>
                            </div>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Max Capacity:</span>
                                    <span className="font-medium">{pkg.max_capacity} people</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Current Bookings:</span>
                                    <span className="font-medium">{pkg.current_bookings}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Availability:</span>
                                    <span className={`font-medium ${getAvailabilityColor(pkg.availability_percentage)}`}>
                                        {pkg.availability_percentage?.toFixed(0)}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full ${pkg.availability_percentage >= 70 ? 'bg-green-500' :
                                            pkg.availability_percentage >= 30 ? 'bg-yellow-500' : 'bg-red-500'
                                            }`}
                                        style={{ width: `${pkg.availability_percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        {/* Inclusions & Exclusions */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {pkg.inclusions && pkg.inclusions.length > 0 && (
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <div className="flex items-center mb-4">
                                        <CheckCircle className="h-6 w-6 text-green-500 mr-3" />
                                        <h3 className="text-xl font-bold text-gray-800">What's Included</h3>
                                    </div>
                                    <ul className="space-y-2">
                                        {pkg.inclusions.map((inclusion, index) => (
                                            <li key={index} className="flex items-start">
                                                <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-600">
                                                    {inclusion.title || inclusion.name || JSON.stringify(inclusion)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Exclusions */}
                            {pkg.exclusions && pkg.exclusions.length > 0 && (
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <div className="flex items-center mb-4">
                                        <XCircle className="h-6 w-6 text-red-500 mr-3" />
                                        <h3 className="text-xl font-bold text-gray-800">Not Included</h3>
                                    </div>
                                    <ul className="space-y-2">
                                        {pkg.exclusions.map((exclusion, index) => (
                                            <li key={index} className="flex items-start">
                                                <XCircle className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-600">{exclusion.title || exclusion}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Itinerary */}
                        {pkg.itineraries && pkg.itineraries.length > 0 && (
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <div className="flex items-center mb-6">
                                    <Clock className={`h-6 w-6 ${isHajj ? 'text-purple-600' : 'text-indigo-600'} mr-3`} />
                                    <h3 className="text-xl font-bold text-gray-800">Itinerary</h3>
                                </div>
                                <div className="space-y-6">
                                    {pkg.itineraries.map((item, index) => (
                                        <div key={index} className="flex">
                                            <div className={`flex-shrink-0 w-10 h-10 ${isHajj ? 'bg-green-100' : 'bg-emerald-100'
                                                } rounded-full flex items-center justify-center mr-4`}>
                                                <span className={`${isHajj ? 'text-green-600' : 'text-emerald-600'
                                                    } font-semibold text-sm`}>
                                                    {index + 1}
                                                </span>
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-800 mb-1">{item.title}</h4>
                                                <p className="text-gray-600 text-sm">{item.description}</p>
                                                {item.time && (
                                                    <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded mt-2">
                                                        {item.time}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Policies */}
                        {pkg.policies && pkg.policies.length > 0 && (
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-xl font-bold text-gray-800 mb-4">Policies & Terms</h3>
                                <div className="space-y-4">
                                    {pkg.policies.map((policy, index) => (
                                        <div key={index} className={`border-l-4 ${isHajj ? 'border-blue-500' : 'border-emerald-500'
                                            } pl-4`}>
                                            <h4 className="font-semibold text-gray-800">{policy.title}</h4>
                                            <p className="text-gray-600 text-sm mt-1">{policy.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Provider Media (Images & Video) */}
                        {(pkg.provider_images?.length > 0 || pkg.video) && (
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center">
                                        <ImageIcon className={`h-6 w-6 ${isHajj ? 'text-blue-600' : 'text-emerald-600'} mr-3`} />
                                        <h3 className="text-xl font-bold text-gray-800">Media Gallery</h3>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    {/* Video Section */}
                                    {pkg.video && (
                                        <div className="space-y-3">
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Service Video</h4>
                                            <div
                                                className="relative aspect-video rounded-xl overflow-hidden cursor-pointer group"
                                                onClick={() => {
                                                    setSelectedMediaItem({ type: 'video', url: pkg.video });
                                                    setShowMediaModal(true);
                                                }}
                                            >
                                                <video
                                                    className="w-full h-full object-cover"
                                                    src={pkg.video}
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
                                    {pkg.provider_images?.length > 0 && (
                                        <div className="space-y-3">
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Provider Images</h4>
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                {pkg.provider_images.map((img, idx) => (
                                                    <div
                                                        key={img.id || idx}
                                                        className="relative aspect-square rounded-xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-md transition-shadow"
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

                    {/* Right Column - Booking Info */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            {/* Pricing Card */}
                            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                                <div className={`bg-gradient-to-r ${themeColors.gradient} p-6 text-white`}>
                                    <div className="text-center">
                                        {discountPercentage > 0 && (
                                            <div className="flex items-center justify-center mb-2">
                                                <span className="bg-red-500 text-white px-2 py-1 rounded text-sm font-medium">
                                                    {discountPercentage}% OFF
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex items-baseline justify-center">
                                            <span className="text-3xl font-bold">
                                                {formatPrice(pkg.final_price)}
                                            </span>
                                            <span className="text-lg ml-1">/person</span>
                                        </div>
                                        {discountPercentage > 0 && (
                                            <div className="flex items-center justify-center mt-1">
                                                <span className="line-through text-green-200 mr-2">
                                                    {formatPrice(pkg.base_price)}
                                                </span>
                                                <span className="text-sm">
                                                    Save {formatPrice(pkg.base_price - pkg.final_price)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="p-6 space-y-4">
                                    <div className="border-t pt-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-gray-600">Availability:</span>
                                            <span className={`font-semibold ${getAvailabilityColor(pkg.availability_percentage)}`}>
                                                {pkg.availability_percentage?.toFixed(0)}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full ${pkg.availability_percentage >= 70 ? 'bg-green-500' :
                                                    pkg.availability_percentage >= 30 ? 'bg-yellow-500' : 'bg-red-500'
                                                    }`}
                                                style={{ width: `${pkg.availability_percentage}%` }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between text-sm text-gray-500 mt-1">
                                            <span>{pkg.current_bookings} booked</span>
                                            <span>{pkg.max_capacity - pkg.current_bookings} remaining</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleBookNowClick(pkg)}
                                        className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${pkg.is_available
                                            ? `${isHajj ? 'bg-green-600 hover:bg-green-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white`
                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            }`}
                                        disabled={!pkg.is_available}
                                    >
                                        {pkg.is_available ? 'Book Now' : 'Not Available'}
                                    </button>



                                </div>
                            </div>

                            {/* Package Stats */}
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-lg font-bold text-gray-800 mb-4">Package Statistics</h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Package Type:</span>
                                        <span className="font-semibold capitalize">{pkg.package_type}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Total Views:</span>
                                        <span className="font-semibold">{pkg.views_count}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Total Leads:</span>
                                        <span className="font-semibold">{pkg.leads_count}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Reviews:</span>
                                        <span className="font-semibold">{pkg.reviews_count}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Status:</span>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${pkg.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {pkg.is_available ? 'Available' : 'Not Available'}
                                        </span>
                                    </div>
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
                        <X className="w-6 h-6" />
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

export default PackageDetails;