import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const TravelStories = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const stories = [
    {
      id: 1,
      title: "How to be the Best Passenger?",
      image: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      description: "Essential tips for comfortable and respectful travel during your Umrah journey",
      category: "Travel Tips"
    },
    {
      id: 2,
      title: "Dubai Visa Online",
      image: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      description: "Complete guide to obtaining your Dubai visa online for transit or extended stay",
      category: "Visa Guide"
    },
    {
      id: 3,
      title: "Mumbai: The City of Dreams",
      subtitle: "From Sea to Skyline: Discover Mumbai Hotel Rooms with the Best Views",
      image: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      description: "Explore Mumbai's finest accommodations with breathtaking views",
      category: "Destination",
      
    },
    {
      id: 4,
      title: "Top Places to Visit in Kerala",
      image: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80',
      description: "Discover the backwaters, hill stations, and cultural treasures of God's Own Country",
      category: "Destination"
    },
    {
      id: 5,
      title: "Makkah: The Sacred Journey",
      image: "/api/placeholder/400/300",
      description: "Your complete guide to the holy pilgrimage and spiritual preparation",
      category: "Umrah Guide"
    },
    {
      id: 6,
      title: "Medina: The Illuminated City",
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      description: "Exploring the Prophet's city and its spiritual significance",
      category: "Umrah Guide"
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % Math.max(1, stories.length - 3));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + Math.max(1, stories.length - 3)) % Math.max(1, stories.length - 3));
  };

  return (
    <div className="bg-gray-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Travel <span className="text-green-600">Stories</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover inspiring travel experiences, helpful guides, and sacred journey stories from fellow pilgrims
          </p>
        </div>

        {/* Stories Grid - Desktop */}
        <div className="hidden lg:block relative">
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 33.333}%)` }}
            >
              {stories.map((story, index) => (
                <div key={story.id} className="w-1/3 flex-shrink-0 px-3">
                  <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
                    <div className="relative h-64 overflow-hidden">
                      {/* Overlay gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>

                      {/* Background image */}
                      <div
                        className="w-full h-full bg-cover bg-center flex items-center justify-center"
                        style={{
                          backgroundImage: `url(${story.image})`,
                        }}
                      >
                        <span className="text-white text-sm font-medium z-20">{story.category}</span>
                      </div>

                      {/* Bottom text content */}
                      <div className="absolute bottom-4 left-4 right-4 z-20">
                        <h3 className="text-white text-xl font-bold mb-2 group-hover:text-green-300 transition-colors">
                          {story.title}
                        </h3>
                        {story.subtitle && (
                          <p className="text-green-200 text-sm mb-2">{story.subtitle}</p>
                        )}
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="text-gray-600 mb-4 line-clamp-3">{story.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-green-600 font-medium">{story.category}</span>
                        {story.hasReadMore && (
                          <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                            Read More
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 bg-white hover:bg-gray-50 rounded-full p-3 shadow-lg transition-all duration-300 hover:shadow-xl"
          >
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-6 bg-white hover:bg-gray-50 rounded-full p-3 shadow-lg transition-all duration-300 hover:shadow-xl"
          >
            <ChevronRight className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Stories Grid - Mobile & Tablet */}
        <div className="lg:hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stories.slice(0, 4).map((story) => (
              <div key={story.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div className="relative h-48 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                  <div className="w-full h-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center">
                    <span className="text-white text-sm font-medium">{story.category}</span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 z-20">
                    <h3 className="text-white text-lg font-bold mb-1">
                      {story.title}
                    </h3>
                    {story.subtitle && (
                      <p className="text-green-200 text-xs mb-1">{story.subtitle}</p>
                    )}
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{story.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-green-600 font-medium">{story.category}</span>
                    {story.hasReadMore && (
                      <button className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors">
                        Read More
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* View All Button for Mobile */}
          <div className="text-center mt-8">
            <button className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-colors">
              View All Stories
            </button>
          </div>
        </div>

        {/* Pagination Dots */}
        <div className="hidden lg:flex justify-center mt-8 space-x-2">
          {Array.from({ length: Math.max(1, stories.length - 3) }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-colors ${currentSlide === index ? 'bg-green-600' : 'bg-gray-300'
                }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TravelStories;