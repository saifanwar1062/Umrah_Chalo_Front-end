import React, { useState, useEffect } from 'react';
import { User, MapPin, Phone, Mail, Calendar, Clock, Star, BookOpen, Edit3, Camera, CheckCircle, XCircle } from 'lucide-react';
import userService from '../services/userService';
import leadService from '../services/leadService';

const PilgrimProfile = () => {
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    full_name: '',
    phone: '',
    location_address: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadProfileData();
    loadBookings();
  }, []);

  const loadProfileData = async () => {
    try {
      const response = await userService.getProfile();
      setProfile(response.data);
      setEditFormData({
        full_name: response.data.full_name || '',
        phone: response.data.phone || '',
        location_address: response.data.location_address || ''
      });
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      const data = await leadService.getMyLeads();
      // Handle both paginated and non-paginated responses
      const leads = data.results || data;
      setBookings(leads);
    } catch (error) {
      console.error('Failed to load bookings:', error);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const response = await userService.updateProfile(editFormData);
      setProfile(response.data);
      setIsEditing(false);
      // Optional: show success message
    } catch (error) {
      console.error('Failed to update profile:', error);
      // Optional: show error message
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'converted': return 'text-green-600 bg-green-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'contacted': return 'text-blue-600 bg-blue-50';
      case 'rejected': return 'text-red-600 bg-red-50';
      case 'expired': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="h-32 bg-gradient-to-r from-green-600 to-emerald-700"></div>
          <div className="px-8 py-6 -mt-16 relative">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
              <div className="relative">
                <div className="w-32 h-32 bg-white rounded-full shadow-lg flex items-center justify-center border-4 border-white">
                  <User className="w-16 h-16 text-gray-400" />
                </div>
                <button className="absolute bottom-2 right-2 bg-green-600 text-white p-2 rounded-full shadow-lg hover:bg-green-700 transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-800">{profile?.full_name || 'Pilgrim User'}</h1>
                  {profile?.is_verified && (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  )}
                </div>
                <p className="text-gray-600 mb-4">Spiritual Seeker • Pilgrim</p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="w-4 h-4" />
                    {profile?.email}
                  </div>
                  <div className="flex items-center gap-3 text-gray-600">
                    <Phone className="w-4 h-4" />
                    {profile?.phone || 'Not provided'}
                  </div>

                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    Member since {formatDate(profile?.created_at)}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                {isEditing ? <XCircle className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                {isEditing ? 'Cancel Edit' : 'Edit Profile'}
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-8 overflow-hidden">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${activeTab === 'profile'
                ? 'bg-green-600 text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Profile Details
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${activeTab === 'bookings'
                ? 'bg-green-600 text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              My Bookings
            </button>
          </div>

          <div className="p-8">
            {activeTab === 'profile' && (
              <div className="space-y-8 text-black">
                {isEditing ? (
                  <form onSubmit={handleEditSubmit} className="space-y-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-6">Edit Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                          <input
                            type="text"
                            name="full_name"
                            value={editFormData.full_name}
                            onChange={handleEditChange}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-600 focus:border-green-600"
                            placeholder="Ex: John Doe"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                          <input
                            type="tel"
                            name="phone"
                            value={editFormData.phone}
                            onChange={handleEditChange}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-600 focus:border-green-600"
                            placeholder="Ex: +91 9876543210"
                          />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Location Address</label>
                          <textarea
                            name="location_address"
                            value={editFormData.location_address}
                            onChange={handleEditChange}
                            rows="4"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-600 focus:border-green-600"
                            placeholder="Ex: 123, Main Street, New Delhi"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end gap-4">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="bg-green-600 text-white px-8 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                      >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    {/* Personal Information */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-6">Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                            <div className="bg-gray-50 px-4 py-3 rounded-lg">
                              {profile?.full_name || 'Not provided'}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <div className="bg-gray-50 px-4 py-3 rounded-lg flex items-center justify-between">
                              <span>{profile?.email}</span>
                              {profile?.is_verified ? (
                                <CheckCircle className="w-5 h-5 text-green-500" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-500" />
                              )}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                            <div className="bg-gray-50 px-4 py-3 rounded-lg">
                              {profile?.phone || 'Not provided'}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">User Type</label>
                            <div className="bg-green-50 px-4 py-3 rounded-lg text-green-700 font-medium font-bold">
                              {profile?.user_type?.charAt(0).toUpperCase() + profile?.user_type?.slice(1)}
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Member Since</label>
                            <div className="bg-gray-50 px-4 py-3 rounded-lg">
                              {formatDate(profile?.created_at)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Location Information */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-6">Location Information</h3>
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Current Location</label>
                            <div className="flex items-center gap-2 text-gray-800">
                              <MapPin className="w-5 h-5 text-blue-500" />
                              {profile?.location_address || 'Not set'}
                            </div>
                          </div>
                          {profile?.location_updated_at && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Last Updated</label>
                              <div className="flex items-center gap-2 text-gray-800">
                                <Clock className="w-5 h-5 text-blue-500" />
                                {formatDate(profile?.location_updated_at)}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'bookings' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-800">My Bookings</h3>
                  <div className="text-sm text-gray-600">
                    {bookings.length} booking(s) found
                  </div>
                </div>

                {bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-500 mb-2">No bookings yet</h4>
                    <p className="text-gray-400">Start your spiritual journey by booking your first service</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="bg-gradient-to-r from-white to-gray-50 rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="text-lg font-semibold text-gray-800 mb-1">
                                {booking.package_details?.name || booking.service_details?.title || 'Custom Lead'}
                              </h4>
                              <p className="text-gray-600 text-sm">
                                {booking.package_details?.provider?.business_name || booking.service_details?.provider?.business_name || 'N/A'}
                              </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4" />
                              {booking.package_details?.city || booking.service_details?.city || booking.departure_city || 'Location N/A'}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              Requested on {formatDate(booking.created_at)}
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                              <span className="text-sm text-gray-600">People</span>
                              <span className="text-lg font-semibold text-green-600">
                                {booking.number_of_people}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PilgrimProfile;