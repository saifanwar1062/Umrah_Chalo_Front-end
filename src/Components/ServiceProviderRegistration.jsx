import React, { useState, useCallback, useEffect } from 'react';
import { Mail, Lock, User, Phone, Building, MapPin, ChevronDown, FileText, Search, Upload, Eye, EyeOff, ArrowRight, ArrowLeft, CheckCircle, Loader2, AlertCircle, Globe, Navigation } from 'lucide-react';
import userService from '../services/userService';
import MessageModal from '../services/MessageModal';
import { useNavigate } from 'react-router-dom';

const CountrySelector = ({ selectedCountry, onSelect, isOpen, onToggle }) => {

  const [countries, setCountries] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch countries once
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await fetch(
          "https://restcountries.com/v3.1/all?fields=name,cca2,idd,flags"
        );
        const data = await res.json();

        const countryMap = new Map();
        for (const c of data) {
          const code2 = (c.cca2 || "").toLowerCase();
          const root = c?.idd?.root || "";
          const suffixes = c?.idd?.suffixes || [""];

          // Use common name as key to avoid duplicates
          const name = c?.name?.common || "";
          if (!name) continue;

          // Only add one entry per country
          if (!countryMap.has(name)) {
            countryMap.set(name, {
              name,
              code: c.cca2 || "",
              dialCode: `${root}${suffixes[0]}`,
              flag: `https://flagcdn.com/w20/${code2}.png`,
            });
          }
        }

        // Convert to array and sort
        const countryArray = Array.from(countryMap.values());
        countryArray.sort((a, b) => a.name.localeCompare(b.name));
        setCountries(countryArray);
      } catch (error) {
        console.error('Failed to fetch countries:', error);
      }
    };

    fetchCountries();
  }, []);

  // Filter countries
  const filteredCountries = countries.filter(
    (country) =>
      country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country.dialCode.includes(searchTerm)
  );

  return (
    <div className="relative z-10">
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center px-3 py-3 border-r border-gray-300 bg-gray-50 hover:bg-gray-100 transition-colors rounded-l-lg h-full"
      >
        <img
          src={selectedCountry.flag}
          alt={`${selectedCountry.name} flag`}
          className="w-5 h-4 mr-2 object-contain"
        />
        <span className="text-sm font-medium text-gray-700 mr-1">
          {selectedCountry.dialCode}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""
            }`}
        />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={onToggle} />
          <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-64 overflow-hidden">
            <div className="p-3 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search country..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                />
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto z-50 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
              {filteredCountries.map((country) => (
                <button
                  key={`${country.code}-${country.dialCode}`}
                  type="button"
                  onClick={() => {
                    onSelect(country);
                    onToggle();
                    setSearchTerm("");
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center transition-colors"
                >
                  <img
                    src={country.flag}
                    alt={`${country.name} flag`}
                    className="w-5 h-4 mr-3 flex-shrink-0 object-contain"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {country.name}
                    </div>
                  </div>
                  <span className="text-sm text-gray-500 ml-2">
                    {country.dialCode}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Move components outside to prevent recreation on each render
const Step1 = ({
  formData,
  handleInputChange,
  handleBlur,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  errors,
  touched,
  businessTypes,
  selectedCountry,
  onCountryChange,
  isCountryDropdownOpen,
  setIsCountryDropdownOpen
}) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="relative">
        <label htmlFor="full_name" className="block text-sm font-medium text-black mb-2">
          Full Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="full_name"
            type="text"
            name="full_name"
            value={formData.full_name}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter full name"
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.full_name && errors.full_name ? 'border-red-500' : 'border-gray-300'
              }`}
          />
        </div>
        {touched.full_name && errors.full_name && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.full_name}
          </div>
        )}
      </div>

      <div className="relative">
        <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
          Email Address <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter email"
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.email && errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
          />
        </div>
        {touched.email && errors.email && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.email}
          </div>
        )}
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="relative">
        <label htmlFor="phone" className="block text-sm font-medium text-black mb-2">
          Phone Number <span className="text-red-500">*</span>
        </label>
        <div className="relative flex">
          <CountrySelector
            selectedCountry={selectedCountry}
            onSelect={onCountryChange}
            isOpen={isCountryDropdownOpen}
            onToggle={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
          />
          <div className="relative flex-1">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter phone number"
              className={`w-full pl-10 pr-4 py-3 border rounded-r-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.phone && errors.phone ? 'border-red-500' : 'border-gray-300'
                }`}
            />
          </div>
        </div>
        {touched.phone && errors.phone && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.phone}
          </div>
        )}
      </div>

      <div className="relative">
        <label htmlFor="business_type" className="block text-sm font-medium text-black mb-2">
          Business Type <span className="text-red-500">*</span>
        </label>
        <select
          id="business_type"
          name="business_type"
          value={formData.business_type}
          onChange={handleInputChange}
          onBlur={handleBlur}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.business_type && errors.business_type ? 'border-red-500' : 'border-gray-300'
            }`}
        >
          {businessTypes.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        {touched.business_type && errors.business_type && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.business_type}
          </div>
        )}
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="relative">
        <label htmlFor="password" className="block text-sm font-medium text-black mb-2">
          Password <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter password"
            className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.password && errors.password ? 'border-red-500' : 'border-gray-300'
              }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {touched.password && errors.password && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.password}
          </div>
        )}
      </div>

      <div className="relative">
        <label htmlFor="confirm_password" className="block text-sm font-medium text-black mb-2">
          Confirm Password <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="confirm_password"
            type={showConfirmPassword ? 'text' : 'password'}
            name="confirm_password"
            value={formData.confirm_password}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Confirm password"
            className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.confirm_password && errors.confirm_password ? 'border-red-500' : 'border-gray-300'
              }`}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {touched.confirm_password && errors.confirm_password && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.confirm_password}
          </div>
        )}
      </div>
    </div>
  </div>
);

const Step2 = ({
  formData,
  handleInputChange,
  handleBlur,
  setFormData,
  errors,
  touched,
  selectedBusinessCountry,
  onBusinessCountryChange,
  isBusinessCountryDropdownOpen,
  setIsBusinessCountryDropdownOpen
}) => {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  // Free API: countriesnow.space
  const BASE_URL = 'https://countriesnow.space/api/v0.1';

  // Fetch countries on component mount
  useEffect(() => {
    fetchCountries();
  }, []);

  // Fetch states when country changes
  useEffect(() => {
    if (formData.business_country) {
      fetchStates(formData.business_country);
      setFormData(prev => ({ ...prev, business_state: '', business_city: '' }));
    } else {
      setStates([]);
      setCities([]);
    }
  }, [formData.business_country]);

  // Fetch cities when state changes
  useEffect(() => {
    if (formData.business_country && formData.business_state) {
      fetchCities(formData.business_country, formData.business_state);
    } else {
      setCities([]);
    }
  }, [formData.business_state, formData.business_country]);

  // API: Get all countries
  const fetchCountries = async () => {
    setLoadingCountries(true);
    try {
      const response = await fetch(`${BASE_URL}/countries`);
      const data = await response.json();

      if (data.error === false && data.data) {
        const countryList = data.data.map(country => ({
          value: country.country,
          label: country.country,
          iso2: country.iso2,
          iso3: country.iso3
        }));

        // Sort countries alphabetically
        countryList.sort((a, b) => a.label.localeCompare(b.label));
        setCountries([{ value: '', label: 'Select Country' }, ...countryList]);
      } else {
        throw new Error('Failed to fetch countries');
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
      setCountries([{ value: '', label: 'Error loading countries' }]);
    } finally {
      setLoadingCountries(false);
    }
  };

  // API: Get states by country
  const fetchStates = async (countryName) => {
    if (!countryName) {
      setStates([]);
      return;
    }

    setLoadingStates(true);
    try {
      const response = await fetch(`${BASE_URL}/countries/states`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ country: countryName })
      });

      const data = await response.json();

      if (data.error === false && data.data && data.data.states) {
        const stateList = data.data.states.map(state => ({
          value: state.name,
          label: state.name,
          state_code: state.state_code
        }));

        stateList.sort((a, b) => a.label.localeCompare(b.label));
        setStates([{ value: '', label: 'Select State' }, ...stateList]);
      } else {
        setStates([{ value: '', label: 'No states found' }]);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      setStates([{ value: '', label: 'Error loading states' }]);
    } finally {
      setLoadingStates(false);
    }
  };

  // API: Get cities by country and state
  const fetchCities = async (countryName, stateName) => {
    if (!countryName || !stateName) {
      setCities([]);
      return;
    }

    setLoadingCities(true);
    try {
      const response = await fetch(`${BASE_URL}/countries/state/cities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ country: countryName, state: stateName })
      });

      const data = await response.json();

      if (data.error === false && data.data) {
        const cityList = data.data.map(city => ({
          value: city,
          label: city
        }));

        cityList.sort((a, b) => a.label.localeCompare(b.label));
        setCities([{ value: '', label: 'Select City' }, ...cityList]);
      } else {
        setCities([{ value: '', label: 'No cities found' }]);
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
      setCities([{ value: '', label: 'Error loading cities' }]);
    } finally {
      setLoadingCities(false);
    }
  };

  // Get current location and reverse geocode
  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setLocationLoading(true);

    try {
      // Get GPS coordinates
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      const { latitude, longitude } = position.coords;

      // Reverse geocode using OpenStreetMap Nominatim API (free)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=18`
      );

      const data = await response.json();

      if (data && data.address) {
        const { country, state, city, town, village, postcode } = data.address;

        // Find country from our countries list
        const foundCountry = countries.find(c =>
          c.label.toLowerCase() === country?.toLowerCase() ||
          c.value.toLowerCase() === country?.toLowerCase()
        );

        if (foundCountry) {
          setFormData(prev => ({
            ...prev,
            business_country: foundCountry.value,
            business_state: state || '',
            business_city: city || town || village || '',
            business_pincode: postcode || '',
            business_address: data.display_name || ''
          }));

          // Fetch states for the selected country
          await fetchStates(foundCountry.value);
        }
      }
    } catch (error) {
      console.error('Error getting location:', error);
      alert('Failed to get location. Please try again or enter manually.');
    } finally {
      setLocationLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-inter">
      {/* Location Fetch Button */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-medium text-blue-800">Auto-fill Location Details</h4>
            <p className="text-xs text-blue-600 mt-1">
              Click below to automatically fill location details using your current position
            </p>
          </div>
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={locationLoading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {locationLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Navigation className="w-4 h-4 mr-2" />
            )}
            {locationLoading ? 'Getting Location...' : 'Use Current Location'}
          </button>
        </div>
      </div>

      {/* Business Name */}
      <div className="relative">
        <label htmlFor="business_name" className="block text-sm font-medium text-black mb-2">
          Business Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="business_name"
            type="text"
            name="business_name"
            value={formData.business_name}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter business name"
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.business_name && errors.business_name ? 'border-red-500' : 'border-gray-300'
              }`}
          />
        </div>
        {touched.business_name && errors.business_name && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.business_name}
          </div>
        )}
      </div>

      {/* Business Email and Phone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative">
          <label htmlFor="business_email" className="block text-sm font-medium text-black mb-2">
            Business Email <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="business_email"
              type="email"
              name="business_email"
              value={formData.business_email}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter business email"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.business_email && errors.business_email ? 'border-red-500' : 'border-gray-300'
                }`}
            />
          </div>
          {touched.business_email && errors.business_email && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.business_email}
            </div>
          )}
        </div>

        <div className="relative">
          <label htmlFor="business_phone" className="block text-sm font-medium text-black mb-2">
            Business Phone <span className="text-red-500">*</span>
          </label>
          <div className="relative flex">
            <CountrySelector
              selectedCountry={selectedBusinessCountry}
              onSelect={onBusinessCountryChange}
              isOpen={isBusinessCountryDropdownOpen}
              onToggle={() => setIsBusinessCountryDropdownOpen(!isBusinessCountryDropdownOpen)}
            />
            <div className="relative flex-1">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="business_phone"
                type="tel"
                name="business_phone"
                value={formData.business_phone}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="Enter business phone"
                className={`w-full pl-10 pr-4 py-3 border rounded-r-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.business_phone && errors.business_phone ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
            </div>
          </div>
          {touched.business_phone && errors.business_phone && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.business_phone}
            </div>
          )}
        </div>
      </div>

      {/* Business Description */}
      <div className="relative">
        <label htmlFor="business_description" className="block text-sm font-medium text-black mb-2">
          Business Description
        </label>
        <textarea
          id="business_description"
          name="business_description"
          value={formData.business_description}
          onChange={handleInputChange}
          onBlur={handleBlur}
          placeholder="Describe your business..."
          rows={4}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.business_description && errors.business_description ? 'border-red-500' : 'border-gray-300'
            }`}
        />
        {touched.business_description && errors.business_description && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.business_description}
          </div>
        )}
      </div>

      {/* Business Address */}
      <div className="relative">
        <label htmlFor="business_address" className="block text-sm font-medium text-black mb-2">
          Business Address <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="business_address"
            type="text"
            name="business_address"
            value={formData.business_address}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter complete business address"
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.business_address && errors.business_address ? 'border-red-500' : 'border-gray-300'
              }`}
          />
        </div>
        {touched.business_address && errors.business_address && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.business_address}
          </div>
        )}
      </div>

      {/* Location Fields: Country, State, City, Pincode */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="relative">
          <label htmlFor="business_country" className="block text-sm font-medium text-black mb-2">
            Country <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              id="business_country"
              name="business_country"
              value={formData.business_country}
              onChange={handleInputChange}
              onBlur={handleBlur}
              disabled={loadingCountries}
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black disabled:opacity-50 disabled:cursor-not-allowed ${touched.business_country && errors.business_country ? 'border-red-500' : 'border-gray-300'
                }`}
            >
              {loadingCountries ? (
                <option>Loading countries...</option>
              ) : (
                countries.map(country => (
                  <option key={country.value} value={country.value} disabled={country.value === ''}>
                    {country.label}
                  </option>
                ))
              )}
            </select>
          </div>
          {touched.business_country && errors.business_country && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.business_country}
            </div>
          )}
        </div>

        <div className="relative">
          <label htmlFor="business_state" className="block text-sm font-medium text-black mb-2">
            State <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              id="business_state"
              name="business_state"
              value={formData.business_state}
              onChange={handleInputChange}
              onBlur={handleBlur}
              disabled={loadingStates || !formData.business_country}
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black disabled:opacity-50 disabled:cursor-not-allowed ${touched.business_state && errors.business_state ? 'border-red-500' : 'border-gray-300'
                }`}
            >
              {loadingStates ? (
                <option>Loading states...</option>
              ) : states.length > 0 ? (
                states.map(state => (
                  <option key={state.value} value={state.value} disabled={state.value === ''}>
                    {state.label}
                  </option>
                ))
              ) : (
                <option value="">Select country first</option>
              )}
            </select>
          </div>
          {touched.business_state && errors.business_state && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.business_state}
            </div>
          )}
        </div>

        <div className="relative">
          <label htmlFor="business_city" className="block text-sm font-medium text-black mb-2">
            City <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              id="business_city"
              name="business_city"
              value={formData.business_city}
              onChange={handleInputChange}
              onBlur={handleBlur}
              disabled={loadingCities || !formData.business_state}
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black disabled:opacity-50 disabled:cursor-not-allowed ${touched.business_city && errors.business_city ? 'border-red-500' : 'border-gray-300'
                }`}
            >
              {loadingCities ? (
                <option>Loading cities...</option>
              ) : cities.length > 0 ? (
                cities.map(city => (
                  <option key={city.value} value={city.value} disabled={city.value === ''}>
                    {city.label}
                  </option>
                ))
              ) : (
                <option value="">Select state first</option>
              )}
            </select>
          </div>
          {touched.business_city && errors.business_city && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.business_city}
            </div>
          )}
        </div>

        <div className="relative">
          <label htmlFor="business_pincode" className="block text-sm font-medium text-black mb-2">
            Pincode <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="business_pincode"
              type="text"
              name="business_pincode"
              value={formData.business_pincode}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter pincode"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.business_pincode && errors.business_pincode ? 'border-red-500' : 'border-gray-300'
                }`}
            />
          </div>
          {touched.business_pincode && errors.business_pincode && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.business_pincode}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Step3 = ({
  formData,
  handleInputChange,
  handleBlur,
  errors,
  touched,
  idTypes
}) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="relative">
        <label htmlFor="government_id_type" className="block text-sm font-medium text-black mb-2">
          Government ID Type <span className="text-red-500">*</span>
        </label>
        <select
          id="government_id_type"
          name="government_id_type"
          value={formData.government_id_type}
          onChange={handleInputChange}
          onBlur={handleBlur}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.government_id_type && errors.government_id_type ? 'border-red-500' : 'border-gray-300'
            }`}
        >
          {idTypes.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        {touched.government_id_type && errors.government_id_type && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.government_id_type}
          </div>
        )}
      </div>

      <div className="relative">
        <label htmlFor="government_id_number" className="block text-sm font-medium text-black mb-2">
          Government ID Number <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="government_id_number"
            type="text"
            name="government_id_number"
            value={formData.government_id_number}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder={`Enter ${formData.government_id_type} number`}
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.government_id_number && errors.government_id_number ? 'border-red-500' : 'border-gray-300'
              }`}
          />
        </div>
        {touched.government_id_number && errors.government_id_number && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.government_id_number}
          </div>
        )}
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="relative">
        <label htmlFor="gst_number" className="block text-sm font-medium text-black mb-2">
          GST Number (Optional)
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="gst_number"
            type="text"
            name="gst_number"
            value={formData.gst_number}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter GST number"
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.gst_number && errors.gst_number ? 'border-red-500' : 'border-gray-300'
              }`}
          />
        </div>
        {touched.gst_number && errors.gst_number && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.gst_number}
          </div>
        )}
      </div>

      <div className="relative">
        <label htmlFor="trade_license_number" className="block text-sm font-medium text-black mb-2">
          Trade License Number (Optional)
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="trade_license_number"
            type="text"
            name="trade_license_number"
            value={formData.trade_license_number}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter trade license number"
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.trade_license_number && errors.trade_license_number ? 'border-red-500' : 'border-gray-300'
              }`}
          />
        </div>
        {touched.trade_license_number && errors.trade_license_number && (
          <div className="flex items-center mt-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.trade_license_number}
          </div>
        )}
      </div>
    </div>

    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-black">Document Upload</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative">
          <label htmlFor="government_id_document" className="block text-sm font-medium text-black mb-2">
            Government ID Document <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Upload className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="government_id_document"
              type="file"
              name="government_id_document"
              onChange={handleInputChange}
              accept=".pdf,.jpg,.jpeg,.png"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.government_id_document && errors.government_id_document ? 'border-red-500' : 'border-gray-300'
                }`}
            />
          </div>
          {touched.government_id_document && errors.government_id_document && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.government_id_document}
            </div>
          )}
        </div>

        <div className="relative">
          <label htmlFor="business_logo" className="block text-sm font-medium text-black mb-2">
            Business Logo (Optional)
          </label>
          <div className="relative">
            <Upload className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="business_logo"
              type="file"
              name="business_logo"
              onChange={handleInputChange}
              accept=".jpg,.jpeg,.png"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.business_logo && errors.business_logo ? 'border-red-500' : 'border-gray-300'
                }`}
            />
          </div>
          {touched.business_logo && errors.business_logo && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.business_logo}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative">
          <label htmlFor="gst_certificate" className="block text-sm font-medium text-black mb-2">
            GST Certificate (Optional)
          </label>
          <div className="relative">
            <Upload className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="gst_certificate"
              type="file"
              name="gst_certificate"
              onChange={handleInputChange}
              accept=".pdf,.jpg,.jpeg,.png"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.gst_certificate && errors.gst_certificate ? 'border-red-500' : 'border-gray-300'
                }`}
            />
          </div>
          {touched.gst_certificate && errors.gst_certificate && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.gst_certificate}
            </div>
          )}
        </div>

        <div className="relative">
          <label htmlFor="trade_license_document" className="block text-sm font-medium text-black mb-2">
            Trade License Document (Optional)
          </label>
          <div className="relative">
            <Upload className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="trade_license_document"
              type="file"
              name="trade_license_document"
              onChange={handleInputChange}
              accept=".pdf,.jpg,.jpeg,.png"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-black ${touched.trade_license_document && errors.trade_license_document ? 'border-red-500' : 'border-gray-300'
                }`}
            />
          </div>
          {touched.trade_license_document && errors.trade_license_document && (
            <div className="flex items-center mt-1 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.trade_license_document}
            </div>
          )}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Please ensure all uploaded documents are clear and legible.
          Accepted formats: PDF, JPG, JPEG, PNG. Maximum file size: 5MB per document.
        </p>
      </div>
    </div>
  </div>
);

// Main Registration Form Component
const ServiceProviderRegistration = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState({
    name: 'India',
    code: 'IN',
    dialCode: '+91',
    flag: 'https://flagcdn.com/w20/in.png'
  });
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const navigate = useNavigate();

  // Modal state
  const [modal, setModal] = useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: ''
  });

  // Modal helper functions
  const showModal = (type, title, message) => {
    setModal({
      isOpen: true,
      type,
      title,
      message
    });
  };

  const closeModal = () => {
    setModal({
      isOpen: false,
      type: 'info',
      title: '',
      message: ''
    });
  };

  const validate = useCallback(() => {
    const newErrors = {};

    if (!formData.full_name.trim()) newErrors.full_name = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^\d{6,15}$/.test(formData.phone)) newErrors.phone = 'Phone number is invalid (6-15 digits)';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (!formData.confirm_password) newErrors.confirm_password = 'Confirm password is required';
    else if (formData.password !== formData.confirm_password) newErrors.confirm_password = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }, [errors]);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  }, []);

  const handleBack = () => {
    navigate("/");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setIsLoading(true);

    try {
      // Combine country code with phone number
      const fullPhone = selectedCountry.dialCode + formData.phone;

      const dataToSubmit = {
        full_name: formData.full_name,
        email: formData.email,
        phone: fullPhone,
        password: formData.password,
        confirm_password: formData.confirm_password
      };

      // Call the registerProvider API
      const response = await userService.registerProvider(dataToSubmit);

      // Handle successful registration
      const successMessage = response.data?.message || 'Registration successful! You can now complete your business profile in the dashboard.';

      showModal(
        'success',
        'Registration Successful!',
        successMessage
      );

      setTimeout(() => {
        navigate('/login');
      }, 2000);

      // Reset form
      setFormData({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        confirm_password: '',
      });

    } catch (error) {
      console.error('Registration failed:', error);

      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        'An unexpected error occurred. Please try again.';

      if (error.response?.status === 400) {
        const backendErrors = error.response.data;
        if (typeof backendErrors === 'object' && backendErrors !== null) {
          showModal('error', 'Validation Error', errorMessage);
          setErrors(backendErrors);
        } else {
          showModal('error', 'Registration Failed', errorMessage);
        }
      } else {
        showModal('error', 'Registration Failed', errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4">
      <div className="max-w-xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-blue-600 px-8 py-6">
            <div className="flex items-center justify-between">
              <button
                onClick={handleBack}
                className="p-2 rounded-full bg-white text-green-600 shadow-lg hover:bg-green-100 transition-transform duration-300"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-2xl font-bold text-white text-center flex-1">
                ServiceProvider Registration
              </h1>
            </div>
            <p className="text-green-100 text-center mt-2">
              Start your business journey with us
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-8 space-y-6">
            {/* Full Name */}
            <div className="relative">
              <label htmlFor="full_name" className="block text-sm font-medium text-black mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="full_name"
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  placeholder="Enter your full name"
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 bg-white/80 text-black ${touched.full_name && errors.full_name ? 'border-red-500' : 'border-gray-300'}`}
                />
              </div>
              {touched.full_name && errors.full_name && (
                <div className="flex items-center mt-1 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.full_name}
                </div>
              )}
            </div>

            {/* Email */}
            <div className="relative">
              <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  placeholder="Enter email address"
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 bg-white/80 text-black ${touched.email && errors.email ? 'border-red-500' : 'border-gray-300'}`}
                />
              </div>
              {touched.email && errors.email && (
                <div className="flex items-center mt-1 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.email}
                </div>
              )}
            </div>

            {/* Phone */}
            <div className="relative">
              <label htmlFor="phone" className="block text-sm font-medium text-black mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative flex">
                <CountrySelector
                  selectedCountry={selectedCountry}
                  onSelect={setSelectedCountry}
                  isOpen={isCountryDropdownOpen}
                  onToggle={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                />
                <div className="relative flex-1">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="Enter phone number"
                    className={`w-full pl-10 pr-4 py-3 border rounded-r-lg focus:ring-2 focus:ring-green-500 bg-white/80 text-black ${touched.phone && errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                  />
                </div>
              </div>
              {touched.phone && errors.phone && (
                <div className="flex items-center mt-1 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.phone}
                </div>
              )}
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <label htmlFor="password" className="block text-sm font-medium text-black mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="Password"
                    className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 bg-white/80 text-black ${touched.password && errors.password ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {touched.password && errors.password && (
                  <div className="flex items-center mt-1 text-red-500 text-sm">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {errors.password}
                  </div>
                )}
              </div>

              <div className="relative">
                <label htmlFor="confirm_password" className="block text-sm font-medium text-black mb-2">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id="confirm_password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="Confirm"
                    className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 bg-white/80 text-black ${touched.confirm_password && errors.confirm_password ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {touched.confirm_password && errors.confirm_password && (
                  <div className="flex items-center mt-1 text-red-500 text-sm">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {errors.confirm_password}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center px-6 py-4 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all duration-200 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Register Now'
              )}
            </button>
          </form>

          <div className="px-8 pb-8 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <button
                onClick={() => navigate('/login')}
                className="text-green-600 font-semibold hover:underline"
              >
                Log In
              </button>
            </p>
          </div>
        </div>
      </div>

      <MessageModal
        isOpen={modal.isOpen}
        onClose={closeModal}
        type={modal.type}
        title={modal.title}
        message={modal.message}
      />
    </div>
  );
};

export default ServiceProviderRegistration;
