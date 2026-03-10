import apiClient from '../../services/apiClient';
import React, { useState, useEffect } from 'react';
import {
  Shirt,
  Clock,
  Star,
  MapPin,
  Phone,
  Mail,
  Sparkles,
  Shield,
  Users,
  CheckCircle,
  Droplets,
  Wind,
  Calendar,
  Loader,
  Heart,
  Share2,
  Crown,
  CheckCircle2,
  Package,
  Truck,
  Eye,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const LaundryServices = () => {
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

  useEffect(() => {
    fetchLaundryServices();
  }, []);

  const fetchLaundryServices = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('services-pack/services/?service_type=laundry');
      setServices(response.data.results || []);
    } catch (err) {
      setError('Failed to fetch laundry services');
      console.error('Error fetching services:', err);
    } finally {
      setLoading(false);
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
    switch (badge?.toLowerCase()) {
      case 'featured': return 'bg-yellow-500';
      case 'popular': return 'bg-red-500';
      case 'premium': return 'bg-purple-500';
      default: return 'bg-blue-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-emerald-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading laundry services...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 text-red-600 p-4 rounded-lg">
            <p>{error}</p>
            <button
              onClick={fetchLaundryServices}
              className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-white/20 p-4 rounded-full">
                <Shirt className="w-12 h-12" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Convenient Laundry Services
            </h1>
            <p className="text-xl text-emerald-100 max-w-3xl mx-auto">
              Professional laundry and dry cleaning services for pilgrims in Makkah and Madinah.
              Keep your clothes fresh and clean during your sacred journey.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
                <Sparkles className="w-5 h-5" />
                <span>Premium Quality</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
                <Shield className="w-5 h-5" />
                <span>Halal Certified</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
                <Clock className="w-5 h-5" />
                <span>24/7 Available</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {services.length === 0 ? (
          <div className="text-center py-12">
            <Shirt className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No laundry services available at the moment.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {services.map((product) => {
              const badge = product.is_featured ? 'Featured' : product.is_popular ? 'Popular' : product.is_premium ? 'Premium' : null;

              return (
                <div key={product.id} className="w-full max-w-7xl mx-auto bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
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
                      <div className="w-full h-48 lg:h-56 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-100 to-teal-200 flex items-center justify-center">
                        {product.featured_image_url ? (
                          <img
                            src={product.featured_image_url}
                            alt={product.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="text-center">
                            <Shirt className="w-14 h-14 text-emerald-600 mx-auto mb-2" />
                            <span className="text-emerald-700 font-semibold">Laundry Service</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Middle - Details */}
                    <div className="lg:col-span-7 flex flex-col justify-between">
                      <div>
                        {/* Title + Badges */}
                        <div className="flex flex-wrap items-center justify-between mb-3">
                          <h3 className="text-2xl font-bold text-gray-800 capitalize">{product.title}</h3>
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
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-emerald-700 capitalize">{product.provider?.business_name}</p>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{product.average_rating || 0}</span>
                              <span className="text-sm text-gray-500">({product.total_reviews || 0} reviews)</span>
                              {product.provider?.verification_status === 'verified' && (
                                <CheckCircle className="w-4 h-4 text-green-500 ml-1" />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                          <div className="bg-emerald-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <MapPin className="w-4 h-4 text-emerald-600 mr-2" />
                              <span className="text-sm font-medium text-emerald-800">Location</span>
                            </div>
                            <span className="text-emerald-700 font-semibold text-sm">
                              {product.city}, {product.state}
                            </span>
                          </div>

                          <div className="bg-teal-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Package className="w-4 h-4 text-teal-600 mr-2" />
                              <span className="text-sm font-medium text-teal-800">Category</span>
                            </div>
                            <span className="text-teal-700 font-semibold text-sm">
                              {product.category_name}
                            </span>
                          </div>

                          <div className="bg-purple-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Truck className="w-4 h-4 text-purple-600 mr-2" />
                              <span className="text-sm font-medium text-purple-800">Service Type</span>
                            </div>
                            <span className="text-purple-700 font-semibold text-sm capitalize">
                              {product.service_type}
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
                          <div className="text-3xl font-bold text-emerald-600">
                            {product.price_currency === 'INR' ? '₹' : '$'}{parseFloat(product.price).toLocaleString()}
                          </div>
                          <p className="text-sm text-gray-600">per {product.price_per}</p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex lg:flex-col gap-3 w-full lg:w-auto">
                        <button
                          onClick={() => handleBookNowClick(product)}
                          className="min-w-[160px] bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-300"
                        >
                          Book Now
                        </button>
                        <button
                          onClick={() => handleViewDetails(product)}
                          className="min-w-[160px] border border-emerald-600 text-emerald-600 hover:bg-emerald-50 font-semibold py-3 px-6 rounded-lg transition-all duration-300">
                          View Details
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Why Choose Us Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Why Choose Our Laundry Partners?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We partner with the most trusted and reliable laundry services in Makkah and Madinah
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Droplets className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Premium Quality</h3>
              <p className="text-gray-600">Professional cleaning with attention to detail and care</p>
            </div>

            <div className="text-center">
              <div className="bg-teal-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wind className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Fast Service</h3>
              <p className="text-gray-600">Quick turnaround times to meet your schedule</p>
            </div>

            <div className="text-center">
              <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Halal Certified</h3>
              <p className="text-gray-600">Following Islamic principles and standards</p>
            </div>

            <div className="text-center">
              <div className="bg-teal-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">24/7 Available</h3>
              <p className="text-gray-600">Round-the-clock service for your convenience</p>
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
    </div>
  );
};

export default LaundryServices;