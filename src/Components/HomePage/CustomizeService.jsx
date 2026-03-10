import React, { useState, useEffect } from 'react';
import { Star, Clock, MapPin, Users, Phone, ChevronLeft, ChevronRight, Heart, Share2, Plane, Calendar, X, Check, LogIn, Filter, Search } from 'lucide-react';
import apiClient from '../../services/apiClient';
import authService from '../../services/authService';
import { Link, useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const CustomizeService = ({ searchParams = {} }) => {
    const [selectedServiceType, setSelectedServiceType] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [totalCount, setTotalCount] = useState(0);
    const [categories, setCategories] = useState([]);

    // Search-related states
    const [filteredBySearch, setFilteredBySearch] = useState(false);
    const [searchLocation, setSearchLocation] = useState('');
    const [searchDestination, setSearchDestination] = useState('');
    const [searchMonth, setSearchMonth] = useState('');

    // States for booking functionality using imported modals
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [selectedService, setSelectedService] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);
    const [showContactInfo, setShowContactInfo] = useState({});

    const navigate = useNavigate();
    const packagesPerPage = 6;

    const serviceTypeFilters = [
        { value: 'all', label: 'All Services' },
        { value: 'hotel', label: 'Hotels' },
        { value: 'air_ticket', label: 'Air Ticket Group Fare Umrah' },
        { value: 'transport', label: 'Transport' },
        { value: 'visa', label: 'Visa' },
        { value: 'food', label: 'Food' },
        { value: 'laundry', label: 'Laundry' },
        { value: 'umrah_guide', label: 'Umrah Guide' },
        { value: 'umrah_kit', label: 'Umrah Kit' },
        { value: 'jam_jam_water', label: 'Jam Jam Water' }
    ];

    // Check user login status on component mount
    useEffect(() => {
        checkUserLoginStatus();
    }, []);

    // Update search filters when searchParams change
    useEffect(() => {
        if (searchParams && Object.keys(searchParams).length > 0) {
            console.log('SearchParams received in CustomizeService:', searchParams);

            if (searchParams.from) {
                setSearchLocation(searchParams.from);
            }
            if (searchParams.destination) {
                setSearchDestination(searchParams.destination);
            }
            if (searchParams.month) {
                setSearchMonth(searchParams.month);
            }

            setFilteredBySearch(true);
            setCurrentPage(1); // Reset to first page when new search params come in
        }
    }, [searchParams]);

    const checkUserLoginStatus = () => {
        const token = localStorage.getItem('access_token');
        const userData = localStorage.getItem('user');

        if (token && userData) {
            setIsLoggedIn(true);
            setUser(JSON.parse(userData));
        } else {
            setIsLoggedIn(false);
            setUser(null);
        }
    };

    // Enhanced fetch services with search filtering
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                const params = new URLSearchParams({
                    page: currentPage,
                    page_size: packagesPerPage,
                    ordering: '-is_featured,-created_at'
                });

                // Add service type filter
                if (selectedServiceType !== 'all') {
                    params.append('service_type', selectedServiceType);
                }

                // Add search-based filters
                if (searchLocation) {
                    // Filter by departure city/location
                    params.append('departure_location', searchLocation);
                    // Or use a more generic search field if your API supports it
                    // params.append('search', searchLocation);
                }

                if (searchDestination) {
                    // Filter by destination
                    if (searchDestination.toLowerCase().includes('jeddah') || searchDestination.toLowerCase().includes('makkah')) {
                        params.append('destination', 'makkah');
                    } else if (searchDestination.toLowerCase().includes('madinah')) {
                        params.append('destination', 'madinah');
                    } else {
                        params.append('destination', searchDestination);
                    }
                }

                if (searchMonth) {
                    // Convert month to date range filter
                    const monthDate = new Date(searchMonth);
                    const startDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
                    const endDate = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

                    params.append('start_date__gte', startDate.toISOString().split('T')[0]);
                    params.append('start_date__lte', endDate.toISOString().split('T')[0]);
                }

                console.log('API request params:', params.toString());

                const [servicesResponse] = await Promise.all([
                    apiClient.get(`services-pack/services/?${params.toString()}`),
                ]);

                if (servicesResponse.data.results) {
                    setServices(servicesResponse.data.results);
                    setTotalCount(servicesResponse.data.count);
                } else {
                    setServices(servicesResponse.data);
                    setTotalCount(servicesResponse.data.length);
                }

            } catch (err) {
                console.error('Error fetching services:', err);
                setError('Failed to load services. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [currentPage, selectedServiceType, searchLocation, searchDestination, searchMonth]);

    // Clear search filters
    const clearSearchFilters = () => {
        setSearchLocation('');
        setSearchDestination('');
        setSearchMonth('');
        setFilteredBySearch(false);
        setSelectedServiceType('all');
        setCurrentPage(1);
    };

    // Handle Book Now click
    const handleBookNowClick = (service) => {
        setSelectedService(service);

        if (isLoggedIn) {
            setShowBookingModal(true);
        } else {
            setShowLoginModal(true);
        }
    };

    // Handle booking success from BookingConfirmationModal
    const handleBookingSuccess = (response) => {
        console.log('Booking request created successfully:', response);
        setShowBookingModal(false);
        setSelectedService(null);
    };

    // Handle login redirect from LoginModal
    const handleLoginRedirect = (path = '/login') => {
        setShowLoginModal(false);
        navigate(path);
    };

    const handleViewContactClick = (service) => {
        if (!isLoggedIn) {
            setSelectedService(service);
            setShowLoginModal(true);
            return;
        }

        // Show contact info immediately (Optimistic update)
        setShowContactInfo(prev => ({ ...prev, [service.id]: true }));

        // Fire lead distribution in the background
        try {
            const userData = JSON.parse(localStorage.getItem('user') || '{}');
            apiClient.post('leads/leads/', {
                service: service.id,
                lead_type: 'service',
                full_name: userData.first_name ? `${userData.first_name} ${userData.last_name || ''}`.trim() : userData.username || 'Authenticated User',
                email: userData.email || '',
                phone: userData.phone || 'N/A',
                source: 'view_contact',
                priority: 1
            }).catch(err => {
                console.error('Error distributing lead in background:', err);
            });
        } catch (err) {
            console.error('Error in handleViewContactClick background logic:', err);
        }
    };

    // Format price display
    const formatPrice = (price, currency = 'INR') => {
        if (!price) return 'Price on request';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            maximumFractionDigits: 0
        }).format(price);
    };

    // Calculate discount percentage
    const calculateSavings = (originalPrice, currentPrice) => {
        if (!originalPrice || !currentPrice || originalPrice <= currentPrice) return 0;
        return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
    };

    // Get duration display text
    const getDurationDisplay = (duration) => {
        if (!duration) return 'Duration varies';
        const num = parseInt(duration);
        if (num === 1) return '1 day';
        if (num < 7) return `${num} days`;
        if (num < 30) return `${Math.ceil(num / 7)} weeks`;
        return `${Math.ceil(num / 30)} months`;
    };

    // Get service category based on price
    const getServiceCategory = (price, isPremium, isPopular) => {
        if (isPremium) return 'Premium';
        if (isPopular) return 'Popular';
        if (!price) return 'Standard';
        const numPrice = parseFloat(price);
        if (numPrice >= 200000) return 'Luxury';
        if (numPrice >= 100000) return 'Premium';
        if (numPrice >= 50000) return 'Standard';
        return 'Economy';
    };

    // Get availability status
    const getAvailabilityStatus = (service) => {
        if (!service.is_available_today) return 'Not Available';
        return 'Available';
    };

    // Transform service data to match BookingConfirmationModal expected format
    const transformServiceToPackageData = (service) => {
        return {
            id: service.id,
            name: service.title,
            package_type: service.service_type,
            duration_days: parseInt(service.duration) || 1,
            city: service.city,
            state: service.state,
            country: service.country,
            final_price: service.price,
            base_price: service.original_price || service.price,
            start_date: service.start_date || null,
            end_date: service.end_date || null,
            provider: service.provider
        };
    };

    const totalPages = Math.ceil(totalCount / packagesPerPage);

    if (loading) {
        return (
            <div className="bg-gray-50 min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading services...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-gray-50 min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-500 mb-4 text-4xl">⚠️</div>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen">
            {/* Header Section */}
            <div className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Hajj & Umrah Services
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Choose from our carefully curated spiritual journey services and packages
                        </p>
                    </div>

                    {/* Search Results Summary */}
                    {filteredBySearch && (
                        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Search className="h-5 w-5 text-blue-600" />
                                    <span className="text-blue-800 font-medium">Search Results for:</span>
                                    <div className="flex flex-wrap gap-2">
                                        {searchLocation && (
                                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                                                From: {searchLocation.charAt(0).toUpperCase() + searchLocation.slice(1)}
                                            </span>
                                        )}
                                        {searchDestination && (
                                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                                                To: {searchDestination.charAt(0).toUpperCase() + searchDestination.slice(1)}
                                            </span>
                                        )}
                                        {searchMonth && (
                                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                                                Month: {new Date(searchMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={clearSearchFilters}
                                    className="text-blue-600 hover:text-blue-800 text-sm underline"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Filter Controls - Only Service Type */}
                    <div className="space-y-6">
                        <div className="flex flex-wrap gap-2 justify-center">
                            {serviceTypeFilters.map((filter) => (
                                <button
                                    key={filter.value}
                                    onClick={() => {
                                        setSelectedServiceType(filter.value);
                                        setCurrentPage(1);
                                    }}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${selectedServiceType === filter.value
                                        ? 'bg-teal-600 text-white shadow-md'
                                        : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
                                        }`}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Summary */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex flex-col sm:flex-row justify-between items-center">
                    <p className="text-gray-600 mb-4 sm:mb-0">
                        Showing {((currentPage - 1) * packagesPerPage) + 1}-{Math.min(currentPage * packagesPerPage, totalCount)} of {totalCount} services
                        {filteredBySearch && (
                            <span className="text-teal-600 font-medium"> (filtered by search)</span>
                        )}
                    </p>
                </div>
            </div>

            {/* Services Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service) => {
                        const category = getServiceCategory(service.price, service.is_premium, service.is_popular);
                        const availabilityStatus = getAvailabilityStatus(service);
                        const finalPrice = service.price;
                        const savings = calculateSavings(service.original_price, service.price);

                        return (
                            <div key={service.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                                {/* Image Section */}
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={service.featured_image_url || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&h=400&fit=crop'}
                                        alt={service.title}
                                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                                    />
                                    <div className="absolute top-3 left-3 flex space-x-2">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${category === 'Luxury' ? 'bg-purple-100 text-purple-800' :
                                            category === 'Premium' ? 'bg-blue-100 text-blue-800' :
                                                category === 'Popular' ? 'bg-orange-100 text-orange-800' :
                                                    category === 'Standard' ? 'bg-green-100 text-green-800' :
                                                        'bg-gray-100 text-gray-800'
                                            }`}>
                                            {category}
                                        </span>

                                        {service.is_featured && (
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-400 text-gray-800">
                                                Featured
                                            </span>
                                        )}

                                        {/* Show if service matches search criteria */}
                                        {filteredBySearch && (
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-500 text-white">
                                                Match
                                            </span>
                                        )}
                                    </div>

                                    <div className="absolute top-3 right-3 flex space-x-2">
                                        <button className="p-1.5 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition-all">
                                            <Heart className="h-4 w-4 text-gray-600" />
                                        </button>
                                        <button className="p-1.5 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition-all">
                                            <Share2 className="h-4 w-4 text-gray-600" />
                                        </button>
                                    </div>

                                    <div className={`absolute bottom-3 right-3 px-2 py-1 text-xs font-medium rounded-full ${availabilityStatus === 'Available' ? 'bg-green-100 text-green-800' :
                                        'bg-red-100 text-red-800'
                                        }`}>
                                        {availabilityStatus}
                                    </div>

                                    {savings > 0 && (
                                        <div className="absolute bottom-3 left-3 px-2 py-1 text-xs font-medium rounded-full bg-red-500 text-white">
                                            {service.discount_percentage}% OFF
                                        </div>
                                    )}
                                </div>

                                {/* Content Section - Rest remains the same */}
                                <div className="p-4">
                                    <div className="mb-3">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{service.title}</h3>
                                        <p className="text-sm text-gray-500 flex items-center">
                                            <MapPin className="h-4 w-4 mr-1" />
                                            {service.city}, {service.state}, {service.country}
                                        </p>
                                    </div>

                                    {/* Service Type and Category */}
                                    <div className="mb-3">
                                        <div className="flex items-center justify-between">
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${service.service_type === 'hajj_package' ? 'bg-green-100 text-green-700' :
                                                service.service_type === 'umrah_package' ? 'bg-blue-100 text-blue-700' :
                                                    service.service_type === 'air_ticket' ? 'bg-purple-100 text-purple-700' :
                                                        service.service_type === 'transport' ? 'bg-orange-100 text-orange-700' :
                                                            service.service_type === 'visa' ? 'bg-pink-100 text-pink-700' :
                                                                service.service_type === 'umrah_guide' ? 'bg-teal-100 text-teal-700' :
                                                                    service.service_type === 'umrah_kit' ? 'bg-indigo-100 text-indigo-700' :
                                                                        service.service_type === 'laundry' ? 'bg-cyan-100 text-cyan-700' :
                                                                            'bg-gray-100 text-gray-700'
                                                }`}>
                                                {service.category_name || service.service_type?.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-1">
                                            {[...Array(5)].map((_, index) => (
                                                <Star
                                                    key={index}
                                                    className={`h-4 w-4 ${index < service.average_rating ? "text-yellow-400 fill-current" : "text-gray-300"
                                                        }`}
                                                />
                                            ))}
                                            {service.average_rating > 0 && (
                                                <span className="text-sm font-medium ml-1">
                                                    {service.average_rating.toFixed(1)}
                                                </span>
                                            )}
                                        </div>
                                        {service.service_type !== 'air_ticket' && (
                                            <div className="flex items-center text-gray-600">
                                                <Clock className="h-4 w-4 mr-1" />
                                                <span className="text-sm">{getDurationDisplay(service.duration)}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Provider and Additional Info */}
                                    <div className="mb-4">
                                        <div className="flex flex-wrap gap-1">
                                            {service.provider?.business_name && (
                                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                                    by {service.provider.business_name}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Service Specific Fields */}
                                    {service.service_specific_fields && Object.keys(service.service_specific_fields).length > 0 && (
                                        <div className="mb-4 text-xs text-gray-600 space-y-1">
                                            {service.service_specific_fields.transport_type && (
                                                <div className="flex items-center">
                                                    <Plane className="w-3 h-3 mr-1" />
                                                    Transport: {service.service_specific_fields.transport_type}
                                                </div>
                                            )}
                                            {service.service_specific_fields.vehicle_capacity && (
                                                <div className="flex items-center">
                                                    <Users className="w-3 h-3 mr-1" />
                                                    Capacity: {service.service_specific_fields.vehicle_capacity} persons
                                                </div>
                                            )}
                                            {service.service_specific_fields.pickup_location && (
                                                <div className="flex items-center">
                                                    <MapPin className="w-3 h-3 mr-1" />
                                                    From: {service.service_specific_fields.pickup_location}
                                                </div>
                                            )}
                                            {service.service_specific_fields.drop_location && (
                                                <div className="flex items-center">
                                                    <MapPin className="w-3 h-3 mr-1" />
                                                    To: {service.service_specific_fields.drop_location}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Pricing - Hide for air_ticket */}
                                    {service.service_type !== 'air_ticket' ? (
                                        <div className="mb-4">
                                            <div className="flex items-baseline space-x-2">
                                                <span className="text-2xl font-bold text-teal-600">
                                                    {formatPrice(finalPrice, service.price_currency)}
                                                </span>
                                                {service.original_price && parseFloat(finalPrice) < parseFloat(service.original_price) && (
                                                    <span className="text-sm text-gray-500 line-through">
                                                        {formatPrice(service.original_price, service.price_currency)}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between mt-1">
                                                {service.discount_percentage > 0 && (
                                                    <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                                                        Save {service.discount_percentage}%
                                                    </span>
                                                )}
                                                <span className="text-xs text-gray-500">
                                                    per {service.price_per || 'person'}
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mb-4">
                                            {console.log('Air Ticket Service:', service.id, 'Type:', service.service_type, 'Availabilities:', service.availabilities)}
                                            <div className="flex items-center mb-2">
                                                <Calendar className="h-4 w-4 mr-2 text-purple-600" />
                                                <span className="text-sm font-semibold text-gray-700">Available Flight Dates:</span>
                                            </div>
                                            <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                                                {service.availabilities && service.availabilities.length > 0 ? (
                                                    service.availabilities.slice(0, 6).map((avail, idx) => (
                                                        <span key={idx} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                                                            {new Date(avail.date).toLocaleDateString('en-GB')}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-gray-500">No dates available</span>
                                                )}
                                                {service.availabilities && service.availabilities.length > 6 && (
                                                    <span className="text-xs text-purple-600 font-medium">+{service.availabilities.length - 6} more</span>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Short Description */}
                                    {service.short_description && (
                                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                            {service.short_description}
                                        </p>
                                    )}

                                    {/* View Contact Info Link */}
                                    <div className="mb-4">
                                        {showContactInfo[service.id] ? (
                                            <div className="flex flex-col space-y-1 animate-in fade-in slide-in-from-top-1 duration-300">
                                                {service.provider?.user?.phone && (
                                                    <div className="flex items-center text-emerald-700 font-bold text-base">
                                                        <Phone className="w-4 h-4 mr-2" />
                                                        {service.provider.user.phone}
                                                    </div>
                                                )}
                                                {!service.provider?.user?.phone && (
                                                    <div className="text-sm text-gray-500 italic">Mobile number not available</div>
                                                )}
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => handleViewContactClick(service)}
                                                className="text-emerald-700 font-semibold hover:underline flex items-center transition-all duration-200"
                                            >
                                                <Phone className="w-4 h-4 mr-2" />
                                                View Mobile Number
                                            </button>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="space-y-2">
                                        <button
                                            onClick={() => handleBookNowClick(service)}
                                            className="w-full bg-teal-600 text-white py-2 px-4 rounded-md font-medium hover:bg-teal-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                            disabled={!service.is_available_today}
                                        >
                                            {service.is_available_today ? 'Book Now' : 'Not Available'}
                                        </button>
                                        <Link
                                            to={`/services-details/${service.id}`}
                                            className="w-full border border-teal-600 text-teal-600 py-2 px-4 rounded-md font-medium hover:bg-teal-50 transition-colors duration-200 block text-center"
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center space-x-2 mt-8 text-black">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                            <ChevronLeft className="h-4 w-4 text-black" />
                        </button>

                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let page;
                            if (totalPages <= 5) {
                                page = i + 1;
                            } else if (currentPage <= 3) {
                                page = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                                page = totalPages - 4 + i;
                            } else {
                                page = currentPage - 2 + i;
                            }

                            return (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`px-3 py-1 rounded-md text-sm ${currentPage === page
                                        ? 'bg-teal-600 text-white'
                                        : 'border border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    {page}
                                </button>
                            );
                        })}

                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                            <ChevronRight className="h-4 w-4 text-black" />
                        </button>
                    </div>
                )}

                {/* No Results Message */}
                {services.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <div className="text-gray-400 mb-4 text-4xl">🔍</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No services found</h3>
                        <p className="text-gray-600 mb-4">
                            {filteredBySearch
                                ? 'No services match your search criteria. Try adjusting your filters.'
                                : 'Try adjusting your filters or search criteria'
                            }
                        </p>
                        <button
                            onClick={() => {
                                clearSearchFilters();
                            }}
                            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                        >
                            {filteredBySearch ? 'Clear Search Filters' : 'Clear Filters'}
                        </button>
                    </div>
                )}
            </div>

            {/* Imported Modals */}
            <BookingConfirmationModal
                isOpen={showBookingModal}
                onClose={() => setShowBookingModal(false)}
                packageData={selectedService ? transformServiceToPackageData(selectedService) : null}
                onSuccess={handleBookingSuccess}
            />

            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
                packageData={selectedService ? transformServiceToPackageData(selectedService) : null}
                onLoginRedirect={handleLoginRedirect}
            />
        </div>
    );
};

export default CustomizeService;