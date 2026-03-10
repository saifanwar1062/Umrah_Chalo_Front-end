import React, { useState, useEffect } from 'react';
import {
  Upload, Plus, X, Save, Eye, Calendar, MapPin,
  DollarSign, Users, Clock, Star, Loader, Lock, Crown
} from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { eachDayOfInterval, format, isValid, parseISO } from 'date-fns';
import apiClient from '../../services/apiClient';
import AlertModal from '../../services/AlertModal';
import userService from '../../services/userService';


const UploadService = () => {
  // State
  const [activeTab, setActiveTab] = useState('individual');
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [serviceImages, setServiceImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [provider, setProvider] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [isUltraPremium, setIsUltraPremium] = useState(false);
  const [isGrowthPlan, setIsGrowthPlan] = useState(false);
  const [isBasicPlan, setIsBasicPlan] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [editingPackage, setEditingPackage] = useState(null);
  const [dateRange, setDateRange] = useState([null, null]);
  const [personalImagePreviews, setPersonalImagePreviews] = useState([]);
  const [startDate, endDate] = dateRange;

  // Form Data
  const [formData, setFormData] = useState({
    // Service fields
    title: '',
    description: '',
    short_description: '',
    service_type: '',
    category: '',
    price: '',
    original_price: '',
    duration: '',
    duration_in_days: '',
    city: '',
    state: '',
    country: 'Saudi Arabia',
    available_from: '',
    available_to: '',
    is_always_available: true,
    features: [''],
    inclusions: [''],
    exclusions: [''],
    contact_phone: '',
    contact_email: '',
    booking_requirements: '',

    // Air Ticket specific fields
    departure_date: '',
    return_date: '',
    departure_city: '',
    arrival_city: '',
    airline: '',
    seat_availability: '',
    flight_from: '',
    flight_to: '',
    flight_class: 'economy',
    flight_direct_via: 'direct',
    availability_dates: [], // For multiple dates
    date_wise_seats: {}, // { '2024-01-15': 50, '2024-01-20': 30 }

    // Zamzam Water specific fields
    water_capacity: '',
    water_capacity_liters: '',
    water_source: '',
    packaging_type: 'bottle',

    // Hotel specific fields
    hotel_star_rating: '',
    hotel_room_type: '',

    // Transport specific fields
    transport_type: 'bus',
    vehicle_capacity: '',
    pickup_location: '',
    drop_location: '',
    custom_transport_type: '',

    // Package specific fields
    name: '',
    package_type: 'umrah',
    package_category: 'economy',
    base_price: '',
    discounted_price: '',
    start_date: '',
    end_date: '',
    booking_deadline: '',
    max_capacity: '',
    duration_days: '',
    selectedServices: [],
    availableDates: [],
    itinerary: [],

    // Common fields
    images: [],
    featured_image: '',
    uploaded_images: [],
    video: null,
    meta_title: '',
    meta_description: ''
  });

  // Alert Modal State
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    onConfirm: null,
    onCancel: null,
    showCancel: false,
    confirmText: 'OK',
    cancelText: 'Cancel'
  });

  // Business Type to Service Type Mapping
  const BUSINESS_TYPE_SERVICE_MAPPING = {
    'individual': ['air_ticket', 'hotel', 'transport', 'food', 'laundry', 'umrah_guide', 'umrah_kit', 'jam_jam_water', 'visa'],
    'company': ['air_ticket', 'hotel', 'transport', 'food', 'laundry', 'umrah_guide', 'umrah_kit', 'jam_jam_water', 'visa'],
    'agency': ['air_ticket', 'hotel', 'transport', 'food', 'laundry', 'umrah_guide', 'umrah_kit', 'jam_jam_water', 'visa', 'hajj_package', 'umrah_packages'],
    'visa': ['visa'],
    'hotels': ['hotel'],
    'transport': ['transport'],
    'food': ['food'],
    'laundry': ['laundry'],
    'air_ticket_group_fare_umrah': ['air_ticket'],
    'umrah_guide': ['umrah_guide'],
    'umrah_kit': ['umrah_kit'],
    'jam_jam_water': ['jam_jam_water'],
    'hajj_package': ['hajj_package'],
    'umrah_packages': ['umrah_packages'],
    // Modified for full_package business type - they can only upload packages
    'full_package': [] // Empty array means no individual services
  };

  // Business types allowed to upload packages

  const PACKAGE_ALLOWED_BUSINESS_TYPES = [
    'individual', 'company', 'agency', 'full_package',
    'umrah_packages', 'hajj_package', 'visa', 'hotels',
    'transport', 'food', 'laundry', 'air_ticket_group_fare_umrah',
    'umrah_guide', 'umrah_kit', 'jam_jam_water'
  ];
  // Indian Airports List
  const INDIAN_AIRPORTS = [
    { name: "Delhi (DEL)", city: "Delhi" },
    { name: "Mumbai (BOM)", city: "Mumbai" },
    { name: "Bangalore (BLR)", city: "Bangalore" },
    { name: "Chennai (MAA)", city: "Chennai" },
    { name: "Kolkata (CCU)", city: "Kolkata" },
    { name: "Hyderabad (HYD)", city: "Hyderabad" },
    { name: "Ahmedabad (AMD)", city: "Ahmedabad" },
    { name: "Kochi (COK)", city: "Kochi" },
    { name: "Goa (GOI)", city: "Goa" },
    { name: "Pune (PNQ)", city: "Pune" },
    { name: "Jaipur (JAI)", city: "Jaipur" },
    { name: "Lucknow (LKO)", city: "Lucknow" },
    { name: "Amritsar (ATQ)", city: "Amritsar" },
    { name: "Srinagar (SXR)", city: "Srinagar" },
    { name: "Varanasi (VNS)", city: "Varanasi" },
    { name: "Patna (PAT)", city: "Patna" },
    { name: "Guwahati (GAU)", city: "Guwahati" },
    { name: "Bhubaneswar (BBI)", city: "Bhubaneswar" },
    { name: "Indore (IDR)", city: "Indore" },
    { name: "Chandigarh (IXC)", city: "Chandigarh" },
    { name: "Coimbatore (CJB)", city: "Coimbatore" },
    { name: "Tiruchirappalli (TRZ)", city: "Tiruchirappalli" },
    { name: "Madurai (IXM)", city: "Madurai" },
    { name: "Raipur (RPR)", city: "Raipur" },
    { name: "Ranchi (IXR)", city: "Ranchi" },
    { name: "Visakhapatnam (VTZ)", city: "Visakhapatnam" },
    { name: "Surat (STV)", city: "Surat" },
    { name: "Nagpur (NAG)", city: "Nagpur" },
    { name: "Jodhpur (JDH)", city: "Jodhpur" },
    { name: "Udaipur (UDR)", city: "Udaipur" },
  ];

  // All Service Types
  const ALL_SERVICE_TYPES = [
    { value: 'air_ticket', label: 'Air Ticket Group Fare Umrah', icon: '✈️' },
    { value: 'hotel', label: 'Hotels', icon: '🏨' },
    { value: 'transport', label: 'Transport', icon: '🚌' },
    { value: 'food', label: 'Food', icon: '🍽️' },
    { value: 'laundry', label: 'Laundry', icon: '👔' },
    { value: 'umrah_guide', label: 'Umrah Guide', icon: '🧭' },
    { value: 'umrah_kit', label: 'Umrah Kit', icon: '🎒' },
    { value: 'jam_jam_water', label: 'Jam Jam Water', icon: '💧' },
    { value: 'visa', label: 'Visa', icon: '📄' },
  ];

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // Load provider data
      const providerData = await userService.getProvider();
      setProvider(providerData.data);

      // Load subscription data
      const subData = await apiClient.get('subscriptions/subscriptions/current/');
      console.log(subData.data.plan_details)
      setSubscription(subData.data);
      const planType = subData?.data?.plan_details?.plan_type;
      setIsUltraPremium(planType === 'ultra_premium');
      setIsGrowthPlan(planType === 'growth');
      setIsBasicPlan(planType === 'basic');

      // Load categories and images
      await loadCategories();
      await loadServiceImages();
    } catch (error) {
      console.error("Failed to fetch initial data:", error);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await apiClient.get('services-pack/categories/');
      setCategories(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadServiceImages = async () => {
    try {
      const response = await apiClient.get('services-pack/images/');
      setServiceImages(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading service images:', error);
    }
  };

  // Helper functions
  const showAlertModal = (options) => {
    setAlertModal({
      isOpen: true,
      title: options.title || 'Notification',
      message: options.message || '',
      type: options.type || 'info',
      onConfirm: options.onConfirm || null,
      onCancel: options.onCancel || null,
      showCancel: options.showCancel || false,
      confirmText: options.confirmText || 'OK',
      cancelText: options.cancelText || 'Cancel'
    });
  };

  const closeAlertModal = () => {
    setAlertModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleImageSelect = (image) => {
    if (selectedImages.find(img => img.id === image.id)) {
      setSelectedImages(prev => prev.filter(img => img.id !== image.id));
    } else {
      setSelectedImages(prev => [...prev, image]);
    }
  };

  const handlePersonalImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setPersonalImagePreviews(prev => [...prev, base64String]);
        setFormData(prev => ({
          ...prev,
          uploaded_images: [...(prev.uploaded_images || []), base64String]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removePersonalImage = (index) => {
    setPersonalImagePreviews(prev => prev.filter((_, i) => i !== index));
    setFormData(prev => ({
      ...prev,
      uploaded_images: (prev.uploaded_images || []).filter((_, i) => i !== index)
    }));
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        video: file
      }));
    }
  };

  const convertToFormData = (data) => {
    const fd = new FormData();
    Object.keys(data).forEach(key => {
      const value = data[key];
      if (Array.isArray(value)) {
        value.forEach(item => {
          if (typeof item === 'object' && item !== null) {
            fd.append(key, JSON.stringify(item));
          } else {
            fd.append(key, item);
          }
        });
      } else if (value instanceof File) {
        fd.append(key, value);
      } else if (typeof value === 'object' && value !== null) {
        fd.append(key, JSON.stringify(value));
      } else if (value !== null && value !== undefined) {
        fd.append(key, value);
      }
    });
    return fd;
  };

  // Get allowed service types based on business type and subscription
  const getAllowedServiceTypes = () => {
    if (isUltraPremium || isGrowthPlan) {
      return ALL_SERVICE_TYPES;
    }

    const businessType = provider?.business_type || 'individual';

    // Special case for full_package business type
    if (businessType === 'full_package') {
      // full_package business type can only upload packages, not individual services
      return []; // Return empty array for individual services
    }

    const allowedTypes = BUSINESS_TYPE_SERVICE_MAPPING[businessType] || [];
    return ALL_SERVICE_TYPES.filter(type => allowedTypes.includes(type.value));
  };

  // Check if package upload is allowed
  const isPackageUploadAllowed = () => {
    return true; // Unlocked for all plans as per latest requirement
  };

  // Get category restrictions based on business type
  const getCategoryRestrictions = () => {
    if (isUltraPremium) {
      return [];
    }

    const businessType = provider?.business_type || 'individual';

    // Special case for full_package business type
    if (businessType === 'full_package') {
      return []; // No categories for individual services
    }

    const allowedServiceTypes = BUSINESS_TYPE_SERVICE_MAPPING[businessType] || [];

    const businessTypeToCategory = {
      'air_ticket_group_fare_umrah': ['Air Ticket'],
      'hotels': ['Hotels'],
      'transport': ['Transport'],
      'food': ['Food'],
      'laundry': ['Laundry'],
      'umrah_guide': ['Umrah Guide'],
      'umrah_kit': ['Umrah Kit'],
      'jam_jam_water': ['Jam Jam Water'],
      'visa': ['Visa'],
      'hajj_package': ['Hajj Package'],
      'umrah_packages': ['Umrah Packages'],
      'individual': ['Air Ticket', 'Hotels', 'Transport', 'Food', 'Laundry', 'Umrah Guide', 'Umrah Kit', 'Jam Jam Water', 'Visa'],
      'company': ['Air Ticket', 'Hotels', 'Transport', 'Food', 'Laundry', 'Umrah Guide', 'Umrah Kit', 'Jam Jam Water', 'Visa'],
      'agency': ['Air Ticket', 'Hotels', 'Transport', 'Food', 'Laundry', 'Umrah Guide', 'Umrah Kit', 'Jam Jam Water', 'Visa', 'Hajj Package', 'Umrah Packages'],
      'full_package': [] // No categories for individual services
    };

    return businessTypeToCategory[businessType] || [];
  };

  // Filter categories based on restrictions
  const getFilteredCategories = () => {
    const restrictedCategories = getCategoryRestrictions();

    if (restrictedCategories.length === 0) {
      return [];
    }

    return categories.filter(category =>
      restrictedCategories.some(restricted =>
        category.name.toLowerCase().includes(restricted.toLowerCase()) ||
        restricted.toLowerCase().includes(category.name.toLowerCase())
      )
    );
  };

  // Check if individual service tab should be disabled
  const isIndividualServiceTabDisabled = () => {
    if (isUltraPremium || isGrowthPlan) {
      return false;
    }

    const businessType = provider?.business_type || 'individual';

    // If business type is full_package, disable individual services (unless premium/growth)
    return businessType === 'full_package';
  };

  // Check if full_package business type without ultra premium
  const isFullPackageRestricted = () => {
    const businessType = provider?.business_type || 'individual';
    return businessType === 'full_package' && !isUltraPremium;
  };

  // Validation functions
  // Validation functions
  const validateIndividualService = (formData, selectedImages) => {
    const errors = {};

    // Check if individual services are allowed for this plan/business type
    if (isIndividualServiceTabDisabled()) {
      errors.service_type = 'Your business type can only upload complete packages.';
      return { isValid: false, errors };
    }

    if (!formData.service_type) {
      errors.service_type = 'Service type is required';
    }

    const serviceType = formData.service_type;

    // Flight specific: Need at least one date, but NO price
    if (serviceType === 'air_ticket') {
      if (!formData.availability_dates || formData.availability_dates.length === 0) {
        errors.availability_dates = 'At least one flight availability date is required';
      }
    } else {
      // Other services: Need price
      if (!formData.price || parseFloat(formData.price) <= 0) {
        errors.price = 'Valid price is required';
      }
    }

    if (selectedImages.length === 0) {
      errors.images = 'At least one image is required';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };

  const validateCompletePackage = (formData, selectedImages) => {
    const errors = {};

    // Check if package upload is allowed
    if (!isPackageUploadAllowed()) {
      errors.package_type = isBasicPlan
        ? 'Your current plan (Basic) does not allow uploading packages. Please upgrade.'
        : `Your business type (${provider?.business_type || 'individual'}) cannot upload packages`;
    }

    if (!formData.package_type) {
      errors.package_type = 'Package type is required';
    }

    if (!formData.package_category) {
      errors.package_category = 'Package category is required';
    }

    if (!formData.duration_days || parseInt(formData.duration_days) <= 0) {
      errors.duration_days = 'Valid duration is required';
    }

    if (!formData.base_price || parseFloat(formData.base_price) <= 0) {
      errors.base_price = 'Valid base price is required';
    }

    if (selectedImages.length === 0) {
      errors.images = 'At least one image is required';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };

  const validateForm = (activeTab, formData, selectedImages) => {
    if (activeTab === 'individual') {
      return validateIndividualService(formData, selectedImages);
    } else {
      return validateCompletePackage(formData, selectedImages);
    }
  };

  // Prepare data for API
  const prepareServiceData = () => {
    const serviceData = {
      title: formData.title,
      description: formData.description,
      short_description: formData.short_description,
      service_type: formData.service_type,
      category: formData.category,
      price: parseFloat(formData.price) || 0,
      original_price: formData.original_price ? parseFloat(formData.original_price) : null,
      duration: formData.duration,
      duration_in_days: formData.duration_in_days ? parseInt(formData.duration_in_days) : null,
      city: formData.city,
      state: formData.state,
      country: formData.country,
      available_from: formData.available_from || null,
      available_to: formData.available_to || null,
      is_always_available: formData.is_always_available,
      features: formData.features.filter(f => f.trim() !== ''),
      inclusions: formData.inclusions.filter(i => i.trim() !== ''),
      exclusions: formData.exclusions.filter(e => e.trim() !== ''),
      contact_phone: formData.contact_phone,
      contact_email: formData.contact_email,
      booking_requirements: formData.booking_requirements,
      meta_title: formData.meta_title,
      meta_description: formData.meta_description,
      images: selectedImages.map(img => img.id),
      featured_image: selectedImages.length > 0 ? selectedImages[0].id : null,
      uploaded_images: formData.uploaded_images || [],
      video: formData.video || null
    };

    // Add service type specific fields
    if (formData.service_type === 'air_ticket') {
      serviceData.departure_city = formData.departure_city;
      serviceData.arrival_city = formData.arrival_city || 'Jeddah (JED)'; // Default to Jeddah for Umrah
      serviceData.flight_from = formData.flight_from || formData.departure_city;
      serviceData.flight_to = formData.flight_to || 'Jeddah (JED)';
      serviceData.flight_class = formData.flight_class;
      serviceData.flight_direct_via = formData.flight_direct_via;
      serviceData.seat_availability = formData.seat_availability ? parseInt(formData.seat_availability) : null;
      serviceData.airline = formData.airline || '';
      serviceData.availability_dates = formData.availability_dates;
      // Note: Price is optional for flights on backend
    }

    if (formData.service_type === 'transport') {
      serviceData.transport_type = formData.transport_type === 'other'
        ? formData.custom_transport_type
        : formData.transport_type;
    }

    if (formData.service_type === 'hotel') {
      serviceData.hotel_star_rating = formData.hotel_star_rating ? parseInt(formData.hotel_star_rating) : null;
      serviceData.hotel_room_type = formData.hotel_room_type;
    }

    return serviceData;
  };

  const preparePackageData = () => {
    const packageData = {
      package_type: formData.package_type,
      package_category: formData.package_category,
      base_price: parseFloat(formData.base_price) || 0,
      discounted_price: formData.discounted_price ? parseFloat(formData.discounted_price) : null,
      duration_days: parseInt(formData.duration_days) || 1,
      inclusions: formData.inclusions
        .filter(i => i.trim() !== '')
        .map((i, index) => ({
          title: i,
          description: '',
          is_highlighted: false,
          order: index + 1
        })),
      images: selectedImages.map(img => img.id),
      featured_image: selectedImages.length > 0 ? selectedImages[0].id : null,
      uploaded_images: formData.uploaded_images || [],
      video: formData.video || null
    };
    return packageData;
  };

  // Submit handlers
  const handleServiceSubmit = async () => {
    setIsLoading(true);
    try {
      const serviceData = prepareServiceData();
      const formDataToSend = convertToFormData(serviceData);
      let response;

      if (editingService) {
        response = await apiClient.put(`services-pack/get-service-by-id/?id=${editingService.id}/`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showAlertModal({
          title: 'Success',
          message: 'Service updated successfully!',
          type: 'success'
        });
      } else {
        response = await apiClient.post('services-pack/services/', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showAlertModal({
          title: 'Success',
          message: 'Service created successfully! It will be reviewed by admin.',
          type: 'success'
        });
      }

      console.log('Service Response:', response.data);
      resetForm();
    } catch (error) {
      console.error('Error submitting service:', error);
      showAlertModal({
        title: 'Error',
        message: `Error ${editingService ? 'updating' : 'creating'} Service: ${error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message
          }`,
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePackageSubmit = async () => {
    setIsLoading(true);
    try {
      const packageData = preparePackageData();
      const formDataToSend = convertToFormData(packageData);
      let response;

      if (editingPackage) {
        response = await apiClient.put(`packages-pack/package/packages/${editingPackage.id}/`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showAlertModal({
          title: 'Success',
          message: 'Package updated successfully!',
          type: 'success'
        });
      } else {
        response = await apiClient.post('packages-pack/package/packages/', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showAlertModal({
          title: 'Success',
          message: 'Package created successfully! It will be reviewed by admin.',
          type: 'success'
        });
      }

      console.log('Package Response:', response.data);
      resetForm();
    } catch (error) {
      console.error('Error submitting package:', error);
      showAlertModal({
        title: 'Error',
        message: `Error ${editingPackage ? 'updating' : 'creating'} package: ${error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message
          }`,
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    const validation = validateForm(activeTab, formData, selectedImages);

    for (const field in validation.errors) {
      if (validation.errors[field]) {
        showAlertModal({
          title: 'Validation Error',
          message: validation.errors[field],
          type: 'error'
        });
        return;
      }
    }

    if (activeTab === 'individual') {
      handleServiceSubmit();
    } else {
      handlePackageSubmit();
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      short_description: '',
      service_type: '',
      category: '',
      price: '',
      original_price: '',
      duration: '',
      duration_in_days: '',
      city: '',
      state: '',
      country: 'Saudi Arabia',
      available_from: '',
      available_to: '',
      is_always_available: true,
      features: [''],
      inclusions: [''],
      exclusions: [''],
      contact_phone: '',
      contact_email: '',
      booking_requirements: '',
      departure_date: '',
      return_date: '',
      departure_city: '',
      arrival_city: '',
      airline: '',
      seat_availability: '',
      flight_from: '',
      flight_to: '',
      flight_class: 'economy',
      water_capacity: '',
      water_capacity_liters: '',
      water_source: '',
      packaging_type: 'bottle',
      hotel_star_rating: '',
      hotel_room_type: '',
      transport_type: 'bus',
      vehicle_capacity: '',
      pickup_location: '',
      drop_location: '',
      custom_transport_type: '',
      name: '',
      package_type: 'umrah',
      base_price: '',
      discounted_price: '',
      start_date: '',
      end_date: '',
      booking_deadline: '',
      max_capacity: '',
      duration_days: '',
      selectedServices: [],
      availableDates: [],
      itinerary: [],
      images: [],
      featured_image: '',
      uploaded_images: [],
      video: null,
      meta_title: '',
      meta_description: ''
    });
    setSelectedImages([]);
    setPersonalImagePreviews([]);
    setEditingService(null);
    setEditingPackage(null);
  };

  // Render subscription info
  const renderSubscriptionInfo = () => {
    if (!subscription) return null;

    return (
      <div className="border border-purple-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          {isUltraPremium && (
            <div className="flex items-center gap-2 px-3 py-1 bg-purple-600 text-white rounded-full text-sm font-semibold">
              <Crown size={16} /> Ultra Premium
            </div>
          )}
          {isGrowthPlan && (
            <div className="flex items-center gap-2 px-3 py-1 bg-amber-500 text-white rounded-full text-sm font-semibold">
              <Crown size={16} /> Growth Plan
            </div>
          )}
          {isBasicPlan && (
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-500 text-white rounded-full text-sm font-semibold">
              <Lock size={16} /> Basic Plan
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render service type selection with restrictions
  const renderServiceTypeSelection = () => {
    const allowedServiceTypes = getAllowedServiceTypes();
    const isFullPackage = isFullPackageRestricted();

    return (
      <div className="grid grid-cols-1 md:grid-cols-1 gap-6 text-black">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Type *
          </label>

          {isFullPackage && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">
                Your business type (full_package) can only upload complete packages.
                Switch to the "Complete Package" tab to upload packages.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {ALL_SERVICE_TYPES.map((serviceType) => {
              const category = categories.find(cat =>
                cat.name.toLowerCase().includes(serviceType.label.toLowerCase()) ||
                serviceType.label.toLowerCase().includes(cat.name.toLowerCase())
              );

              const isAllowed = allowedServiceTypes.some(
                allowed => allowed.value === serviceType.value
              );

              const isSelectable = isAllowed || isUltraPremium || isGrowthPlan;
              const isSelected = formData.service_type === serviceType.value;

              return (
                <div key={serviceType.value} className="relative">
                  <button
                    type="button"
                    disabled={!isSelectable}
                    onClick={() => {
                      if (isSelectable && category) {
                        handleInputChange('service_type', serviceType.value);
                        handleInputChange('category', category.id);
                      } else if (!isSelectable) {
                        showAlertModal({
                          title: 'No Permission',
                          message: `You don't have permission to upload ${serviceType.label} services.`,
                          type: 'warning'
                        });
                      }
                    }}
                    className={`w-full p-3 rounded-lg border-2 transition-all ${isSelected
                      ? "border-green-500 bg-green-50"
                      : isSelectable
                        ? "border-gray-200 hover:border-gray-300 cursor-pointer"
                        : "border-gray-200 bg-gray-100 cursor-not-allowed"
                      } ${!isSelectable ? 'opacity-60' : ''}`}
                  >
                    <div className="text-2xl mb-1">{serviceType.icon}</div>
                    <div className="text-sm font-medium">{serviceType.label}</div>

                    {!isSelectable && !isUltraPremium && !isGrowthPlan && (
                      <div className="absolute top-1 right-1">
                        <Lock size={12} className="text-red-500" />
                      </div>
                    )}
                  </button>

                  {!isSelectable && !isUltraPremium && !isGrowthPlan && (
                    <div className="absolute -bottom-2 left-0 right-0 text-center">
                      <span className="inline-block px-2 py-1 text-xs bg-red-100 text-red-700 rounded">
                        Not Allowed
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Render service type specific fields
  const renderServiceSpecificFields = () => {
    const service_type = formData.service_type;

    if (service_type === 'air_ticket') {
      return (
        <div className="bg-blue-50 p-4 rounded-lg space-y-4">
          <h3 className="font-semibold text-blue-900 mb-3">Flight Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Flight Connection *</label>
              <select
                value={formData.flight_direct_via}
                onChange={(e) => handleInputChange('flight_direct_via', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="direct">Direct Flight</option>
                <option value="via">Via (Connecting)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Flight Class</label>
              <select
                value={formData.flight_class}
                onChange={(e) => handleInputChange('flight_class', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="economy">Economy</option>
                <option value="business">Business</option>
                <option value="first">First Class</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Departure Airport (India) *</label>
              <select
                value={formData.departure_city}
                onChange={(e) => {
                  const selectedCity = e.target.value;
                  handleInputChange('departure_city', selectedCity);
                  handleInputChange('flight_from', selectedCity);

                  // Set available_from and available_to based on selected dates
                  if (formData.availability_dates.length > 0) {
                    const sortedDates = [...formData.availability_dates].sort();
                    handleInputChange('available_from', sortedDates[0]);
                    handleInputChange('available_to', sortedDates[sortedDates.length - 1]);
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="">Select Departure Airport</option>
                {INDIAN_AIRPORTS.map((airport) => (
                  <option key={airport.name} value={airport.name}>
                    {airport.name}
                  </option>
                ))}
              </select>

            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col space-y-2">
              <label className="block text-sm font-medium text-gray-700">Select Flight Dates *</label>
              <div className="relative">
                <DatePicker
                  inline
                  minDate={new Date()}
                  onChange={(date) => {
                    if (!date) return;
                    const formattedDate = format(date, 'yyyy-MM-dd');
                    const currentDates = [...formData.availability_dates];
                    const index = currentDates.indexOf(formattedDate);

                    if (index > -1) {
                      currentDates.splice(index, 1);
                    } else {
                      currentDates.push(formattedDate);
                    }

                    const sortedDates = currentDates.sort();
                    handleInputChange('availability_dates', sortedDates);

                    // Auto-set available_from and available_to
                    if (sortedDates.length > 0) {
                      handleInputChange('available_from', sortedDates[0]);
                      handleInputChange('available_to', sortedDates[sortedDates.length - 1]);
                    } else {
                      handleInputChange('available_from', null);
                      handleInputChange('available_to', null);
                    }
                  }}
                  highlightDates={formData.availability_dates.map(d => parseISO(d))}
                  calendarClassName="custom-calendar-multi"
                  dayClassName={(date) => {
                    const formattedDate = format(date, 'yyyy-MM-dd');
                    return formData.availability_dates.includes(formattedDate)
                      ? "bg-green-600 text-white rounded-full hover:bg-green-700"
                      : undefined;
                  }}
                />
                <p className="text-xs text-gray-500 mt-2 italic">
                  Click dates to add/remove flight availability
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">Selected Dates ({formData.availability_dates.length})</label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 bg-white rounded border border-gray-200">
                {formData.availability_dates.length === 0 && <p className="text-sm text-gray-400 italic">No dates selected yet</p>}
                {formData.availability_dates.map((date, index) => (
                  <div key={index} className="flex items-center gap-2 bg-blue-50 text-blue-800 px-3 py-1 rounded-full border border-blue-200 shadow-sm text-sm">
                    <span className="font-medium">{date}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const newDates = formData.availability_dates.filter((_, i) => i !== index);
                        handleInputChange('availability_dates', newDates);
                      }}
                      className="p-0.5 hover:bg-blue-100 rounded-full transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Total Seat Availability *</label>
              <input
                type="number"
                min="1"
                max="500"
                value={formData.seat_availability}
                onChange={(e) => handleInputChange('seat_availability', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter total seats available"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Total seats available across all selected dates</p>
            </div>
          </div>
        </div>
      );
    }

    if (service_type === 'transport') {
      return (
        <div className="bg-orange-50 p-4 rounded-lg">
          <h3 className="font-semibold text-orange-900 mb-3">Transport Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Transport Type *</label>
              <div className="space-y-3">
                <select
                  value={formData.transport_type}
                  onChange={(e) => handleInputChange('transport_type', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  <option value="bus">Bus</option>
                  <option value="cab">Cab</option>
                  <option value="other">Other</option>
                </select>

                {formData.transport_type === 'other' && (
                  <input
                    type="text"
                    value={formData.custom_transport_type || ''}
                    onChange={(e) => handleInputChange('custom_transport_type', e.target.value)}
                    className="w-full px-4 py-2 border border-blue-300 text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter custom transport type"
                    required
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (service_type === 'hotel') {
      return (
        <div className="bg-purple-50 p-4 rounded-lg">
          <h3 className="font-semibold text-purple-900 mb-3">Hotel Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Star Rating</label>
              <select
                value={formData.hotel_star_rating}
                onChange={(e) => handleInputChange('hotel_star_rating', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">Select Star Rating</option>
                <option value="1">1 Star</option>
                <option value="2">2 Stars</option>
                <option value="3">3 Stars</option>
                <option value="4">4 Stars</option>
                <option value="5">5 Stars</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
              <select
                value={formData.hotel_room_type}
                onChange={(e) => handleInputChange('hotel_room_type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">Select Room Type</option>
                <option value="budget">Budget Hotel</option>
                <option value="economy">Economy Hotel</option>
                <option value="semi_deluxe">Semi Deluxe</option>
                <option value="deluxe">Deluxe</option>
              </select>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  // Render array field
  const renderArrayField = (field, label, placeholder) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {formData[field].map((item, index) => (
        <div key={index} className="flex gap-2">
          <input
            type="text"
            value={item}
            onChange={(e) => handleArrayChange(field, index, e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder={placeholder}
          />
          {formData[field].length > 1 && (
            <button
              type="button"
              onClick={() => removeArrayItem(field, index)}
              className="px-3 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50"
            >
              <X size={18} />
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => addArrayItem(field)}
        className="flex items-center gap-2 px-4 py-2 text-green-600 border border-green-300 rounded-lg hover:bg-green-50"
      >
        <Plus size={18} />
        Add {label.slice(0, -1)}
      </button>
    </div>
  );

  // Render individual service form
  const renderIndividualServiceForm = () => {
    const service_type = formData.service_type;

    return (
      <div className="space-y-6">
        {/* Service Type Selection */}
        {renderServiceTypeSelection()}

        {/* Service Type Specific Fields (e.g., Multi-dates for Flights) */}
        {renderServiceSpecificFields()}

        {/* Pricing - Hidden for Air Tickets as per requirement */}
        {service_type !== 'air_ticket' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price (SAR) *</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="0.00"
                required
                min="0"
              />
            </div>
          </div>
        )}

      </div>
    );
  };

  // Render complete package form
  const renderCompletePackageForm = () => {
    return (
      <div className="space-y-6">
        {/* Streamlined Package Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Package Type *</label>
            <select
              value={formData.package_type}
              onChange={(e) => handleInputChange('package_type', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="umrah">Umrah Package</option>
              <option value="hajj">Hajj Package</option>
              <option value="zyarat">Zyarat Package </option>
              <option value="ramzan">Ramzan Package</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Package Category *</label>
            <select
              value={formData.package_category}
              onChange={(e) => handleInputChange('package_category', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="deluxe">Deluxe</option>
              <option value="semi-deluxe">Semi-Deluxe</option>
              <option value="economy">Economy</option>
              <option value="budget">Budget</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Duration (Days) *</label>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {[15, 17, 20].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => handleInputChange('duration_days', days)}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${parseInt(formData.duration_days) === days
                      ? "border-green-600 bg-green-50 text-green-700 font-semibold"
                      : "border-gray-200 hover:border-gray-300 text-gray-600"
                      }`}
                  >
                    {days} Days
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    if (![15, 17, 20].includes(parseInt(formData.duration_days))) {
                      // Already in custom mode or something else
                    } else {
                      handleInputChange('duration_days', '');
                    }
                  }}
                  className={`px-4 py-2 rounded-lg border-2 transition-all ${![15, 17, 20].includes(parseInt(formData.duration_days)) && formData.duration_days !== ''
                    ? "border-blue-600 bg-blue-50 text-blue-700 font-semibold"
                    : "border-gray-200 hover:border-gray-300 text-gray-600"
                    }`}
                >
                  Custom
                </button>
              </div>

              {(![15, 17, 20].includes(parseInt(formData.duration_days)) || formData.duration_days === '') && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={formData.duration_days}
                    onChange={(e) => handleInputChange('duration_days', e.target.value)}
                    className="w-full px-4 py-2 border border-blue-300 text-black rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter custom days"
                    required
                    min="1"
                  />
                  <span className="text-sm text-gray-500 font-medium">days</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Base Price (SAR) *</label>
            <input
              type="number"
              step="0.01"
              value={formData.base_price}
              onChange={(e) => handleInputChange('base_price', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="0.00"
              required
              min="0"
            />
          </div>
        </div>

      </div>
    );
  };

  // Render image selection
  const renderImageSelection = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Upload size={20} />
          Select Images from Bank *
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {serviceImages.map((image) => (
            <div
              key={image.id}
              className={`relative border-2 rounded-lg overflow-hidden cursor-pointer transition-all ${selectedImages.find(img => img.id === image.id)
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 hover:border-gray-400'
                }`}
              onClick={() => handleImageSelect(image)}
            >
              <img
                src={image.image}
                alt={image.alt_text}
                className="w-full h-32 object-cover"
              />
              <div className="p-2">
                <p className="text-xs text-gray-600 truncate">{image.alt_text}</p>
              </div>

              {selectedImages.find(img => img.id === image.id) && (
                <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1">
                  <Star size={16} fill="currentColor" />
                </div>
              )}
            </div>
          ))}
        </div>

        {selectedImages.length > 0 && (
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-medium text-green-900 mb-2">Selected Bank Images ({selectedImages.length})</h4>
            <div className="flex flex-wrap gap-2">
              {selectedImages.map((image, index) => (
                <div key={image.id} className="relative">
                  <img
                    src={image.image}
                    alt={image.alt_text}
                    className="w-16 h-16 object-cover rounded border"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleImageSelect(image);
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X size={12} />
                  </button>
                  {index === 0 && (
                    <div className="absolute bottom-0 left-0 right-0 bg-yellow-500 text-white text-xs text-center">
                      Featured
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Personal Side - Provider Uploads */}
      <div className="space-y-4 pt-6 border-t border-gray-200">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Upload size={20} className="text-blue-600" />
          Provider's Personal Media (Optional)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Image Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Add Personal Images</label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Plus className="w-8 h-8 mb-2 text-gray-400" />
                  <p className="text-xs text-gray-500">Click to upload multiple images</p>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePersonalImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {personalImagePreviews.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {personalImagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`Preview ${index}`}
                      className="w-20 h-20 object-cover rounded border border-gray-200 shadow-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removePersonalImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Video Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Add Personal Video</label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {formData.video ? (
                    <Clock className="w-8 h-8 mb-2 text-green-500" />
                  ) : (
                    <Upload className="w-8 h-8 mb-2 text-gray-400" />
                  )}
                  <p className="text-xs text-gray-500">
                    {formData.video ? formData.video.name : "Click to upload a video"}
                  </p>
                </div>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="hidden"
                />
              </label>
            </div>
            {formData.video && (
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded border border-blue-100">
                <span className="text-xs text-blue-700 truncate max-w-[200px]">{formData.video.name}</span>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, video: null }))}
                  className="text-red-500 hover:text-red-700"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Main render
  return (
    <div className="max-w-6xl mx-auto bg-gray-50 min-h-screen">
      <div className="bg-white overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Upload Service</h1>
              <p className="text-green-100">Create and manage your services and packages</p>
            </div>
            {subscription && (
              <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                <div className="text-sm font-medium flex items-center gap-2">
                  {subscription.plan_details?.name || 'No Active Subscription'}
                  {isUltraPremium && (
                    <span className="inline-flex items-center gap-1">
                      <Crown size={14} /> Ultra Premium
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('individual')}
              disabled={isIndividualServiceTabDisabled()}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === 'individual'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } ${isIndividualServiceTabDisabled() ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Customize Package
              {isIndividualServiceTabDisabled() && (
                <Lock size={14} className="text-red-500 ml-1" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('complete')}
              disabled={!isPackageUploadAllowed()}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === 'complete'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } ${(!isPackageUploadAllowed()) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Complete Package
              {!isPackageUploadAllowed() && (
                <Lock size={14} className="text-red-500 ml-1" />
              )}
            </button>
          </nav>
        </div>

        <div className="p-6">
          <div className="space-y-8">
            {/* Show restrictions info */}
            {renderSubscriptionInfo()}

            {/* Form Section */}
            <div className="space-y-8">
              {activeTab === 'individual' ? renderIndividualServiceForm() : renderCompletePackageForm()}

              {/* Image Selection */}
              {renderImageSelection()}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t">
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? (
                    <Loader className="animate-spin" size={20} />
                  ) : (
                    <Save size={20} />
                  )}
                  {isLoading ? 'Saving...' : (editingService || editingPackage) ? 'Update' : 'Create'} {activeTab === 'individual' ? 'Service' : 'Package'}
                </button>
                <button
                  onClick={resetForm}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <X size={20} />
                  Reset Form
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Modal */}
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={closeAlertModal}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
        onConfirm={alertModal.onConfirm}
        onCancel={alertModal.onCancel}
        showCancel={alertModal.showCancel}
        confirmText={alertModal.confirmText}
        cancelText={alertModal.cancelText}
      />
    </div>
  );
};

export default UploadService;