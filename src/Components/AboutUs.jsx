import { Heart, Users, Star, MapPin, Phone, Mail, Home } from 'lucide-react';

export default function SimpleAbout() {
  return (
    <div className="min-h-screen bg-white w-full">
      {/* Header - Full width */}
      <div className="bg-emerald-600 text-white py-12 w-full">
        <div className="w-full px-6 text-center">
          <Home className="w-10 h-10 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">عمرہ چلو</h1>
          <h2 className="text-xl mb-3">Umarh Chalo</h2>
          <p className="text-lg opacity-90">Your trusted companion for Umrah</p>
        </div>
      </div>

      {/* About Content - Full width */}
      <div className="w-full px-6 py-12">
        
        {/* Mission */}
        <div className="mb-12 w-full">
          <h5 className="text-2xl font-bold text-emerald-800 mb-6 text-center">About Us</h5>
          <div className="bg-gray-50 rounded-lg p-8 w-full">
            <p className="text-gray-700 mb-4 leading-relaxed text-justify">
              At Umarh Chalo, we believe every Muslim deserves the opportunity to perform Umrah with peace of mind 
              and spiritual focus. We are your trusted companions on this sacred journey, dedicated to making your 
              pilgrimage experience seamless and spiritually fulfilling.
            </p>
            <p className="text-gray-700 leading-relaxed text-justify">
              Our mission is to remove all worldly concerns from your journey, allowing you to focus entirely on 
              your worship and connection with Allah. We serve with devotion, ensuring every aspect aligns with 
              Islamic principles.
            </p>
          </div>
        </div>

        {/* Values - Full width grid */}
        <div className="mb-12 w-full">
          <h3 className="text-2xl font-bold text-emerald-800 mb-6 text-center">Our Values</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            <div className="text-center p-4 w-full">
              <Heart className="w-8 h-8 text-emerald-600 mx-auto mb-3" />
              <h4 className="font-semibold text-emerald-800 mb-2">Faith & Devotion</h4>
              <p className="text-sm text-gray-600 text-justify">Strengthening your connection with Allah</p>
            </div>
            <div className="text-center p-4 w-full">
              <Users className="w-8 h-8 text-emerald-600 mx-auto mb-3" />
              <h4 className="font-semibold text-emerald-800 mb-2">Unity</h4>
              <p className="text-sm text-gray-600 text-justify">Bringing the Ummah together</p>
            </div>
            <div className="text-center p-4 w-full">
              <Star className="w-8 h-8 text-emerald-600 mx-auto mb-3" />
              <h4 className="font-semibold text-emerald-800 mb-2">Excellence</h4>
              <p className="text-sm text-gray-600 text-justify">Maintaining highest standards</p>
            </div>
            <div className="text-center p-4 w-full">
              <Home className="w-8 h-8 text-emerald-600 mx-auto mb-3" />
              <h4 className="font-semibold text-emerald-800 mb-2">Traditions</h4>
              <p className="text-sm text-gray-600 text-justify">Honoring Islamic principles</p>
            </div>
          </div>
        </div>

        {/* Packages - Full width */}
        <div className="mb-12 w-full">
          <h3 className="text-2xl font-bold text-emerald-800 mb-6 text-center">Our Packages</h3>
          
          {/* Umrah Package */}
          <div className="bg-white border border-emerald-200 rounded-lg p-6 mb-6 w-full">
            <div className="flex items-center mb-4 w-full">
              <Home className="w-6 h-6 text-emerald-600 mr-3" />
              <h4 className="text-xl font-bold text-emerald-800">Umrah Packages</h4>
            </div>
            <p className="text-gray-700 mb-4 leading-relaxed text-justify">
              Experience the blessed journey of Umrah with our comprehensive packages designed for spiritual comfort and peace of mind. 
              Our Umrah packages include everything you need for a meaningful pilgrimage to the Holy Kaaba.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 w-full">
              <div className="w-full">
                <h5 className="font-semibold text-emerald-700 mb-2">Package Includes:</h5>
                <div className="space-y-1 w-full">
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Visa processing assistance</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Round-trip flights</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Hotel accommodation near Haram</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Daily breakfast and dinner</span>
                  </div>
                </div>
              </div>
              <div className="w-full">
                <h5 className="font-semibold text-emerald-700 mb-2">Additional Services:</h5>
                <div className="space-y-1 w-full">
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Airport transfers</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Religious guidance</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Group coordination</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">24/7 support team</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-emerald-50 rounded-lg p-4 w-full">
              <p className="text-sm text-emerald-800 text-justify">
                <strong>Duration:</strong> 7, 10, 14, or 21 days packages available | 
                <strong> Group Size:</strong> Individual, family, or group bookings accepted
              </p>
            </div>
          </div>

          {/* Hajj Package */}
          <div className="bg-white border border-amber-200 rounded-lg p-6 mb-6 w-full">
            <div className="flex items-center mb-4 w-full">
              <Star className="w-6 h-6 text-amber-600 mr-3" />
              <h4 className="text-xl font-bold text-amber-800">Hajj Packages</h4>
            </div>
            <p className="text-gray-700 mb-4 leading-relaxed text-justify">
              Fulfill your spiritual obligation with our complete Hajj packages. We provide comprehensive support for this 
              once-in-a-lifetime journey, ensuring you can focus entirely on your worship and spiritual fulfillment during 
              the blessed days of Hajj.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 w-full">
              <div className="w-full">
                <h5 className="font-semibold text-amber-700 mb-2">Complete Hajj Package:</h5>
                <div className="space-y-1 w-full">
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Hajj visa processing</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">International flights</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Makkah & Madinah hotels</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Mina camp accommodation</span>
                  </div>
                </div>
              </div>
              <div className="w-full">
                <h5 className="font-semibold text-amber-700 mb-2">Hajj Support Services:</h5>
                <div className="space-y-1 w-full">
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Experienced Hajj guide</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">All transportation</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Pre-Hajj orientation</span>
                  </div>
                  <div className="flex items-center text-sm w-full">
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2"></span>
                    <span className="text-gray-600">Medical assistance</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-amber-50 rounded-lg p-4 w-full">
              <p className="text-sm text-amber-800 text-justify">
                <strong>Duration:</strong> 35-40 days complete package | 
                <strong> Accommodation:</strong> 4-star hotels in Makkah & Madinah, comfortable Mina camps
              </p>
            </div>
          </div>
        </div>

        {/* Complete Services - Full width grid */}
        <div className="mb-12 w-full">
          <h3 className="text-2xl font-bold text-emerald-800 mb-6 text-center">Complete Services</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
            {/* Hotels */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 w-full">
              <div className="flex items-center mb-3 w-full">
                <Home className="w-5 h-5 text-emerald-600 mr-2" />
                <h5 className="font-semibold text-emerald-800">Hotels</h5>
              </div>
              <p className="text-sm text-gray-600 mb-2 text-justify">Premium accommodations near Haram Sharif</p>
              <div className="text-xs text-gray-500 space-y-1 w-full">
                <div className="text-justify">• 3, 4 & 5-star hotel options</div>
                <div className="text-justify">• Walking distance to Masjid al-Haram</div>
                <div className="text-justify">• Clean, comfortable rooms</div>
              </div>
            </div>

            {/* Transport */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 w-full">
              <div className="flex items-center mb-3 w-full">
                <Users className="w-5 h-5 text-emerald-600 mr-2" />
                <h5 className="font-semibold text-emerald-800">Transport</h5>
              </div>
              <p className="text-sm text-gray-600 mb-2 text-justify">Reliable transportation throughout your journey</p>
              <div className="text-xs text-gray-500 space-y-1 w-full">
                <div className="text-justify">• Airport pickup & drop-off</div>
                <div className="text-justify">• Makkah to Madinah transfers</div>
                <div className="text-justify">• Air-conditioned vehicles</div>
              </div>
            </div>

            {/* Food Services */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 w-full">
              <div className="flex items-center mb-3 w-full">
                <Heart className="w-5 h-5 text-emerald-600 mr-2" />
                <h5 className="font-semibold text-emerald-800">Food Services</h5>
              </div>
              <p className="text-sm text-gray-600 mb-2 text-justify">Halal meals prepared with Islamic values</p>
              <div className="text-xs text-gray-500 space-y-1 w-full">
                <div className="text-justify">• Daily breakfast & dinner</div>
                <div className="text-justify">• Pakistani/Indian cuisine</div>
                <div className="text-justify">• Special dietary requirements</div>
              </div>
            </div>

            {/* Laundry */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 w-full">
              <div className="flex items-center mb-3 w-full">
                <Star className="w-5 h-5 text-emerald-600 mr-2" />
                <h5 className="font-semibold text-emerald-800">Laundry</h5>
              </div>
              <p className="text-sm text-gray-600 mb-2 text-justify">Convenient laundry services during your stay</p>
              <div className="text-xs text-gray-500 space-y-1 w-full">
                <div className="text-justify">• Regular washing service</div>
                <div className="text-justify">• Quick turnaround time</div>
                <div className="text-justify">• Affordable rates</div>
              </div>
            </div>

            {/* Air Tickets */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 w-full">
              <div className="flex items-center mb-3 w-full">
                <MapPin className="w-5 h-5 text-emerald-600 mr-2" />
                <h5 className="font-semibold text-emerald-800">Air Tickets</h5>
              </div>
              <p className="text-sm text-gray-600 mb-2 text-justify">Best flight deals for your pilgrimage</p>
              <div className="text-xs text-gray-500 space-y-1 w-full">
                <div className="text-justify">• Round-trip flight booking</div>
                <div className="text-justify">• Competitive airline rates</div>
                <div className="text-justify">• Flexible travel dates</div>
              </div>
            </div>

            {/* Umrah Guide */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 w-full">
              <div className="flex items-center mb-3 w-full">
                <Users className="w-5 h-5 text-emerald-600 mr-2" />
                <h5 className="font-semibold text-emerald-800">Umrah Guide</h5>
              </div>
              <p className="text-sm text-gray-600 mb-2 text-justify">Experienced guides for spiritual journey</p>
              <div className="text-xs text-gray-500 space-y-1 w-full">
                <div className="text-justify">• Islamic scholar guidance</div>
                <div className="text-justify">• Step-by-step Umrah process</div>
                <div className="text-justify">• Arabic/Urdu/English support</div>
              </div>
            </div>

            {/* Umrah Kits */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 w-full">
              <div className="flex items-center mb-3 w-full">
                <Heart className="w-5 h-5 text-emerald-600 mr-2" />
                <h5 className="font-semibold text-emerald-800">Umrah Kits</h5>
              </div>
              <p className="text-sm text-gray-600 mb-2 text-justify">Essential items for your pilgrimage</p>
              <div className="text-xs text-gray-500 space-y-1 w-full">
                <div className="text-justify">• Ihram clothing</div>
                <div className="text-justify">• Prayer mat & Tasbih</div>
                <div className="text-justify">• Umrah guidebook</div>
              </div>
            </div>

            {/* Zamzam Water */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 w-full">
              <div className="flex items-center mb-3 w-full">
                <Star className="w-5 h-5 text-emerald-600 mr-2" />
                <h5 className="font-semibold text-emerald-800">Zamzam Water</h5>
              </div>
              <p className="text-sm text-gray-600 mb-2 text-justify">Blessed water from the holy well</p>
              <div className="text-xs text-gray-500 space-y-1 w-full">
                <div className="text-justify">• Authentic Zamzam water</div>
                <div className="text-justify">• Proper packaging for travel</div>
                <div className="text-justify">• Take home blessing</div>
              </div>
            </div>
          </div>

          {/* Service Guarantee */}
          <div className="mt-8 bg-emerald-50 rounded-lg p-6 text-center w-full">
            <h4 className="text-lg font-bold text-emerald-800 mb-2">Our Service Promise</h4>
            <p className="text-gray-700 text-justify">
              We provide comprehensive support for every aspect of your pilgrimage journey, ensuring you can focus 
              entirely on your worship and spiritual connection with Allah.
            </p>
          </div>
        </div>

        {/* Contact - Full width */}
        <div className="mb-12 w-full">
          <h3 className="text-2xl font-bold text-emerald-800 mb-6 text-center">Contact Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
            <div className="text-center p-4 bg-gray-50 rounded-lg w-full">
              <Phone className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <h4 className="font-semibold text-emerald-800 mb-1">Phone</h4>
              <p className="text-gray-600">+92 XXX XXXXXXX</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg w-full">
              <Mail className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <h4 className="font-semibold text-emerald-800 mb-1">Email</h4>
              <p className="text-gray-600">info@umarahchalo.com</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg w-full">
              <MapPin className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <h4 className="font-semibold text-emerald-800 mb-1">Office</h4>
              <p className="text-gray-600">Noida, India, UP</p>
            </div>
          </div>
        </div>

        {/* Call to Action - Full width */}
        <div className="text-center w-full">
          <div className="bg-emerald-600 text-white rounded-lg p-8 w-full">
            <h3 className="text-xl font-bold mb-3">Ready to Begin Your Journey?</h3>
            <p className="mb-4 opacity-90">Let us guide you on your sacred path to the Holy Kaaba</p>
            <button className="bg-white text-emerald-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Contact Us Today
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}