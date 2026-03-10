import React, { useState } from 'react';
import { Calendar, Clock, RefreshCcw, Shield, Phone, Mail, MapPin, AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';

const CancellationPolicy = () => {
  const [selectedTab, setSelectedTab] = useState('timeline');
  
  const cancellationTiers = [
    {
      period: "60+ Days Before Departure",
      percentage: "25%",
      refund: "75%",
      color: "emerald",
      icon: <CheckCircle className="w-6 h-6" />
    },
    {
      period: "30-59 Days Before Departure", 
      percentage: "50%",
      refund: "50%",
      color: "yellow",
      icon: <Clock className="w-6 h-6" />
    },
    {
      period: "15-29 Days Before Departure",
      percentage: "75%",
      refund: "25%", 
      color: "orange",
      icon: <AlertTriangle className="w-6 h-6" />
    },
    {
      period: "Less than 15 Days",
      percentage: "100%",
      refund: "0%",
      color: "red",
      icon: <XCircle className="w-6 h-6" />
    }
  ];

  const nonRefundableItems = [
    "Visa processing fees and consular charges",
    "Travel insurance premiums",
    "Third-party booking fees",
    "Bank transaction charges",
    "Administrative processing fees",
    "Hotel cancellation charges (if applicable)"
  ];

  const emergencyReasons = [
    "Serious illness or medical emergency",
    "Death in immediate family",
    "Natural disasters at origin/destination",
    "Government travel restrictions",
    "Visa rejection by Saudi authorities"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 w-full">
      
      {/* Islamic Pattern Background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23047857' fill-opacity='1'%3E%3Cpath d='M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm0 0c0 11.046 8.954 20 20 20s20-8.954 20-20-8.954-20-20-20-20 8.954-20 20z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* Header Section - Full Width */}
      <div className="relative w-full bg-gradient-to-r from-emerald-800 via-green-700 to-emerald-600 text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 w-full px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            {/* Islamic Crescent and Star Symbol */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                  <RefreshCcw className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-300 rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-amber-600 rounded-full"></div>
                </div>
              </div>
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white to-emerald-100 bg-clip-text text-transparent">
              Cancellation Policy
            </h1>
            <p className="text-lg sm:text-xl text-emerald-100 max-w-3xl mx-auto leading-relaxed">
              "And whoever relies upon Allah - then He is sufficient for him. Indeed, Allah will accomplish His purpose." - Quran 65:3
            </p>
            <div className="mt-8 flex justify-center">
              <div className="bg-white/10 backdrop-blur-sm rounded-full px-6 py-2 border border-white/20">
                <span className="text-emerald-100 text-sm">Clear • Fair • Transparent</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs - Full Width */}
      <div className="relative z-10 w-full -mt-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-xl shadow-xl border border-emerald-100">
            <div className="flex flex-wrap justify-center p-2">
              {[
                { id: 'timeline', label: 'Cancellation Timeline', icon: <Calendar className="w-4 h-4" /> },
                { id: 'process', label: 'Refund Process', icon: <RefreshCcw className="w-4 h-4" /> },
                { id: 'emergency', label: 'Emergency Cases', icon: <Shield className="w-4 h-4" /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 sm:px-6 py-3 rounded-lg m-1 font-medium transition-all duration-300 ${
                    selectedTab === tab.id
                      ? 'bg-red-600 text-white shadow-lg'
                      : 'text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  {tab.icon}
                  <span className="text-sm sm:text-base">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Full Width */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="max-w-7xl mx-auto">
          
          {/* Cancellation Timeline Tab */}
          {selectedTab === 'timeline' && (
            <div className="space-y-8">
              {/* Introduction */}
              <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 border-l-4 border-emerald-500">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center mr-3">
                    <Info className="w-4 h-4 text-emerald-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Understanding Our Cancellation Policy</h2>
                </div>
                <p className="text-gray-600 leading-relaxed text-justify">
                  At Umrah Chalo, we understand that circumstances may require you to cancel your sacred journey. 
                  Our cancellation policy is designed to be fair while covering operational costs and commitments 
                  to our service providers. We strive to maintain transparency in all our policies to ensure you 
                  have complete clarity about your rights and obligations when making changes to your pilgrimage plans.
                </p>
              </div>

              {/* Cancellation Timeline Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cancellationTiers.map((tier, index) => (
                  <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-gray-100 hover:border-emerald-300 transition-all duration-300 hover:shadow-xl">
                    <div className={`bg-${tier.color}-500 text-white p-4 text-center`}>
                      <div className="flex justify-center mb-2">
                        {tier.icon}
                      </div>
                      <h3 className="font-bold text-lg">{tier.period}</h3>
                    </div>
                    <div className="p-6 text-center">
                      <div className="mb-4">
                        <div className={`text-3xl font-bold text-${tier.color}-600 mb-1`}>
                          {tier.percentage}
                        </div>
                        <div className="text-sm text-gray-500">Cancellation Fee</div>
                      </div>
                      <div className="border-t border-gray-200 pt-4">
                        <div className="text-2xl font-bold text-emerald-600 mb-1">
                          {tier.refund}
                        </div>
                        <div className="text-sm text-gray-500">Refund Amount</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Non-Refundable Items */}
              <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-xl shadow-lg p-6 sm:p-8 border border-red-200">
                <h3 className="text-2xl font-bold text-red-800 mb-6 flex items-center">
                  <XCircle className="w-6 h-6 mr-3" />
                  Non-Refundable Items
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {nonRefundableItems.map((item, index) => (
                    <div key={index} className="flex items-start space-x-3 bg-white p-4 rounded-lg shadow-sm">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-700 text-justify">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 bg-red-200 rounded-lg p-4">
                  <p className="text-red-800 font-medium text-sm text-justify">
                    <strong>Important:</strong> These charges are deducted from your refund regardless of cancellation timing. 
                    They represent costs we incur on your behalf that cannot be recovered once processing has begun.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Refund Process Tab */}
          {selectedTab === 'process' && (
            <div className="space-y-8">
              <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Refund Process Timeline</h2>
                
                <div className="relative">
                  {/* Timeline Line */}
                  <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-emerald-200 hidden sm:block"></div>
                  
                  <div className="space-y-8">
                    {[
                      {
                        step: "1",
                        title: "Cancellation Request",
                        description: "Submit cancellation request through our portal or contact customer service. Ensure you include all required details such as booking reference number and reason for cancellation.",
                        timeframe: "Immediate",
                        color: "blue"
                      },
                      {
                        step: "2", 
                        title: "Documentation Review",
                        description: "Our team reviews your booking and calculates applicable charges based on our cancellation policy. We verify all details and may request additional information if needed.",
                        timeframe: "1-2 Business Days",
                        color: "amber"
                      },
                      {
                        step: "3",
                        title: "Confirmation & Processing",
                        description: "Cancellation confirmed and refund processing initiated. You will receive an email confirmation with detailed breakdown of charges and refund amount.",
                        timeframe: "2-3 Business Days", 
                        color: "orange"
                      },
                      {
                        step: "4",
                        title: "Refund Completion",
                        description: "Refund credited to your original payment method. Processing times vary by financial institution, especially for international transactions and credit card refunds.",
                        timeframe: "7-21 Business Days",
                        color: "emerald"
                      }
                    ].map((item, index) => (
                      <div key={index} className="relative flex flex-col sm:flex-row items-start space-x-0 sm:space-x-6 space-y-4 sm:space-y-0">
                        <div className={`w-16 h-16 bg-${item.color}-500 text-white rounded-full flex items-center justify-center text-xl font-bold shadow-lg z-10 mx-auto sm:mx-0`}>
                          {item.step}
                        </div>
                        <div className="flex-1 bg-white p-6 rounded-xl shadow-md border border-gray-100">
                          <h3 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h3>
                          <p className="text-gray-600 mb-3 text-justify">{item.description}</p>
                          <div className={`inline-block bg-${item.color}-100 text-${item.color}-800 px-3 py-1 rounded-full text-sm font-medium`}>
                            {item.timeframe}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Important Notes */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 sm:p-8">
                <h3 className="text-2xl font-bold text-amber-800 mb-4">Important Refund Notes</h3>
                <div className="space-y-3 text-amber-700 text-justify">
                  <p>• Refunds are processed to the original payment method used for booking. We cannot issue refunds to alternative accounts or payment methods.</p>
                  <p>• Bank processing times may vary and are beyond our control. Some financial institutions may take additional time to post the credit to your account.</p>
                  <p>• International transactions may take additional time due to currency conversion and intermediary bank processing.</p>
                  <p>• Partial refunds apply when only some services are cancelled. The refund amount will be proportional to the unused services.</p>
                  <p>• Service provider policies may affect refund amounts. Some hotels, airlines, and other service providers have stricter cancellation policies that we must adhere to.</p>
                </div>
              </div>
            </div>
          )}

          {/* Emergency Cases Tab */}
          {selectedTab === 'emergency' && (
            <div className="space-y-8">
              <div className="bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-xl shadow-lg p-6 sm:p-8">
                <h2 className="text-3xl font-bold mb-4 text-center">Emergency Cancellation Policy</h2>
                <p className="text-emerald-100 text-center max-w-3xl mx-auto">
                  "And whoever fears Allah - He will make for him a way out" - Quran 65:2
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Emergency Reasons */}
                <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 border border-emerald-100">
                  <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <Shield className="w-6 h-6 text-emerald-600 mr-3" />
                    Qualifying Emergency Situations
                  </h3>
                  <div className="space-y-4">
                    {emergencyReasons.map((reason, index) => (
                      <div key={index} className="flex items-start space-x-3 p-4 bg-emerald-50 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 text-justify">{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Emergency Process */}
                <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 border border-amber-100">
                  <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <AlertTriangle className="w-6 h-6 text-amber-600 mr-3" />
                    Emergency Cancellation Process
                  </h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-amber-50 rounded-lg">
                      <h4 className="font-bold text-amber-800 mb-2">Required Documentation</h4>
                      <p className="text-amber-700 text-sm text-justify">
                        Medical certificates, death certificates, or official government notices must be provided within 48 hours of cancellation request. 
                        Documents should be in English or Arabic, or accompanied by certified translations. Digital copies are acceptable for initial review, 
                        but we may request originals for verification.
                      </p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-bold text-blue-800 mb-2">Enhanced Refund Terms</h4>
                      <p className="text-blue-700 text-sm text-justify">
                        Emergency cases may qualify for reduced cancellation fees or waived penalties, subject to verification. 
                        Each case is evaluated individually, and we work with service providers to minimize your financial loss. 
                        Typical emergency refunds range from 50-100% of recoverable costs, depending on circumstances.
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-bold text-green-800 mb-2">Priority Processing</h4>
                      <p className="text-green-700 text-sm text-justify">
                        Emergency cancellations receive expedited processing within 24-48 hours of document verification. 
                        Our dedicated emergency team will guide you through each step and provide regular updates. 
                        We coordinate directly with service providers to secure maximum possible refunds in these difficult situations.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Travel Insurance Recommendation */}
              
            </div>
          )}

          {/* Contact Section - Full Width */}
         

          {/* Footer Quote */}
          <div className="text-center mt-12 py-8">
            <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 border-l-4 border-emerald-500 max-w-4xl mx-auto">
              <p className="text-gray-600 italic text-lg leading-relaxed text-justify">
                "Allah does not burden a soul beyond that it can bear" - Quran 2:286
              </p>
              <p className="text-emerald-600 font-medium mt-4 text-justify">
                We are committed to making your cancellation process as smooth and fair as possible. 
                Our policies are designed with compassion while ensuring we can continue providing 
                excellent service to all our pilgrims. Please reach out to us with any questions 
                or special circumstances you may have.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CancellationPolicy;