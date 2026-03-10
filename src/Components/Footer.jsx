import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Facebook, 
  Twitter, 
  Instagram, 
  Youtube,
  Plane,
  Star,
  Shield,
  Clock,
  Users,
  Award,
  Heart,
  ChevronRight,
  Globe
} from 'lucide-react';

const Footer = () => {
  const navigate = useNavigate(); // Add this line for navigation
  const [email, setEmail] = React.useState('');
  const [showAlert, setShowAlert] = React.useState(false);
  const [alertMessage, setAlertMessage] = React.useState('');

  const handleSubscribe = () => {
    if (email.trim()) {
      setAlertMessage('Thank you for subscribing to Umrah Chalo updates!');
      setShowAlert(true);
      setEmail('');
      setTimeout(() => setShowAlert(false), 3000);
    } else {
      setAlertMessage('Please enter a valid email address');
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 3000);
    }
  };

  const handleSocialClick = (platform) => {
    setAlertMessage(`Redirecting to ${platform}...`);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 2000);
  };

  // Updated navigation function with actual React Router navigation
  const handleNavigation = (path, displayName) => {
    if (path) {
      try {
        navigate(path); // This will actually navigate to the route
        setAlertMessage(`Navigating to ${displayName}...`);
        setShowAlert(true);
        setTimeout(() => setShowAlert(false), 2000);
      } catch (error) {
        console.error('Navigation error:', error);
        setAlertMessage(`Error navigating to ${displayName}`);
        setShowAlert(true);
        setTimeout(() => setShowAlert(false), 2000);
      }
    } else {
      setAlertMessage(`${displayName} page - Coming Soon!`);
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 2000);
    }
  };

  const services = [
    { name: 'Umrah Packages', icon: <Star className="w-4 h-4" />, path: '/umrahpackages' },
    { name: 'Flight Booking', icon: <Plane className="w-4 h-4" />, path: '/GroupBooking' },
    { name: 'Hotel Booking', icon: <MapPin className="w-4 h-4" />, path: '/HotelServices' },
    { name: 'Visa Processing', icon: <Shield className="w-4 h-4" />, path: '/VisaServices' },
    { name: 'Group Tours', icon: <Users className="w-4 h-4" />, path: '/GroupBooking' },
    { name: 'Ziyarat Tours', icon: <Award className="w-4 h-4" />, path: '/DestinationGuide' }
  ];

  const quickLinks = [
    { name: 'About Us', path: '/AboutUs' },
    { name: 'Our Services', path: '/ExplorePackages' },
    { name: 'Umrah Guide', path: '/DestinationGuide' },
    { name: 'Travel Tips', path: '/TravelTips' },
    { name: 'Contact Us', path: '/Contactus' },
    { name: 'FAQs', path: '/faq' }
  ];

  const policies = [
    { name: 'Privacy Policy', path: '/PrivacyPolicy' },
    { name: 'Terms & Conditions', path: '/TermsAndConditions' },
    { name: 'Cancellation Policy', path: '/CancellationPolicy' },
    { name: 'Refund Policy', path: '/RefundPolicy' },
    { name: 'Booking Terms', path: '/BookingTerms' }
  ];

  return (
    <footer className="bg-gradient-to-br from-emerald-900 via-teal-800 to-emerald-800 text-white relative overflow-hidden">
      {/* Alert Notification */}
      {showAlert && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg animate-pulse">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
            <span className="font-medium">{alertMessage}</span>
          </div>
        </div>
      )}

      {/* Decorative Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-400 rounded-full transform -translate-x-32 -translate-y-32"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-400 rounded-full transform translate-x-48 translate-y-48"></div>
        <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-emerald-400 rounded-full transform -translate-x-16 -translate-y-16"></div>
      </div>                                               

      {/* Newsletter Section */}
      <div className="relative z-10 border-b border-emerald-700">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <h3 className="text-2xl font-bold mb-2 text-amber-200">Stay Updated with Umrah Chalo</h3>
              <p className="text-emerald-200">Get the latest deals, travel tips, and spiritual guidance for your Umrah journey</p>
            </div>
            <div className="flex gap-3 w-full max-w-md">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                onClick={handleSubscribe}
                className="bg-amber-500 hover:bg-amber-600 px-6 py-3 rounded-lg font-medium transition-colors duration-300 transform hover:scale-105"
              >
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-6">
            <div>
              <h2 
                className="text-3xl font-bold text-amber-200 mb-2 cursor-pointer hover:text-amber-300 transition-colors"
                onClick={() => handleNavigation('/', 'Home')}
              >
                Umrah Chalo
              </h2>
              <p className="text-emerald-200 text-sm leading-relaxed">
                Your trusted partner for spiritual journeys. We provide comprehensive Umrah packages with dedicated support for a blessed pilgrimage experience.
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-emerald-200 hover:text-amber-200 transition-colors cursor-pointer">
                <Phone className="w-5 h-5" />
                <span className="text-sm">+91 9876543210</span>
              </div>
              <div className="flex items-center gap-3 text-emerald-200 hover:text-amber-200 transition-colors cursor-pointer">
                <Mail className="w-5 h-5" />
                <span className="text-sm">info@umrahchalo.com</span>
              </div>
              <div className="flex items-start gap-3 text-emerald-200 hover:text-amber-200 transition-colors cursor-pointer">
                <MapPin className="w-5 h-5 mt-0.5" />
                <span className="text-sm">123 Umrah Street, Delhi, India - 110001</span>
              </div>
            </div>

            {/* Social Media */}
            <div className="flex gap-4">
              {[
                { icon: <Facebook className="w-5 h-5" />, name: 'Facebook' },
                { icon: <Twitter className="w-5 h-5" />, name: 'Twitter' },
                { icon: <Instagram className="w-5 h-5" />, name: 'Instagram' },
                { icon: <Youtube className="w-5 h-5" />, name: 'YouTube' }
              ].map((social, index) => (
                <button
                  key={index}
                  onClick={() => handleSocialClick(social.name)}
                  className="bg-emerald-700 hover:bg-amber-500 p-3 rounded-full transition-all duration-300 transform hover:scale-110"
                >
                  {social.icon}
                </button>
              ))}
            </div>
          </div>

          {/* Our Services */}
          <div>
            <h3 className="text-xl font-bold text-amber-200 mb-6">Our Services</h3>
            <ul className="space-y-3">
              {services.map((service, index) => (
                <li key={index}>
                  <button
                    onClick={() => handleNavigation(service.path, service.name)}
                    className="flex items-center gap-3 text-emerald-200 hover:text-amber-200 transition-colors text-sm group w-full text-left"
                  >
                    {service.icon}
                    <span>{service.name}</span>
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-bold text-amber-200 mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={() => handleNavigation(link.path, link.name)}
                    className="flex items-center gap-3 text-emerald-200 hover:text-amber-200 transition-colors text-sm group w-full text-left"
                  >
                    <ChevronRight className="w-4 h-4" />
                    <span>{link.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Trust */}
          <div>
            <h3 className="text-xl font-bold text-amber-200 mb-6">Policies & Support</h3>
            <ul className="space-y-3">
              {policies.map((policy, index) => (
                <li key={index}>
                  <button
                    onClick={() => handleNavigation(policy.path, policy.name)}
                    className="flex items-center gap-3 text-emerald-200 hover:text-amber-200 transition-colors text-sm group w-full text-left"
                  >
                    <ChevronRight className="w-4 h-4" />
                    <span>{policy.name}</span>
                  </button>
                </li>
              ))}
            </ul>

            {/* Trust Badges */}
            <div className="mt-8 space-y-4">
              <h4 className="text-lg font-semibold text-amber-200">Why Choose Us?</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-emerald-200">
                  <Shield className="w-5 h-5 text-amber-400" />
                  <span className="text-sm">Secure & Trusted</span>
                </div>
                <div className="flex items-center gap-3 text-emerald-200">
                  <Clock className="w-5 h-5 text-amber-400" />
                  <span className="text-sm">24/7 Support</span>
                </div>
                <div className="flex items-center gap-3 text-emerald-200">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span className="text-sm">Best Price Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="relative z-10 border-t border-emerald-700">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-emerald-200 text-sm">
              <Heart className="w-4 h-4 text-red-400" />
              <span>© 2025 Umrah Chalo. Made with devotion for pilgrims worldwide.</span>
            </div>
            <div className="flex items-center gap-6 text-emerald-200 text-sm">
              <button
                onClick={() => handleNavigation('/terms-conditions', 'Terms of Service')}
                className="hover:text-amber-200 transition-colors"
              >
                Terms of Service
              </button>
              <button
                onClick={() => handleNavigation('/privacy-policy', 'Privacy Policy')}
                className="hover:text-amber-200 transition-colors"
              >
                Privacy Policy
              </button>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span>English</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;