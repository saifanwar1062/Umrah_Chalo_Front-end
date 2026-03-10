import React, { useState } from 'react';

const RamadanUmrahWebsite = () => {
  const [showItinerary, setShowItinerary] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
       
      </header>

      {/* Hero Section */}
      <div className="relative bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium mb-4">
              RAMADAN SPECIAL 2024
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Spiritual Journey to the Holy Land
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience the blessings of Ramadan with our exclusive Umrah package
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="md:flex">
            {/* Image Section - Made more compact */}
            <div className="md:w-2/5">
              <img
                src="https://images.unsplash.com/photo-1519817650390-64a93db51149?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"
                alt="Masjid al-Haram during Ramadan"
                className="w-full h-56 object-cover"
              />
            </div>

            {/* Package Details - More compact layout */}
            <div className="p-5 md:w-3/5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Ramadan Umrah Special</h2>
                  <div className="flex items-center mt-1 text-gray-600 text-sm">
                    <svg className="w-4 h-4 mr-1 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                    </svg>
                    <span>12 Days</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-2xl font-bold text-green-600">$3,499</span>
                  <span className="text-xs text-gray-500">per person</span>
                </div>
              </div>

              <p className="text-gray-600 text-sm mb-4">
                Special Ramadan package including comfortable accommodations near the Haram, Iftar and Suhoor meals provided, Taraweeh prayer arrangements, access to Islamic scholars for guidance, and exclusive Ramadan spiritual activities.
              </p>

              <div className="grid grid-cols-2 gap-2 mb-4">
                {[
                  '4-star hotels',
                  'Iftar & Suhoor',
                  'Taraweeh',
                  'Islamic scholars',
                  'Ziyarat tours',
                  '24/7 support'
                ].map((feature, index) => (
                  <div key={index} className="flex items-start">
                    <svg className="w-4 h-4 text-green-500 mr-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-xs text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md font-medium text-sm transition-colors">
                  Book Now
                </button>
                <button 
                  onClick={() => setShowItinerary(!showItinerary)}
                  className="w-full flex items-center justify-center text-green-600 hover:text-green-700 text-sm font-medium"
                >
                  {showItinerary ? 'Hide Itinerary' : 'View Itinerary'}
                  <svg 
                    className={`w-4 h-4 ml-2 transition-transform ${showItinerary ? 'rotate-180' : ''}`}
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Itinerary Section - More compact */}
          {showItinerary && (
            <div className="border-t border-gray-200 p-5 bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Detailed Itinerary</h3>
              <div className="space-y-4">
                {[
                  { day: 'Day 1', title: 'Arrival in Makkah', description: 'Transfer to hotel near Masjid al-Haram. Evening orientation.' },
                  { day: 'Day 2-5', title: 'Spiritual Activities', description: 'Fajr at Haram, Quran circles, lectures, Taraweeh.' },
                  { day: 'Day 6', title: 'Ziyarat in Makkah', description: 'Visit Jabal al-Noor, Jabal Thawr.' },
                  { day: 'Day 7', title: 'Travel to Madinah', description: 'Check into hotel near Masjid an-Nabawi.' },
                  { day: 'Day 8-10', title: 'Madinah Program', description: 'Visit Rawdah, attend lectures.' },
                  { day: 'Day 11', title: 'Return to Makkah', description: 'Final days focusing on Itikaf.' },
                  { day: 'Day 12', title: 'Departure', description: 'Transfer to Jeddah airport.' }
                ].map((item, index) => (
                  <div key={index} className="flex">
                    <div className="flex-shrink-0 mr-3">
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-green-100 text-green-800 text-xs font-bold">
                        {item.day}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-800">{item.title}</h4>
                      <p className="text-xs text-gray-600">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Testimonials Section - More compact */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">What Our Pilgrims Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote: "This Ramadan Umrah experience was transformative. The organization was exceptional.",
                name: "Ahmed Khan",
                location: "London, UK"
              },
              {
                quote: "Hotel was perfect - minutes from Haram. Iftar meals were delicious.",
                name: "Fatima Ali",
                location: "Toronto, Canada"
              },
              {
                quote: "Scholar sessions added depth to my Umrah. Highly recommended.",
                name: "Yusuf Abdullah",
                location: "Dubai, UAE"
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-xs text-gray-600 italic mb-3">"{testimonial.quote}"</p>
                <p className="text-sm font-medium text-gray-800">{testimonial.name}</p>
                <p className="text-xs text-gray-500">{testimonial.location}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer - More compact */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-base font-medium mb-2">Umrah Chalo</h3>
              <p className="text-xs text-gray-300">
                Providing spiritually enriching pilgrimage experiences since 2010.
              </p>
            </div>
            <div>
              <h3 className="text-base font-medium mb-2">Quick Links</h3>
              <ul className="space-y-1 text-xs">
                <li><a href="#" className="text-gray-300 hover:text-white">Home</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white">Packages</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white">About Us</a></li>``
              </ul>
            </div>
            <div>
              <h3 className="text-base font-medium mb-2">Contact</h3>
              <p className="text-xs text-gray-300">info@umrahchalo.com</p>
              <p className="text-xs text-gray-300">+1 (234) 567-8910</p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-6 pt-6 text-center text-xs text-gray-400">
            © 2024 Umrah Chalo. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RamadanUmrahWebsite;