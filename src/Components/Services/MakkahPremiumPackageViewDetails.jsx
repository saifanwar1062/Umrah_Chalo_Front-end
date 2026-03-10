import React, { useState } from 'react';
import { Star, MapPin, Calendar, Users, Shield, Globe, CheckCircle, ArrowLeft, Heart, Share2 } from 'lucide-react';

const MakkahTravelWebsite = () => {
  const [currentView, setCurrentView] = useState('main');
  const [isWishlisted, setIsWishlisted] = useState(false);

  const packageData = {
    title: "Makkah Premium",
    location: "Makkah, Saudi Arabia",
    rating: 4.8,
    reviews: 2847,
    duration: "7-9 days",
    originalPrice: 120000,
    currentPrice: 99999,
    savings: 17,
    features: [
      "3-Star Accommodation",
      "Guided Tours",
      "Visa Processing",
      "Airport Transfers"
    ],
    images: [
      "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&q=80",
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80",
      "https://images.unsplash.com/photo-1564769662309-4b8a0c0b2ff8?w=800&q=80"
    ]
  };

  const detailsData = {
    overview: "Experience the spiritual journey of a lifetime with our Premium Makkah package. This carefully curated pilgrimage combines comfort, convenience, and spiritual fulfillment.",
    inclusions: [
      "Round-trip flights from major Indian cities",
      "7-9 nights accommodation in premium 3-star hotels",
      "All meals (breakfast, lunch, dinner)",
      "Guided Umrah tours with experienced multilingual guides",
      "Visa processing and documentation support",
      "Airport transfers and local transportation",
      "24/7 customer support during travel",
      "Group coordination and assistance"
    ],
    itinerary: [
      { day: "Day 1-2", activity: "Arrival in Jeddah, transfer to Makkah, hotel check-in, first Umrah" },
      { day: "Day 3-4", activity: "Multiple Umrah sessions, Tawaf, Sa'i, and spiritual activities" },
      { day: "Day 5-6", activity: "Visit to Madinah, Ziyarat tours, prayers at Masjid an-Nabawi" },
      { day: "Day 7-8", activity: "Final Umrah, shopping at Abraj Al Bait, departure preparations" },
      { day: "Day 9", activity: "Departure from Jeddah to home destination" }
    ],
    highlights: [
      "Stay near Haram Sharif for easy access",
      "Experienced Urdu/Hindi speaking guides",
      "Comfortable air-conditioned transportation",
      "Quality halal meals throughout the journey",
      "Assistance with shopping and local experiences"
    ]
  };

  const MainView = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Hero Section */}
      <div className="relative h-screen overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30 z-10"></div>
        <img 
          src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=1200&q=80" 
          alt="Kaaba in Makkah"
          className="w-full h-full object-cover"
        />
        


        {/* Hero Content */}
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <div className="text-center text-white max-w-4xl px-6">
            <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
              Premium <span className="text-amber-300">Makkah</span> Experience
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-200">
              Embark on a spiritual journey with our premium pilgrimage packages
            </p>
          </div>
        </div>
      </div>

      {/* Package Card Section */}
      <div className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Featured Package</h2>
            <p className="text-xl text-gray-600">Experience the best of Makkah with our premium offerings</p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-2">
              {/* Premium Badge */}
              <div className="absolute top-6 left-6 z-10">
                <span className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                  PREMIUM
                </span>
              </div>

              {/* Available Badge */}
              <div className="absolute top-6 right-6 z-10">
                <span className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg animate-pulse">
                  AVAILABLE
                </span>
              </div>

              {/* Image Gallery */}
              <div className="relative h-80 bg-gradient-to-r from-gray-200 to-gray-300">
                <img 
                  src={packageData.images[0]}
                  alt="Makkah Premium Package"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
              </div>

              <div className="p-8">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-3xl font-bold text-gray-800 mb-2">{packageData.title}</h3>
                    <div className="flex items-center text-gray-600 mb-3">
                      <MapPin className="w-5 h-5 mr-2 text-amber-500" />
                      <span className="text-lg">{packageData.location}</span>
                    </div>
                    <div className="flex items-center">
                      <div className="flex items-center mr-4">
                        <Star className="w-5 h-5 text-amber-400 fill-current" />
                        <span className="ml-1 font-semibold text-lg">{packageData.rating}</span>
                      </div>
                      <span className="text-gray-500">({packageData.reviews.toLocaleString()} reviews)</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center mb-2">
                      <Calendar className="w-5 h-5 mr-2 text-amber-500" />
                      <span className="text-lg font-semibold">{packageData.duration}</span>
                    </div>
                  </div>
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  {packageData.features.map((feature, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-3 text-center">
                      <CheckCircle className="w-5 h-5 text-green-500 mx-auto mb-2" />
                      <span className="text-sm font-medium text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Pricing */}
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-baseline">
                      <span className="text-4xl font-bold text-gray-800">₹{packageData.currentPrice.toLocaleString()}</span>
                      <span className="text-xl text-gray-500 line-through ml-3">₹{packageData.originalPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center mt-2">
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        Save {packageData.savings}%
                      </span>
                      <span className="text-gray-600 ml-3">per person</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setCurrentView('details')}
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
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
  );

  const DetailsView = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-lg sticky top-0 z-50">
        
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <img 
                  src={packageData.images[0]}
                  alt="Main Makkah view"
                  className="w-full h-80 object-cover rounded-2xl"
                />
              </div>
              {packageData.images.slice(1).map((img, index) => (
                <img 
                  key={index}
                  src={img}
                  alt={`Makkah view ${index + 2}`}
                  className="w-full h-48 object-cover rounded-xl"
                />
              ))}
            </div>

            {/* Overview */}
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Package Overview</h2>
              <p className="text-gray-600 text-lg leading-relaxed">{detailsData.overview}</p>
            </div>

            {/* Inclusions */}
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">What's Included</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {detailsData.inclusions.map((item, index) => (
                  <div key={index} className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Itinerary */}
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Detailed Itinerary</h2>
              <div className="space-y-6">
                {detailsData.itinerary.map((item, index) => (
                  <div key={index} className="flex">
                    <div className="flex-shrink-0 w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mr-6">
                      <span className="text-amber-600 font-bold">{index + 1}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">{item.day}</h3>
                      <p className="text-gray-600">{item.activity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Highlights */}
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Package Highlights</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {detailsData.highlights.map((highlight, index) => (
                  <div key={index} className="flex items-center p-4 bg-amber-50 rounded-xl">
                    <Star className="w-5 h-5 text-amber-500 mr-3" />
                    <span className="text-gray-700">{highlight}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Booking Card */}
            <div className="bg-white rounded-2xl p-6 shadow-lg sticky top-24">
              <div className="text-center mb-6">
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-3xl font-bold text-gray-800">₹{packageData.currentPrice.toLocaleString()}</span>
                  <span className="text-lg text-gray-500 line-through ml-2">₹{packageData.originalPrice.toLocaleString()}</span>
                </div>
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                  Save {packageData.savings}%
                </span>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-black p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-semibold">{packageData.duration}</span>
                </div>
                <div className="flex items-center justify-between text-black p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Group Size</span>
                  <span className="font-semibold">15-25 people</span>
                </div>
                <div className="flex items-center justify-between text-black p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Departure</span>
                  <span className="font-semibold">Multiple dates</span>
                </div>
              </div>

              <button className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white py-4 rounded-xl font-semibold text-lg transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl mb-4">
                Book Now
              </button>

              

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-center">
                  <Shield className="w-5 h-5 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">Secure booking & flexible cancellation</span>
                </div>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-800 mb-4">Why Choose Us?</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Globe className="w-5 h-5 text-amber-500 mr-3" />
                  <span className="text-gray-600">15+ years experience</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-amber-500 mr-3" />
                  <span className="text-gray-600">50,000+ happy pilgrims</span>
                </div>
                <div className="flex items-center">
                  <Shield className="w-5 h-5 text-amber-500 mr-3" />
                  <span className="text-gray-600">100% secure payments</span>
                </div>
                <div className="flex items-center">
                  <Star className="w-5 h-5 text-amber-500 mr-3" />
                  <span className="text-gray-600">4.8/5 customer rating</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="font-sans">
      {currentView === 'main' ? <MainView /> : <DetailsView />}
    </div>
  );
};

export default MakkahTravelWebsite;