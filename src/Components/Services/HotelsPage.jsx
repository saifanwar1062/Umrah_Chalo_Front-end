import React, { useState, useEffect } from 'react';
import {
  Star, MapPin, Phone, Mail, Users, Clock, Search, Heart, Share2, Loader, Shield,
  Eye, Crown, CheckCircle2, Package, Truck, Calendar, Droplets, X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const HotelsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRating, setSelectedRating] = useState('all');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState(new Set());

  // Login/Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState({});

  const navigate = useNavigate();

  // Helper function to transform service to package data for modals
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

  // Fetch services from API
  useEffect(() => {
    fetchHotelServices();
  }, []);

  const fetchHotelServices = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch services filtered by service type
      const response = await apiClient.get('services-pack/services/?service_type=hotel');
      const hotelServices = response.data.results || [];

      setServices(hotelServices);

    } catch (err) {
      console.error('Error fetching hotel services:', err);
      setError('Failed to load hotel services. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (pkg) => {
    navigate(`/services-details/${pkg.id}`);
  };

  const toggleFavorite = (id) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
  };

  const getBadgeColor = (badge) => {
    switch (badge?.toLowerCase()) {
      case 'featured': return 'bg-yellow-500';
      case 'premium': return 'bg-purple-500';
      case 'popular': return 'bg-blue-500';
      default: return 'bg-green-500';
    }
  };

  // Filter services by name and rating
  const filteredServices = services.filter(service => {
    // Search by title or provider business name
    const matchesName = searchTerm === '' ||
      service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.provider?.business_name?.toLowerCase().includes(searchTerm.toLowerCase());

    // Filter by rating
    const matchesRating = selectedRating === 'all' ||
      (selectedRating === '4+' && service.average_rating >= 4) ||
      (selectedRating === '3+' && service.average_rating >= 3) ||
      (selectedRating === '2+' && service.average_rating >= 2);

    return matchesName && matchesRating && service.is_available_today;
  });

  const ServiceCard = ({ product }) => {
    const badge = product.is_featured ? 'Featured' :
      product.is_premium ? 'Premium' :
        product.is_popular ? 'Popular' : null;

    return (
      <div className="w-full max-w-7xl mx-auto bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
        {/* Card Header with Badge */}
        <div className="relative">
          {badge && (
            <div className={`absolute top-4 left-4 z-10 ${getBadgeColor(badge)} text-white px-3 py-1 rounded-full text-sm font-medium`}>
              {badge}
            </div>
          )}
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <button
              onClick={() => toggleFavorite(product.id)}
              className={`p-2 rounded-full transition-all ${favorites.has(product.id)
                ? 'bg-red-500 text-white'
                : 'bg-white/80 text-gray-600 hover:bg-white'
                }`}
            >
              <Heart className="w-5 h-5" fill={favorites.has(product.id) ? 'currentColor' : 'none'} />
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
              {product.featured_image_url ? (
                <img
                  src={product.featured_image_url}
                  alt={product.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
                  }}
                />
              ) : (
                <div className="text-center">
                  <Shield className="w-14 h-14 text-blue-600 mx-auto mb-2" />
                  <span className="text-blue-700 font-semibold">Hotel Service</span>
                </div>
              )}
            </div>
          </div>

          {/* Middle - Details */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              {/* Title + Badges */}
              <div className="flex flex-wrap items-center justify-between mb-3">
                <h3 className="text-2xl font-bold text-gray-800">{product.title}</h3>
                <div className="flex flex-wrap gap-2 mt-2 lg:mt-0">
                  {product.is_featured && (
                    <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                      <Crown className="w-3 h-3 mr-1" /> Featured
                    </span>
                  )}
                  {product.is_available_today && (
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Available Today
                    </span>
                  )}
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${product.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                    }`}>
                    {product.status === 'published' ? 'Available' : product.status}
                  </span>
                  {product.discount_percentage > 0 && (
                    <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-medium">
                      {product.discount_percentage}% OFF
                    </span>
                  )}
                </div>
              </div>

              {/* Provider Info */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Shield className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-blue-700">{product.provider?.business_name}</p>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{product.average_rating || 0}</span>
                    <span className="text-sm text-gray-500">({product.total_reviews || 0} reviews)</span>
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
                    {product.city}, {product.state}
                  </span>
                </div>

                <div className="bg-emerald-50 p-3 rounded-lg">
                  <div className="flex items-center mb-1">
                    <Star className="w-4 h-4 text-emerald-600 mr-2" />
                    <span className="text-sm font-medium text-emerald-800">Star Rating</span>
                  </div>
                  <span className="text-emerald-700 font-semibold text-sm">
                    {product.service_specific_fields?.hotel_star_rating || 'N/A'} Stars
                  </span>
                </div>

                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="flex items-center mb-1">
                    <Package className="w-4 h-4 text-purple-600 mr-2" />
                    <span className="text-sm font-medium text-purple-800">Room Type</span>
                  </div>
                  <span className="text-purple-700 font-semibold text-sm">
                    {product.service_specific_fields?.hotel_room_type || 'Standard'}
                  </span>
                </div>

                <div className="bg-amber-50 p-3 rounded-lg">
                  <div className="flex items-center mb-1">
                    <Calendar className="w-4 h-4 text-amber-600 mr-2" />
                    <span className="text-sm font-medium text-amber-800">Duration</span>
                  </div>
                  <span className="text-amber-700 font-semibold text-sm">
                    {product.duration} days
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-3">
                <p className="text-gray-700 text-sm mb-2 line-clamp-2">
                  {product.short_description}
                </p>

                {/* View Contact Link - Refined UI */}
                {showContactInfo[product.id] ? (
                  <div className="flex items-center text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg animate-in fade-in slide-in-from-top-1 duration-300 w-fit">
                    <Phone className="w-4 h-4 mr-2" />
                    <span>{product.provider?.user?.phone || 'N/A'}</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleViewContactClick(product)}
                    className="flex items-center text-emerald-700 font-semibold hover:underline transition-all duration-200"
                  >
                    <Phone className="w-4 h-4 mr-1" />
                    <span className="text-sm">View Mobile Number</span>
                  </button>
                )}
              </div>

              {/* Additional Info */}
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                  Category: {product.category_name}
                </span>
                <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                  Service Type: {product.service_type}
                </span>
                <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs font-medium">
                  Country: {product.country}
                </span>
              </div>

              {/* Stats */}
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                  <span className="font-medium">{product.average_rating || "0"}</span>
                  <span className="ml-1">({product.total_reviews || 0} reviews)</span>
                </div>
                <div className="flex items-center">
                  <Eye className="w-4 h-4 text-gray-400 mr-1" />
                  <span>{product.views_count || 0} views</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Price & Actions */}
          <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-end justify-center gap-4">
            {/* Price Section */}
            <div className="text-center lg:text-right mb-4">
              <div className="mb-2">
                {product.original_price && parseFloat(product.original_price) !== parseFloat(product.price) && (
                  <span className="text-sm text-gray-500 line-through block">
                    {product.price_currency === 'INR' ? '₹' : '$'}{parseFloat(product.original_price).toLocaleString()}
                  </span>
                )}
                <div className="text-3xl font-bold text-blue-600">
                  {product.price_currency === 'INR' ? '₹' : '$'}{parseFloat(product.price).toLocaleString()}
                </div>
                <p className="text-sm text-gray-600">per {product.price_per}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex lg:flex-col gap-3 w-full lg:w-auto">
              <button
                onClick={() => handleBookNowClick(product)}
                className="min-w-[160px] bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-300"
              >
                Book Now
              </button>
              <button
                onClick={() => handleViewDetails(product)}
                className="min-w-[160px] border-2 border-green-500 text-green-600 py-3 px-6 rounded-lg hover:bg-green-50 transition-all duration-300 font-semibold"
              >
                View Details
              </button>
            </div>
          </div>

        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-green-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Loading Hotels...</h2>
          <p className="text-gray-600">Please wait while we fetch the latest accommodations</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Error Loading Hotels</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchHotelServices}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">
              <h1 className="text-4xl font-bold mb-2">🕌 Verified Hotel Accommodations</h1>
              <p className="text-xl opacity-90">Premium stays for your spiritual journey</p>
              <div className="mt-4 flex justify-center items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <Shield className="w-4 h-4" />
                  Verified Partners
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4" />
                  Top Rated
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  24/7 Support
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="container mx-auto px-4 py-6">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by hotel name or provider..."
                  className="w-full pl-10 pr-4 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="px-4 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                value={selectedRating}
                onChange={(e) => setSelectedRating(e.target.value)}
              >
                <option value="all">All Ratings</option>
                <option value="4+">4+ Stars</option>
                <option value="3+">3+ Stars</option>
                <option value="2+">2+ Stars</option>
              </select>
              <button
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedRating('all');
                }}
              >
                Clear Filters
              </button>
              {filteredServices.length > 0 && (
                <button
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  onClick={fetchHotelServices}
                  disabled={loading}
                >
                  {loading ? 'Refreshing...' : 'Refresh'}
                </button>
              )}
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-6">
            <p className="text-gray-600">
              Showing {filteredServices.length} verified accommodation{filteredServices.length !== 1 ? 's' : ''}
              {searchTerm && ` matching "${searchTerm}"`}
              {selectedRating !== 'all' && ` with ${selectedRating} rating`}
            </p>
          </div>

          {/* Hotels List */}
          <div className="space-y-6">
            {filteredServices.map(service => (
              <ServiceCard key={service.id} product={service} />
            ))}
          </div>

          {/* No Results */}
          {filteredServices.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">🏨</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No accommodations found</h3>
              <p className="text-gray-600">
                {searchTerm ? `No results found for "${searchTerm}"` : 'No accommodations match your rating criteria'}
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedRating('all');
                }}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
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
    </>
  );
};

export default HotelsPage;