import React, { useState, useEffect } from 'react';
import { Plane, Calendar, Users, MapPin, Star, Clock, Shield, CheckCircle, X, Search } from 'lucide-react';
import DatePicker from 'react-datepicker';
import { format, parseISO } from 'date-fns';
import 'react-datepicker/dist/react-datepicker.css';
import apiClient from '../../services/apiClient';
import { useNavigate } from 'react-router-dom';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';
import { revealProviderContact } from '../../services/growthPlanService';

const INDIAN_AIRPORTS = [
  { code: "DEL", name: "Delhi (DEL)", city: "Delhi" },
  { code: "BOM", name: "Mumbai (BOM)", city: "Mumbai" },
  { code: "BLR", name: "Bangalore (BLR)", city: "Bangalore" },
  { code: "MAA", name: "Chennai (MAA)", city: "Chennai" },
  { code: "CCU", name: "Kolkata (CCU)", city: "Kolkata" },
  { code: "HYD", name: "Hyderabad (HYD)", city: "Hyderabad" },
  { code: "AMD", name: "Ahmedabad (AMD)", city: "Ahmedabad" },
  { code: "COK", name: "Kochi (COK)", city: "Kochi" },
  { code: "GOI", name: "Goa (GOI)", city: "Goa" },
  { code: "PNQ", name: "Pune (PNQ)", city: "Pune" },
  { code: "JAI", name: "Jaipur (JAI)", city: "Jaipur" },
  { code: "LKO", name: "Lucknow (LKO)", city: "Lucknow" },
  { code: "ATQ", name: "Amritsar (ATQ)", city: "Amritsar" },
  { code: "SXR", name: "Srinagar (SXR)", city: "Srinagar" },
  { code: "VNS", name: "Varanasi (VNS)", city: "Varanasi" },
  { code: "PAT", name: "Patna (PAT)", city: "Patna" },
  { code: "GAU", name: "Guwahati (GAU)", city: "Guwahati" },
  { code: "BBI", name: "Bhubaneswar (BBI)", city: "Bhubaneswar" },
  { code: "IDR", name: "Indore (IDR)", city: "Indore" },
  { code: "IXC", name: "Chandigarh (IXC)", city: "Chandigarh" },
  { code: "CJB", name: "Coimbatore (CJB)", city: "Coimbatore" },
  { code: "TRZ", name: "Tiruchirappalli (TRZ)", city: "Tiruchirappalli" },
  { code: "IXM", name: "Madurai (IXM)", city: "Madurai" },
  { code: "RPR", name: "Raipur (RPR)", city: "Raipur" },
  { code: "IXR", name: "Ranchi (IXR)", city: "Ranchi" },
  { code: "VTZ", name: "Visakhapatnam (VTZ)", city: "Visakhapatnam" },
  { code: "STV", name: "Surat (STV)", city: "Surat" },
  { code: "NAG", name: "Nagpur (NAG)", city: "Nagpur" },
  { code: "JDH", name: "Jodhpur (JDH)", city: "Jodhpur" },
  { code: "UDR", name: "Udaipur (UDR)", city: "Udaipur" },
];

const GroupFareBookings = () => {
  const navigate = useNavigate();
  const [groupBookings, setGroupBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [selectedServiceForCalendar, setSelectedServiceForCalendar] = useState(null);
  const [availableDatesMap, setAvailableDatesMap] = useState({});
  const [allAvailableDates, setAllAvailableDates] = useState([]);

  const [filters, setFilters] = useState({
    fromAirport: 'all',
    travelDate: null
  });

  // Login/Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState({});
  const [providerContactData, setProviderContactData] = useState({});
  const [loadingContact, setLoadingContact] = useState({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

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
        business_name: service.provider?.business_name || 'Flight Service Provider',
        user: {
          first_name: service.provider?.user?.first_name || 'Flight',
          last_name: service.provider?.user?.last_name || 'Service'
        }
      },
      featured_image: service.featured_image_url,
      is_featured: service.is_featured,
      rating: service.average_rating || 4.5,
      reviews_count: service.total_reviews || 0,
      service_type: 'air_ticket'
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

  const handleBookingSuccess = (response) => {
    console.log('Booking request created successfully:', response);
    setShowBookingModal(false);
    setSelectedService(null);
  };

  const handleLoginSuccess = () => {
    console.log('Login successful, checking user status and showing booking modal');
    setShowLoginModal(false);
    checkUserLoginStatus();

    if (selectedService) {
      setShowBookingModal(true);
    }
  };

  const handleLoginRedirect = (path = '/login') => {
    setShowLoginModal(false);
    navigate(path);
  };

  const handleViewContactClick = async (service) => {
    if (!isLoggedIn) {
      setSelectedService(service);
      setShowLoginModal(true);
      return;
    }

    const providerId = service.provider?.id;
    if (!providerId) return;

    setLoadingContact(prev => ({ ...prev, [service.id]: true }));
    try {
      const result = await revealProviderContact(providerId);
      if (result.success) {
        setProviderContactData(prev => ({ ...prev, [service.id]: result.data }));
        setShowContactInfo(prev => ({ ...prev, [service.id]: true }));
      } else {
        alert(result.error || 'Failed to reveal contact');
      }
    } catch (err) {
      console.error('Error revealing contact:', err);
    } finally {
      setLoadingContact(prev => ({ ...prev, [service.id]: false }));
    }
  };

  useEffect(() => {
    const fetchAirTickets = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiClient.get('services-pack/services/?service_type=air_ticket');

        const transformedBookings = response.data.results?.map((service) => {
          const flightDetails = service.service_specific_fields || {};
          const availabilities = service.availabilities || [];

          // Extract available dates
          const availableDates = availabilities
            .filter(avail => avail.is_available && avail.remaining_slots > 0)
            .map(avail => avail.date);

          const departureDate = flightDetails.departure_date ? new Date(flightDetails.departure_date) : new Date();
          const returnDate = flightDetails.return_date ? new Date(flightDetails.return_date) : new Date();
          const timeDiff = returnDate.getTime() - departureDate.getTime();
          const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

          const getAmenitiesForClass = (flightClass) => {
            switch (flightClass?.toLowerCase()) {
              case 'business':
                return ["Premium Meals", "Baggage 40kg", "Lounge Access", "Priority Boarding"];
              case 'first':
                return ["Gourmet Meals", "Baggage 50kg", "Luxury Lounge", "Chauffeur Service"];
              default:
                return ["Free Meals", "Baggage 30kg", "Seat Selection", "Travel Insurance"];
            }
          };

          return {
            id: service.id,
            title: service.title,
            companyName: service.provider?.business_name || "Premium Travel Services",
            serviceProvider: service.provider?.user?.full_name || service.provider?.user?.username || "Travel Expert",
            airline: flightDetails.airline || "Saudi Arabian Airlines",
            route: `${flightDetails.flight_from || 'Delhi'} → ${flightDetails.flight_to || 'Jeddah'}`,
            departure: flightDetails.departure_date || departureDate.toISOString().split('T')[0],
            return: flightDetails.return_date || returnDate.toISOString().split('T')[0],
            duration: `${daysDiff || service.duration || 14} Days`,
            groupSize: `${Math.max(1, (flightDetails.seat_availability || 40) - 10)}-${flightDetails.seat_availability || 40} Passengers`,
            rating: service.average_rating || 4.5,
            reviews: service.total_reviews || 0,
            image: service.featured_image_url,
            amenities: getAmenitiesForClass(flightDetails.flight_class),
            contact: {
              phone: service.provider?.business_phone || service.provider?.user?.phone || "+91 98765 43210",
              email: service.provider?.business_email || service.provider?.user?.email || "info@travelservice.com"
            },
            verified: service.provider?.user?.is_verified !== false,
            urgent: service.is_featured,
            departureCity: flightDetails.flight_from || service.city || 'Delhi',
            arrivalCity: flightDetails.flight_to || 'Jeddah',
            departureMonth: departureDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            airlineName: flightDetails.airline || "Saudi Arabian Airlines",
            flightClass: flightDetails.flight_class || 'economy',
            seatAvailability: flightDetails.seat_availability || 40,
            availableDates: availableDates,
            availabilities: availabilities,
            categoryName: service.category_name,
            shortDescription: service.short_description,
            country: service.country,
            state: service.state,
            status: service.status,
            viewsCount: service.views_count,
            isPremium: service.is_premium,
            isPopular: service.is_popular,
            provider: service.provider,
            featured_image_url: service.featured_image_url,
            price: service.price,
            original_price: service.original_price
          };
        }) || [];

        setGroupBookings(transformedBookings);

        // Build available dates map and collect all unique dates
        const datesMap = {};
        const allDates = new Set();
        transformedBookings.forEach(booking => {
          datesMap[booking.id] = booking.availableDates;
          booking.availableDates.forEach(date => allDates.add(date));
        });
        setAvailableDatesMap(datesMap);
        setAllAvailableDates(Array.from(allDates));

      } catch (err) {
        setError('Failed to fetch air ticket services. Please try again later.');
        console.error('Error fetching air tickets:', err);
        setGroupBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAirTickets();
  }, []);

  // Filter bookings based on selected filters
  const filteredBookings = groupBookings.filter(booking => {
    // From Airport filter
    if (filters.fromAirport !== 'all' && !booking.departureCity.includes(filters.fromAirport)) {
      return false;
    }

    // Date filter - check if selected date is in available dates
    if (filters.travelDate) {
      const selectedDateStr = format(filters.travelDate, 'yyyy-MM-dd');
      if (!booking.availableDates.includes(selectedDateStr)) {
        return false;
      }
    }

    return true;
  });

  const handleViewDetails = (pkg) => {
    navigate(`/services-details/${pkg.id}`);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      fromAirport: 'all',
      travelDate: null
    });
  };

  const openCalendarModal = (booking) => {
    setSelectedServiceForCalendar(booking);
    setShowCalendarModal(true);
  };

  const getAvailabilityStatus = (seatCount) => {
    if (seatCount > 20) return { label: 'Available', color: 'bg-green-100 text-green-700' };
    if (seatCount > 10) return { label: 'Limited', color: 'bg-yellow-100 text-yellow-700' };
    if (seatCount > 0) return { label: 'Few Left', color: 'bg-orange-100 text-orange-700' };
    return { label: 'Sold Out', color: 'bg-red-100 text-red-700' };
  };

  // Custom day renderer for calendar - shows green dots on available dates
  const renderDayContents = (day, date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const isAvailable = allAvailableDates.includes(dateStr);

    return (
      <div className="relative flex items-center justify-center w-full h-full">
        <div className="text-sm">{format(date, 'd')}</div>
        {isAvailable && (
          <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-green-500 rounded-full shadow-sm"></div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading air ticket services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      {/* Header */}


      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Simplified Top Filter Bar */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Search className="h-6 w-6 mr-3 text-emerald-600" />
              Search Flights
            </h2>
            <button
              onClick={clearFilters}
              className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold px-4 py-2 rounded-lg hover:bg-emerald-50 transition-all"
            >
              Clear All
            </button>
          </div>

          {/* Simplified Filter Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* From Airport */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">
                <MapPin className="inline h-4 w-4 mr-2 text-emerald-600" />
                From
              </label>
              <select
                className="w-full text-black px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-gray-50 hover:bg-white font-medium"
                value={filters.fromAirport}
                onChange={(e) => handleFilterChange('fromAirport', e.target.value)}
              >
                <option value="all">All Indian Airports</option>
                {INDIAN_AIRPORTS.map(airport => (
                  <option key={airport.code} value={airport.city}>
                    {airport.name}
                  </option>
                ))}
              </select>
            </div>

            {/* To Airport */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">
                <MapPin className="inline h-4 w-4 mr-2 text-blue-600" />
                To
              </label>
              <input
                type="text"
                value="Jeddah (JED)"
                disabled
                className="w-full text-black px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-100 font-medium cursor-not-allowed"
              />
            </div>

            {/* Travel Date - Attractive Calendar */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">
                <Calendar className="inline h-4 w-4 mr-2 text-purple-600" />
                Travel Date
              </label>
              <DatePicker
                selected={filters.travelDate}
                onChange={(date) => handleFilterChange('travelDate', date)}
                placeholderText="Select Date"
                className="w-full text-black px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-gray-50 hover:bg-white font-medium cursor-pointer"
                dateFormat="dd MMM yyyy"
                minDate={new Date()}
                renderDayContents={renderDayContents}
                highlightDates={allAvailableDates.map(d => parseISO(d))}
                calendarClassName="attractive-calendar"
              />
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Results Count */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">
            {filteredBookings.length} Group Fare Bookings Available
          </h2>
          <p className="text-gray-600 mt-1">Best deals for group Umrah travel from India to Jeddah</p>
        </div>

        {/* Group Bookings Cards */}
        <div className="space-y-6">
          {filteredBookings.map((booking) => {
            const availabilityStatus = getAvailabilityStatus(booking.seatAvailability);

            return (
              <div key={booking.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                {booking.urgent && (
                  <div className="bg-red-500 text-white text-center py-2 text-sm font-semibold">
                    🔥 Limited Time Offer - Book Now!
                  </div>
                )}

                <div className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Company Info */}
                    <div className="lg:w-1/4">
                      <div className="bg-gradient-to-br from-emerald-100 to-blue-100 rounded-lg p-4 h-full">
                        <div className="w-full h-32 rounded-lg mb-3 overflow-hidden">
                          <img
                            src={booking.image}
                            alt={booking.companyName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = "https://images.unsplash.com/photo-1556740749-887f6717d7e4?w=300&h=200&fit=crop";
                            }}
                          />
                        </div>

                        <div className="flex items-center mb-3">
                          {booking.verified && (
                            <div className="bg-green-500 text-white rounded-full p-1 mr-2">
                              <CheckCircle className="h-4 w-4" />
                            </div>
                          )}
                          <h3 className="font-bold text-lg text-gray-800">{booking.companyName}</h3>
                        </div>
                        <div className="flex items-center mb-2">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="ml-1 font-semibold">{booking.rating.toFixed(1)}</span>
                          <span className="text-gray-500 ml-1">({booking.reviews} reviews)</span>
                        </div>
                      </div>
                    </div>

                    {/* Flight Details */}
                    <div className="lg:w-1/2">
                      <div className="grid grid-cols-1 text-black md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-2">Flight Details</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center">
                              <Plane className="h-4 w-4 text-blue-600 mr-2" />
                              <span className="font-medium">{booking.airline}</span>
                            </div>
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 text-emerald-600 mr-2" />
                              <span>{booking.route}</span>
                            </div>
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 text-purple-600 mr-2" />
                              <span>{booking.departure} - {booking.return}</span>
                            </div>
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 text-orange-600 mr-2" />
                              <span>{booking.duration}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <span
                                className={`px-2 py-1 rounded-full font-semibold ${booking.flightClass?.toUpperCase() === "ECONOMY"
                                  ? "bg-green-100 text-green-700"
                                  : booking.flightClass?.toUpperCase() === "BUSINESS"
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-700"
                                  }`}
                              >
                                {booking.flightClass?.toUpperCase()}
                              </span>
                            </div>

                            {/* View Contact Info Link */}
                            <div className="mt-4">
                              {showContactInfo[booking.id] ? (
                                <div className="flex flex-col space-y-2 animate-in fade-in slide-in-from-top-1 duration-300">
                                  {providerContactData[booking.id]?.business_phone ? (
                                    <div className="flex items-center text-emerald-700 font-bold text-base bg-emerald-50 py-2 px-3 rounded-lg">
                                      <Plane className="w-4 h-4 mr-2" />
                                      {providerContactData[booking.id].business_phone}
                                    </div>
                                  ) : (
                                    <div className="text-sm text-gray-500 italic">Mobile number not available</div>
                                  )}
                                  {providerContactData[booking.id]?.business_email && (
                                    <div className="text-xs text-gray-400 pl-6">
                                      {providerContactData[booking.id].business_email}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <button
                                  onClick={() => handleViewContactClick(booking)}
                                  disabled={loadingContact[booking.id]}
                                  className="text-emerald-700 font-semibold hover:underline flex items-center transition-all duration-200"
                                >
                                  {loadingContact[booking.id] ? (
                                    <span className="flex items-center">
                                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-700 mr-2"></div>
                                      Loading...
                                    </span>
                                  ) : (
                                    <>
                                      <Plane className="w-4 h-4 mr-2" />
                                      View Mobile Number
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold text-gray-800 mb-2">Amenities</h4>
                          <div className="space-y-1">
                            {booking.amenities.map((amenity, index) => (
                              <div key={index} className="flex items-center text-sm">
                                <CheckCircle className="h-3 w-3 text-green-500 mr-2" />
                                <span>{amenity}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Availability & Actions */}
                    <div className="lg:w-1/4">
                      <div className="bg-gradient-to-br from-emerald-50 to-blue-50 rounded-lg p-4 h-full flex flex-col">
                        {/* Availability Status */}
                        <div className="text-center mb-4">
                          <div className="mt-1">
                            <div className="text-2xl font-bold text-emerald-600">
                              {booking.seatAvailability}
                            </div>
                            <div className="text-xs text-gray-600">Seats Available</div>
                          </div>
                        </div>
                        {/* Status badges */}
                        <div className="flex flex-wrap gap-1 mb-1">
                          {booking.isPremium && (
                            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">Premium</span>
                          )}
                          {booking.isPopular && (
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Popular</span>
                          )}
                        </div>



                        <div className="space-y-3 flex-grow flex flex-col justify-end">
                          <button
                            onClick={() => openCalendarModal(booking)}
                            className="w-full bg-white border-2 border-emerald-600 text-emerald-600 py-2 rounded-lg font-semibold hover:bg-emerald-50 transition-all duration-300"
                          >
                            <Calendar className="inline h-4 w-4 mr-1" />
                            Check Availability
                          </button>
                          <button
                            onClick={() => handleBookNowClick(booking)}
                            className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-emerald-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105"
                          >
                            Book Now
                          </button>
                          <button
                            onClick={() => handleViewDetails(booking)}
                            className="w-full border-2 border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition-all duration-300 font-semibold"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredBookings.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No air ticket services found matching your criteria.</div>
            <button
              onClick={clearFilters}
              className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Calendar Modal */}
      {showCalendarModal && selectedServiceForCalendar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Available Dates</h3>
              <button
                onClick={() => setShowCalendarModal(false)}
                className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full p-2 transition-all"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              🟢 Green dots indicate dates with available seats for {selectedServiceForCalendar.airline}
            </p>
            <div className="calendar-container">
              <DatePicker
                inline
                renderDayContents={(day, date) => {
                  const dateStr = format(date, 'yyyy-MM-dd');
                  const isAvailable = selectedServiceForCalendar.availableDates.includes(dateStr);

                  return (
                    <div className="relative flex items-center justify-center w-full h-full">
                      <div className="text-sm">{format(date, 'd')}</div>
                      {isAvailable && (
                        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-green-500 rounded-full shadow-sm"></div>
                      )}
                    </div>
                  );
                }}
                minDate={new Date()}
                highlightDates={selectedServiceForCalendar.availableDates.map(d => parseISO(d))}
                calendarClassName="attractive-calendar"
              />
            </div>

          </div>
        </div>
      )}

      {/* Booking Modal */}
      {selectedService && (
        <BookingConfirmationModal
          isOpen={showBookingModal}
          onClose={() => setShowBookingModal(false)}
          packageData={transformServiceToPackageData(selectedService)}
          onSuccess={handleBookingSuccess}
        />
      )}

      {/* Login Modal */}
      {selectedService && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          packageData={transformServiceToPackageData(selectedService)}
          onLoginSuccess={handleLoginSuccess}
          onLoginRedirect={handleLoginRedirect}
        />
      )}

      <style jsx>{`
        /* Attractive Calendar Styling */
        .attractive-calendar {
          font-family: inherit;
          border: none !important;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          border-radius: 12px;
        }

        .attractive-calendar .react-datepicker {
          border: none;
          border-radius: 12px;
          font-family: inherit;
        }

        .attractive-calendar .react-datepicker__header {
          background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
          border: none;
          border-radius: 12px 12px 0 0;
          padding: 16px 0;
        }

        .attractive-calendar .react-datepicker__current-month,
        .attractive-calendar .react-datepicker__day-name {
          color: white;
          font-weight: 600;
        }

        .attractive-calendar .react-datepicker__day {
          width: 2.5rem;
          height: 2.5rem;
          line-height: 2.5rem;
          margin: 0.2rem;
          border-radius: 8px;
          transition: all 0.2s;
        }

        .attractive-calendar .react-datepicker__day:hover {
          background-color: #d1fae5;
          transform: scale(1.1);
        }

        .attractive-calendar .react-datepicker__day--selected {
          background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
          color: white;
          font-weight: bold;
        }

        .attractive-calendar .react-datepicker__day--highlighted {
          background-color: #d1fae5;
          color: #065f46;
          font-weight: 600;
        }

        .attractive-calendar .react-datepicker__day--keyboard-selected {
          background-color: #a7f3d0;
        }

        .attractive-calendar .react-datepicker__navigation {
          top: 16px;
        }

        .attractive-calendar .react-datepicker__navigation-icon::before {
          border-color: white;
        }
      `}</style>
    </div>
  );
};

export default GroupFareBookings;