import React, { useState } from 'react';
import { X, User, Phone, Mail, MapPin, Calendar, Clock, Users, IndianRupee, AlertCircle } from 'lucide-react';
import leadService from '../services/leadService';

const BookingConfirmationModal = ({ isOpen, onClose, packageData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Get user data from localStorage
  const getUserData = () => {
    try {
      const userData = localStorage.getItem('user');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  };

  const user = getUserData();

  const handleConfirmBooking = async () => {
    if (!user || !packageData) {
      setError('Missing user or package information');
      return;
    }

    // Calculate leadType directly as a variable (not state)
    const allowedTypes = [
      "visa",
      "hotel",
      "transport",
      "food",
      "laundry",
      "air_ticket",
      "umrah_guide",
      "umrah_kit",
      "jam_jam_water",
      "hajj_package",
      "umrah_package"
    ];

    const leadType = allowedTypes.includes(packageData.package_type) ? "service" : "package";
    
    setLoading(true);
    setError(null);

    try {
      const leadData = {
        lead_type: leadType,
        full_name: user.full_name || user.username,
        email: user.email,
        phone: user.phone,
        preferred_date: packageData.start_date ? packageData.start_date : null,
        number_of_people: 1,
        budget_range: packageData.final_price
          ? `₹${packageData.final_price.toLocaleString('en-IN')}`
          : null,
        departure_city: null,
        special_requirements: `Interested in booking ${packageData.name}`,
        selected_services: {
          package_name: packageData.name,
          package_type: packageData.package_type,
          duration_days: packageData.duration_days,
          provider_business_name: packageData.provider?.business_name,
          city: packageData.city,
          state: packageData.state,
          country: packageData.country,
          base_price: packageData.base_price,
          final_price: packageData.final_price,
          start_date: packageData.start_date,
          end_date: packageData.end_date,
        },
        source: "web",
        priority: 0,
        status: "pending",
      };

      // Only attach `package` if it's a package lead
      if (leadType === "package") {
        leadData.package = packageData.id;
      } else if (leadType === "service") {
        leadData.service = packageData.id;
      }

      console.log(leadData);
      
      const response = await leadService.createLead(leadData);
      
      if (response) {
        onSuccess(response);
        onClose();
      }
    } catch (error) {
      console.error('Error creating lead:', error);
      setError(error.response?.data?.message || 'Failed to create booking request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !packageData || !user) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Confirm Booking</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            disabled={loading}
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Package Information */}
        <div className="p-6 space-y-6">
          {/* Package Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Package Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center text-gray-600">
                <Calendar className="h-4 w-4 mr-2" />
                <span className="font-medium">{packageData.name}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Clock className="h-4 w-4 mr-2" />
                <span>{packageData.duration_days || packageData.duration} days</span>
              </div>
              <div className="flex items-center text-gray-600">
                <MapPin className="h-4 w-4 mr-2" />
                <span>{packageData.city || packageData.destination}, {packageData.state}, {packageData.country}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <IndianRupee className="h-4 w-4 mr-2" />
                <span className="font-semibold text-teal-600">
                  ₹{(packageData.final_price || packageData.base_price || packageData.price || 0).toLocaleString('en-IN')}
                </span>
              </div>
              {packageData.start_date && (
                <div className="flex items-center text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span>Starts: {new Date(packageData.start_date).toLocaleDateString('en-IN')}</span>
                </div>
              )}
              {packageData.provider?.business_name && (
                <div className="flex items-center text-gray-600">
                  <User className="h-4 w-4 mr-2" />
                  <span>Provider: {packageData.provider.business_name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}

          {/* Booking Information */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">Booking Request</p>
                <p>
                  This will create a booking inquiry. The service provider will contact you 
                  within 24 hours to confirm availability and provide further details.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmBooking}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Confirming...
                </>
              ) : (
                'Confirm Booking'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationModal;