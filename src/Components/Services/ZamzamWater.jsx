import React, { useState, useEffect } from 'react';
import { Star, MapPin, Calendar, Users, Phone, Eye, Heart, CheckCircle2, Share2, Clock, Plane, Home, Utensils, Droplets, Package, Truck, Loader } from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const ZamzamWaterPage = () => {
  const [favorites, setFavorites] = useState(new Set());
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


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

  const navigate = useNavigate();

  const handleViewDetails = (pkg) => {
    navigate(`/services-details/${pkg.id}`);
  };
  useEffect(() => {
    fetchZamzamWaterServices();
  }, []);

  const fetchZamzamWaterServices = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('services-pack/services/?service_type=jam_jam_water');
      setProducts(response.data.results || []);
    } catch (err) {
      setError('Failed to fetch Zamzam water services');
      console.error('Error fetching services:', err);
    } finally {
      setLoading(false);
    }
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

  const getBadgeFromProduct = (product) => {
    if (product.is_featured) return 'Most Popular';
    if (product.discount_percentage && product.discount_percentage > 0) return 'Best Value';
    if (product.is_premium) return 'Luxury';
    if (product.is_popular) return 'Popular';
    return 'Special Offer';
  };

  const getBadgeColor = (badge) => {
    switch (badge) {
      case 'Most Popular': return 'bg-green-600';
      case 'Best Value': return 'bg-blue-600';
      case 'Luxury': return 'bg-purple-600';
      case 'Popular': return 'bg-orange-600';
      default: return 'bg-emerald-600';
    }
  };

  const filteredProducts = selectedFilter === 'all'
    ? products
    : products.filter(product => {
      const badge = getBadgeFromProduct(product);
      return badge.toLowerCase().includes(selectedFilter);
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading Zamzam water services...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 text-red-600 p-4 rounded-lg">
            <p>{error}</p>
            <button
              onClick={fetchZamzamWaterServices}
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 font-arabic">
              Zamzam Water Collection
            </h1>
            <p className="text-xl opacity-90 mb-6">
              Authentic Zamzam water from the holy well in Mecca by trusted suppliers
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <span className="bg-white/20 px-4 py-2 rounded-full text-sm">💧 Authentic Source</span>
              <span className="bg-white/20 px-4 py-2 rounded-full text-sm">📜 Certified Pure</span>
              <span className="bg-white/20 px-4 py-2 rounded-full text-sm">🚚 Fast Delivery</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filter Section */}
        <div className="mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Filter by Category</h3>
            <div className="flex flex-wrap gap-3">
              {[
                { key: 'all', label: 'All Products', icon: '💧' },
                { key: 'budget', label: 'Budget Friendly', icon: '💰' },
                { key: 'premium', label: 'Premium', icon: '⭐' },
                { key: 'luxury', label: 'Luxury', icon: '👑' },
                { key: 'family', label: 'Family Pack', icon: '👨‍👩‍👧‍👦' },
                { key: 'bulk', label: 'Bulk/Wholesale', icon: '📦' },
                { key: 'gift', label: 'Gift Sets', icon: '🎁' }
              ].map(filter => (
                <button
                  key={filter.key}
                  onClick={() => setSelectedFilter(filter.key)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${selectedFilter === filter.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {filter.icon} {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Zamzam Water Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Droplets className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No Zamzam water services available at the moment.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredProducts.map((product) => {
              const badge = getBadgeFromProduct(product);
              const savings = product.original_price - product.price;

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
                      <div className="w-full h-48 lg:h-56 rounded-xl overflow-hidden bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                        {product.featured_image_url ? (
                          <img
                            src={product.featured_image_url}
                            alt={product.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="text-center">
                            <Droplets className="w-14 h-14 text-blue-600 mx-auto mb-2" />
                            <span className="text-blue-700 font-semibold">Water Service</span>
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
                            <Droplets className="w-5 h-5 text-blue-600" />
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
                              <Package className="w-4 h-4 text-emerald-600 mr-2" />
                              <span className="text-sm font-medium text-emerald-800">Capacity</span>
                            </div>
                            <span className="text-emerald-700 font-semibold text-sm">
                              {product.service_specific_fields?.water_capacity || 'N/A'} ml
                            </span>
                          </div>

                          <div className="bg-purple-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Truck className="w-4 h-4 text-purple-600 mr-2" />
                              <span className="text-sm font-medium text-purple-800">Packaging</span>
                            </div>
                            <span className="text-purple-700 font-semibold text-sm">
                              {product.service_specific_fields?.packaging_type || 'Bottle'}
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
                        <p className="text-gray-700 text-sm mb-2 line-clamp-2">
                          {product.short_description}
                        </p>

                        {/* View Contact Info Link */}
                        <div className="mb-4">
                          {showContactInfo[product.id] ? (
                            <div className="flex flex-col space-y-1 animate-in fade-in slide-in-from-top-1 duration-300">
                              {product.provider?.user?.phone && (
                                <div className="flex items-center text-emerald-700 font-bold text-base">
                                  <Phone className="w-4 h-4 mr-2" />
                                  {product.provider.user.phone}
                                </div>
                              )}
                              {!product.provider?.user?.phone && (
                                <div className="text-sm text-gray-500 italic">Mobile number not available</div>
                              )}
                            </div>
                          ) : (
                            <button
                              onClick={() => handleViewContactClick(product)}
                              className="text-emerald-700 font-semibold hover:underline flex items-center transition-all duration-200"
                            >
                              <Phone className="w-4 h-4 mr-2" />
                              View Mobile Number
                            </button>
                          )}
                        </div>

                        {/* Water Specifications */}
                        {product.service_specific_fields && (
                          <div className="mb-4 flex flex-wrap gap-2">
                            <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                              {product.service_specific_fields.water_capacity_liters}L Capacity
                            </span>
                            <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                              {product.service_specific_fields.water_source} Source
                            </span>
                            <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                              {product.service_specific_fields.packaging_type} Packaging
                            </span>
                          </div>
                        )}

                        {/* Stats */}
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                            <span className="font-medium">{product.average_rating || "0"}</span>
                            <span className="ml-1">({product.total_reviews || 0} reviews)</span>
                          </div>
                          <div className="flex items-center">
                            <Eye className="w-4 h-4 text-gray-400 mr-1" />
                            <span>Views</span>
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
                            <span className="text-sm text-gray-500 line-through block">₹{parseFloat(product.original_price).toLocaleString()}</span>
                          )}
                          <div className="text-3xl font-bold text-blue-600">
                            ₹{parseFloat(product.price).toLocaleString()}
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
                        <button onClick={() => handleViewDetails(product)}
                          className="min-w-[160px] border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-3 px-6 rounded-lg transition-all duration-300">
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

export default ZamzamWaterPage;