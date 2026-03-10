import React, { useState, useEffect } from 'react';
import {
  Search,
  MapPin,
  Clock,
  Users,
  Star,
  Phone,
  Mail,
  Filter,
  Heart,
  Share2,
  Calendar,
  Car,
  Bus,
  Plane,
  Loader2,
  AlertCircle,
  Building,
  Package,
  Truck,
  Eye,
  Crown,
  CheckCircle2,
  X,
  DollarSign
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const TransportPage = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [transportServices, setTransportServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState(new Set());
  const [bookingLoading, setBookingLoading] = useState(false);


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
      service_type: 'transport'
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

  useEffect(() => {
    fetchTransportServices();
  }, []);

  const fetchTransportServices = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get('services-pack/services/?service_type=transport');
      const services = response.data.results || [];

      setTransportServices(services);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching transport services:", error);
      setError('Failed to load transport services. Please try again later.');
      setLoading(false);
      setTransportServices([]);
    }
  };
  const navigate = useNavigate();

  const handleViewDetails = (pkg) => {
    navigate(`/services-details/${pkg.id}`);
  };
  const getTransportIcon = (type) => {
    const lowerType = type?.toLowerCase() || '';
    if (lowerType.includes('bus') || lowerType.includes('group')) {
      return <Bus className="w-5 h-5" />;
    } else if (lowerType.includes('car') || lowerType.includes('airport')) {
      return <Car className="w-5 h-5" />;
    } else if (lowerType.includes('shuttle') || lowerType.includes('plane')) {
      return <Plane className="w-5 h-5" />;
    }
    return <Car className="w-5 h-5" />;
  };

  const getBadgeColor = (badge) => {
    switch (badge?.toLowerCase()) {
      case 'featured': return 'bg-yellow-500';
      case 'popular': return 'bg-blue-500';
      case 'premium': return 'bg-purple-500';
      default: return 'bg-emerald-500';
    }
  };

  const toggleFavorite = (serviceId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(serviceId)) {
        newFavorites.delete(serviceId);
      } else {
        newFavorites.add(serviceId);
      }
      return newFavorites;
    });
  };

  const filteredTransports = transportServices.filter(service => {
    const transportType = service.service_specific_fields?.transport_type || '';
    const matchesFilter = selectedFilter === 'all' ||
      transportType.toLowerCase().includes(selectedFilter.toLowerCase()) ||
      service.title.toLowerCase().includes(selectedFilter.toLowerCase());
    const matchesSearch = service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.provider?.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.state.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading transport services...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Unable to Load Services</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchTransportServices}
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              Transportation Services
            </h1>
            <p className="text-lg opacity-90 max-w-2xl mx-auto">
              Reliable and comfortable transportation for your sacred journey
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-emerald-100">
              <MapPin className="w-4 h-4" />
              <span>Makkah • Madinah • Jeddah</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search transport services, routes, or providers..."
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm text-black"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm text-black"
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
              >
                <option value="all">All Transport</option>
                <option value="bus">Bus</option>
                <option value="car">Car</option>
                <option value="taxi">Taxi</option>
                <option value="van">Van</option>
                <option value="shuttle">Shuttle</option>
              </select>
              <button
                onClick={fetchTransportServices}
                className="px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Transport Services */}
        <div className="space-y-6">
          {filteredTransports.length > 0 ? (
            filteredTransports.map((service) => {
              const badge = service.is_featured ? 'Featured' : service.is_popular ? 'Popular' : service.is_premium ? 'Premium' : null;

              return (
                <div key={service.id} className="w-full max-w-7xl mx-auto bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
                  {/* Card Header with Badge */}
                  <div className="relative">
                    {badge && (
                      <div className={`absolute top-4 left-4 z-10 ${getBadgeColor(badge)} text-white px-3 py-1 rounded-full text-sm font-medium`}>
                        {badge}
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
                      <div className="w-full h-48 lg:h-56 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center">
                        {service.featured_image_url ? (
                          <img
                            src={service.featured_image_url}
                            alt={service.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="text-center">
                            {getTransportIcon(service.service_specific_fields?.transport_type)}
                            <span className="text-emerald-700 font-semibold block mt-2">Transport Service</span>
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
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                            {getTransportIcon(service.service_specific_fields?.transport_type)}
                          </div>
                          <div>
                            <p className="font-semibold text-emerald-700">{service.provider?.business_name}</p>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{service.average_rating || 0}</span>
                              <span className="text-sm text-gray-500">({service.total_reviews || 0} reviews)</span>
                              {service.provider?.verification_status === 'verified' && (
                                <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded text-xs font-medium ml-2">
                                  Verified
                                </span>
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
                              {service.city}, {service.state}
                            </span>
                          </div>

                          <div className="bg-blue-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Users className="w-4 h-4 text-blue-600 mr-2" />
                              <span className="text-sm font-medium text-blue-800">Capacity</span>
                            </div>
                            <span className="text-blue-700 font-semibold text-sm">
                              {service.service_specific_fields?.vehicle_capacity || 'N/A'} passengers
                            </span>
                          </div>

                          <div className="bg-purple-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Car className="w-4 h-4 text-purple-600 mr-2" />
                              <span className="text-sm font-medium text-purple-800">Type</span>
                            </div>
                            <span className="text-purple-700 font-semibold text-sm capitalize">
                              {service.service_specific_fields?.transport_type || 'Vehicle'}
                            </span>
                          </div>

                          <div className="bg-amber-50 p-3 rounded-lg">
                            <div className="flex items-center mb-1">
                              <Clock className="w-4 h-4 text-amber-600 mr-2" />
                              <span className="text-sm font-medium text-amber-800">Duration</span>
                            </div>
                            <span className="text-amber-700 font-semibold text-sm">
                              {service.duration} days
                            </span>
                          </div>
                        </div>

                        {/* Route Information */}
                        {service.service_specific_fields && (
                          <div className="mb-4">
                            <div className="bg-gray-50 p-4 rounded-xl shadow-sm">
                              <div className="flex items-center justify-between">
                                {/* Pickup */}
                                <div className="flex items-center">
                                  <MapPin className="w-5 h-5 text-green-600 mr-2" />
                                  <span className="text-sm font-medium text-gray-700">From</span>
                                  <span className="text-sm font-semibold text-gray-900 ml-1">
                                    {service.service_specific_fields.pickup_location}
                                  </span>
                                </div>

                                {/* Route Line */}
                                <div className="flex items-center mx-4 flex-1">
                                  <div className="h-1 w-full bg-gradient-to-r from-green-500 via-gray-400 to-red-500 rounded-full"></div>
                                </div>

                                {/* Drop */}
                                <div className="flex items-center">
                                  <MapPin className="w-5 h-5 text-red-600 mr-2" />
                                  <span className="text-sm font-medium text-gray-700">To</span>
                                  <span className="text-sm font-semibold text-gray-900 ml-1">
                                    {service.service_specific_fields.drop_location}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}


                        {/* Description */}
                        <div className="mb-3">
                          <p className="text-gray-700 text-sm mb-2 line-clamp-2">
                            {service.short_description}
                          </p>

                          {/* View Contact Link - Refined UI */}
                          {showContactInfo[service.id] ? (
                            <div className="flex items-center text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg animate-in fade-in slide-in-from-top-1 duration-300 w-fit">
                              <Phone className="w-4 h-4 mr-2" />
                              <span>{service.provider?.user?.phone || 'N/A'}</span>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleViewContactClick(service)}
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
                    <div className="lg:col-span-2 flex flex-col sm:flex-row lg:flex-col items-center lg:items-end justify-center gap-4 w-full">
                      {/* Price Section */}
                      <div className="text-center sm:text-left lg:text-right mb-2 sm:mb-0">
                        <div className="mb-2">
                          {service.original_price &&
                            parseFloat(service.original_price) !== parseFloat(service.price) && (
                              <span className="text-sm text-gray-500 line-through block">
                                ₹{parseFloat(service.original_price).toLocaleString()}
                              </span>
                            )}
                          <div className="text-2xl sm:text-3xl font-bold text-emerald-600">
                            ₹{parseFloat(service.price).toLocaleString()}
                          </div>
                          <p className="text-sm text-gray-600">per {service.price_per}</p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full sm:w-auto">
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
              );
            })
          ) : (
            <div className="text-center py-12 bg-white rounded-xl shadow border border-gray-100">
              <Car className="mx-auto text-4xl text-gray-400 mb-3" />
              <h3 className="text-xl font-medium text-gray-700">No transport services found</h3>
              <p className="mt-1 text-gray-500 mb-4 text-sm">Try adjusting your search or filters.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedFilter('all');
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-lg text-sm"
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
    </div>
  );
};

export default TransportPage;