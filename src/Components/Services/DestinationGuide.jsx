import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaMosque, FaStar, FaPhone, FaEnvelope, FaMapMarkerAlt, FaClock, FaUser, FaCheckCircle, FaEye, FaTimes, FaCrown } from 'react-icons/fa';
import { Heart, Share2, CheckCircle2, MapPin, Package, Truck, Calendar, Star, Eye, Crown, Droplets } from 'lucide-react';
import apiClient from '../../services/apiClient';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const DestinationGuide = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [favorites, setFavorites] = useState(new Set());
  const [showContactInfo, setShowContactInfo] = useState({});

  // Login/Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const transformServiceToPackageData = (service) => {
    if (!service) return null;

    return {
      id: service.id,
      name: service.title,
      description: service.short_description || service.description,
      final_price: service.price,
      base_price: service.original_price || service.price,
      duration_days: service.duration,
      city: service.city,
      state: service.state,
      provider: {
        business_name: service.provider?.business_name || 'Hotel Service Provider',
        user: {
          first_name: service.provider?.user?.first_name || 'Hotel',
          last_name: service.provider?.user?.last_name || 'Service'
        }
      },
      featured_image: service.featured_image_url,
      is_featured: service.is_featured,
      rating: service.average_rating || 4.5,
      reviews_count: service.total_reviews || 0,
      service_type: 'hotel'
    };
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

  const handleViewContactClick = (service) => {
    if (!isLoggedIn) {
      setSelectedService(service);
      setShowLoginModal(true);
      return;
    }

    // Show contact info immediately (Optimistic update)
    setShowContactInfo(prev => ({
      ...prev,
      [service.id]: true
    }));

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

  const navigate = useNavigate();

  const handleViewDetails = (pkg) => {
    navigate(`/services-details/${pkg.id}`);
  };
  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get('services-pack/services/?service_type=umrah_guide');

      setServices(response.data.results || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching services:", error);
      setError('Failed to load services. Please try again later.');
      setLoading(false);
      setServices([]);
    }
  };

  const toggleFavorite = (serviceId) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(serviceId)) {
      newFavorites.delete(serviceId);
    } else {
      newFavorites.add(serviceId);
    }
    setFavorites(newFavorites);
  };

  const getBadgeColor = (badge) => {
    switch (badge) {
      case 'Premium': return 'bg-amber-500';
      case 'Featured': return 'bg-purple-500';
      case 'Popular': return 'bg-red-500';
      default: return 'bg-blue-500';
    }
  };

  const filteredServices = filter === 'all'
    ? services
    : services.filter(service =>
      service.category_name?.toLowerCase().includes(filter.toLowerCase()) ||
      service.service_type?.toLowerCase().includes(filter.toLowerCase())
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
      {/* Header */}
      <header className="relative bg-blue-900 text-white py-12 shadow-lg overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative container mx-auto px-4 z-10">
          <h1 className="text-4xl font-bold text-center flex items-center justify-center">
            <FaMosque className="mr-3" />
            Umrah Guide Services
          </h1>
          <p className="text-center mt-4 text-blue-200 max-w-2xl mx-auto">
            Discover trusted guides and service providers for your spiritual journey
          </p>
        </div>
      </header>

      {/* Filter Section */}
      <div className="container mx-auto text-black px-4 py-8">
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-blue-100">
          <h2 className="text-2xl font-semibold text-blue-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filter Services
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setFilter('all')}
              className={`px-5 py-2 rounded-lg transition-all ${filter === 'all' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              All Services
            </button>
            <button
              onClick={() => setFilter('umrah_guide')}
              className={`px-5 py-2 rounded-lg transition-all ${filter === 'umrah_guide' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Umrah Guide
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading services...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-12 bg-white rounded-xl shadow border border-red-200">
            <FaMosque className="mx-auto text-4xl text-red-400 mb-3" />
            <h3 className="text-xl font-medium text-red-700">Error Loading Services</h3>
            <p className="mt-1 text-red-500 mb-4 text-sm">{error}</p>
            <button
              onClick={fetchServices}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-lg text-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Services List */}
        {!loading && !error && (
          <div className="space-y-6">
            {filteredServices.length > 0 ? (
              filteredServices.map(service => (
                <div key={service.id} className="w-full max-w-7xl mx-auto bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
                  {/* Card Header with Badge */}
                  <div className="relative">
                    {service.is_featured && (
                      <div className="absolute top-4 left-4 z-10 bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Featured
                      </div>
                    )}
                    <div className="absolute top-4 right-4 z-10 flex gap-2">
                      <button
                        onClick={() => toggleFavorite(service.id)}
                        className={`p-2 rounded-full transition-all ${favorites.has(service.id)
                          ? 'bg-red-500 text-white'
                          : 'bg-white/80 text-gray-600 hover:bg-white'
                          }`}
                      >
                        <Heart className="w-5 h-5" fill={favorites.has(service.id) ? 'currentColor' : 'none'} />
                      </button>
                      <button className="p-2 bg-white/80 rounded-full hover:bg-white transition-all text-gray-600">
                        <Share2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">

                    {/* Left - Image */}
                    <div className="lg:col-span-3 flex items-center justify-center">
                      <div className="w-full h-48 lg:h-56 rounded-xl overflow-hidden bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                        {service.featured_image_url ? (
                          <img
                            src={service.featured_image_url}
                            alt={service.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              e.target.src = "https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80";
                            }}
                          />
                        ) : (
                          <div className="text-center">
                            <FaMosque className="w-14 h-14 text-blue-600 mx-auto mb-2" />
                            <span className="text-blue-700 font-semibold">{service.category_name}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Middle - Details */}
                    <div className="lg:col-span-7 flex flex-col justify-between">
                      <div>
                        {/* Title + Badges */}
                        <div className="flex flex-wrap items-center justify-between mb-3">
                          <h3 className="text-2xl font-bold text-gray-800">{service.title}</h3>
                          <div className="flex flex-wrap gap-2 mt-2 lg:mt-0">
                            {service.is_featured && (
                              <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                                <Crown className="w-3 h-3 mr-1" /> Featured
                              </span>
                            )}
                            {service.is_premium && (
                              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                                <Crown className="w-3 h-3 mr-1" /> Premium
                              </span>
                            )}
                            {service.is_popular && (
                              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-medium">
                                Popular
                              </span>
                            )}
                            {service.is_available_today && (
                              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                                <CheckCircle2 className="w-3 h-3 mr-1" /> Available Today
                              </span>
                            )}
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${service.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                              }`}>
                              {service.status === 'published' ? 'Available' : service.status}
                            </span>
                            {service.discount_percentage > 0 && (
                              <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-medium">
                                {service.discount_percentage}% OFF
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Provider Info */}
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <FaUser className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-blue-700">{service.provider?.business_name}</p>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{service.average_rating || 0}</span>
                              <span className="text-sm text-gray-500">({service.total_reviews || 0} reviews)</span>
                            </div>
                          </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                          <div className="bg-blue-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <MapPin className="w-4 h-4 text-blue-600 mr-2" />
                              <span className="text-sm font-medium text-blue-800">Location</span>
                            </div>
                            <span className="text-blue-700 font-semibold text-sm">
                              {service.city}, {service.state}
                            </span>
                          </div>

                          <div className="bg-emerald-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Package className="w-4 h-4 text-emerald-600 mr-2" />
                              <span className="text-sm font-medium text-emerald-800">Category</span>
                            </div>
                            <span className="text-emerald-700 font-semibold text-sm">
                              {service.category_name}
                            </span>
                          </div>

                          <div className="bg-purple-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Truck className="w-4 h-4 text-purple-600 mr-2" />
                              <span className="text-sm font-medium text-purple-800">Country</span>
                            </div>
                            <span className="text-purple-700 font-semibold text-sm">
                              {service.country}
                            </span>
                          </div>

                          <div className="bg-amber-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Calendar className="w-4 h-4 text-amber-600 mr-2" />
                              <span className="text-sm font-medium text-amber-800">Duration</span>
                            </div>
                            <span className="text-amber-700 font-semibold text-sm">
                              {service.duration} days
                            </span>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-gray-700 text-sm mb-2 line-clamp-2">
                          {service.short_description}
                        </p>

                        {/* View Contact Info Link */}
                        <div className="mb-4">
                          {showContactInfo[service.id] ? (
                            <div className="flex flex-col space-y-1 animate-in fade-in slide-in-from-top-1 duration-300">
                              {service.provider?.user?.phone && (
                                <div className="flex items-center text-emerald-700 font-bold text-base">
                                  <FaPhone className="mr-2 text-sm" />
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
                              <FaPhone className="mr-2 text-sm" />
                              View Mobile Number
                            </button>
                          )}
                        </div>
                        {/* Stats */}
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                            <span className="font-medium">{service.average_rating || "0"}</span>
                            <span className="ml-1">({service.total_reviews || 0} reviews)</span>
                          </div>
                          <div className="flex items-center">
                            <Eye className="w-4 h-4 text-gray-400 mr-1" />
                            <span>{service.views_count || 0} views</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right - Price & Actions */}
                    <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-end justify-center gap-4">
                      {/* Price Section */}
                      <div className="text-center lg:text-right mb-4">
                        <div className="mb-2">
                          {service.original_price && parseFloat(service.original_price) !== parseFloat(service.price) && (
                            <span className="text-sm text-gray-500 line-through block">
                              {service.price_currency === 'INR' ? '₹' : '$'}{parseFloat(service.original_price).toLocaleString()}
                            </span>
                          )}
                          <div className="text-3xl font-bold text-blue-600">
                            {service.price_currency === 'INR' ? '₹' : '$'}{parseFloat(service.price).toLocaleString()}
                          </div>
                          <p className="text-sm text-gray-600">per {service.price_per}</p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex lg:flex-col gap-3 w-full lg:w-auto">
                        <button
                          onClick={() => handleBookNowClick(service)}
                          className="min-w-[160px] bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-300"
                        >
                          Book Now
                        </button>

                        <button
                          onClick={() => handleViewDetails(service)}
                          className="w-full border-2 border-green-500 text-green-600 py-3 px-6 rounded-xl hover:bg-green-50 transition-all duration-300 font-semibold"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-white rounded-xl shadow border border-blue-100">
                <FaMosque className="mx-auto text-4xl text-gray-400 mb-3" />
                <h3 className="text-xl font-medium text-gray-700">No services found</h3>
                <p className="mt-1 text-gray-500 mb-4 text-sm">Try adjusting your filters or check back later.</p>
                <button
                  onClick={() => setFilter('all')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        )}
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
    </div>
  );
};

export default DestinationGuide;