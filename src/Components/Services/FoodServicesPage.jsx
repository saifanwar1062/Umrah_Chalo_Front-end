import React, { useState, useEffect } from 'react';
import apiClient from '../../services/apiClient';
import {
  Star, MapPin, Clock, Phone, Mail, Users, Utensils, Heart, Award, ChevronRight,
  Filter, Search, Package, Truck, Calendar, Eye, Crown, CheckCircle2, Share2, X
} from 'lucide-react'
import { useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const FoodServicesPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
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

  // Fetch services from API
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiClient.get('services-pack/services/?service_type=food');
        setServices(response.data.results || []);
      } catch (err) {
        setError('Failed to fetch food services. Please try again later.');
        console.error('Error fetching services:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);
  const navigate = useNavigate();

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

  const filteredServices = services.filter(service => {
    const matchesSearch = service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.provider?.business_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.category_name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = selectedFilter === 'all' ||
      (selectedFilter === 'premium' && parseFloat(service.price) >= 1500) ||
      (selectedFilter === 'budget' && parseFloat(service.price) < 1000) ||
      (selectedFilter === 'discounted' && service.discount_percentage > 0);

    return matchesSearch && matchesFilter;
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
            <div className="w-full h-48 lg:h-56 rounded-xl overflow-hidden bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
              {product.featured_image_url ? (
                <img
                  src={product.featured_image_url}
                  alt={product.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
                  }}
                />
              ) : (
                <div className="text-center">
                  <Utensils className="w-14 h-14 text-green-600 mx-auto mb-2" />
                  <span className="text-green-700 font-semibold">Food Service</span>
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
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Utensils className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-green-700">{product.provider?.business_name}</p>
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
                    <Package className="w-4 h-4 text-emerald-600 mr-2" />
                    <span className="text-sm font-medium text-emerald-800">Category</span>
                  </div>
                  <span className="text-emerald-700 font-semibold text-sm">
                    {product.category_name}
                  </span>
                </div>

                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="flex items-center mb-1">
                    <Truck className="w-4 h-4 text-purple-600 mr-2" />
                    <span className="text-sm font-medium text-purple-800">Business Type</span>
                  </div>
                  <span className="text-purple-700 font-semibold text-sm">
                    {product.provider?.business_type_display}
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

              {/* Service Information */}
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                  Service Type: {product.service_type}
                </span>
                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                  Country: {product.country}
                </span>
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
                <div className="text-3xl font-bold text-green-600">
                  {product.price_currency === 'INR' ? '₹' : '$'}{parseFloat(product.price).toLocaleString()}
                </div>
                <p className="text-sm text-gray-600">per {product.price_per}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex lg:flex-col gap-3 w-full lg:w-auto">
              <button
                onClick={() => handleBookNowClick(product)}
                className="min-w-[160px] bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-300"
              >
                Book Now
              </button>
              <button
                onClick={() => handleViewDetails(product)}
                className="w-full border-2 border-green-500 text-green-600 py-3 px-6 rounded-xl hover:bg-green-50 transition-all duration-300 font-semibold"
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading food services...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-800 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center">
              <h1 className="text-4xl font-bold mb-4">
                <Utensils className="inline-block mr-3" size={40} />
                Halal Food Services
              </h1>
              <p className="text-xl text-green-100">
                Premium Halal Meal Arrangements for Your Sacred Journey
              </p>
              <div className="mt-6 flex justify-center space-x-8 text-sm">
                <div className="flex items-center">
                  <Heart className="mr-2" size={16} />
                  100% Halal Certified
                </div>
                <div className="flex items-center">
                  <Award className="mr-2" size={16} />
                  Trusted by 10,000+ Pilgrims
                </div>
                <div className="flex items-center">
                  <Clock className="mr-2" size={16} />
                  24/7 Service Available
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by service name, provider, or location..."
                  className="w-full text-black pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="text-black px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">All Services</option>
                  <option value="premium">Premium (₹1500+)</option>
                  <option value="budget">Budget (Under ₹1000)</option>
                  <option value="discounted">Discounted</option>
                </select>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedFilter('all'); }}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center"
                >
                  <Filter className="mr-2" size={16} />
                  Clear
                </button>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {/* Service Cards */}
          <div className="space-y-6">
            {filteredServices.map((service) => (
              <ServiceCard key={service.id} product={service} />
            ))}
          </div>

          {filteredServices.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg">No services found matching your criteria.</div>
              <button
                onClick={() => { setSearchQuery(''); setSelectedFilter('all'); }}
                className="mt-4 px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Clear Filters
              </button>
            </div>
          )}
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
    </>
  );
};

export default FoodServicesPage;