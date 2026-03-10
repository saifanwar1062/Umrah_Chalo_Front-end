import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Scale, Shield, Plane, Calendar, Mail, Phone, MapPin } from 'lucide-react';

const TermsAndConditions = () => {
  const [expandedSection, setExpandedSection] = useState(null);

  const toggleSection = (sectionId) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId);
  };

  const sections = [
    {
      id: 'acceptance',
      title: 'Acceptance of Terms',
      icon: <Scale className="w-5 h-5" />,
      content: `By accessing and using the Umrah Chalo website and services, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our services. These terms apply to all visitors, users, and others who access or use our service.`
    },
    {
      id: 'services',
      title: 'Description of Services',
      icon: <Plane className="w-5 h-5" />,
      content: `Umrah Chalo provides comprehensive Umrah pilgrimage services including but not limited to: flight bookings, hotel accommodations in Makkah and Madinah, transportation services, visa assistance, guided tours, and travel insurance. We act as an intermediary between you and various service providers. All services are subject to availability and may vary based on your chosen package.`
    },
    {
      id: 'booking',
      title: 'Booking and Payment Terms',
      icon: <Calendar className="w-5 h-5" />,
      content: `All bookings must be accompanied by the required deposit as specified in your chosen package. Full payment is typically required 45 days before departure. We accept major credit cards, bank transfers, and installment plans where available. Prices are subject to change until full payment is received. Currency fluctuations and fuel surcharges may affect final pricing.`
    },
    {
      id: 'cancellation',
      title: 'Cancellation and Refund Policy',
      icon: <Shield className="w-5 h-5" />,
      content: `Cancellation charges apply as follows: 60+ days before departure (25% of total cost), 30-59 days (50% of total cost), 15-29 days (75% of total cost), less than 15 days (100% of total cost). Refunds are processed within 30 business days. Visa fees, processing charges, and third-party costs are non-refundable. Travel insurance is strongly recommended to protect against unforeseen circumstances.`
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Hero Section with Full Width */}
      <div className="w-full bg-gradient-to-r from-emerald-600 to-green-700 text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center text-center">
            <div className="bg-white/10 p-3 rounded-full backdrop-blur-sm mb-6">
              <Scale className="w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Terms & Conditions</h1>
            <p className="text-emerald-100 text-lg max-w-3xl mx-auto">
              Please read these terms carefully before using Umrah Chalo services
            </p>
            <div className="mt-6 text-sm text-emerald-200">
              Last Updated: January 2025
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Introduction Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-8 border border-green-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome to Umrah Chalo</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              These Terms and Conditions ("Terms") govern your use of the Umrah Chalo website and services. 
              Umrah Chalo is committed to providing exceptional pilgrimage experiences while ensuring transparency 
              and clarity in all our business relationships.
            </p>
            <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded">
              <p className="text-emerald-800 font-medium">
                By proceeding with any booking or using our services, you agree to these terms in their entirety.
              </p>
            </div>
          </div>

          {/* Expandable Sections */}
          <div className="space-y-4 mb-8">
            {sections.map((section) => (
              <div key={section.id} className="bg-white rounded-xl shadow-lg border border-green-100 overflow-hidden transition-all duration-200 hover:shadow-md">
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full px-6 py-5 md:px-8 md:py-6 text-left flexi tems-center justify-between hover:bg-green-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-opacity-50"
                  aria-expanded={expandedSection === section.id}
                  aria-controls={`section-${section.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-emerald-600">
                      {section.icon}
                    </div>
                    <h3 className="text-lg md:text-xl font-semibold text-gray-800">{section.title}</h3>
                  </div>
                  {expandedSection === section.id ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>
                {expandedSection === section.id && (
                  <div id={`section-${section.id}`} className="px-6 pb-6 md:px-8 border-t border-green-100 bg-green-50/50">
                    <p className="text-gray-600 leading-relaxed mt-4">{section.content}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Additional Terms Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100 hover:shadow-md transition-all duration-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Shield className="w-5 h-5 text-emerald-600 mr-2" />
                Privacy & Data Protection
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                We are committed to protecting your personal information. All data is processed in accordance with 
                applicable privacy laws. We use your information solely for booking purposes and service delivery.
                Your data will never be sold to third parties without your explicit consent.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100 hover:shadow-md transition-all duration-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Scale className="w-5 h-5 text-emerald-600 mr-2" />
                Limitation of Liability
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Umrah Chalo acts as an agent for various service providers. Our liability is limited to the cost 
                of services booked. We recommend comprehensive travel insurance for additional protection against 
                unforeseen circumstances during your pilgrimage.
              </p>
            </div>
          </div>

          {/* Detailed Terms Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 border border-green-100 mb-8 hover:shadow-md transition-all duration-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Additional Terms and Conditions</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Travel Documents</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Valid passport with minimum 6 months validity and required visas are your responsibility. 
                  We provide assistance but cannot guarantee visa approval. Ensure all documents are accurate and up-to-date.
                  Additional documentation may be required for special cases (minors, single parents, etc.).
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Health and Medical Requirements</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Certain vaccinations may be required. You must inform us of any medical conditions that may affect 
                  your travel. Pregnant women and individuals with serious health conditions should consult physicians 
                  before travel. We reserve the right to refuse service if we believe your health may be at risk.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Force Majeure</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  We are not liable for delays, cancellations, or changes due to circumstances beyond our control 
                  including but not limited to natural disasters, political situations, strikes, or pandemic restrictions.
                  In such cases, we will work with you to find alternative solutions where possible.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Dispute Resolution</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Any disputes will be resolved through arbitration in accordance with local jurisdiction laws. 
                  We encourage direct communication to resolve any concerns amicably before pursuing formal 
                  dispute resolution channels.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Changes to Terms</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  We reserve the right to modify these terms at any time. Changes will be posted on our website 
                  with an updated effective date. Your continued use constitutes acceptance of modified terms.
                  Material changes will be communicated to active customers via email.
                </p>
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div className="bg-gradient-to-r from-emerald-600 to-green-700 text-white rounded-xl shadow-lg p-6 md:p-8 text-center hover:shadow-xl transition-all duration-200">
            <h2 className="text-2xl font-bold mb-4">Questions About These Terms?</h2>
            <p className="text-emerald-100 mb-6 max-w-2xl mx-auto">
              If you have any questions about these Terms and Conditions, please don't hesitate to contact our 
              dedicated support team for clarification.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-emerald-100 max-w-6xl mx-auto">
              <div className="bg-white/10 p-4 rounded-lg flex flex-col items-center">
                <Mail className="w-6 h-6 mb-2" />
                <p className="font-medium">Email</p>
                <p>support@umrahchalo.com</p>
              </div>
              <div className="bg-white/10 p-4 rounded-lg flex flex-col items-center">
                <Phone className="w-6 h-6 mb-2" />
                <p className="font-medium">Phone</p>
                <p>+1-800-UMRAH-GO</p>
              </div>
              <div className="bg-white/10 p-4 rounded-lg flex flex-col items-center">
                <MapPin className="w-6 h-6 mb-2" />
                <p className="font-medium">Address</p>
                <p>123 Pilgrimage Ave, Travel City, TC 12345</p>
              </div>
            </div>
            <div className="mt-8">
              <button className="bg-white text-emerald-600 px-6 py-3 rounded-full font-semibold hover:bg-emerald-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-emerald-700">
                Contact Support
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 text-gray-500 text-sm">
            <p>© 2025 Umrah Chalo. All rights reserved. | License #: UC-2025-001 | Registered Travel Agency</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;