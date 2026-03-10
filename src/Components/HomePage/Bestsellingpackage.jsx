import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Star, Clock, MapPin, Users, ChevronLeft, ChevronRight, Heart, Share2, Calendar, Search, Phone } from 'lucide-react';
import apiClient from '../../services/apiClient';
import { Link, useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const UmrahPackages = ({ searchParams = {} }) => {
  const [selectedDuration, setSelectedDuration] = useState('all');
  const [selectedDestination, setSelectedDestination] = useState('international');
  const [currentPage, setCurrentPage] = useState(1);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  // Search-related states
  const [filteredBySearch, setFilteredBySearch] = useState(false);
  const [searchLocation, setSearchLocation] = useState('');
  const [searchDestination, setSearchDestination] = useState('');
  const [searchMonth, setSearchMonth] = useState('');

  // Enhanced modal states
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState({});

  // Cache and optimization refs
  const cacheRef = useRef(new Map());
  const abortControllerRef = useRef(null);
  const lastFetchParamsRef = useRef(null);

  const navigate = useNavigate();
  const packagesPerPage = 6;

  const durationFilters = [
    { value: 'all', label: 'All Durations' },
    { value: '3', label: '3-5 Days' },
    { value: '7', label: '6-7 Days' },
    { value: '10', label: '8-10 Days' },
    { value: '15', label: '11-15 Days' },
    { value: '20', label: '16+ Days' }
  ];

  // Update search filters when searchParams change
  useEffect(() => {
    if (searchParams && Object.keys(searchParams).length > 0) {
      console.log('SearchParams received in UmrahPackages:', searchParams);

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
      setCurrentPage(1);
    }
  }, [searchParams]);

  // Memoized user login status check
  const checkUserLoginStatus = useCallback(() => {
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
  }, []);

  // Initialize user status only once
  useEffect(() => {
    checkUserLoginStatus();
  }, [checkUserLoginStatus]);

  // Memoized transformation function
  const transformServiceToPackageData = useCallback((service) => {
    if (!service) return null;

    return {
      id: service.id,
      name: service.name,
      description: service.description,
      price: service.final_price || service.base_price,
      duration: service.duration_days,
      destination: service.destination || 'Mecca & Medina',
      departure_date: service.departure_date,
      group_size: service.group_size,
      featured_image: service.featured_image,
    };
  }, []);

  // Enhanced Book Now click handler
  const handleBookNowClick = useCallback((service) => {
    setSelectedService(service);

    if (isLoggedIn) {
      setShowBookingModal(true);
    } else {
      setShowLoginModal(true);
    }
  }, [isLoggedIn]);

  // Booking success handler
  const handleBookingSuccess = useCallback(() => {
    console.log('Booking request created successfully');
    setShowBookingModal(false);
    setSelectedService(null);
  }, []);

  // Login success handler
  const handleLoginSuccess = useCallback(() => {
    console.log('Login successful, checking user status and showing booking modal');
    setShowLoginModal(false);
    checkUserLoginStatus();

    if (selectedService) {
      setShowBookingModal(true);
    }
  }, [selectedService, checkUserLoginStatus]);

  // Login redirect handler
  const handleLoginRedirect = useCallback((path = '/login') => {
    setShowLoginModal(false);
    navigate(path);
  }, [navigate]);

  const handleViewContactClick = useCallback((service) => {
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
        package: service.id,
        lead_type: 'package',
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
  }, [isLoggedIn]);

  // Generate cache key for requests
  const generateCacheKey = useCallback((page, duration) => {
    return `packages_${page}_${duration}_${packagesPerPage}_${searchLocation}_${searchDestination}_${searchMonth}`;
  }, [packagesPerPage, searchLocation, searchDestination, searchMonth]);

  // Build query parameters with memoization
  const buildQueryParams = useMemo(() => {
    const params = new URLSearchParams({
      page: currentPage,
      page_size: packagesPerPage,
      ordering: '-created_at'
    });

    if (selectedDuration !== 'all') {
      const duration = parseInt(selectedDuration);
      if (duration === 3) {
        params.append('duration_days__lte', '5');
        params.append('duration_days__gte', '1');
      } else if (duration === 7) {
        params.append('duration_days__lte', '7');
        params.append('duration_days__gte', '6');
      } else if (duration === 10) {
        params.append('duration_days__lte', '10');
        params.append('duration_days__gte', '8');
      } else if (duration === 15) {
        params.append('duration_days__lte', '15');
        params.append('duration_days__gte', '11');
      } else if (duration === 20) {
        params.append('duration_days__gte', '16');
      }
    }

    if (searchLocation) {
      params.append('departure_location', searchLocation);
    }

    if (searchDestination) {
      if (searchDestination.toLowerCase().includes('jeddah') || searchDestination.toLowerCase().includes('makkah')) {
        params.append('destination', 'makkah');
      } else if (searchDestination.toLowerCase().includes('madinah')) {
        params.append('destination', 'madinah');
      } else {
        params.append('destination', searchDestination);
      }
    }

    if (searchMonth) {
      const monthDate = new Date(searchMonth);
      const startDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const endDate = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

      params.append('departure_date__gte', startDate.toISOString().split('T')[0]);
      params.append('departure_date__lte', endDate.toISOString().split('T')[0]);
    }

    return params.toString();
  }, [currentPage, selectedDuration, packagesPerPage, searchLocation, searchDestination, searchMonth]);

  // Clear search filters
  const clearSearchFilters = useCallback(() => {
    setSearchLocation('');
    setSearchDestination('');
    setSearchMonth('');
    setFilteredBySearch(false);
    setSelectedDuration('all');
    setSelectedDestination('international');
    setCurrentPage(1);
    cacheRef.current.clear();
  }, []);

  // Optimized fetch function with caching and request cancellation
  const fetchPackages = useCallback(async (forceRefresh = false) => {
    const cacheKey = generateCacheKey(currentPage, selectedDuration);
    const currentFetchParams = buildQueryParams;

    if (lastFetchParamsRef.current === currentFetchParams && !forceRefresh) {
      return;
    }

    if (!forceRefresh && cacheRef.current.has(cacheKey)) {
      const cachedData = cacheRef.current.get(cacheKey);
      setPackages(cachedData.packages);
      setTotalCount(cachedData.totalCount);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      lastFetchParamsRef.current = currentFetchParams;

      console.log('API request params:', buildQueryParams);

      const response = await apiClient.get(
        `packages-pack/package/packages/?${buildQueryParams}`,
        {
          signal: abortControllerRef.current.signal,
          timeout: 10000,
        }
      );

      let packagesData = [];
      let totalCountData = 0;

      if (response.data && response.data.results) {
        packagesData = response.data.results;
        totalCountData = response.data.count || response.data.results.length;
      } else if (response.data && Array.isArray(response.data)) {
        packagesData = response.data;
        totalCountData = response.data.length;
      }

      cacheRef.current.set(cacheKey, {
        packages: packagesData,
        totalCount: totalCountData,
        timestamp: Date.now()
      });

      if (cacheRef.current.size > 10) {
        const firstKey = cacheRef.current.keys().next().value;
        cacheRef.current.delete(firstKey);
      }

      setPackages(packagesData);
      setTotalCount(totalCountData);

    } catch (err) {
      if (err.name !== 'AbortError' && err.name !== 'CanceledError') {
        console.error('Error fetching packages:', err);
        setError('Failed to load packages. Please try again later.');
        setPackages([]);
        setTotalCount(0);
      }
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedDuration, buildQueryParams, generateCacheKey]);

  // Debounced fetch effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchPackages();
    }, 300);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [fetchPackages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Memoized utility functions
  const formatPrice = useCallback((price) => {
    if (!price || isNaN(parseFloat(price))) return 'Price on request';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(parseFloat(price));
  }, []);

  const calculateSavings = useCallback((basePrice, finalPrice) => {
    if (!basePrice || !finalPrice || parseFloat(basePrice) <= parseFloat(finalPrice)) return 0;
    return Math.round(((parseFloat(basePrice) - parseFloat(finalPrice)) / parseFloat(basePrice)) * 100);
  }, []);

  const getDurationDisplay = useCallback((days) => {
    if (!days || isNaN(parseInt(days))) return 'Duration varies';
    const numDays = parseInt(days);
    if (numDays === 1) return '1 day';
    return `${numDays} days`;
  }, []);

  const getPackageCategory = useCallback((price, isFeatured) => {
    if (isFeatured) return 'Featured';
    if (!price || isNaN(parseFloat(price))) return 'Standard';
    const numPrice = parseFloat(price);
    if (numPrice >= 200000) return 'Luxury';
    if (numPrice >= 100000) return 'Premium';
    if (numPrice >= 50000) return 'Standard';
    return 'Economy';
  }, []);

  const getAvailabilityStatus = useCallback((pkg) => {
    if (!pkg.is_available) return 'Sold Out';
    const availabilityPercentage = pkg.availability_percentage || 100;
    if (availabilityPercentage > 70) return 'Available';
    if (availabilityPercentage > 30) return 'Limited';
    if (availabilityPercentage > 0) return 'Few Left';
    return 'Sold Out';
  }, []);

  const formatDate = useCallback((dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch (e) {
      console.error('Error formatting date:', e);
      return '';
    }
  }, []);

  // Optimized filter handlers with immediate state update
  const handleDurationFilter = useCallback((duration) => {
    setSelectedDuration(duration);
    setCurrentPage(1);
    cacheRef.current.clear();
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedDuration('all');
    setSelectedDestination('international');
    setCurrentPage(1);
    cacheRef.current.clear();
  }, []);

  const totalPages = Math.ceil(totalCount / packagesPerPage);

  // Loading state
  if (loading && packages.length === 0) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading packages...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4 text-4xl">⚠️</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => fetchPackages(true)}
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
              Umrah & Hajj Packages
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Choose from our carefully curated spiritual journey packages to the Holy Land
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

          {/* Filter Controls */}
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2 justify-center">
              {durationFilters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => handleDurationFilter(filter.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${selectedDuration === filter.value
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

      {/* Results Summary with loading indicator */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row justify-between items-center">
          <p className="text-gray-600 mb-4 sm:mb-0">
            Showing {((currentPage - 1) * packagesPerPage) + 1}-{Math.min(currentPage * packagesPerPage, totalCount)} of {totalCount} packages
            {loading && <span className="ml-2 text-teal-600">• Updating...</span>}
            {filteredBySearch && (
              <span className="text-teal-600 font-medium"> (filtered by search)</span>
            )}
          </p>
        </div>
      </div>

      {/* Package Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => {
            const category = getPackageCategory(pkg.final_price, pkg.is_featured);
            const availabilityStatus = getAvailabilityStatus(pkg);
            const finalPrice = pkg.final_price;
            const savings = calculateSavings(pkg.base_price, pkg.final_price);

            return (
              <div key={pkg.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                {/* Image Section */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={pkg.featured_image || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&h=400&fit=crop'}
                    alt={pkg.name || 'Package Image'}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 flex space-x-2">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${category === 'Featured' ? 'bg-yellow-100 text-yellow-800' :
                      category === 'Luxury' ? 'bg-purple-100 text-purple-800' :
                        category === 'Premium' ? 'bg-blue-100 text-blue-800' :
                          category === 'Standard' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                      }`}>
                      {category}
                    </span>

                    {savings > 0 && (
                      <span className="bg-red-100 text-red-800 px-2 py-1 text-xs font-semibold rounded-full">
                        {savings}% OFF
                      </span>
                    )}

                    {filteredBySearch && (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-500 text-white">
                        Match
                      </span>
                    )}
                  </div>
                  <div className="absolute top-3 right-3">
                    <button className="p-2 bg-white bg-opacity-80 rounded-full hover:bg-opacity-100 transition-all duration-200">
                      <Heart className="h-4 w-4 text-gray-600 hover:text-red-500" />
                    </button>
                  </div>
                  <div className="absolute bottom-3 right-3">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${availabilityStatus === 'Available' ? 'bg-green-100 text-green-800' :
                      availabilityStatus === 'Limited' ? 'bg-yellow-100 text-yellow-800' :
                        availabilityStatus === 'Few Left' ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                      }`}>
                      {availabilityStatus}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {pkg.name || 'Umrah Package'}
                    </h3>
                    <div className="flex items-center ml-2">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm text-gray-600 ml-1">
                        {pkg.rating || '4.5'}
                      </span>
                    </div>
                  </div>

                  {/* Package Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-gray-600">
                      <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="text-sm">{getDurationDisplay(pkg.duration_days)}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="text-sm line-clamp-1">
                        {pkg.destination || 'Mecca & Medina'}
                      </span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Users className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="text-sm">
                        Group Size: {pkg.group_size || 'Varies'}
                      </span>
                    </div>
                    {pkg.departure_date && (
                      <div className="flex items-center text-gray-600">
                        <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span className="text-sm">
                          Departure: {formatDate(pkg.departure_date)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {pkg.description && (
                    <div className="mb-4">
                      <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                        {pkg.description}
                      </p>

                      {/* View Contact Link - Refined UI */}
                      {showContactInfo[pkg.id] ? (
                        <div className="flex items-center text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg animate-in fade-in slide-in-from-top-1 duration-300">
                          <Phone className="w-4 h-4 mr-2" />
                          <span>{pkg.provider?.user?.phone || 'N/A'}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleViewContactClick(pkg)}
                          className="flex items-center text-emerald-700 font-semibold hover:underline transition-all duration-200"
                        >
                          <Phone className="w-4 h-4 mr-1" />
                          <span className="text-sm">View Mobile Number</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Price Section */}
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        {pkg.base_price && savings > 0 && (
                          <span className="text-sm text-gray-500 line-through">
                            {formatPrice(pkg.base_price)}
                          </span>
                        )}
                        <div className="text-lg font-bold text-teal-600">
                          {formatPrice(finalPrice)}
                        </div>
                        <span className="text-xs text-gray-500">per person</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col space-y-2">
                      <div className="flex space-x-2">
                        <Link
                          to={`/package-details/${pkg.id}`}
                          className="flex-1 px-4 py-2 border border-teal-600 text-teal-600 text-center rounded-lg hover:bg-teal-50 transition-colors text-sm font-medium"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => handleBookNowClick(pkg)}
                          disabled={!pkg.is_available}
                          className={`flex-1 px-4 py-2 text-center rounded-lg text-sm font-medium transition-colors ${pkg.is_available
                            ? 'bg-teal-600 text-white hover:bg-teal-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                        >
                          {pkg.is_available ? 'Book Now' : 'Sold Out'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {packages.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🕌</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No packages found</h3>
            <p className="text-gray-600 mb-4">
              {filteredBySearch
                ? 'No packages match your search criteria. Try adjusting your filters.'
                : 'Try adjusting your filters to see more packages'
              }
            </p>
            <button
              onClick={filteredBySearch ? clearSearchFilters : handleClearFilters}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
            >
              {filteredBySearch ? 'Clear Search Filters' : 'Clear Filters'}
            </button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-12">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 text-gray-500 hover:text-gray-700 disabled:text-gray-300 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 text-sm rounded ${currentPage === pageNum
                      ? 'bg-teal-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                      }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 text-gray-500 hover:text-gray-700 disabled:text-gray-300 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Modals */}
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
        onLoginSuccess={handleLoginSuccess}
        onLoginRedirect={handleLoginRedirect}
      />
    </div>
  );
};

export default UmrahPackages;