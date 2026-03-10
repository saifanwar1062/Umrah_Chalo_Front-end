import React, { useState } from 'react';
import { Calendar, Users, Star, MapPin, Plane, Hotel, Car, Utensils, Shirt, User, Package, Droplets, ArrowRight, Clock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const HajjUmrahPackages = () => {
  const [selectedPackage, setSelectedPackage] = useState(null);

  // Package data with day-wise options
  const packages = [
    {
      id: 1,
      days: 7,
      title: "Umrah Package - 7 Days",
      price: "₹85,000",
      originalPrice: "₹95,000",
      rating: 4.8,
      reviews: 156,
      location: "Makkah & Madinah",
      image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&h=400&fit=crop",
      features: ["5 Star Hotel", "Group Visa", "Flights Included", "Guided Tour"],
      popular: true,
    },
    {
      id: 2,
      days: 14,
      title: "Umrah Package - 14 Days",
      price: "₹1,25,000",
      originalPrice: "₹1,40,000",
      rating: 4.9,
      reviews: 203,
      location: "Makkah & Madinah",
      image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=400&fit=crop",
      features: ["Luxury Hotel", "VIP Services", "All Meals", "Private Guide"],
      popular: false
    },
    {
      id: 3,
      days: 21,
      title: "Umrah Package - 21 Days",
      price: "₹1,75,000",
      originalPrice: "₹2,00,000",
      rating: 4.7,
      reviews: 98,
      location: "Makkah & Madinah",
      image: "https://images.unsplash.com/photo-1564769662533-4f00a87b4056?w=800&h=400&fit=crop",
      features: ["Premium Hotel", "Extended Stay", "Multiple Umrah", "Cultural Tours"],
      popular: false
    },
    {
      id: 4,
      days: 30,
      title: "Hajj Package - 30 Days",
      price: "₹3,50,000",
      originalPrice: "₹4,00,000",
      rating: 4.9,
      reviews: 287,
      location: "Makkah, Madinah & Mina",
      image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&h=400&fit=crop",
      features: ["Complete Hajj", "All Rituals", "Expert Guidance", "Premium Services"],
      popular: true
    }
  ];

  // Services data
  const services = [
    { icon: <Plane className="w-8 h-8" />, name: "Visa", description: "Quick visa processing", path: '/VisaServices' },
    { icon: <Hotel className="w-8 h-8" />, name: "Hotels", description: "5-star accommodations", path: '/HotelServices' },
    { icon: <Car className="w-8 h-8" />, name: "Transport", description: "Comfortable travel", path: '/Transport' },
    { icon: <Utensils className="w-8 h-8" />, name: "Food", description: "Halal meals included", path: '/FoodServices' },
    { icon: <Shirt className="w-8 h-8" />, name: "Laundry", description: "Cleaning services", path: '/Laundry' },
    { icon: <Plane className="w-8 h-8" />, name: "Air Tickets", description: "Group fare discounts", path: '/GroupBooking' },
    { icon: <User className="w-8 h-8" />, name: "Umrah Guide", description: "Expert guidance", path: '/DestinationGuide' },
    { icon: <Package className="w-8 h-8" />, name: "Umrah Kit", description: "Complete essentials", path: '/UmrahKits' },
    { icon: <Droplets className="w-8 h-8" />, name: "Zam Zam Water", description: "Holy water supply", path: '/Zamzamwater' }
  ];

  // Gallery images
  const galleryImages = [
    {
      src: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=600&h=400&fit=crop",
      title: "Kaaba - Makkah",
      location: "Masjid al-Haram"
    },
    {
      src: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=400&fit=crop",
      title: "Prophet's Mosque",
      location: "Madinah"
    },
    {
      src: "https://images.unsplash.com/photo-1564769662533-4f00a87b4056?w=600&h=400&fit=crop",
      title: "Mina Tents",
      location: "Hajj Sites"
    },
    {
      src: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=600&h=400&fit=crop",
      title: "Mount Arafat",
      location: "Holy Sites"
    },
    {
      src: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=400&fit=crop",
      title: "Masjid Quba",
      location: "Madinah"
    },
    {
      src: "https://images.unsplash.com/photo-1564769662533-4f00a87b4056?w=600&h=400&fit=crop",
      title: "Jabal al-Nour",
      location: "Cave of Hira"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header Section */}
      <div className="container mx-auto px-4 py-12">
        {/* Services Section */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Our Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {services.map((service, index) => (
              <Link
                key={index}
                to= {service.path}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-6 text-center cursor-pointer group border border-gray-100"
              >
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300"
                  style={{ backgroundColor: '#008080', color: 'white' }}
                >
                  {service.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{service.name}</h3>
                <p className="text-gray-600 text-sm">{service.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Gallery Section */}
        

        {/* Call to Action */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-12 text-white">
            <h2 className="text-3xl font-bold mb-4">Ready to Begin Your Spiritual Journey?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of pilgrims who have trusted us with their sacred journey
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/ExplorePackages" className="px-8 py-3 rounded-lg text-white font-semibold hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#008080' }}
              >
                Explore Packages
              </Link>
             
            </div>
          </div>
        </div>
      </div>

      {/* Package Detail Modal */}
      {selectedPackage && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-800">{selectedPackage.title}</h2>
                <button
                  onClick={() => setSelectedPackage(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <img
                src={selectedPackage.image}
                alt={selectedPackage.title}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-gray-500" />
                    <span className="font-semibold">{selectedPackage.days} Days</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-5 h-5 text-gray-500" />
                    <span>{selectedPackage.location}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="font-semibold">{selectedPackage.rating}</span>
                  <span className="text-gray-500">({selectedPackage.reviews} reviews)</span>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-2">Package Includes:</h3>
                  <div className="space-y-1">
                    {selectedPackage.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <span className="text-2xl font-bold" style={{ color: '#008080' }}>{selectedPackage.price}</span>
                    <span className="text-gray-500 line-through ml-2">{selectedPackage.originalPrice}</span>
                  </div>
                  <button 
                    className="px-6 py-2 rounded-lg text-white font-semibold hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: '#008080' }}
                  >
                    Book This Package
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HajjUmrahPackages;