import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Check,
  X,
  Calendar,
  CreditCard,
  Shield,
  MapPin,
  Phone,
  Mail,
  Clock,
  Users,
  AlertCircle,
  FileText,
  DollarSign,
  Plane,
  Home,
  Star,
  CheckCircle,
  XCircle,
  Info,
  Download,
  Printer,
  Share2
} from 'lucide-react';

const UmrahBookingTerms = () => {
  const [expandedSection, setExpandedSection] = useState(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [activeTab, setActiveTab] = useState('terms');

  const toggleSection = (sectionId) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId);
  };

  const bookingTermsSections = [
    {
      id: 'booking-process',
      title: 'Booking Process & Requirements',
      icon: <Calendar className="w-6 h-6" />,
      color: 'emerald',
      content: {
        description: 'Complete guide to our streamlined booking process and essential requirements for your Umrah journey.',
        details: [
          'Initial booking requires a minimum deposit of 30% of total package cost',
          'Full payment must be completed 45 days before departure date',
          'Valid passport with minimum 6 months remaining validity required',
          'Umrah visa processing takes 5-7 business days after document submission',
          'Health certificates and vaccination records may be required',
          'Travel insurance is mandatory for all pilgrims',
          'Booking confirmation will be sent within 24 hours of payment'
        ]
      }
    },
    {
      id: 'payment-terms',
      title: 'Payment Terms & Methods',
      icon: <CreditCard className="w-6 h-6" />,
      color: 'blue',
      content: {
        description: 'Flexible payment options designed to make your sacred journey accessible and convenient.',
        details: [
          'Accept major credit cards (Visa, MasterCard, American Express)',
          'Bank transfers and wire payments accepted',
          'Installment plans available for packages over $2000',
          'All payments are processed through secure SSL encryption',
          'Payment processing fees may apply (2.9% for credit cards)',
          'Refunds processed within 7-14 business days',
          'Currency conversions calculated at time of payment'
        ]
      }
    },
    {
      id: 'cancellation-policy',
      title: 'Cancellation & Refund Policy',
      icon: <XCircle className="w-6 h-6" />,
      color: 'red',
      content: {
        description: 'Transparent cancellation terms to protect both pilgrims and service providers.',
        details: [
          '90+ days before departure: 15% cancellation fee',
          '60-89 days before departure: 35% cancellation fee',
          '30-59 days before departure: 60% cancellation fee',
          '15-29 days before departure: 80% cancellation fee',
          'Less than 15 days: 100% cancellation fee (non-refundable)',
          'Medical emergencies may qualify for special consideration',
          'Travel insurance highly recommended for unexpected situations'
        ]
      }
    },
    {
      id: 'accommodation-terms',
      title: 'Accommodation & Services',
      icon: <Home className="w-6 h-6" />,
      color: 'purple',
      content: {
        description: 'Premium accommodations and comprehensive services for your spiritual journey.',
        details: [
          'Hotels are located within walking distance to Haram',
          'Room assignments based on availability and package type',
          'Daily housekeeping and 24/7 room service available',
          'Complimentary WiFi in all hotel areas',
          'Prayer time notifications and Qibla direction in rooms',
          'Halal meals provided as per package inclusions',
          'Concierge services for local guidance and assistance'
        ]
      }
    },
    {
      id: 'travel-insurance',
      title: 'Travel Insurance & Protection',
      icon: <Shield className="w-6 h-6" />,
      color: 'green',
      content: {
        description: 'Comprehensive protection plans to ensure peace of mind during your pilgrimage.',
        details: [
          'Medical coverage up to $100,000 for emergencies',
          'Trip cancellation protection for covered reasons',
          'Lost luggage and personal belongings coverage',
          '24/7 emergency assistance hotline',
          'Emergency evacuation and repatriation coverage',
          'Pre-existing medical condition coverage available',
          'COVID-19 related coverage included in premium plans'
        ]
      }
    },
    {
      id: 'health-safety',
      title: 'Health & Safety Guidelines',
      icon: <AlertCircle className="w-6 h-6" />,
      color: 'orange',
      content: {
        description: 'Essential health and safety protocols to ensure a safe and blessed journey.',
        details: [
          'Current vaccination certificates required as per Saudi regulations',
          'Health screening may be conducted at airports',
          'Emergency medical facilities available 24/7 in Makkah and Madinah',
          'All pilgrims must carry prescribed medications',
          'Group leaders trained in basic first aid',
          'Regular health and safety briefings conducted',
          'Emergency evacuation procedures clearly outlined'
        ]
      }
    }
  ];

  const quickFacts = [
    { icon: <Clock className="w-5 h-5" />, label: 'Processing Time', value: '5-7 Business Days' },
    { icon: <DollarSign className="w-5 h-5" />, label: 'Minimum Deposit', value: '30% of Package' },
    { icon: <Shield className="w-5 h-5" />, label: 'Insurance', value: 'Mandatory Coverage' },
    { icon: <Plane className="w-5 h-5" />, label: 'Airlines', value: 'Premium Partners' }
  ];

  const tabs = [
    { id: 'terms', label: 'Booking Terms', icon: <FileText className="w-5 h-5" /> },
    { id: 'packages', label: 'Package Details', icon: <Star className="w-5 h-5" /> },
    { id: 'contact', label: 'Contact Info', icon: <Phone className="w-5 h-5" /> }
  ];

  const packageFeatures = [
    { feature: 'Round-trip Flights', basic: true, premium: true, luxury: true },
    { feature: '5-Star Accommodation', basic: false, premium: true, luxury: true },
    { feature: 'Daily Breakfast', basic: true, premium: true, luxury: true },
    { feature: 'Ground Transportation', basic: true, premium: true, luxury: true },
    { feature: 'Visa Processing', basic: true, premium: true, luxury: true },
    { feature: '24/7 Support', basic: false, premium: true, luxury: true },
    { feature: 'Private Guide', basic: false, premium: false, luxury: true },
    { feature: 'VIP Services', basic: false, premium: false, luxury: true }
  ];

  const getColorClasses = (color) => {
    const colors = {
      emerald: 'from-emerald-500 to-green-600 border-emerald-200 bg-emerald-50',
      blue: 'from-blue-500 to-indigo-600 border-blue-200 bg-blue-50',
      red: 'from-red-500 to-rose-600 border-red-200 bg-red-50',
      purple: 'from-purple-500 to-violet-600 border-purple-200 bg-purple-50',
      green: 'from-green-500 to-emerald-600 border-green-200 bg-green-50',
      orange: 'from-orange-500 to-amber-600 border-orange-200 bg-orange-50'
    };
    return colors[color] || colors.emerald;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 w-full">
      {/* Header - Full width */}
      <header className="bg-gradient-to-r from-emerald-600 via-green-700 to-teal-700 text-white shadow-2xl w-full">
       
      </header>

      {/* Navigation Tabs - Full width */}
      <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-40 w-full">
        <div className="w-full px-4">
          <div className="flex space-x-8 mx-auto max-w-7xl">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-2 border-b-2 transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-600 bg-emerald-50/50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content - Full width */}
      <div className="w-full px-4 py-12">
        {/* Quick Facts Banner */}
        <div className="bg-gradient-to-r from-emerald-600 to-green-700 rounded-2xl p-6 mb-8 text-white shadow-xl max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold mb-4 text-center">Quick Booking Facts</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickFacts.map((fact, index) => (
              <div key={index} className="bg-white/20 rounded-lg p-4 text-center backdrop-blur-sm">
                <div className="flex justify-center mb-2">
                  {fact.icon}
                </div>
                <p className="text-sm text-emerald-100">{fact.label}</p>
                <p className="font-bold">{fact.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Terms Content */}
        {activeTab === 'terms' && (
          <div className="max-w-7xl mx-auto">
            {/* Introduction */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-emerald-100">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Booking Terms & Conditions</h2>
                <p className="text-lg text-gray-600 text-justify">
                  Please read these terms carefully before proceeding with your Umrah booking. 
                  These terms ensure a transparent and smooth booking experience for your sacred journey.
                </p>
              </div>

              {/* Terms Sections */}
              <div className="space-y-6">
                {bookingTermsSections.map((section) => (
                  <div 
                    key={section.id} 
                    className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300"
                  >
                    <button
                      onClick={() => toggleSection(section.id)}
                      className={`w-full p-6 text-left flex items-center justify-between hover:bg-gray-50 transition-all duration-200 ${
                        expandedSection === section.id ? 'bg-gray-50' : ''
                      }`}
                      aria-expanded={expandedSection === section.id}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-full bg-gradient-to-r ${getColorClasses(section.color).split(' ')[0]} ${getColorClasses(section.color).split(' ')[1]} text-white`}>
                          {section.icon}
                        </div>
                        <div className="flex-1 text-left">
                          <h3 className="text-xl font-bold text-gray-900">{section.title}</h3>
                          <p className="text-gray-600 text-sm mt-1 text-justify">{section.content.description}</p>
                        </div>
                      </div>
                      <div className="transition-transform duration-200">
                        {expandedSection === section.id ? (
                          <ChevronUp className="w-6 h-6 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                    </button>

                    {expandedSection === section.id && (
                      <div className={`p-6 border-t bg-gradient-to-r ${getColorClasses(section.color).split(' ')[3]} animate-slideDown`}>
                        <ul className="space-y-3">
                          {section.content.details.map((detail, index) => (
                            <li key={index} className="flex items-start space-x-3">
                              <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700 text-justify">{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Terms Acceptance */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-emerald-100 max-w-7xl mx-auto">
              <div className="flex items-center space-x-4 p-6 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl border border-emerald-200">
                <input
                  type="checkbox"
                  id="acceptTerms"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="w-5 h-5 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2"
                />
                <label htmlFor="acceptTerms" className="flex-1 text-gray-700 cursor-pointer">
                  <span className="font-semibold">I have read and agree to the Booking Terms & Conditions</span>
                  <p className="text-sm text-gray-600 mt-1 text-justify">
                    By checking this box, you acknowledge that you understand and accept all terms outlined above.
                  </p>
                </label>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                <button 
                  disabled={!acceptedTerms}
                  className={`px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
                    acceptedTerms
                      ? 'bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Proceed to Booking
                </button>
                <button className="px-8 py-4 rounded-xl font-bold text-lg bg-white text-emerald-600 border-2 border-emerald-600 hover:bg-emerald-50 transition-all duration-300">
                  Download Terms PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Package Comparison */}
        {activeTab === 'packages' && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100 max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Package Comparison</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-4 px-6 font-bold text-gray-900 w-1/4">Features</th>
                    <th className="text-center py-4 px-6 bg-blue-50 rounded-t-lg w-1/4">
                      <div className="text-lg font-bold text-blue-600">Basic Package</div>
                      <div className="text-sm text-gray-600">Starting at $1,999</div>
                    </th>
                    <th className="text-center py-4 px-6 bg-emerald-50 rounded-t-lg w-1/4">
                      <div className="text-lg font-bold text-emerald-600">Premium Package</div>
                      <div className="text-sm text-gray-600">Starting at $3,499</div>
                    </th>
                    <th className="text-center py-4 px-6 bg-purple-50 rounded-t-lg w-1/4">
                      <div className="text-lg font-bold text-purple-600">Luxury Package</div>
                      <div className="text-sm text-gray-600">Starting at $5,999</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {packageFeatures.map((item, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-6 font-medium text-gray-900 w-1/4 text-justify">{item.feature}</td>
                      <td className="text-center py-4 px-6 w-1/4">
                        {item.basic ? (
                          <Check className="w-6 h-6 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-6 h-6 text-red-400 mx-auto" />
                        )}
                      </td>
                      <td className="text-center py-4 px-6 bg-emerald-50/30 w-1/4">
                        {item.premium ? (
                          <Check className="w-6 h-6 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-6 h-6 text-red-400 mx-auto" />
                        )}
                      </td>
                      <td className="text-center py-4 px-6 w-1/4">
                        {item.luxury ? (
                          <Check className="w-6 h-6 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-6 h-6 text-red-400 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mt-8">
              {['Basic', 'Premium', 'Luxury'].map((pkg, index) => (
                <div key={pkg} className={`p-6 rounded-xl border-2 text-center ${
                  index === 1 ? 'border-emerald-500 bg-emerald-50 transform scale-105' : 'border-gray-200'
                }`}>
                  {index === 1 && (
                    <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-bold mb-4 inline-block">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-gray-900 mb-4">${pkg} Package</h3>
                  <button className={`w-full py-3 px-6 rounded-xl font-bold transition-all duration-300 ${
                    index === 1 
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}>
                    Select {pkg}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact Information */}
        {activeTab === 'contact' && (
          <div className="space-y-8 max-w-7xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
              <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Contact Information</h2>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-xl">
                    <div className="bg-blue-500 p-3 rounded-full text-white">
                      <Phone className="w-6 h-6" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-bold text-gray-900">Phone Support</h3>
                      <p className="text-gray-600">+1-800-UMRAH-GO</p>
                      <p className="text-sm text-gray-500 text-justify">24/7 Customer Support</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 p-4 bg-emerald-50 rounded-xl">
                    <div className="bg-emerald-500 p-3 rounded-full text-white">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-bold text-gray-900">Email Support</h3>
                      <p className="text-gray-600">booking@umrahchalo.com</p>
                      <p className="text-sm text-gray-500 text-justify">Response within 2 hours</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 p-4 bg-purple-50 rounded-xl">
                    <div className="bg-purple-500 p-3 rounded-full text-white">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-bold text-gray-900">Office Address</h3>
                      <p className="text-gray-600">123 Pilgrimage Avenue</p>
                      <p className="text-gray-600">Travel City, TC 12345</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl p-6 text-white">
                  <h3 className="text-2xl font-bold mb-4">Emergency Contact</h3>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <AlertCircle className="w-6 h-6" />
                      <div className="text-left">
                        <p className="font-semibold">24/7 Emergency Hotline</p>
                        <p>+1-800-EMERGENCY</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Shield className="w-6 h-6" />
                      <div className="text-left">
                        <p className="font-semibold">Travel Insurance Claims</p>
                        <p>insurance@umrahchalo.com</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Frequently Asked Questions</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                {[
                  {
                    question: "How far in advance should I book?",
                    answer: "We recommend booking 60-90 days in advance to ensure availability and better rates."
                  },
                  {
                    question: "What documents do I need?",
                    answer: "Valid passport (6+ months), photos, vaccination certificates, and completed visa application."
                  },
                  {
                    question: "Can I modify my booking?",
                    answer: "Yes, modifications are possible up to 30 days before departure (fees may apply)."
                  },
                  {
                    question: "Is travel insurance mandatory?",
                    answer: "Yes, comprehensive travel insurance is required for all pilgrims."
                  }
                ].map((faq, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-xl">
                    <h4 className="font-bold text-gray-900 mb-2 text-left">{faq.question}</h4>
                    <p className="text-gray-600 text-sm text-justify">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            max-height: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            max-height: 1000px;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default UmrahBookingTerms;