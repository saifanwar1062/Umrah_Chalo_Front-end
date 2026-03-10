import React, { useState, useEffect } from 'react';
import {
  Star, MapPin, Phone, Mail, Award, CheckCircle, Users, Package,
  Clock, Shield, Zap, Eye, EyeOff, Loader2, X
} from 'lucide-react';
import apiClient from './apiClient';
import { revealProviderContact } from './growthPlanService';

// ─── Contact Reveal Modal ───────────────────────────────────────────────────
const ContactModal = ({ provider, onClose }) => {
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchContact = async () => {
      const result = await revealProviderContact(provider.id);
      if (result.success) {
        setContact(result.data);
      } else {
        setError(result.error);
      }
      setLoading(false);
    };
    fetchContact();
  }, [provider.id]);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-lg font-bold text-gray-900 mb-1">Contact Details</h3>
        <h3 className="text-md  text-gray-900 mb-1">{provider.business_name}</h3>
        <h3 className="text-md  text-gray-900 mb-1">{provider.business_phone}</h3>
        <h3 className="text-md  text-gray-900 mb-1">{provider.business_email}</h3>


        {loading && (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500 mr-2" />
            <span className="text-gray-600 text-sm">Loading contact...</span>
          </div>
        )}

        {error && (
          <p className="text-red-500 text-sm text-center py-4">{error}</p>
        )}

        {contact && !loading && (
          <div className="space-y-3">
            {contact.business_phone && (
              <a
                href={`tel:${contact.business_phone}`}
                className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl hover:bg-green-100 transition-colors"
              >
                <Phone className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="text-sm font-semibold text-gray-900">{contact.business_phone}</p>
                </div>
              </a>
            )}
            {contact.business_email && (
              <a
                href={`mailto:${contact.business_email}`}
                className="flex items-center space-x-3 p-3 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors"
              >
                <Mail className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-semibold text-gray-900">{contact.business_email}</p>
                </div>
              </a>
            )}
            {contact.message && (
              <p className="text-xs text-gray-400 text-center mt-2">{contact.message}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Main Component ─────────────────────────────────────────────────────────
const ServiceProviderCard = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null); // for contact modal

  useEffect(() => {
    fetchNearbyProviders();
  }, []);

  const fetchNearbyProviders = async () => {
    try {
      setLoading(true);
      setError(null);

      const userLocationData = localStorage.getItem('user_location');
      if (!userLocationData) {
        throw new Error('Location not available. Please enable location access.');
      }

      const userLocation = JSON.parse(userLocationData);
      const { latitude, longitude } = userLocation;

      if (!latitude || !longitude) {
        throw new Error('Invalid location data. Please refresh your location.');
      }

      const response = await apiClient.get('authenticate/auth/providers/nearby/', {
        params: { latitude, longitude, radius: 10, limit: 5 }
      });

      if (response.data && response.data.providers) {
        // Trust backend ordering (Growth Plan providers first, then by rating)
        // Do NOT re-sort client-side — backend applies priority_score ordering
        setProviders(response.data.providers.slice(0, 5));
      } else {
        setProviders([]);
      }

    } catch (err) {
      if (err.response) {
        const statusCode = err.response.status;
        if (statusCode === 404) setError('No providers found in your area.');
        else if (statusCode === 400) setError('Invalid location data. Please try again.');
        else if (statusCode === 401) setError('Please login to view nearby providers.');
        else setError(`Error: ${err.response.data?.message || err.response.data?.detail || 'Server error'}`);
      } else if (err.request) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(err.message || 'An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getBusinessTypeLabel = (type) => {
    const types = {
      'umrah_packages': 'Umrah Packages', 'hajj_package': 'Hajj Packages',
      'agency': 'Travel Agency', 'hotels': 'Hotels', 'transport': 'Transport',
      'jam_jam_water': 'Zam Zam Water', 'visa': 'Visa Services', 'food': 'Food Services',
      'laundry': 'Laundry', 'air_ticket_group_fare_umrah': 'Air Tickets',
      'umrah_guide': 'Umrah Guide', 'umrah_kit': 'Umrah Kit'
    };
    return types[type] || type?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${i < Math.floor(rating)
          ? 'text-yellow-400 fill-current'
          : i < rating
            ? 'text-yellow-400 fill-current opacity-50'
            : 'text-gray-300'}`}
      />
    ));

  const formatDistance = (distance) => {
    if (typeof distance === 'number') {
      return distance < 1000 ? `${Math.round(distance)}m` : `${(distance / 1000).toFixed(1)}km`;
    }
    return distance;
  };

  // ─── Loading skeleton ───────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center space-x-2 mb-4">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-lg font-medium text-gray-600">Loading top providers...</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-full h-[25rem] bg-gray-200 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg font-medium">{error}</p>
        </div>
      </div>
    );
  }

  // ─── Main render ────────────────────────────────────────────────────────
  return (
    <div className="min-h-[25vh] bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6">
      {/* Contact reveal modal */}
      {selectedProvider && (
        <ContactModal
          provider={selectedProvider}
          onClose={() => setSelectedProvider(null)}
        />
      )}

      <div className="max-w-full">
        {/* Header */}
        <div className="text-center mb-6">
          <h3 className="text-3xl font-bold text-gray-900 mb-2">
            Top Premium Service Providers
          </h3>
          <p className="text-sm text-gray-600">Ranked by Growth Plan status &amp; customer ratings</p>
        </div>

        {/* Provider Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {providers.map((provider, index) => (
            <div
              key={provider.id}
              className="relative w-full bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 border border-gray-100 overflow-hidden group"
            >
              {/* Background Gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              {/* Ranking Badge */}
              <div className="absolute top-3 left-3 z-10">
                <div className={`${index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                  index === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-500' :
                    index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-600' :
                      'bg-gradient-to-r from-blue-400 to-blue-600'
                  } text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg`}>
                  #{index + 1}
                </div>
              </div>

              {/* Badges top-right */}
              <div className="absolute top-3 right-3 z-10 flex flex-col gap-1 items-end">
                {/* Growth Plan badge */}
                {provider.has_growth_plan && (
                  <div className="bg-gradient-to-r from-green-400 to-teal-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center space-x-1 shadow-lg">
                    <Zap className="w-3 h-3" />
                    <span>Growth</span>
                  </div>
                )}
                {/* Premium / PRO badge */}
                {provider.has_premium && (
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center space-x-1 shadow-lg">
                    <Award className="w-3 h-3" />
                    <span>PRO</span>
                  </div>
                )}
              </div>

              <div className="relative p-4 h-full flex flex-col">
                {/* Logo & Header */}
                <div className="flex items-start space-x-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                    {provider.business_logo ? (
                      <img
                        src={provider.business_logo}
                        alt={provider.business_name}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <span className="text-lg font-bold text-white">
                        {(provider.business_name || '?').charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-gray-900 line-clamp-2 leading-tight mb-1">
                      {provider.business_name}
                    </h3>
                    <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                      {getBusinessTypeLabel(provider.business_type)}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-gray-600 line-clamp-2 mb-3 leading-relaxed">
                  {provider.business_description}
                </p>

                {/* Rating */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-1">
                    {renderStars(provider.average_rating || 0)}
                    <span className="text-xs font-bold text-gray-900">
                      {provider.average_rating || '—'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span className="text-xs text-gray-500">Verified</span>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <div className="flex items-center justify-center space-x-1 mb-1">
                      <Package className="w-3 h-3 text-blue-500" />
                      <span className="text-xs font-semibold text-gray-700">
                        {provider.total_packages || 0}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">Packages</span>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <div className="flex items-center justify-center space-x-1 mb-1">
                      <Users className="w-3 h-3 text-green-500" />
                      <span className="text-xs font-semibold text-gray-700">
                        {provider.total_reviews || 0}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">Reviews</span>
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-1 mb-1">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    <span className="text-xs text-gray-600 truncate">{provider.business_city}</span>
                    <span className="text-xs text-blue-600 font-medium">
                      {formatDistance(provider.distance)}
                    </span>
                  </div>
                  {/* <div className="flex items-center space-x-2">
                    <Clock className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    <span className="text-xs text-gray-600">
                      {provider.years_experience}+ yrs experience
                    </span>
                  </div> */}
                  {provider.certifications?.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <Shield className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <span className="text-xs text-gray-600 truncate">
                        {provider.certifications[0]}
                      </span>
                    </div>
                  )}
                </div>

                {/* View Contact Button */}
                <button
                  onClick={() => setSelectedProvider(provider)}
                  className={`mt-auto w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${provider.has_growth_plan
                    ? 'bg-gradient-to-r from-green-500 to-teal-500 text-white hover:from-green-600 hover:to-teal-600 shadow-md'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    }`}
                >
                  <Eye className="w-3 h-3" />
                  View Contact
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServiceProviderCard;