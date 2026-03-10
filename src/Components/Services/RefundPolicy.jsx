import React from 'react';
import { Shield, Clock, AlertCircle, CheckCircle, Phone, Mail, MapPin } from 'lucide-react';

export default function RefundPolicy() {
  const refundCategories = [
    {
      title: "Full Refund (100%)",
      color: "bg-green-50 border-green-200 text-green-800",
      icon: <CheckCircle className="w-5 h-5 text-green-600" />,
      conditions: [
        "Visa rejection by Saudi authorities",
        "Medical emergency with valid documentation",
        "Flight cancellation by airline (not weather-related)",
        "Cancellation 45+ days before departure"
      ]
    },
    {
      title: "Partial Refund (50-75%)",
      color: "bg-yellow-50 border-yellow-200 text-yellow-800",
      icon: <Clock className="w-5 h-5 text-yellow-600" />,
      conditions: [
        "Cancellation 30-44 days before departure",
        "Medical emergency without proper documentation",
        "Weather-related flight delays exceeding 48 hours",
        "Package downgrade requested by customer"
      ]
    },
    {
      title: "Minimal Refund (10-25%)",
      color: "bg-orange-50 border-orange-200 text-orange-800",
      icon: <AlertCircle className="w-5 h-5 text-orange-600" />,
      conditions: [
        "Cancellation 15-29 days before departure",
        "Change in travel dates requested by customer",
        "Room category change after booking confirmation"
      ]
    },
    {
      title: "No Refund (0%)",
      color: "bg-red-50 border-red-200 text-red-800",
      icon: <AlertCircle className="w-5 h-5 text-red-600" />,
      conditions: [
        "Cancellation less than 15 days before departure",
        "No-show at airport without prior notice",
        "Violation of terms and conditions",
        "Personal reasons without valid documentation"
      ]
    }
  ];

  const processSteps = [
    { step: 1, title: "Submit Request", desc: "Fill our online refund form with booking details" },
    { step: 2, title: "Document Review", desc: "Our team reviews your request within 3-5 business days" },
    { step: 3, title: "Approval Process", desc: "Eligible refunds are approved and processed" },
    { step: 4, title: "Refund Transfer", desc: "Amount credited back to original payment method within 7-14 days" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">


      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Title Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Refund Policy</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We understand that plans can change. Our transparent refund policy ensures fair treatment for all pilgrims while maintaining the highest standards of service.
          </p>
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-blue-800 font-medium">
              <strong>Last Updated:</strong> January 2025 | <strong>Effective:</strong> All bookings made after this date
            </p>
          </div>
        </div>

        {/* Refund Categories */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Refund Categories</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {refundCategories.map((category, index) => (
              <div key={index} className={`${category.color} border-2 rounded-xl p-6 transition-all hover:shadow-lg`}>
                <div className="flex items-center space-x-3 mb-4">
                  {category.icon}
                  <h4 className="text-xl font-bold">{category.title}</h4>
                </div>
                <ul className="space-y-2">
                  {category.conditions.map((condition, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="w-2 h-2 bg-current rounded-full mt-2 flex-shrink-0"></span>
                      <span className="text-sm font-medium">{condition}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Processing Timeline */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Refund Process</h3>
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="grid md:grid-cols-4 gap-8">
              {processSteps.map((step, index) => (
                <div key={index} className="text-center relative">
                  <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    {step.step}
                  </div>
                  <h4 className="font-bold text-gray-900 mb-2">{step.title}</h4>
                  <p className="text-gray-600 text-sm">{step.desc}</p>
                  {index < processSteps.length - 1 && (
                    <div className="hidden md:block absolute top-6 left-1/2 w-full h-0.5 bg-green-200 transform translate-x-6"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Important Terms */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-gray-900 mb-8">Important Terms & Conditions</h3>
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <Shield className="w-5 h-5 text-blue-600 mr-2" />
                  General Terms
                </h4>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>All refund requests must be submitted in writing</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Processing fee of ₹2,500 applies to all approved refunds</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Refunds processed only to original payment method</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Bank charges may apply as per bank policies</span>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <AlertCircle className="w-5 h-5 text-orange-600 mr-2" />
                  Special Conditions
                </h4>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Visa fees are non-refundable once application is submitted</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Hotel and flight penalties apply as per supplier terms</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Group booking cancellations have different terms</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Peak season bookings may have stricter policies</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
       

        {/* Footer Note */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 italic">
            "We strive to make your spiritual journey as smooth as possible. This policy ensures transparency and fairness for all our valued pilgrims."
          </p>
          <div className="mt-4 text-sm text-gray-500">
            <p>© 2025 Umrah Chalo. All rights reserved. | Registered with Ministry of Tourism, Government of India</p>
          </div>
        </div>
      </div>
    </div>
  );
}