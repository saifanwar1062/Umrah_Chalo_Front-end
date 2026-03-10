import React, { useState, useCallback, useEffect } from 'react';
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, Loader2, AlertCircle, CheckCircle, MessageCircle, ArrowLeft, ChevronDown, Search } from 'lucide-react';
import authService from '../services/authService'; // Import your existing authService
import { Link, useNavigate } from 'react-router-dom';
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

        const rows = [];
        for (const c of data) {
          const code2 = (c.cca2 || "").toLowerCase();
          const root = c?.idd?.root || "";
          const suffixes = c?.idd?.suffixes || [""];

          for (const s of suffixes) {
            rows.push({
              name: c?.name?.common || "",
              code: c.cca2 || "", // ISO2
              dialCode: `${root}${s}`, // e.g. +91
              flag: `https://flagcdn.com/w20/${code2}.png`, // small flag
            });
          }
        }

        // Sort alphabetically
        rows.sort((a, b) => a.name.localeCompare(b.name));
        setCountries(rows);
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
    <div className="relative z-1">
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center px-3 py-3 border-r border-gray-300 bg-gray-50 hover:bg-gray-100 transition-colors rounded-l-lg h-full"
      >
        <img src={selectedCountry.flag} alt="" className="w-5 h-4 mr-2" />
        <span className="text-sm font-medium text-gray-700 mr-1">
          {selectedCountry.dialCode}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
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
                    alt=""
                    className="w-5 h-4 mr-3 flex-shrink-0"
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

const PhoneInput = ({ value, onChange, selectedCountry, onCountryChange, error, placeholder = "Phone number", required = false, disabled = false }) => {
  const [isCountryOpen, setIsCountryOpen] = useState(false);

  const handlePhoneChange = (e) => {
    const phone = e.target.value.replace(/\D/g, ''); // Remove non-digits
    onChange({
      target: {
        name: 'phone',
        value: phone
      }
    });
  };

  return (
    <div className="relative">
      <div className={`flex rounded-lg border focus-within:ring-2 focus-within:ring-green-500 focus-within:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm ${error ? 'border-red-300' : 'border-gray-300'} ${disabled ? 'bg-gray-50' : ''}`}>
        <CountrySelector
          selectedCountry={selectedCountry}
          onSelect={onCountryChange}
          isOpen={isCountryOpen}
          onToggle={() => setIsCountryOpen(!isCountryOpen)}
        />
        <div className="flex-1 relative">
          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="tel"
            value={value}
            onChange={handlePhoneChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            className={`w-full pl-10 pr-4 py-3 text-black rounded-r-lg focus:outline-none ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'bg-transparent'}`}
            autoComplete="tel"
          />
        </div>
      </div>
      {error && (
        <div className="flex items-center mt-1 text-red-600 text-sm">
          <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

const LoginForm = ({
  formData,
  handleInputChange,
  handlePasswordLogin,
  isLoading,
  showPassword,
  togglePasswordVisibility,
  switchToRegister,
  switchToOTPMode,
  errors,
  successMessage,
  inputType,
  selectedCountry,
  onCountryChange
}) => (
  <div className="animate-fadeIn space-y-6">
    <div className="text-center">
      <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
      <p className="text-gray-600">Sign in to your Umra Chalo account</p>
    </div>

    {successMessage && (
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center text-green-800">
          <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          <span className="text-sm font-medium">{successMessage}</span>
        </div>
      </div>
    )}

    <form onSubmit={handlePasswordLogin} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {inputType === 'email' ? 'Email Address' : 'Phone Number'}
        </label>
        
        {inputType === 'email' ? (
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email"
              required
              autoComplete="email"
              className={`w-full pl-10 pr-4 py-3 border text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm ${
                errors.email ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.email && (
              <div className="flex items-center mt-1 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                <span>{errors.email}</span>
              </div>
            )}
          </div>
        ) : (
          <PhoneInput
            value={formData.phone}
            onChange={handleInputChange}
            selectedCountry={selectedCountry}
            onCountryChange={onCountryChange}
            error={errors.phone}
            placeholder="Enter phone number"
            required
          />
        )}
        
        <div className="mt-2 text-right">
          <button
            type="button"
            onClick={() => handleInputChange({
              target: {
                name: 'switchInput',
                value: inputType === 'email' ? 'phone' : 'email'
              }
            })}
            className="text-sm text-green-600 hover:text-green-500 font-medium"
          >
            Use {inputType === 'email' ? 'phone number' : 'email'} instead
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
            className={`w-full pl-10 pr-12 py-3 border text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm ${
              errors.password ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {errors.password && (
          <div className="flex items-center mt-1 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
            <span>{errors.password}</span>
          </div>
        )}
      </div>

      {errors.general && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center text-red-800">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm">{errors.general}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <label className="flex items-center">
          <input type="checkbox" className="rounded border-gray-300 text-green-600 shadow-sm focus:border-green-300 focus:ring focus:ring-green-200 focus:ring-opacity-50" />
          <span className="ml-2 text-sm text-gray-600">Remember me</span>
        </label>
        <a href="#" className="text-sm text-green-600 hover:text-green-500">Forgot password?</a>
      </div>

      <div className="space-y-3">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center group shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              Sign In with Password
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">or</span>
          </div>
        </div>

        <button
          type="button"
          onClick={switchToOTPMode}
          disabled={!(inputType === 'email' ? formData.email : formData.phone) || isLoading}
          className="w-full bg-white border-2 border-green-600 text-green-600 hover:bg-green-50 font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center group shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <MessageCircle className="mr-2 w-5 h-5" />
          Login with OTP
        </button>
      </div>
    </form>

    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
      <p className="text-gray-600 text-sm">
        Don't have an account?{' '}
        <button
          type="button"
          onClick={switchToRegister}
          className="text-green-600 hover:text-green-500 font-medium"
        >
          Sign up
        </button>
      </p>
      <Link to="/" className="text-green-600 hover:text-green-500 font-medium text-sm">
        Home
      </Link>
    </div>
  </div>
);

const OTPForm = ({
  formData,
  handleInputChange,
  handleOTPRequest,
  handleOTPVerification,
  handleResendOTP,
  isLoading,
  otpSent,
  resendLoading,
  switchToPasswordMode,
  errors,
  successMessage,
  inputType,
  otpCountdown,
  selectedCountry,
  onCountryChange
}) => (
  <div className="animate-fadeIn space-y-6">
    <div className="text-center">
      <button
        onClick={switchToPasswordMode}
        className="inline-flex items-center text-green-600 hover:text-green-500 mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to password login
      </button>
      <h2 className="text-3xl font-bold text-gray-900 mb-2">OTP Verification</h2>
      <p className="text-gray-600">
        {otpSent 
          ? `Enter the OTP sent to your ${inputType}`
          : `We'll send an OTP to your ${inputType}`
        }
      </p>
    </div>

    {successMessage && (
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center text-green-800">
          <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          <span className="text-sm font-medium">{successMessage}</span>
        </div>
      </div>
    )}

    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {inputType === 'email' ? 'Email Address' : 'Phone Number'}
        </label>
        
        {inputType === 'email' ? (
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email"
              required
              disabled={otpSent}
              className={`w-full pl-10 pr-4 py-3 border text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm ${
                errors.email ? 'border-red-300' : 'border-gray-300'
              } ${otpSent ? 'bg-gray-50 cursor-not-allowed' : ''}`}
            />
            {errors.email && (
              <div className="flex items-center mt-1 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                <span>{errors.email}</span>
              </div>
            )}
          </div>
        ) : (
          <PhoneInput
            value={formData.phone}
            onChange={handleInputChange}
            selectedCountry={selectedCountry}
            onCountryChange={onCountryChange}
            error={errors.phone}
            placeholder="Enter phone number"
            required
            disabled={otpSent}
          />
        )}
      </div>

      {otpSent && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Enter OTP</label>
          <input
            type="text"
            name="otp"
            value={formData.otp}
            onChange={handleInputChange}
            placeholder="Enter 6-digit OTP"
            required
            maxLength="6"
            className={`w-full px-4 py-3 border text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm text-center text-lg font-mono tracking-wider ${
              errors.otp ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.otp && (
            <div className="flex items-center mt-1 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
              <span>{errors.otp}</span>
            </div>
          )}
        </div>
      )}

      {errors.general && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center text-red-800">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm">{errors.general}</span>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {!otpSent ? (
          <button
            onClick={handleOTPRequest}
            disabled={!(inputType === 'email' ? formData.email : formData.phone) || isLoading}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center group shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <MessageCircle className="mr-2 w-5 h-5" />
                Send OTP
              </>
            )}
          </button>
        ) : (
          <>
            <button
              onClick={handleOTPVerification}
              disabled={!formData.otp || isLoading || formData.otp.length !== 6}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center group shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Verify OTP & Login
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">
                Didn't receive the OTP?
              </p>
              <button
                onClick={handleResendOTP}
                disabled={resendLoading || otpCountdown > 0}
                className="text-sm text-green-600 hover:text-green-500 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {resendLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin inline mr-1" />
                    Resending...
                  </>
                ) : otpCountdown > 0 ? (
                  `Resend in ${otpCountdown}s`
                ) : (
                  'Resend OTP'
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  </div>
);

const RegisterForm = ({
  formData,
  handleInputChange,
  handleSubmit,
  isLoading,
  showPassword,
  showConfirmPassword,
  togglePasswordVisibility,
  toggleConfirmPasswordVisibility,
  switchToLogin,
  errors,
  successMessage,
  selectedCountry,
  onCountryChange
}) => (
  <div className="animate-fadeIn space-y-6">
    <div className="text-center">
      <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
      <p className="text-gray-600">Join Umra Chalo for your spiritual journey</p>
    </div>

    {successMessage && (
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center text-green-800">
          <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          <span className="text-sm font-medium">{successMessage}</span>
        </div>
      </div>
    )}

    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
          <input
            type="text"
            name="full_name"
            value={formData.full_name}
            onChange={handleInputChange}
            placeholder="Enter your full name"
            required
            autoComplete="name"
            className={`w-full pl-10 pr-4 py-3 border text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm ${
              errors.full_name ? 'border-red-300' : 'border-gray-300'
            }`}
          />
        </div>
        {errors.full_name && (
          <div className="flex items-center mt-1 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
            <span>{errors.full_name}</span>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your email"
            required
            autoComplete="email"
            className={`w-full pl-10 pr-4 py-3 border text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm ${
              errors.email ? 'border-red-300' : 'border-gray-300'
            }`}
          />
        </div>
        {errors.email && (
          <div className="flex items-center mt-1 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
            <span>{errors.email}</span>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</label>
        <PhoneInput
          value={formData.phone}
          onChange={handleInputChange}
          selectedCountry={selectedCountry}
          onCountryChange={onCountryChange}
          error={errors.phone}
          placeholder="Enter phone number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter your password"
            required
            autoComplete="new-password"
            className={`w-full pl-10 pr-12 py-3 border text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm ${
              errors.password ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {errors.password && (
          <div className="flex items-center mt-1 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
            <span>{errors.password}</span>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            name="confirm_password"
            value={formData.confirm_password}
            onChange={handleInputChange}
            placeholder="Confirm your password"
            required
            autoComplete="new-password"
            className={`w-full pl-10 pr-12 py-3 border text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/80 backdrop-blur-sm ${
              errors.confirm_password ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          <button
            type="button"
            onClick={toggleConfirmPasswordVisibility}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10"
          >
            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {errors.confirm_password && (
          <div className="flex items-center mt-1 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
            <span>{errors.confirm_password}</span>
          </div>
        )}
      </div>

      {errors.general && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center text-red-800">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm">{errors.general}</span>
          </div>
        </div>
      )}

      <div className="flex items-start">
        <input
          type="checkbox"
          required
          className="rounded border-gray-300 text-green-600 shadow-sm focus:border-green-300 focus:ring focus:ring-green-200 focus:ring-opacity-50 mt-1"
        />
        <label className="ml-2 text-sm text-gray-600">
          I agree to the{' '}
          <Link to="/TermsAndConditions" className="text-green-600 hover:text-green-500">Terms of Service</Link>
          {' '}and{' '}
          <Link to="/PrivacyPolicy" className="text-green-600 hover:text-green-500">Privacy Policy</Link>
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center group shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <>
            Create Account
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </>
        )}
      </button>
    </form>

    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
      <p className="text-gray-600 text-sm">
        Already have an account?{' '}
        <button
          type="button"
          onClick={switchToLogin}
          className="text-green-600 hover:text-green-500 font-medium"
        >
          Sign in
        </button>
      </p>
      <Link to="/" className="text-green-600 hover:text-green-500 font-medium text-sm">
        Home
      </Link>
    </div>
  </div>
);

const UserAuth = () => {
  const [currentView, setCurrentView] = useState('login'); // 'login', 'register', 'otp'
  const [inputType, setInputType] = useState('email'); // 'email' or 'phone'
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    full_name: '',
    otp: ''
  });
  const navigate=useNavigate()
  const [selectedCountry, setSelectedCountry] = useState({
    name: 'India',
    code: 'IN',
    dialCode: '+91',
    flag: 'https://flagcdn.com/w20/in.png'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer;
    if (otpCountdown > 0) {
      timer = setTimeout(() => setOtpCountdown(otpCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpCountdown]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    
    if (name === 'switchInput') {
      setInputType(value);
      setErrors({});
      return;
    }
    
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear specific field errors
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Clear general errors
    if (errors.general) {
      setErrors(prev => ({ ...prev, general: '' }));
    }
  }, [errors]);

  const handleCountryChange = useCallback((country) => {
    setSelectedCountry(country);
  }, []);

  const validateForm = () => {
    const newErrors = {};
    
    if (currentView === 'register') {
      if (!formData.full_name.trim()) {
        newErrors.full_name = 'Full name is required';
      }
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Please enter a valid email';
      }
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
      if (formData.password !== formData.confirm_password) {
        newErrors.confirm_password = 'Passwords do not match';
      }
      if (formData.phone && !/^\d{10,15}$/.test(formData.phone)) {
        newErrors.phone = 'Please enter a valid phone number';
      }
    } else {
      if (inputType === 'email') {
        if (!formData.email.trim()) {
          newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
          newErrors.email = 'Please enter a valid email';
        }
      } else {
        if (!formData.phone.trim()) {
          newErrors.phone = 'Phone number is required';
        } else if (!/^\d{10,15}$/.test(formData.phone)) {
          newErrors.phone = 'Please enter a valid phone number';
        }
      }
      
      if (currentView === 'login' && !formData.password) {
        newErrors.password = 'Password is required';
      }
      
      if (currentView === 'otp' && otpSent && !formData.otp) {
        newErrors.otp = 'OTP is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

 const handlePasswordLogin = async (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  setIsLoading(true);
  try {
    const loginData = inputType === 'email' 
      ? { email: formData.email, password: formData.password }
      : { phone: `${selectedCountry.dialCode}${formData.phone}`, password: formData.password };

    const response = await authService.login(loginData);
    console.log(response);

    if (response.status===200) {
      setSuccessMessage('Login successful! Redirecting...');

      // Navigate based on user type
      const userType = response.data.user.user_type;
       if (userType === 'super_admin' || userType === 'admin' || userType === 'provider') {
          navigate('/main-layout');
        } else if (userType === 'pilgrim') {
          navigate('/');
        } else {
          navigate('/'); // fallback route
        }
    
    } else {
      setErrors({ general: response.data.message || 'Login failed. Please try again.' });
    }
  } catch (error) {
    setErrors({ general: 'An error occurred. Please try again.' });
  } finally {
    setIsLoading(false);
  }
};

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const registerData = {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        confirm_password:formData.confirm_password,
        ...(formData.phone && { phone: `${selectedCountry.dialCode}${formData.phone}` })
      };

      const response = await authService.register(registerData);
      
      if (response.status===201) {
        setSuccessMessage('Account created successfully! Please check your email for verification.');
        // Clear form or redirect to login
        setTimeout(() => {
          setCurrentView('login');
          setSuccessMessage('');
        }, 2000);
      } else {
        setErrors({ general: response.message || 'Registration failed. Please try again.' });
      }
    } catch (error) {
      setErrors({ general: 'An error occurred. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

const handleOTPRequest = async () => {
  if (!validateForm()) return;

  setIsLoading(true);
  try {
    const payload =
      inputType === "email"
        ? { email: formData.email, phone: "" }
        : { email: "", phone: `${selectedCountry.dialCode}${formData.phone}` };

    const response = await authService.requestOTPLogin(payload);

    if (response.status === 200) {
      setOtpSent(true);
      setOtpCountdown(60); // 60 second countdown
      setSuccessMessage(`OTP sent to your ${inputType}!`);
    } else {
      setErrors({
        general: response.message || "Failed to send OTP. Please try again.",
      });
    }
  } catch (error) {
    setErrors({ general: "An error occurred. Please try again." });
  } finally {
    setIsLoading(false);
  }
};

  const handleOTPVerification = async () => {
  if (!validateForm()) return;

  setIsLoading(true);
  try {
    const verificationData = {
      purpose: "login",
      otp: formData.otp,
      ...(inputType === 'email' 
        ? { email: formData.email }
        : { phone: `${selectedCountry.dialCode}${formData.phone}` })
    };

    const response = await authService.verifyOTP(verificationData);
   
    if (response.status === 200) {
      setSuccessMessage('OTP verified! Logging you in...');

      // Navigate based on user type
      const userType = response.data.user.user_type;
      
        if (userType === 'super_admin' || userType === 'admin' || userType === 'provider') {
          navigate('/main-layout');
        } else if (userType === 'pilgrim') {
          navigate('/');
        } else {
          navigate('/'); // fallback route
        }
        } else {
      setErrors({ general: response.data.message || 'Invalid OTP. Please try again.' });
    }
  } catch (error) {
    setErrors({ general: 'An error occurred. Please try again.' });
  } finally {
    setIsLoading(false);
  }
};

  const handleResendOTP = async () => {
    setResendLoading(true);
    try {
      await handleOTPRequest();
    } finally {
      setResendLoading(false);
    }
  };

  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);

  const switchToRegister = () => {
    setCurrentView('register');
    setErrors({});
    setSuccessMessage('');
  };

  const switchToLogin = () => {
    setCurrentView('login');
    setErrors({});
    setSuccessMessage('');
    setOtpSent(false);
    setFormData(prev => ({ ...prev, otp: '' }));
  };

  const switchToOTPMode = () => {
    setCurrentView('otp');
    setErrors({});
    setSuccessMessage('');
  };

  const switchToPasswordMode = () => {
    setCurrentView('login');
    setErrors({});
    setSuccessMessage('');
    setOtpSent(false);
    setFormData(prev => ({ ...prev, otp: '' }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-8">
          {currentView === 'login' && (
            <LoginForm
              formData={formData}
              handleInputChange={handleInputChange}
              handlePasswordLogin={handlePasswordLogin}
              isLoading={isLoading}
              showPassword={showPassword}
              togglePasswordVisibility={togglePasswordVisibility}
              switchToRegister={switchToRegister}
              switchToOTPMode={switchToOTPMode}
              errors={errors}
              successMessage={successMessage}
              inputType={inputType}
              selectedCountry={selectedCountry}
              onCountryChange={handleCountryChange}
            />
          )}

          {currentView === 'register' && (
            <RegisterForm
              formData={formData}
              handleInputChange={handleInputChange}
              handleSubmit={handleRegister}
              isLoading={isLoading}
              showPassword={showPassword}
              showConfirmPassword={showConfirmPassword}
              togglePasswordVisibility={togglePasswordVisibility}
              toggleConfirmPasswordVisibility={toggleConfirmPasswordVisibility}
              switchToLogin={switchToLogin}
              errors={errors}
              successMessage={successMessage}
              selectedCountry={selectedCountry}
              onCountryChange={handleCountryChange}
            />
          )}

          {currentView === 'otp' && (
            <OTPForm
              formData={formData}
              handleInputChange={handleInputChange}
              handleOTPRequest={handleOTPRequest}
              handleOTPVerification={handleOTPVerification}
              handleResendOTP={handleResendOTP}
              isLoading={isLoading}
              otpSent={otpSent}
              resendLoading={resendLoading}
              switchToPasswordMode={switchToPasswordMode}
              errors={errors}
              successMessage={successMessage}
              inputType={inputType}
              otpCountdown={otpCountdown}
              selectedCountry={selectedCountry}
              onCountryChange={handleCountryChange}
            />
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default UserAuth;