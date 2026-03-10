import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const ExplorePackagesPage = () => {
  const [activeTab, setActiveTab] = useState('umrah');
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState({});

  const navigate = useNavigate();

  // Hero slider data
  const heroSlides = [
    {
      image: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1974&q=80',
      title: 'Premium Umrah Packages',
      description: 'Experience spiritual journey with our exclusive Umrah packages',
      type: 'umrah',
      cta: 'View Umrah Packages'
    },
    {
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      title: 'Luxury Hajj Packages 2024',
      description: 'Complete your Hajj with comfort and ease',
      type: 'hajj',
      cta: 'View Hajj Packages'
    }
  ];

  // Check user login status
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

  // Fetch packages from API
  const fetchPackages = async (packageType = null) => {
    setLoading(true);
    setError(null);

    try {
      // Build URL parameters based on your backend API structure
      const params = new URLSearchParams();

      if (packageType) {
        params.append('package_type', packageType);
      }

      // Add other filters as needed
      params.append('status', 'published');
      params.append('is_active', 'true');
      params.append('ordering', '-created_at');
      params.append('page_size', '10'); // Adjust as needed

      // Replace with your actual API endpoint
      const response = await apiClient.get(`packages-pack/package/packages/?${params.toString()}`);

      setPackages(response.data.results || []);
    } catch (err) {
      console.error('Error fetching packages:', err);
      setError('Failed to load packages. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Transform service data to package data format for modals
  const transformServiceToPackageData = (service) => {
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
      // Add any other fields that your modal expects
    };
  };

  // Enhanced Book Now click handler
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
    // You can add additional success handling here like showing a toast notification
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
  };

  // Fetch packages when component mounts or tab changes
  useEffect(() => {
    fetchPackages(activeTab);
  }, [activeTab]);

  // Check login status on component mount
  useEffect(() => {
    checkUserLoginStatus();
  }, []);

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero Slider */}
      <HeroSlider slides={heroSlides} />

      {/* Package Type Selector */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex justify-center">
          <div className="inline-flex rounded-md shadow-sm">
            <button
              onClick={() => handleTabChange('umrah')}
              className={`px-8 py-3 text-lg font-medium rounded-l-lg transition-colors ${activeTab === 'umrah'
                ? 'bg-green-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
            >
              Umrah Packages
            </button>
            <button
              onClick={() => handleTabChange('hajj')}
              className={`px-8 py-3 text-lg font-medium rounded-r-lg transition-colors ${activeTab === 'hajj'
                ? 'bg-green-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
            >
              Hajj Packages
            </button>
          </div>
        </div>
      </div>

      {/* Packages Section */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-extrabold text-gray-900">
              {activeTab === 'umrah' ? 'Umrah Packages' : 'Hajj Packages'}
            </h2>
            <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
              {activeTab === 'umrah'
                ? 'Choose from our carefully curated Umrah packages designed for spiritual fulfillment and comfort'
                : 'Complete your fifth pillar of Islam with our comprehensive Hajj packages'
              }
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              <span className="ml-3 text-gray-600">Loading packages...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
              <div className="text-red-600 font-medium">Error</div>
              <div className="text-red-500 mt-2">{error}</div>
              <button
                onClick={() => fetchPackages(activeTab)}
                className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {/* No Packages */}
          {!loading && !error && packages.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg">No {activeTab} packages available at the moment.</div>
              <p className="text-gray-400 mt-2">Please check back later or contact us for more information.</p>
            </div>
          )}

          {/* Packages List */}
          {!loading && !error && packages.length > 0 && (
            <div className="space-y-6">
              {packages.map((pkg) => (
                <PackageCard
                  key={`${activeTab}-${pkg.id}`}
                  pkg={pkg}
                  onBookNow={handleBookNowClick}
                  onViewContact={handleViewContactClick}
                  showContact={showContactInfo[pkg.id]}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modals */}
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

// Hero Slider Component
const HeroSlider = ({ slides }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div className="relative h-64 md:h-80 overflow-hidden rounded-b-xl shadow-lg">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
        >
          <div className={`absolute inset-0 ${slide.type === 'umrah' ? 'bg-blue-900/40' : 'bg-amber-900/40'
            }`}></div>
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-2 ${slide.type === 'umrah' ? 'bg-blue-600' : 'bg-amber-600'
              }`}>
              {slide.type === 'umrah' ? 'Umrah' : 'Hajj'}
            </span>
            <h2 className="text-2xl md:text-4xl font-bold mb-2">{slide.title}</h2>
            <p className="text-base md:text-lg max-w-2xl">{slide.description}</p>
            <button className="mt-3 bg-white hover:bg-gray-100 text-gray-800 px-5 py-2 rounded-lg font-medium transition-colors">
              {slide.cta}
            </button>
          </div>
        </div>
      ))}

      {/* Navigation Dots */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors ${index === currentSlide ? 'bg-white' : 'bg-white/50'
              }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

// Package Card Component
const PackageCard = ({ pkg, onBookNow, onViewContact, showContact }) => {
  const formatPrice = (price) => {
    if (!price) return 'Price not available';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not available';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getAvailabilityColor = (percentage) => {
    if (!percentage) return 'text-gray-600 bg-gray-100';
    if (percentage > 50) return 'text-green-600 bg-green-100';
    if (percentage > 20) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const calculateAvailabilityPercentage = (pkg) => {
    if (!pkg.max_capacity || !pkg.current_bookings) return 0;
    return ((pkg.max_capacity - pkg.current_bookings) / pkg.max_capacity) * 100;
  };

  const availabilityPercentage = pkg.availability_percentage || calculateAvailabilityPercentage(pkg);
  const spotsLeft = pkg.max_capacity && pkg.current_bookings
    ? pkg.max_capacity - pkg.current_bookings
    : 'N/A';

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all hover:shadow-xl">
      <div className="md:flex">
        {/* Image Section */}
        <div className="md:w-1/3 relative">
          <img
            src={pkg.featured_image || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3'}
            alt={pkg.name || 'Package'}
            className="w-full h-48 md:h-56 object-cover"
          />
          {pkg.is_featured && (
            <div className="absolute top-4 right-4 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-bold">
              FEATURED
            </div>
          )}
          {pkg.discounted_price && (
            <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
              SALE
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-6 md:w-2/3">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{pkg.name || 'Package Name'}</h3>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                <span className="inline-flex items-center bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full font-semibold">
                  {pkg.duration_days || 0} Days
                </span>
                <span>{pkg.city || 'City'}, {pkg.state || 'State'}</span>
                {pkg.provider && (
                  <span>by {pkg.provider.business_name}</span>
                )}
              </div>

              {/* Rating and Stats */}
              <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                {pkg.rating > 0 && (
                  <div className="flex items-center">
                    <span className="text-yellow-400 mr-1">★</span>
                    <span>{pkg.rating}</span>
                    <span className="ml-1">({pkg.reviews_count || 0} reviews)</span>
                  </div>
                )}
                <span>{pkg.views_count || 0} views</span>
              </div>

              {/* Dates */}
              {(pkg.start_date || pkg.booking_deadline) && (
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                  {pkg.start_date && <span>Starts: {formatDate(pkg.start_date)}</span>}
                  {pkg.start_date && pkg.booking_deadline && <span>•</span>}
                  {pkg.booking_deadline && <span>Deadline: {formatDate(pkg.booking_deadline)}</span>}
                </div>
              )}

              {/* Availability */}
              <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getAvailabilityColor(availabilityPercentage)}`}>
                {availabilityPercentage.toFixed(0)}% Available ({spotsLeft} spots left)
              </div>
            </div>

            {/* Pricing */}
            <div className="text-right ml-4">
              <div className="text-2xl font-bold text-gray-900">
                {formatPrice(pkg.final_price || pkg.base_price)}
              </div>
              {pkg.discounted_price && pkg.base_price && (
                <div className="text-sm text-gray-500 line-through">
                  {formatPrice(pkg.base_price)}
                </div>
              )}
              <span className="text-sm text-gray-500">per person</span>
            </div>
          </div>

          {/* Description */}
          <div className="mb-4">
            <p className="text-gray-600 text-sm line-clamp-2 mb-2">{pkg.description || 'No description available'}</p>

            {/* View Contact Link - Refined UI */}
            {showContact ? (
              <div className="flex items-center text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg animate-in fade-in slide-in-from-top-1 duration-300">
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>{pkg.provider?.user?.phone || 'N/A'}</span>
              </div>
            ) : (
              <button
                onClick={() => onViewContact(pkg)}
                className="flex items-center text-emerald-700 font-semibold hover:underline transition-all duration-200"
              >
                <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span className="text-sm">View Mobile Number</span>
              </button>
            )}
          </div>

          {/* Features/Inclusions */}
          {pkg.inclusions && pkg.inclusions.length > 0 && (
            <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-2">
              {pkg.inclusions.slice(0, 6).map((inclusion, index) => (
                <div key={inclusion.id || index} className="flex items-start">
                  <svg className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700 text-sm">{inclusion.title}</span>
                </div>
              ))}
              {pkg.inclusions.length > 6 && (
                <div className="text-sm text-gray-500">
                  +{pkg.inclusions.length - 6} more inclusions
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                onClick={() => onBookNow(pkg)}
                disabled={!pkg.is_available}
                className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex-1"
              >
                {pkg.is_available !== false ? 'Book Now' : 'Sold Out'}
              </button>
              <Link
                to={`/package-details/${pkg.id}`}
                className="px-5 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-medium transition-colors flex-1 text-center"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorePackagesPage;