import React from 'react';
import { Shield, Eye, Lock, Users, FileText, Clock } from 'lucide-react';

const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section - Full Width */}
      <div className="bg-emerald-800 text-white w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="mb-6">
              <div className="inline-block">
                <div className="w-20 h-20 mx-auto mb-6 bg-amber-400 rounded-full flex items-center justify-center">
                  <Shield className="w-10 h-10 text-emerald-800" />
                </div>
              </div>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Privacy Policy
            </h1>
            <p className="text-emerald-100 max-w-4xl mx-auto text-lg sm:text-xl leading-relaxed text-justify">
              Your privacy is critically important to us. This comprehensive policy explains in detail how we collect, use, protect, and manage your personal information throughout your journey with us.
            </p>
            <p className="text-emerald-200 mt-6 text-base">
              Last updated: January 1, 2025
            </p>
          </div>
        </div>
      </div>

      {/* Main Content - Full Width */}
      <div className="w-full">
        {/* Quick Overview Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-xl shadow-md border p-8 mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 flex items-center justify-center sm:justify-start">
              <Eye className="w-8 h-8 text-emerald-600 mr-3" />
              Quick Overview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center p-6 bg-emerald-50 rounded-xl hover:shadow-md transition-shadow">
                <Lock className="w-10 h-10 text-emerald-600 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-3 text-lg underline">Data Protection</h3>
                <p className="text-gray-600 leading-relaxed text-justify">
                  We employ military-grade encryption and multi-layered security protocols to safeguard your sensitive information throughout all stages of data processing and storage.
                </p>
              </div>
              <div className="text-center p-6 bg-emerald-50 rounded-xl hover:shadow-md transition-shadow">
                <Users className="w-10 h-10 text-emerald-600 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-3 text-lg underline">No Sharing</h3>
                <p className="text-gray-600 leading-relaxed text-justify">
                  Your personal data remains strictly confidential. We never sell or share your information with third parties except when absolutely necessary for service delivery.
                </p>
              </div>
              <div className="text-center p-6 bg-emerald-50 rounded-xl hover:shadow-md transition-shadow">
                <FileText className="w-10 h-10 text-emerald-600 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-3 text-lg underline">Your Rights</h3>
                <p className="text-gray-600 leading-relaxed text-justify">
                  You maintain complete control over your personal data with rights to access, correct, delete, or transfer your information at any time through our secure portal.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full Width Policy Content */}
        <div className="bg-white border-t border-b border-gray-200 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="prose prose-lg max-w-none text-gray-700">
              
              {/* Section 1: Information We Collect */}
              <section className="mb-16">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 pb-4 border-b-2 border-emerald-200">
                  1. Information We Collect
                </h2>
                
                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 underline">Personal Information</h3>
                    <p className="leading-relaxed text-justify mb-6">
                      When you engage with our services for your Umrah journey, we collect comprehensive personal information necessary to facilitate your pilgrimage while complying with international travel regulations and providing personalized service:
                    </p>
                    <ul className="list-disc list-inside space-y-3 ml-4">
                      <li className="leading-relaxed text-justify">
                        <strong>Identification details:</strong> Full legal name (as it appears on your passport), date of birth, gender, nationality, and passport information including number, issue date, and expiration date
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Contact information:</strong> Current residential address, primary and secondary phone numbers, email address, and emergency contact details including relationship to you
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Travel documentation:</strong> Visa information, vaccination records, and any special requirements or accommodations needed for your journey
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Financial information:</strong> Payment card details (processed securely through PCI-compliant systems), billing address, and transaction history
                      </li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 underline">Automatic Information Collection</h3>
                    <p className="leading-relaxed text-justify">
                      Our systems automatically gather technical information to enhance security, improve user experience, and prevent fraudulent activity. This includes your IP address, browser type and version, device characteristics, operating system, referral URLs, pages visited, search terms, and navigation patterns. We utilize cookies, web beacons, and similar tracking technologies to analyze trends and administer the website, with all data being aggregated where possible to protect individual privacy.
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 2: How We Use Your Information */}
              <section className="mb-16">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 pb-4 border-b-2 border-emerald-200">
                  2. How We Use Your Information
                </h2>
                
                <div className="space-y-8">
                  <p className="leading-relaxed text-justify">
                    We process your personal information lawfully, transparently, and for specified purposes related to delivering exceptional Umrah travel services. All data handling complies with international privacy standards including GDPR and CCPA regulations:
                  </p>
                  
                  <div className="bg-gray-50 rounded-xl p-8">
                    <h3 className="text-xl font-semibold text-gray-800 mb-5 underline">Service Delivery</h3>
                    <ul className="list-disc list-inside space-y-3">
                      <li className="leading-relaxed text-justify">
                        <strong>Travel arrangements:</strong> Processing and managing all aspects of your Umrah package including flight reservations, hotel accommodations, ground transportation, and guided tours
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Document processing:</strong> Handling visa applications, permits, and other necessary travel documentation with Saudi Arabian authorities and other relevant entities
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Customer support:</strong> Providing 24/7 assistance before, during, and after your journey through multiple channels including phone, email, and live chat
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Communication:</strong> Sending essential travel updates, itinerary changes, security alerts, and health advisories related to your pilgrimage
                      </li>
                    </ul>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-8">
                    <h3 className="text-xl font-semibold text-gray-800 mb-5 underline">Service Enhancement</h3>
                    <ul className="list-disc list-inside space-y-3">
                      <li className="leading-relaxed text-justify">
                        <strong>Personalization:</strong> Tailoring our services to your preferences based on past interactions, special requests, and feedback
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Quality improvement:</strong> Analyzing service usage patterns to enhance our offerings and develop new features
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Marketing:</strong> Sending promotional materials about relevant services and special offers (only with your explicit consent)
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Legal compliance:</strong> Meeting regulatory requirements including tax reporting, financial record-keeping, and immigration documentation
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 3: Information Sharing */}
              <section className="mb-16">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 pb-4 border-b-2 border-emerald-200">
                  3. Information Sharing and Disclosure
                </h2>
                
                <div className="space-y-8">
                  <div className="bg-red-50 border border-red-200 rounded-xl p-8">
                    <h3 className="text-xl font-semibold text-red-800 mb-4 underline">Strict Confidentiality</h3>
                    <p className="text-red-700 leading-relaxed text-justify">
                      We maintain a zero-tolerance policy against selling or commercializing your personal data. Your information remains protected within our secure systems and is only disclosed under the strictest protocols when absolutely necessary for service fulfillment or legal compliance.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 underline">Controlled Disclosure</h3>
                    <p className="leading-relaxed text-justify mb-6">
                      In limited circumstances, we may share your information with carefully vetted third parties under contractual obligations that enforce equivalent privacy protections:
                    </p>
                    <ul className="list-disc list-inside space-y-3 ml-4">
                      <li className="leading-relaxed text-justify">
                        <strong>Travel partners:</strong> Airlines, hotels, transportation providers, and local guides strictly necessary to fulfill your booked services
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Government agencies:</strong> Saudi Arabian immigration authorities, embassy officials, and other regulatory bodies as required for visa processing and travel compliance
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Financial institutions:</strong> Banks and payment processors to complete transactions and prevent fraudulent activity
                      </li>
                      <li className="leading-relaxed text-justify">
                        <strong>Emergency services:</strong> Medical providers, local authorities, or embassy staff in case of health emergencies or critical situations during travel
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 4: Data Security */}
              <section className="mb-16">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 pb-4 border-b-2 border-emerald-200">
                  4. Data Security
                </h2>
                
                <div className="space-y-8">
                  <p className="leading-relaxed text-justify">
                    We implement a comprehensive security framework that combines advanced technological safeguards with rigorous organizational protocols to protect your personal information throughout its entire lifecycle:
                  </p>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-emerald-50 rounded-xl p-8">
                      <h3 className="font-semibold text-emerald-800 mb-5 text-xl underline">Technical Protections</h3>
                      <ul className="space-y-3">
                        <li className="leading-relaxed text-justify">
                          • AES-256 encryption for data at rest and TLS 1.3 for all data in transit
                        </li>
                        <li className="leading-relaxed text-justify">
                          • Multi-factor authentication and role-based access controls for all systems
                        </li>
                        <li className="leading-relaxed text-justify">
                          • Regular penetration testing and vulnerability assessments by independent security firms
                        </li>
                        <li className="leading-relaxed text-justify">
                          • Real-time intrusion detection and prevention systems with 24/7 monitoring
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-emerald-50 rounded-xl p-8">
                      <h3 className="font-semibold text-emerald-800 mb-5 text-xl underline">Organizational Measures</h3>
                      <ul className="space-y-3">
                        <li className="leading-relaxed text-justify">
                          • Comprehensive privacy training for all employees with annual certification
                        </li>
                        <li className="leading-relaxed text-justify">
                          • Strict confidentiality agreements and background checks for all personnel
                        </li>
                        <li className="leading-relaxed text-justify">
                          • Designated Data Protection Officer overseeing compliance
                        </li>
                        <li className="leading-relaxed text-justify">
                          • Incident response plan with notification procedures for data breaches
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 5: Your Rights */}
              <section className="mb-16">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 pb-4 border-b-2 border-emerald-200">
                  5. Your Privacy Rights
                </h2>
                
                <div className="space-y-8">
                  <p className="leading-relaxed text-justify">
                    You maintain significant control over your personal information with the following rights, exercisable through our secure customer portal or by contacting our Privacy Office:
                  </p>
                  
                  <div className="space-y-6">
                    <div className="flex items-start space-x-5">
                      <div className="w-3 h-3 bg-emerald-600 rounded-full mt-2 flex-shrink-0"></div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-3 text-lg underline">Right to Access</h3>
                        <p className="text-gray-700 leading-relaxed text-justify">
                          Obtain confirmation about whether we process your personal data and receive a structured, machine-readable copy of your information including processing purposes, categories of data, and any third-party recipients.
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-5">
                      <div className="w-3 h-3 bg-emerald-600 rounded-full mt-2 flex-shrink-0"></div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-3 text-lg underline">Right to Rectification</h3>
                        <p className="text-gray-700 leading-relaxed text-justify">
                          Request correction of inaccurate or incomplete personal data without undue delay, with verification procedures in place to prevent unauthorized changes to your records.
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-5">
                      <div className="w-3 h-3 bg-emerald-600 rounded-full mt-2 flex-shrink-0"></div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-3 text-lg underline">Right to Erasure</h3>
                        <p className="text-gray-700 leading-relaxed text-justify">
                          Request deletion of personal data when it's no longer necessary for its original purpose, you withdraw consent, or object to processing, except when retention is required by law.
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-5">
                      <div className="w-3 h-3 bg-emerald-600 rounded-full mt-2 flex-shrink-0"></div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-3 text-lg underline">Right to Restriction</h3>
                        <p className="text-gray-700 leading-relaxed text-justify">
                          Limit processing of your data while accuracy is verified, processing is unlawful, or you need us to retain data for legal claims despite our lack of continuing need.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-8 mt-8">
                    <p className="text-blue-800 leading-relaxed text-justify">
                      <strong>Exercising Your Rights:</strong> Submit verifiable requests through our online portal at portal.umrahchalo.com/privacy or by contacting our Data Protection Officer at dpo@umrahchalo.com. We respond to all valid requests within 30 calendar days, with one free annual request and reasonable fees for excessive or repetitive requests. We may require additional information to verify your identity before processing sensitive requests.
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 6: Data Retention */}
              <section className="mb-16">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 pb-4 border-b-2 border-emerald-200 flex items-center">
                  <Clock className="w-7 h-7 text-emerald-600 mr-3" />
                  6. Data Retention
                </h2>
                
                <div className="space-y-8">
                  <p className="leading-relaxed text-justify">
                    We retain personal data only as long as necessary to fulfill the purposes outlined in this policy, unless a longer retention period is required or permitted by law. Our retention schedule reflects both operational needs and legal requirements:
                  </p>
                  
                  <div className="bg-gray-50 rounded-xl p-8">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Data Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Retention Period</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Basis</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Booking Records</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">10 years</td>
                            <td className="px-6 py-4 text-sm text-gray-600">Saudi tourism regulations</td>
                          </tr>
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Financial Transactions</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">7 years</td>
                            <td className="px-6 py-4 text-sm text-gray-600">Tax compliance</td>
                          </tr>
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Marketing Data</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">3 years after last activity</td>
                            <td className="px-6 py-4 text-sm text-gray-600">Business operations</td>
                          </tr>
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Website Analytics</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">26 months</td>
                            <td className="px-6 py-4 text-sm text-gray-600">Service improvement</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 7: Cookies */}
              <section className="mb-16">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 pb-4 border-b-2 border-emerald-200">
                  7. Cookies and Tracking Technologies
                </h2>
                
                <div className="space-y-8">
                  <p className="leading-relaxed text-justify">
                    We utilize cookies and similar tracking technologies to enhance website functionality, analyze usage patterns, and deliver personalized content while respecting your privacy preferences:
                  </p>
                  
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8">
                    <h3 className="font-semibold text-yellow-800 mb-5 text-xl underline">Cookie Categories</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h4 className="font-semibold text-gray-800 mb-3 underline">Essential Cookies</h4>
                        <p className="text-gray-600 text-sm leading-relaxed text-justify">
                          Necessary for basic website functionality including secure login, shopping cart operation, and checkout processes. These cannot be disabled.
                        </p>
                      </div>
                      <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h4 className="font-semibold text-gray-800 mb-3 underline">Performance Cookies</h4>
                        <p className="text-gray-600 text-sm leading-relaxed text-justify">
                          Collect anonymous data about website usage to help us improve navigation, content organization, and overall user experience.
                        </p>
                      </div>
                      <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h4 className="font-semibold text-gray-800 mb-3 underline">Functionality Cookies</h4>
                        <p className="text-gray-600 text-sm leading-relaxed text-justify">
                          Remember your preferences (language, region, etc.) to personalize your experience and reduce repetitive data entry.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-xl p-8">
                    <h3 className="font-semibold text-gray-800 mb-4 text-xl underline">Cookie Management</h3>
                    <p className="leading-relaxed text-justify">
                      You can control cookie preferences through your browser settings. Most browsers allow you to block or delete cookies, though this may impact website functionality. For granular control over tracking technologies, visit our Cookie Preference Center accessible from every page footer.
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 8: Updates */}
              <section className="mb-16">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 pb-4 border-b-2 border-emerald-200">
                  8. Policy Updates
                </h2>
                
                <div className="space-y-8">
                  <p className="leading-relaxed text-justify">
                    We regularly review and update this Privacy Policy to reflect changes in our practices, services, or legal obligations. Significant changes will be communicated through multiple channels to ensure transparency:
                  </p>
                  
                  <ul className="list-disc list-inside space-y-3 ml-4">
                    <li className="leading-relaxed text-justify">
                      <strong>Website notification:</strong> Prominent banner on our homepage for 30 days following material changes
                    </li>
                    <li className="leading-relaxed text-justify">
                      <strong>Direct communication:</strong> Email to all registered users at least 15 days before changes take effect
                    </li>
                    <li className="leading-relaxed text-justify">
                      <strong>Version control:</strong> Clear revision history with effective dates available in our policy archive
                    </li>
                  </ul>
                  
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8">
                    <p className="text-emerald-800 leading-relaxed text-justify">
                      <strong>Current Version:</strong> This Privacy Policy was last updated on January 1, 2025 (Version 3.2). Previous versions remain archived for reference. We recommend reviewing this policy periodically to stay informed about how we protect your information.
                    </p>
                  </div>
                </div>
              </section>

              {/* Contact Information */}
              <section className="border-t-2 border-gray-200 pt-12">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">
                  Contact Us
                </h2>
                
                <div className="bg-emerald-50 rounded-xl p-10">
                  <p className="leading-relaxed text-justify mb-8">
                    For questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact our dedicated privacy team through any of the following channels:
                  </p>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-4 text-lg underline">General Inquiries</h3>
                      <div className="space-y-2">
                        <p className="text-gray-700">Email: privacy@umrahchalo.com</p>
                        <p className="text-gray-700">Phone: +1 (555) 123-4567</p>
                        <p className="text-gray-700">Live Chat: Available 24/7 on our website</p>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-4 text-lg underline">Data Protection Officer</h3>
                      <div className="space-y-2">
                        <p className="text-gray-700">Email: dpo@umrahchalo.com</p>
                        <p className="text-gray-700">Phone: +1 (555) 987-6543</p>
                        <p className="text-gray-700">Secure Portal: access.umrahchalo.com/dpo</p>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-4 text-lg underline">Corporate Office</h3>
                      <div className="text-gray-700">
                        <p>Umrah Chalo Inc.</p>
                        <p>123 Islamic Center Plaza</p>
                        <p>Suite 1500</p>
                        <p>New York, NY 10001</p>
                        <p>United States</p>
                      </div>
                    </div>
                  </div>
                  
                 
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;