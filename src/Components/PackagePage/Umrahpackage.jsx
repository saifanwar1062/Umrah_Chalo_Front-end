import React, { useState, useEffect } from 'react';
import { Star, MapPin, Phone, MessageCircle, Shield, Calendar, Users, Plane, Hotel, Award, Filter, Search, ChevronDown, Loader, AlertCircle } from 'lucide-react';
import axios from 'axios';
import apiClient from '../../services/apiClient';
import { useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';
import ServiceProviderCard from '../../services/NearbyProviders';
import { revealProviderContact } from '../../services/growthPlanService';

const UmrahPackageListing = () => {
  const [selectedLocation, setSelectedLocation] = useState('Delhi');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [selectedDuration, setSelectedDuration] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
    current_page: 1,
    total_pages: 1
  });

  // Login/Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState({});
  const [providerContactData, setProviderContactData] = useState({});
  const [loadingContact, setLoadingContact] = useState({});

  const navigate = useNavigate();

  const locations = ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata'];
  const priceRanges = [
    { value: 'all', label: 'All Prices' },
    { value: '50000-75000', label: '₹50K-75K' },
    { value: '75000-100000', label: '₹75K-1L' },
    { value: '100000-150000', label: '₹1L-1.5L' },
    { value: '150000+', label: '₹1.5L+' }
  ];

  // Helper function to transform service to package data (same as Hajj)
  const transformServiceToPackageData = (service) => {
    if (!service) return null;

    return {
      id: service.id,
      name: service.name,
      description: service.description,
      final_price: service.final_price || service.base_price,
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

  // Premium agents data (keeping this as dummy data since it's not part of your API)
  const premiumAgents = {
    Delhi: [
      {
        id: 1,
        name: "Ahmed Travel Solutions",
        rating: 4.9,
        experience: "15 Years",
        packages: 62,
        image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face",
        specialization: "Luxury Umrah",
        verified: true,
        phone: "+91 98765 43210"
      },
      {
        id: 2,
        name: "Makkah Express Services",
        rating: 4.8,
        experience: "12 Years",
        packages: 48,
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face",
        specialization: "Group Umrah",
        verified: true,
        phone: "+91 98765 43211"
      },
      {
        id: 3,
        name: "Holy Journey Travels",
        rating: 4.7,
        experience: "10 Years",
        packages: 39,
        image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80&h=80&fit=crop&crop=face",
        specialization: "Budget Umrah",
        verified: true,
        phone: "+91 98765 43212"
      }
    ],
    Mumbai: [
      {
        id: 4,
        name: "Mumbai Umrah Services",
        rating: 4.8,
        experience: "18 Years",
        packages: 71,
        image: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=80&h=80&fit=crop&crop=face",
        specialization: "Premium Umrah",
        verified: true,
        phone: "+91 98765 43213"
      },
      {
        id: 5,
        name: "Pilgrimage Plus",
        rating: 4.6,
        experience: "14 Years",
        packages: 54,
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&h=80&fit=crop&crop=face",
        specialization: "Family Umrah",
        verified: true,
        phone: "+91 98765 43214"
      }
    ],
    Bangalore: [
      {
        id: 6,
        name: "South India Umrah Tours",
        rating: 4.9,
        experience: "20 Years",
        packages: 83,
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face",
        specialization: "Luxury Umrah",
        verified: true,
        phone: "+91 98765 43215"
      }
    ],
    Hyderabad: [
      {
        id: 7,
        name: "Deccan Pilgrimage",
        rating: 4.7,
        experience: "16 Years",
        packages: 57,
        image: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=80&h=80&fit=crop&crop=face",
        specialization: "Group Umrah",
        verified: true,
        phone: "+91 98765 43216"
      }
    ],
    Chennai: [
      {
        id: 8,
        name: "Tamil Nadu Umrah Services",
        rating: 4.8,
        experience: "13 Years",
        packages: 45,
        image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face",
        specialization: "Ramadan Umrah",
        verified: true,
        phone: "+91 98765 43217"
      }
    ],
    Kolkata: [
      {
        id: 9,
        name: "Bengal Umrah Tours",
        rating: 4.6,
        experience: "11 Years",
        packages: 34,
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face",
        specialization: "Quick Umrah",
        verified: true,
        phone: "+91 98765 43218"
      }
    ]
  };

  // Fetch packages from API
  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.append('package_type', 'umrah');

      // Add search parameter
      if (searchTerm) {
        params.append('search', searchTerm);
      }

      // Add location filter (assuming city field)
      if (selectedLocation !== 'all') {
        params.append('city', selectedLocation);
      }

      // Add price range filter
      if (selectedPriceRange !== 'all') {
        if (selectedPriceRange.includes('-')) {
          const [min, max] = selectedPriceRange.split('-');
          params.append('base_price__gte', min);
          if (max !== '+') {
            params.append('base_price__lte', max);
          }
        } else if (selectedPriceRange.includes('+')) {
          const min = selectedPriceRange.replace('+', '');
          params.append('base_price__gte', min);
        }
      }

      // Add duration filter
      if (selectedDuration !== 'all') {
        params.append('duration_days', selectedDuration);
      }

      // Add status filter to only show published packages
      params.append('status', 'published');
      params.append('is_active', 'true');

      // Add ordering
      params.append('ordering', '-created_at');

      const response = await apiClient.get(`packages-pack/package/packages/?${params.toString()}`);

      if (response.data) {
        setPackages(response.data.results || response.data);

        // Handle pagination if present
        if (response.data.count !== undefined) {
          setPagination({
            count: response.data.count,
            next: response.data.next,
            previous: response.data.previous,
            current_page: response.data.current_page || 1,
            total_pages: response.data.total_pages || 1
          });
        }
      }
    } catch (err) {
      console.error('Error fetching packages:', err);
      setError('Failed to load packages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (pkg) => {
    navigate(`/package-details/${pkg.id}`);
  };

  // Fetch packages on component mount and when filters change
  useEffect(() => {
    fetchPackages();
  }, [selectedLocation, selectedPriceRange, selectedDuration, searchTerm]);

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

  // Helper function to get package image
  const getPackageImage = (pkg) => {
    if (pkg.featured_image) {
      return pkg.featured_image;
    }
    if (pkg.images && pkg.images.length > 0) {
      return pkg.images[0].image || pkg.images[0].url;
    }
    return "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=400&h=300&fit=crop";
  };

  // Helper function to get package features
  const getPackageFeatures = (pkg) => {
    const features = [];

    if (pkg.inclusions && pkg.inclusions.length > 0) {
      features.push(...pkg.inclusions.slice(0, 4).map(inc => inc.name || inc.title || inc));
    }

    if (pkg.package_services && pkg.package_services.length > 0) {
      features.push(...pkg.package_services.slice(0, 4).map(service => service.name || service.title || service));
    }

    // If no features from API, add some default ones
    if (features.length === 0) {
      features.push("Accommodation", "Transportation", "Visa Support", "Guided Tours");
    }

    return features.slice(0, 4);
  };

  // Helper function to get package badge
  const getPackageBadge = (pkg) => {
    if (pkg.is_featured) return "Featured";
    if (pkg.package_type) return pkg.package_type;
    if (pkg.final_price && pkg.base_price && pkg.final_price < pkg.base_price) return "Special Offer";
    return null;
  };

  // Helper function to calculate discount percentage
  const getDiscountPercentage = (basePrice, finalPrice) => {
    if (!basePrice || !finalPrice) return 0;
    const base = parseFloat(basePrice);
    const final = parseFloat(finalPrice);
    return Math.round(((base - final) / base) * 100);
  };

  const currentAgents = premiumAgents[selectedLocation] || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Umrah packages...</p>
        </div>
      </div>
    );
  }

  if (error && packages.length === 0) {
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
              Find Your Perfect <span className="text-green-500">Umrah</span> Package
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
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 appearance-none bg-white/80"
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                  >
                    <option value="all">All Cities</option>
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-4 h-5 w-5 text-gray-400" />
                </div>

                <select
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white/80"
                  value={selectedPriceRange}
                  onChange={(e) => setSelectedPriceRange(e.target.value)}
                >
                  {priceRanges.map(range => (
                    <option key={range.value} value={range.value}>{range.label}</option>
                  ))}
                </select>

                <button
                  onClick={fetchPackages}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-4 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  Explore →
                </button>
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
            <div className="m-2">
              <ServiceProviderCard />
            </div>
          </div>

          {/* Package Listings */}
          <div className="lg:col-span-3 mt-8">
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

            {packages.length === 0 ? (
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
                {packages.map(pkg => (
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
                              src={getPackageImage(pkg)}
                              alt={pkg.name}
                              className="w-full h-56 lg:h-48 object-cover rounded-xl"
                            />
                            {getPackageBadge(pkg) && (
                              <span className="absolute top-4 left-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                                {getPackageBadge(pkg)}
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

                              <p className="text-gray-700 mb-6 leading-relaxed">
                                {pkg.description || 'Complete Umrah experience with professional guidance and comfortable accommodation.'}
                              </p>

                              <div className="flex items-center gap-8 text-sm text-gray-600">
                                <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg">
                                  <Calendar className="h-4 w-4 mr-2" />
                                  <span>{pkg.duration_days} Days</span>
                                </div>
                                <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg">
                                  <Users className="h-4 w-4 mr-2" />
                                  <span>{pkg.current_bookings || 0}/{pkg.max_capacity} booked</span>
                                </div>
                                {pkg.views_count > 0 && (
                                  <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg">
                                    <span>{pkg.views_count} views</span>
                                  </div>
                                )}
                                {/* View Contact Info */}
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
                                  <span className="text-3xl font-bold text-green-600">
                                    {formatPrice(pkg.final_price || pkg.base_price)}
                                  </span>
                                  {pkg.base_price && parseInt(pkg.base_price) > parseInt(pkg.final_price || pkg.base_price) && (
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

                                {pkg.availability_percentage !== undefined && (
                                  <div className="mb-4">
                                    <div className="bg-gray-200 rounded-full h-2 mb-2">
                                      <div
                                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                                        style={{ width: `${pkg.availability_percentage}%` }}
                                      ></div>
                                    </div>
                                    <p className="text-xs text-gray-500">{pkg.availability_percentage}% available</p>
                                  </div>
                                )}

                                <div className="space-y-3">
                                  <button
                                    onClick={() => handleBookNowClick(pkg)}
                                    className={`w-full py-3 px-6 rounded-xl transition-all duration-300 font-semibold shadow-lg ${pkg.is_available !== false && (pkg.current_bookings < pkg.max_capacity || !pkg.max_capacity)
                                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600'
                                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                      }`}
                                    disabled={pkg.is_available === false || (pkg.max_capacity && pkg.current_bookings >= pkg.max_capacity)}
                                  >
                                    {pkg.is_available === false || (pkg.max_capacity && pkg.current_bookings >= pkg.max_capacity) ? 'Fully Booked' : 'Book Now'}
                                  </button>
                                  <button
                                    onClick={() => handleViewDetails(pkg)}
                                    className="w-full border-2 border-green-500 text-green-600 py-3 px-6 rounded-xl hover:bg-green-50 transition-all duration-300 font-semibold"
                                  >
                                    View Details
                                  </button>

                                  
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

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="flex justify-center mt-8">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-white/20">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => {/* Implement previous page */ }}
                  disabled={!pagination.previous}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Previous
                </button>
                <span className="text-gray-600">
                  Page {pagination.current_page} of {pagination.total_pages}
                </span>
                <button
                  onClick={() => {/* Implement next page */ }}
                  disabled={!pagination.next}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Trust Indicators */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
          <div className="text-center bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">100% Secure</h3>
            <p className="text-sm text-gray-600">Your booking is protected with bank-level security</p>
          </div>

          <div className="text-center bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">Verified Agents</h3>
            <p className="text-sm text-gray-600">All service providers are thoroughly vetted</p>
          </div>

          <div className="text-center bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">50,000+ Pilgrims</h3>
            <p className="text-sm text-gray-600">Trusted by pilgrims across India</p>
          </div>

          <div className="text-center bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="h-8 w-8 text-orange-600" />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">24/7 Support</h3>
            <p className="text-sm text-gray-600">Round-the-clock assistance during your journey</p>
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

export default UmrahPackageListing;