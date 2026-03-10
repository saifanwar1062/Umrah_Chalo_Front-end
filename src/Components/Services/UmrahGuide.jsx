import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaMosque, FaStar, FaPhone, FaEnvelope, FaMapMarkerAlt, FaClock, FaUser, FaCheckCircle } from 'react-icons/fa';
import apiClient from '../../services/apiClient';
import BookingConfirmationModal from '../../services/BookingConfirmationModal';
import LoginModal from '../../services/LoginModal';

const UmrahGuide = () => {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showContactInfo, setShowContactInfo] = useState({});
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkUserLoginStatus();
  }, []);

  const checkUserLoginStatus = () => {
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');
    setIsLoggedIn(!!(token && userData));
  };

  useEffect(() => {
    // Simulate API fetch with premium images
    const fetchGuides = async () => {
      try {
        const mockGuides = [
          {
            id: 1,
            companyName: "Al-Masjid An-Nabawi Guides",
            serviceProvider: "Ahmed Al-Ansari",
            rating: 4.9,
            phone: "+966 14 345 6789",
            email: "contact@nabawiguides.com",
            location: "Near Masjid an-Nabawi, Madinah",
            availability: "24/7",
            experience: "6 years",
            services: ["Ziyarat Tours", "Transportation", "Hotel Booking"],
            description: "Expert Madinah guide service with deep knowledge of Islamic history and the Prophet's Sunnah. We provide comprehensive tours of the holy sites with spiritual insights and historical context.",
            image: "https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
            premium: true
          },
          {
            id: 2,
            companyName: "Madinah Heritage Tours",
            serviceProvider: "Khadijah Salam",
            rating: 4.7,
            phone: "+966 14 987 6543",
            email: "info@madinahheritage.com",
            location: "Al-Haram District, Madinah",
            availability: "5:00 AM - 11:00 PM",
            experience: "4 years",
            services: ["Group Tours", "Educational Programs", "Seerah Tours"],
            description: "Specialized in Seerah-based tours focusing on the Prophet's life in Madinah. Our certified Islamic scholars provide educational programs about the Ansar and Muhajireen history.",
            image: "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
            premium: true
          },
          {
            id: 3,
            companyName: "Rawdah VIP Services",
            serviceProvider: "Ibrahim Madani",
            rating: 4.8,
            phone: "+966 14 456 7890",
            email: "services@rawdahvip.com",
            location: "King Abdul Aziz Road, Madinah",
            availability: "4:00 AM - 1:00 AM",
            experience: "8 years",
            services: ["VIP Packages", "Airport Transfers", "Rawdah Access"],
            description: "Premium Madinah services with exclusive Rawdah access arrangements and luxury accommodations. We ensure comfortable and spiritually enriching visits to the Prophet's Mosque.",
            image: "https://images.unsplash.com/photo-1549813069-f95e44d7f498?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
            premium: true
          },
          {
            id: 4,
            companyName: "Baqi Family Services",
            serviceProvider: "Aisha Rahman",
            rating: 4.6,
            phone: "+966 14 789 0123",
            email: "contact@baqifamily.com",
            location: "Al Baqi District, Madinah",
            availability: "6:00 AM - 10:00 PM",
            experience: "5 years",
            services: ["Family Packages", "Women's Groups", "Elderly Care"],
            description: "Family-oriented Madinah services with special provisions for women's groups and elderly pilgrims. We provide comfortable transportation and guided visits to Jannat al-Baqi.",
            image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
            premium: true
          },
          {
            id: 5,
            companyName: "Quba Mosque Tours",
            serviceProvider: "Muhammad Al-Qurashi",
            rating: 4.5,
            phone: "+966 14 321 9876",
            email: "tours@qubaservices.com",
            location: "Quba District, Madinah",
            availability: "7:00 AM - 9:00 PM",
            experience: "3 years",
            services: ["Historical Tours", "Quba Visits", "Seven Mosques"],
            description: "Specialized tours to historical mosques in Madinah including Quba Mosque, the Seven Mosques, and sites related to the Prophet's migration and early Islamic community.",
            image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
            premium: true
          },
          {
            id: 6,
            companyName: "Uhud Mountain Guides",
            serviceProvider: "Yasir Al-Madani",
            rating: 4.4,
            phone: "+966 14 555 4321",
            email: "info@uhudguides.com",
            location: "Uhud Area, Madinah",
            availability: "8:00 AM - 6:00 PM",
            experience: "7 years",
            services: ["Uhud Tours", "Battle Sites", "Mountain Hiking"],
            description: "Expert guides for Mount Uhud and battlefield sites. We provide detailed historical narratives about the Battle of Uhud and visits to the martyrs' cemetery.",
            image: "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
            premium: true
          }
        ];

        setGuides(mockGuides);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching guides:", error);
        setLoading(false);
      }
    };

    fetchGuides();
  }, []);

  const handleContact = (guide) => {
    navigate(`/contact?guideId=${guide.id}`);
  };

  const handleViewContactClick = (guide) => {
    if (!isLoggedIn) {
      setSelectedService(guide);
      setShowLoginModal(true);
      return;
    }

    // Show contact info immediately (Optimistic update)
    setShowContactInfo(prev => ({
      ...prev,
      [guide.id]: true
    }));

    // Fire lead distribution in the background
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      apiClient.post('leads/leads/', {
        service: guide.id,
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

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    checkUserLoginStatus();
  };

  const handleLoginRedirect = (path = '/login') => {
    setShowLoginModal(false);
    navigate(path);
  };

  const filteredGuides = filter === 'all'
    ? guides
    : guides.filter(guide => guide.services.includes(filter));

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50">
      {/* Header with beautiful background */}
      <header className="relative bg-blue-900 text-white py-12 shadow-lg overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative container mx-auto px-4 z-10">
          <h1 className="text-4xl font-bold text-center flex items-center justify-center">
            <FaMosque className="mr-3" />
            Umrah Guide Services
          </h1>
          <p className="text-center mt-4 text-blue-200 max-w-2xl mx-auto">
            Discover trusted guides and service providers for your spiritual journey in the illuminated city of Madinah
          </p>
        </div>
      </header>

      {/* Filter Section */}
      <div className="container mx-auto text-black px-4 py-8">
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-blue-100">
          <h2 className="text-2xl font-semibold text-blue-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filter Services
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setFilter('all')}
              className={`px-5 py-2 rounded-lg transition-all ${filter === 'all' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              All Services
            </button>
            <button
              onClick={() => setFilter('Ziyarat Tours')}
              className={`px-5 py-2 rounded-lg transition-all ${filter === 'Ziyarat Tours' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Ziyarat Tours
            </button>
            <button
              onClick={() => setFilter('Transportation')}
              className={`px-5 py-2 rounded-lg transition-all ${filter === 'Transportation' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Transportation
            </button>
            <button
              onClick={() => setFilter('Historical Tours')}
              className={`px-5 py-2 rounded-lg transition-all ${filter === 'Historical Tours' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Historical Tours
            </button>
            <button
              onClick={() => setFilter('VIP Packages')}
              className={`px-5 py-2 rounded-lg transition-all ${filter === 'VIP Packages' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              VIP Services
            </button>
            <button
              onClick={() => setFilter('Seerah Tours')}
              className={`px-5 py-2 rounded-lg transition-all ${filter === 'Seerah Tours' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Seerah Tours
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading trusted guides...</p>
          </div>
        )}

        {/* Guides List */}
        {!loading && (
          <div className="space-y-6"> {/* Reduced space between cards */}
            {filteredGuides.length > 0 ? (
              filteredGuides.map(guide => (
                <div key={guide.id} className="bg-white rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-[1.005] hover:shadow-xl">
                  <div className="md:flex">
                    {/* Premium Image Section - Reduced height */}
                    <div className="md:w-2/5 relative">
                      <img
                        src={guide.image}
                        alt={guide.companyName}
                        className="w-full h-48 object-cover" // Reduced height
                      />
                      {guide.premium && (
                        <div className="absolute top-3 right-3 bg-amber-500 text-white px-2 py-1 rounded-full flex items-center text-xs font-medium">
                          <FaStar className="mr-1" />
                          Premium
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                        <h3 className="text-lg font-bold text-white">{guide.companyName}</h3>
                        <p className="text-blue-200 text-xs">{guide.location}</p>
                      </div>
                    </div>

                    {/* Guide Details - Compact layout */}
                    <div className="p-4 md:w-3/5">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="flex items-center mb-1">
                            <div className="flex items-center bg-blue-100 px-2 py-1 rounded-full mr-2">
                              <FaStar className="text-yellow-500 mr-1 text-sm" />
                              <span className="font-semibold text-sm">{guide.rating}</span>
                            </div>
                            <span className="text-gray-600 text-xs">({guide.experience} experience)</span>
                          </div>
                          <h2 className="text-xl font-bold text-blue-800 flex items-center">
                            <FaUser className="mr-2 text-blue-600 text-sm" />
                            {guide.serviceProvider}
                          </h2>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                        <div className="flex items-start">
                          <FaClock className="text-blue-600 mr-2 mt-0.5 text-sm" />
                          <div>
                            <p className="text-gray-500 text-xs">Availability</p>
                            <p className="font-medium text-sm">{guide.availability}</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <FaMapMarkerAlt className="text-blue-600 mr-2 mt-0.5 text-sm" />
                          <div>
                            <p className="text-gray-500 text-xs">Location</p>
                            <p className="font-medium text-sm">{guide.location}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mb-3">
                        <h3 className="font-semibold text-blue-800 text-sm mb-1">Services Offered:</h3>
                        <div className="flex flex-wrap gap-1">
                          {guide.services.map((service, index) => (
                            <span key={index} className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded text-xs flex items-center">
                              <FaCheckCircle className="mr-1 text-blue-600 text-xs" />
                              {service}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="text-gray-700 text-sm mb-2 line-clamp-2">{guide.description}</p>

                      {/* View Contact Info Link */}
                      <div className="mb-4">
                        {showContactInfo[guide.id] ? (
                          <div className="flex flex-col space-y-1 animate-in fade-in slide-in-from-top-1 duration-300">
                            {guide.phone && (
                              <div className="flex items-center text-emerald-700 font-bold text-base">
                                <FaPhone className="mr-2 text-sm" />
                                {guide.phone}
                              </div>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => handleViewContactClick(guide)}
                            className="text-emerald-700 font-semibold hover:underline flex items-center transition-all duration-200"
                          >
                            <FaPhone className="mr-2 text-sm" />
                            View Mobile Number
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 justify-end">
                        <button
                          onClick={() => handleContact(guide)}
                          className="bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 flex items-center shadow hover:shadow-md"
                        >
                          Contact Now
                          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-white rounded-xl shadow border border-blue-100">
                <FaMosque className="mx-auto text-4xl text-gray-400 mb-3" />
                <h3 className="text-xl font-medium text-gray-700">No guides match your criteria</h3>
                <p className="mt-1 text-gray-500 mb-4 text-sm">Try adjusting your filters or check back later.</p>
                <button
                  onClick={() => setFilter('all')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Premium Call to Action */}

      {/* Modals */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleLoginSuccess}
        onLoginRedirect={handleLoginRedirect}
      />
    </div>
  );
};

export default UmrahGuide;