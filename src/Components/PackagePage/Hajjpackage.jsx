import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Phone, MessageCircle, Shield, Calendar, Users, Plane, Hotel, Award, Filter, Search, ChevronDown, X, Check, Clock, Utensils, Car, Heart, Info, AlertCircle } from 'lucide-react';
import apiClient from '../../services/apiClient';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';
import NearbyProviders from '../../services/NearbyProviders';
import { revealProviderContact } from '../../services/growthPlanService';

const HajjPackageListing = () => {
  const navigate = useNavigate();
  const [selectedLocation, setSelectedLocation] = useState('Delhi');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [selectedDuration, setSelectedDuration] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState({});
  const [providerContactData, setProviderContactData] = useState({});
  const [loadingContact, setLoadingContact] = useState({});

  // API state
  const [hajjPackages, setHajjPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null
  });

  const locations = ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Kolkata', 'Chennai'];
  const priceRanges = [
    { value: 'all', label: 'All Prices' },
    { value: '1-2', label: '₹1-2 Lakhs' },
    { value: '2-3', label: '₹2-3 Lakhs' },
    { value: '3-5', label: '₹3-5 Lakhs' },
    { value: '5+', label: '₹5+ Lakhs' }
  ];

  // Helper function to transform service to package data
  const transformServiceToPackageData = (service) => {
    if (!service) return null;

    return {
      id: service.id,
      name: service.name,
      description: service.description,
      final_price: service.final_price,
      base_price: service.base_price,
      duration_days: service.duration_days,
      max_capacity: service.max_capacity,
      current_bookings: service.current_bookings,
      start_date: service.start_date,
      end_date: service.end_date,
      city: service.city,
      state: service.state,
      provider: service.provider,
      featured_image: service.featured_image,
      is_featured: service.is_featured,
      rating: service.rating || 4.5,
      reviews_count: service.reviews_count || 0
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
    console.log(isLoggedIn)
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

  const handleViewContactClick = async (pkg) => {
    if (!isLoggedIn) {
      setSelectedService(pkg);
      setShowLoginModal(true);
      return;
    }

    const providerId = pkg.provider?.id;
    if (!providerId) return;

    setLoadingContact(prev => ({ ...prev, [pkg.id]: true }));
    try {
      const result = await revealProviderContact(providerId);
      if (result.success) {
        setProviderContactData(prev => ({ ...prev, [pkg.id]: result.data }));
        setShowContactInfo(prev => ({ ...prev, [pkg.id]: true }));
      } else {
        alert(result.error || 'Failed to reveal contact');
      }
    } catch (err) {
      console.error('Error revealing contact:', err);
    } finally {
      setLoadingContact(prev => ({ ...prev, [pkg.id]: false }));
    }
  };

  // Fetch packages from API
  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.append('package_type', 'hajj'); // Only fetch Hajj packages

      if (selectedLocation !== 'all') {
        params.append('city', selectedLocation);
      }

      if (searchTerm) {
        params.append('search', searchTerm);
      }

      if (selectedPriceRange !== 'all') {
        const [min, max] = selectedPriceRange.split('-');
        if (min) params.append('min_price', parseInt(min) * 100000);
        if (max && max !== '+') params.append('max_price', parseInt(max) * 100000);
        if (selectedPriceRange === '5+') params.append('min_price', 500000);
      }

      if (selectedDuration !== 'all') {
        params.append('duration_days', selectedDuration);
      }

      // Add status filter to only show published packages
      params.append('status', 'published');
      params.append('is_active', 'true');

      const response = await apiClient.get(`packages-pack/package/packages/?${params.toString()}`);

      setHajjPackages(response.data.results || []);
      setPagination({
        count: response.data.count || 0,
        next: response.data.next,
        previous: response.data.previous
      });
    } catch (err) {
      console.error('Error fetching packages:', err);
      setError('Failed to load packages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [selectedLocation, selectedPriceRange, selectedDuration, searchTerm]);



  const handleViewDetails = (pkg) => {
    navigate(`/package-details/${pkg.id}`);
  };

  // Helper function to format price
  const formatPrice = (price) => {
    if (!price) return '₹0';
    return `₹${parseInt(price).toLocaleString('en-IN')}`;
  };

  // Helper function to get provider name
  const getProviderName = (provider) => {
    if (provider?.business_name) return provider.business_name;
    if (provider?.user) return `${provider.user.first_name} ${provider.user.last_name}`;
    return 'Unknown Provider';
  };

  // Helper function to calculate discount percentage
  const getDiscountPercentage = (basePrice, finalPrice) => {
    if (!basePrice || !finalPrice) return 0;
    const base = parseFloat(basePrice);
    const final = parseFloat(finalPrice);
    return Math.round(((base - final) / base) * 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Hajj packages...</p>
        </div>
      </div>
    );
  }

  if (error && hajjPackages.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Error Loading Packages</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchPackages}
            className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-gradient-to-br from-pink-200/30 to-purple-200/30 rounded-full blur-3xl"></div>
        <div className="absolute top-20 -right-20 w-60 h-60 bg-gradient-to-br from-blue-200/30 to-cyan-200/30 rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-gradient-to-br from-green-200/30 to-emerald-200/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-gradient-to-br from-orange-200/30 to-pink-200/30 rounded-full blur-3xl"></div>
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-br from-yellow-200/40 to-orange-200/40 rounded-full blur-xl"></div>
        <div className="absolute top-3/4 right-1/4 w-24 h-24 bg-gradient-to-br from-indigo-200/40 to-purple-200/40 rounded-full blur-lg"></div>
        <div className="absolute top-10 left-10 w-16 h-16 bg-emerald-300/20 rounded-full"></div>
        <div className="absolute top-32 right-32 w-12 h-12 bg-blue-300/20 rounded-full"></div>
        <div className="absolute bottom-40 left-1/3 w-20 h-20 bg-purple-300/20 rounded-full"></div>
      </div>

      {/* Hero Section with Search */}
      <div className="relative z-10 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold text-gray-800 mb-4">
              Find Your Perfect <span className="text-green-500">Hajj</span> Package
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Trusted by thousands of pilgrims across India. Begin your sacred journey with confidence.
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-white/20">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="relative">
                  <Search className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search packages..."
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white/80"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="relative">
                  <MapPin className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <select
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white/80 appearance-none"
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                  >
                    <option value="all">All Locations</option>
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-4 h-5 w-5 text-gray-400 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white/80 appearance-none"
                    value={selectedPriceRange}
                    onChange={(e) => setSelectedPriceRange(e.target.value)}
                  >
                    {priceRanges.map(range => (
                      <option key={range.value} value={range.value}>{range.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-4 h-5 w-5 text-gray-400 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white/80 appearance-none"
                    value={selectedDuration}
                    onChange={(e) => setSelectedDuration(e.target.value)}
                  >
                    <option value="all">Any Duration</option>
                    <option value="10">10 Days</option>
                    <option value="12">12 Days</option>
                    <option value="14">14 Days</option>
                    <option value="21">21 Days</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-4 h-5 w-5 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 pb-16">
        <div className="">
          {/* Premium Agents Section */}
          <div className="lg:col-span-1">
            <NearbyProviders />
          </div>

          {/* Package Listings */}
          <div className="lg:col-span-3 mt-1">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <h3 className="text-2xl font-bold text-gray-800">
                  Available Packages ({pagination.count})
                </h3>
                {selectedLocation !== 'all' && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    {selectedLocation}
                  </span>
                )}
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors lg:hidden"
              >
                <Filter className="h-4 w-4" />
                <span>Filters</span>
              </button>
            </div>

            {hajjPackages.length === 0 ? (
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-12 text-center border border-white/20">
                <Plane className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">No packages found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your search criteria or location</p>
                <button
                  onClick={() => {
                    setSelectedLocation('all');
                    setSelectedPriceRange('all');
                    setSelectedDuration('all');
                    setSearchTerm('');
                  }}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                {hajjPackages.map(pkg => (
                  <div
                    key={pkg.id}
                    className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-white/20 overflow-hidden text-black"
                  >
                    <div className="p-8">
                      <div className="flex flex-col lg:flex-row gap-8">
                        {/* Image */}
                        <div className="lg:w-72 flex-shrink-0">
                          <div className="relative">
                            <img
                              src={pkg.featured_image || "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&h=600&fit=crop"}
                              alt={pkg.name}
                              className="w-full h-56 lg:h-48 object-cover rounded-xl"
                            />
                            {pkg.is_featured && (
                              <span className="absolute top-4 left-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                                Featured
                              </span>
                            )}
                            {pkg.provider?.user?.is_verified && (
                              <div className="absolute top-4 right-4 bg-blue-500 text-white p-2 rounded-full shadow-lg">
                                <Shield className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-6">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <h3 className="text-2xl font-bold text-gray-800">{pkg.name}</h3>
                                {pkg.provider?.user?.is_verified && (
                                  <div className="flex items-center text-blue-500 bg-blue-50 px-3 py-1 rounded-full">
                                    <Shield className="h-4 w-4 mr-1" />
                                    <span className="text-sm font-medium">Verified</span>
                                  </div>
                                )}
                              </div>

                              <p className="text-gray-600 mb-3 font-medium">{getProviderName(pkg.provider)}</p>

                              <div className="flex items-center gap-6 mb-4">
                                <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full">
                                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                  <span className="ml-1 text-sm font-semibold">{parseFloat(pkg.rating || 0).toFixed(1)}</span>
                                  <span className="ml-1 text-sm text-gray-600">({pkg.reviews_count || 0} reviews)</span>
                                </div>
                                <div className="flex items-center text-gray-500">
                                  <MapPin className="h-4 w-4 mr-1" />
                                  <span className="text-sm">{pkg.city}, {pkg.state}</span>
                                </div>
                              </div>

                              <p className="text-gray-700 mb-6 leading-relaxed">{pkg.description}</p>

                              <div className="flex flex-wrap gap-3 mb-6">
                                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm bg-green-50 text-green-700 font-medium border border-green-200">
                                  {pkg.duration_days} Days
                                </span>
                                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm bg-green-50 text-green-700 font-medium border border-green-200">
                                  Max {pkg.max_capacity} People
                                </span>
                                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm bg-green-50 text-green-700 font-medium border border-green-200">
                                  Spots Left: {pkg.max_capacity - pkg.current_bookings}
                                </span>
                              </div>

                              <div className="flex items-center gap-8 text-sm text-gray-600">
                                <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg">
                                  <Calendar className="h-4 w-4 mr-2" />
                                  <span>{pkg.start_date} - {pkg.end_date}</span>
                                </div>
                                <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg">
                                  <Users className="h-4 w-4 mr-2" />
                                  <span>{pkg.current_bookings}/{pkg.max_capacity} booked</span>
                                </div>
                                <div className="">
                                    {showContactInfo[pkg.id] ? (
                                      <div className="flex flex-col space-y-2 animate-in fade-in slide-in-from-top-1 duration-300">
                                        {providerContactData[pkg.id]?.business_phone && (
                                          <div className="flex items-center justify-center text-green-700 font-bold text-base bg-green-50 py-2 rounded-lg">
                                            <Phone className="w-4 h-4 mr-2" />
                                            {providerContactData[pkg.id].business_phone}
                                          </div>
                                        )}
                                        {providerContactData[pkg.id]?.business_email && (
                                          <div className="text-xs text-gray-500 overflow-hidden text-ellipsis">
                                            {providerContactData[pkg.id].business_email}
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => handleViewContactClick(pkg)}
                                        disabled={loadingContact[pkg.id]}
                                        className="w-full flex items-center justify-center text-green-700 font-semibold hover:underline transition-all duration-200 py-2"
                                      >
                                        {loadingContact[pkg.id] ? (
                                          <span className="flex items-center">
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-700 mr-2"></div>
                                            Loading...
                                          </span>
                                        ) : (
                                          <>
                                            <Phone className="w-4 h-4 mr-2" />
                                            View Mobile Number
                                          </>
                                        )}
                                      </button>
                                    )}
                                  </div>
                              </div>
                               
                            </div>

                            {/* Price and CTA */}
                            <div className="lg:w-56 flex-shrink-0">
                              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 text-center border border-gray-200">
                                <div className="mb-4">
                                  <span className="text-3xl font-bold text-green-600">{formatPrice(pkg.final_price)}</span>
                                  {pkg.base_price && parseInt(pkg.base_price) > parseInt(pkg.final_price) && (
                                    <span className="text-sm text-gray-500 line-through ml-2">{formatPrice(pkg.base_price)}</span>
                                  )}
                                  <p className="text-sm text-gray-600 mt-1">per person</p>
                                  {pkg.base_price && getDiscountPercentage(pkg.base_price, pkg.final_price) > 0 && (
                                    <div className="mt-2">
                                      <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs font-semibold">
                                        {getDiscountPercentage(pkg.base_price, pkg.final_price)}% OFF
                                      </span>
                                    </div>
                                  )}
                                </div>

                                <div className="space-y-3">
                                  <button
                                    onClick={() => handleBookNowClick(pkg)}
                                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 font-semibold shadow-lg"
                                    disabled={pkg.current_bookings >= pkg.max_capacity}
                                  >
                                    {pkg.current_bookings >= pkg.max_capacity ? 'Fully Booked' : 'Book Now'}
                                  </button>
                                  <button
                                    onClick={() => handleViewDetails(pkg)}
                                    className="w-full border-2 border-green-500 text-green-600 py-3 px-6 rounded-xl hover:bg-green-50 transition-all duration-300 font-semibold"
                                  >
                                    View Details
                                  </button>

                                  {/* View Contact Info */}
                                 
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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
    </div>
  );
};

export default HajjPackageListing;