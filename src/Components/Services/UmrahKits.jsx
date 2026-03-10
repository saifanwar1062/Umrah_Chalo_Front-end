import React, { useState, useEffect } from 'react';
import { Star, MapPin, Calendar, Users, Phone, Mail, Heart, Share2, Clock, CheckCircle2, DollarSign, Utensils, X, CheckCircle } from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';
const UmrahKitsPage = () => {
  const [favorites, setFavorites] = useState(new Set());
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [umrahKits, setUmrahKits] = useState([]);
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
  // Fetch Umrah kits from API
  useEffect(() => {
    const fetchUmrahKits = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await apiClient.get('services-pack/services/?service_type=umrah_kit');
        const transformedKits = response.data.results?.map((kit) => {
          // Determine category based on price
          let category = 'premium';
          const price = parseFloat(kit.price);
          if (price < 3000) category = 'budget';
          else if (price > 10000) category = 'luxury';
          else if (kit.service_type?.toLowerCase().includes('family')) category = 'family';

          // Determine badge based on various factors
          let badge = 'Featured';
          if (kit.is_featured) badge = 'Most Popular';
          else if (category === 'budget') badge = 'Best Value';
          else if (category === 'luxury') badge = 'Luxury';
          else if (category === 'family') badge = 'Family Special';

          // Generate features from available data
          const features = [
            kit.category_name,
            `${kit.duration} Days`,
            kit.is_available_today ? "Available Today" : "Advance Booking",
            kit.provider?.verification_status_display,
            `${kit.city}, ${kit.state}`,
            "24/7 Support"
          ].filter(Boolean);

          // Generate includes from available data
          const includes = [
            "Umrah Kit Package",
            `Service Duration: ${kit.duration} days`,
            kit.provider?.business_name + " Services",
            "Customer Support",
            kit.is_available_today ? "Same Day Service" : "Scheduled Service",
            "Quality Assurance"
          ].filter(Boolean);

          return {
            id: kit.id,
            title: kit.title,
            provider: kit.provider?.business_name || "Service Provider",
            providerLogo: kit.provider?.business_logo || "https://images.unsplash.com/photo-1542401886-65d6c61db217?w=100&h=100&fit=crop&crop=center",
            rating: parseFloat(kit.average_rating) || 0,
            reviews: kit.total_reviews || 0,
            price: parseFloat(kit.price),
            originalPrice: parseFloat(kit.original_price) || parseFloat(kit.price),
            duration: `${kit.duration} Days`,
            groupSize: "Individual Service",
            departure: kit.city,
            departureDate: new Date(kit.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }),
            features,
            hotel: `Service Location: ${kit.city}, ${kit.state}`,
            includes,
            contact: {
              phone: kit.provider?.business_phone || kit.provider?.user?.phone,
              email: kit.provider?.business_email || kit.provider?.user?.email,
              whatsapp: kit.provider?.user?.phone
            },
            image: kit.featured_image_url || "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400&h=250&fit=crop",
            badge,
            category,
            // Additional API data
            short_description: kit.short_description,
            service_type: kit.service_type,
            category_name: kit.category_name,
            price_currency: kit.price_currency,
            price_per: kit.price_per,
            discount_percentage: kit.discount_percentage,
            country: kit.country,
            state: kit.state,
            city: kit.city,
            is_featured: kit.is_featured,
            is_popular: kit.is_popular,
            is_premium: kit.is_premium,
            status: kit.status,
            slug: kit.slug,
            is_available_today: kit.is_available_today,
            service_specific_fields: kit.service_specific_fields,
            views_count: kit.views_count,
            created_at: kit.created_at,
            updated_at: kit.updated_at,
            provider_details: kit.provider
          };
        }) || [];

        setUmrahKits(transformedKits);
      } catch (err) {
        setError('Failed to fetch Umrah kits. Please try again later.');
        console.error('Error fetching Umrah kits:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUmrahKits();
  }, []);

  const toggleFavorite = (id) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
  };
  const filteredKits = selectedFilter === 'all'
    ? umrahKits
    : umrahKits.filter(kit => kit.category === selectedFilter);

  const getBadgeColor = (badge) => {
    switch (badge) {
      case 'Most Popular': return 'bg-green-600';
      case 'Best Value': return 'bg-blue-600';
      case 'Luxury': return 'bg-purple-600';
      case 'Family Special': return 'bg-orange-600';
      default: return 'bg-emerald-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Umrah packages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 font-arabic">
              Umrah Kits Collection
            </h1>
            <p className="text-xl opacity-90 mb-6">
              Choose from our carefully curated Umrah packages by trusted service providers
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <span className="bg-white/20 px-4 py-2 rounded-full text-sm">✨ Verified Providers</span>
              <span className="bg-white/20 px-4 py-2 rounded-full text-sm">🕋 Complete Packages</span>
              <span className="bg-white/20 px-4 py-2 rounded-full text-sm">📞 24/7 Support</span>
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
                { key: 'all', label: 'All Packages', icon: '🕋' },
                { key: 'budget', label: 'Budget Friendly', icon: '💰' },
                { key: 'premium', label: 'Premium', icon: '⭐' },
                { key: 'luxury', label: 'Luxury', icon: '👑' },
                { key: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' }
              ].map(filter => (
                <button
                  key={filter.key}
                  onClick={() => setSelectedFilter(filter.key)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${selectedFilter === filter.key
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {filter.icon} {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Umrah Kits Grid */}
        <div className="space-y-6">
          {filteredKits.map((kit) => (
            <div
              key={kit.id}
              className="w-full max-w-7xl mx-auto bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">

                {/* Left - Image */}
                <div className="lg:col-span-3 flex items-center justify-center">
                  <div className="w-full h-48 lg:h-56 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center">
                    {kit.image ? (
                      <img
                        src={kit.image}
                        alt={kit.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400&h=250&fit=crop";
                        }}
                      />
                    ) : (
                      <div className="text-center">
                        <MapPin className="w-14 h-14 text-emerald-600 mx-auto mb-2" />
                        <span className="text-emerald-700 font-semibold">
                          Travel Package
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Middle - Details */}
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    {/* Title + Badges */}
                    <div className="flex flex-wrap items-center justify-between mb-3">
                      <h3 className="text-2xl font-bold text-gray-800">{kit.title}</h3>
                      <div className="flex flex-wrap gap-2 mt-2 lg:mt-0">
                        {kit.is_featured && (
                          <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                            <Crown className="w-3 h-3 mr-1" /> Featured
                          </span>
                        )}
                        {kit.badge && (
                          <span className={`${getBadgeColor(kit.badge)} text-white px-3 py-1 rounded-full text-xs font-medium`}>
                            {kit.badge}
                          </span>
                        )}
                        {kit.is_available_today && (
                          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                            <CheckCircle2 className="w-3 h-3 mr-1" /> Available Today
                          </span>
                        )}
                        {kit.discount_percentage > 0 && (
                          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-medium">
                            {kit.discount_percentage}% OFF
                          </span>
                        )}
                        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                          {kit.status}
                        </span>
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
                          {kit.city}, {kit.state}
                        </span>
                      </div>

                      <div className="bg-blue-50 p-3 rounded-lg">
                        <div className="flex items-center mb-1">
                          <Clock className="w-4 h-4 text-blue-600 mr-2" />
                          <span className="text-sm font-medium text-blue-800">Duration</span>
                        </div>
                        <span className="text-blue-700 font-semibold text-sm">
                          {kit.duration}
                        </span>
                      </div>

                      <div className="bg-amber-50 p-3 rounded-lg">
                        <div className="flex items-center mb-1">
                          <DollarSign className="w-4 h-4 text-amber-600 mr-2" />
                          <span className="text-sm font-medium text-amber-800">Price</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-amber-700 font-semibold text-sm">
                            {kit.price_currency}{kit.price.toLocaleString()}
                          </span>
                          {kit.originalPrice > kit.price && (
                            <span className="text-gray-500 line-through text-xs ml-2">
                              {kit.price_currency}{kit.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                        {kit.originalPrice > kit.price && (
                          <span className="text-green-600 text-xs font-medium">
                            Save {kit.price_currency}{(kit.originalPrice - kit.price).toLocaleString()}
                          </span>
                        )}
                      </div>

                      <div className="bg-purple-50 p-3 rounded-lg">
                        <div className="flex items-center mb-1">
                          <Calendar className="w-4 h-4 text-purple-600 mr-2" />
                          <span className="text-sm font-medium text-purple-800">Departure</span>
                        </div>
                        <span className="text-purple-700 font-semibold text-sm">
                          {kit.departureDate}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="mb-3">
                      <p className="text-gray-700 text-sm mb-2 line-clamp-2">
                        {kit.short_description}
                      </p>

                      {/* View Contact Link - Refined UI */}
                      {showContactInfo[kit.id] ? (
                        <div className="flex items-center text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg animate-in fade-in slide-in-from-top-1 duration-300 w-fit">
                          <Phone className="w-4 h-4 mr-2" />
                          <span>{kit.provider_details?.user?.phone || 'N/A'}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleViewContactClick(kit)}
                          className="flex items-center text-emerald-700 font-semibold hover:underline transition-all duration-200"
                        >
                          <Phone className="w-4 h-4 mr-1" />
                          <span className="text-sm">View Mobile Number</span>
                        </button>
                      )}
                    </div>

                    {/* Features */}
                    <div className="mb-3">
                      <h4 className="font-semibold text-gray-800 mb-2 text-sm">Key Features</h4>
                      <div className="flex flex-wrap gap-1">
                        {kit.features.slice(0, 4).map((feature, index) => (
                          <span key={index} className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded text-xs font-medium">
                            {feature}
                          </span>
                        ))}
                        {kit.features.length > 4 && (
                          <span className="text-emerald-600 text-xs font-medium">+{kit.features.length - 4} more</span>
                        )}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                        <span className="font-medium">{kit.rating}</span>
                        <span className="ml-1">({kit.reviews} reviews)</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-4 h-4 text-gray-400 mr-1" />
                        <span>Per {kit.price_per}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right - Actions */}
                <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-end justify-center gap-3">
                  {/* Favorite & Share buttons */}
                  <div className="flex gap-2 mb-2">
                    <button
                      onClick={() => toggleFavorite(kit.id)}
                      className={`p-2 rounded-full transition-all ${favorites.has(kit.id)
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                      <Heart className="w-4 h-4" fill={favorites.has(kit.id) ? 'currentColor' : 'none'} />
                    </button>
                    <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-all text-gray-600">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleBookNowClick(kit)}
                    className="min-w-[160px] bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition"
                  >
                    Book Now
                  </button>

                  <button onClick={() => handleViewDetails(kit)} className="min-w-[160px] border border-emerald-600 text-emerald-600 hover:bg-emerald-50 font-semibold py-2 px-6 rounded-lg transition">
                    View Details
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>

        {filteredKits.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No Umrah packages found matching your criteria.</div>
            <button
              onClick={() => setSelectedFilter('all')}
              className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
            >
              Show All Packages
            </button>
          </div>
        )}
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
    </div>
  );
};

export default UmrahKitsPage;