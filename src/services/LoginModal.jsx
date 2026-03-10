import React from 'react';
import { X, User, Lock } from 'lucide-react';

const LoginModal = ({ isOpen, onClose, packageData, onLoginRedirect }) => {
  console.log(packageData)
  const handleLoginRedirect = () => {
    onClose();
    // Store the package ID in sessionStorage so we can return to it after login
    if (packageData?.id) {
      sessionStorage.setItem('redirectAfterLogin', `/package-details/${packageData.id}`);
    }
    // Call the parent component's navigation function
    if (onLoginRedirect) {
      onLoginRedirect('/login');
    } else {
      window.location.href = '/login';
    }
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Login Required</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Package Preview */}
          {packageData && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">You're about to book:</h3>
              <div className="text-sm text-gray-600">
                <p className="font-medium">{packageData.name}</p>
                <p>{packageData.duration_days} days • {packageData.city}, {packageData.country}</p>
                <p className="text-teal-600 font-semibold mt-1">
                  ₹{(packageData.final_price || packageData.base_price || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          )}

          {/* Login Message */}
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mb-4">
              <User className="h-6 w-6 text-teal-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Please Login First
            </h3>
            <p className="text-gray-600 text-sm">
              You need to login to your account to proceed with the booking request.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleLoginRedirect}
              className="w-full flex items-center justify-center px-4 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
            >
              <Lock className="h-4 w-4 mr-2" />
              Login to Continue
            </button>
                  </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-xs text-blue-700">
              <p className="font-medium mb-1">Why do I need to login?</p>
              <p>
                We need your contact information to process your booking request 
                and connect you with the service provider.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;