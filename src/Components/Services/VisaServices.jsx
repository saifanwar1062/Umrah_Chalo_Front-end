import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle,
  Phone,
  Mail,
  MapPin,
  Star,
  Calendar,
  DollarSign,
  Users,
  Shield,
  Globe,
  Award,
  Send,
  User,
  Plane,
  Loader2,
  AlertCircle,
  Building,
  Eye,
  Bookmark,
  TrendingUp,
  Crown,
  CheckCircle2,
  X
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const VisaServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [countries, setCountries] = useState(['all']);

  // Login/Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState({});

  const navigate = useNavigate();

  const handleViewDetails = (service) => {
    navigate(`/services-details/${service.id}`);
  };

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
      city: service.country,
      state: service.country,
      provider: {
        business_name: 'Visa Service Provider',
        user: {
          first_name: 'Visa',
          last_name: 'Service'
        }
      },
      featured_image: service.featured_image_url,
      is_featured: service.is_featured,
      rating: service.average_rating || 4.5,
      reviews_count: service.total_reviews || 0,
      service_type: 'visa'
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

  // Fetch visa services from API
  useEffect(() => {
    const fetchVisaServices = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await apiClient.get('services-pack/services/?service_type=visa');
        const visaServices = response.data.results || [];

        setServices(visaServices);

        // Extract unique countries for filter
        const uniqueCountries = ['all', ...new Set(visaServices.map(service => service.country))];
        setCountries(uniqueCountries);

      } catch (err) {
        console.error('Error fetching visa services:', err);
        setError('Failed to load visa services. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchVisaServices();
  }, []);

  // Filter services based on selected country
  const filteredServices = services.filter(service => {
    return selectedCountry === 'all' || service.country === selectedCountry;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading visa services...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Unable to Load Services</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <FileText className="w-8 h-8" />
              </div>
              <h1 className="text-4xl font-bold">Visa Services</h1>
            </div>
            <p className="text-xl text-emerald-100 max-w-3xl mx-auto">
              Complete visa assistance for your spiritual journey and travel needs.
              Trusted by thousands of pilgrims worldwide.
            </p>
            <div className="flex items-center justify-center mt-6 space-x-8">
              <div className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                <span>Government Approved</span>
              </div>
              <div className="flex items-center">
                <Award className="w-5 h-5 mr-2" />
                <span>High Success Rate</span>
              </div>
              <div className="flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                <span>Fast Processing</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-3">
          <h2 className="text-2xl font-bold text-gray-800">Find Your Visa Service</h2>
        </div>

        {/* Service Cards */}
        {filteredServices.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Visa Services Found</h3>
            <p className="text-gray-500">Try adjusting your filters to see more results.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="w-full max-w-7xl mx-auto bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
              >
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
                          <Plane className="w-14 h-14 text-emerald-600 mx-auto mb-2" />
                          <span className="text-emerald-700 font-semibold">
                            Visa Service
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
                        <h3 className="text-2xl font-bold text-gray-800">{service.title}</h3>
                        <div className="flex flex-wrap gap-2 mt-2 lg:mt-0">
                          {service.is_featured && (
                            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                              <Crown className="w-3 h-3 mr-1" /> Featured
                            </span>
                          )}
                          {service.is_popular && (
                            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                              <TrendingUp className="w-3 h-3 mr-1" /> Popular
                            </span>
                          )}
                          {service.is_premium && (
                            <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                              <Bookmark className="w-3 h-3 mr-1" /> Premium
                            </span>
                          )}
                          {service.is_available_today && (
                            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                              <CheckCircle2 className="w-3 h-3 mr-1" /> Available Today
                            </span>
                          )}
                          <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                            {service.status}
                          </span>
                        </div>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                        <div className="bg-emerald-50 p-3 rounded-lg">
                          <div className="flex items-center mb-1">
                            <MapPin className="w-4 h-4 text-emerald-600 mr-2" />
                            <span className="text-sm font-medium text-emerald-800">Destination</span>
                          </div>
                          <span className="text-emerald-700 font-semibold text-sm">
                            {service.country}
                          </span>
                        </div>

                        <div className="bg-blue-50 p-3 rounded-lg">
                          <div className="flex items-center mb-1">
                            <Clock className="w-4 h-4 text-blue-600 mr-2" />
                            <span className="text-sm font-medium text-blue-800">Duration</span>
                          </div>
                          <span className="text-blue-700 font-semibold text-sm">
                            {service.duration} days
                          </span>
                        </div>

                        <div className="bg-amber-50 p-3 rounded-lg">
                          <div className="flex items-center mb-1">
                            <DollarSign className="w-4 h-4 text-amber-600 mr-2" />
                            <span className="text-sm font-medium text-amber-800">Price</span>
                          </div>
                          <div className="flex items-center">
                            <span className="text-amber-700 font-semibold text-sm">
                              ₹{service.price}
                            </span>
                            {service.original_price > service.price && (
                              <span className="text-gray-500 line-through text-xs ml-2">
                                ₹{service.original_price}
                              </span>
                            )}
                          </div>
                          {service.discount_percentage > 0 && (
                            <span className="text-green-600 text-xs font-medium">
                              {service.discount_percentage}% OFF
                            </span>
                          )}
                        </div>

                        <div className="bg-purple-50 p-3 rounded-lg">
                          <div className="flex items-center mb-1">
                            <Users className="w-4 h-4 text-purple-600 mr-2" />
                            <span className="text-sm font-medium text-purple-800">Per</span>
                          </div>
                          <span className="text-purple-700 font-semibold text-sm">
                            {service.price_per}
                          </span>
                        </div>
                      </div>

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

                  {/* Right - Actions */}
                  <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-end justify-center gap-4">
                    <button
                      onClick={() => handleBookNowClick(service)}
                      className="min-w-[160px] bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition"
                    >
                      Book Now
                    </button>
                    <button
                      onClick={() => handleViewDetails(service)}
                      className="min-w-[160px] border border-emerald-600 text-emerald-600 hover:bg-emerald-50 font-semibold py-2 px-6 rounded-lg transition"
                    >
                      View Details
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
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

export default VisaServices;