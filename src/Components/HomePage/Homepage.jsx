import React, { useState, useEffect } from 'react';
import { Menu, X, Search, MapPin, Phone, Mail, Star, Users, Package, Plane, Building2, UserCircle, ChevronDown, Bell, Heart, Filter, Calendar, Clock, ArrowRight } from 'lucide-react';
import HajjUmrahPackages from '../Package';
import TravelStories from './Travel';
import ExclusiveDeals from './Exclusivedeal';
import ServiceProviderCard from '../../services/NearbyProviders';
import UmrahChaloHomepage from './Bestsellingpackage';
import DatePicker from "react-datepicker";
import CustomizeService from './CustomizeService';
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import homebg from '../../assets/homebg.png'
import homevector1 from '../../assets/homevector1.jpeg';
import { Link } from 'react-router-dom';

const UmrahChaloLanding = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isServicesOpen, setIsServicesOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [from, setFrom] = useState('');
    const [destination, setDestination] = useState('');
    const [duration, setDuration] = useState('');
    const [month, setMonth] = useState(null);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [searchParams, setSearchParams] = useState({});

    const services = [
        { name: 'Visa Services', icon: '🛂', desc: 'Complete visa assistance' },
        { name: 'Hotels', icon: '🏨', desc: 'Verified accommodations' },
        { name: 'Transport', icon: '🚌', desc: 'Ground transportation' },
        { name: 'Food Services', icon: '🍽️', desc: 'Halal meal arrangements' },
        { name: 'Laundry', icon: '👕', desc: 'Convenient laundry services' },
        { name: 'Air Tickets', icon: '✈️', desc: 'Group fare bookings' },
        { name: 'Umrah Guide', icon: '🧭', desc: 'Expert spiritual guidance' },
        { name: 'Umrah Kits', icon: '🎒', desc: 'Essential pilgrimage items' },
        { name: 'Zamzam Water', icon: '💧', desc: 'Sacred water delivery' }
    ];

    const themes = [
        {
            title: 'Hajj Packages',
            description: 'Complete spiritual journey packages',
            gradient: 'from-pink-300 to-pink-400',
            icon: '🕌',
            image: '/api/placeholder/300/200',
            path: '/hajjpackages'
        },
        {
            title: 'Umrah Packages',
            description: 'Complete spiritual journey packages',
            gradient: 'from-blue-200 to-blue-300',
            icon: '🕋',
            image: '/api/placeholder/300/200',
            path: '/umrahpackages'
        },
        {
            title: 'Air Ticket',
            description: 'Organized group departures',
            gradient: 'from-teal-400 to-teal-500',
            icon: '✈️',
            image: '/api/placeholder/300/200',
            path: '/GroupBooking'
        },
        {
            title: 'Visa Services',
            description: 'Hassle-free documentation & approval support',
            gradient: 'from-yellow-300 to-yellow-400',
            icon: '🛂',
            image: '/api/placeholder/300/200',
            path: '/VisaServices'
        },
        {
            title: 'Hotels',
            description: 'Comfortable stays with trusted partners',
            gradient: 'from-cyan-300 to-cyan-400',
            icon: '🏨',
            image: '/api/placeholder/300/200',
            path: '/HotelServices'
        },
        {
            title: 'Umrah Guide',
            description: 'Affordable pilgrimage options',
            gradient: 'from-green-300 to-green-400',
            icon: '🕋',
            image: '/api/placeholder/300/200',
            path: '/DestinationGuide'
        }
    ];

    // Get current date and set minimum date to current month's first day
    const currentDate = new Date();
    const minDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

    // Set maximum date to 2 years from now
    const maxDate = new Date(currentDate.getFullYear() + 2, 11, 31);

    // Handle date selection
    const handleDateChange = (date) => {
        setMonth(date);
        setIsCalendarOpen(false);
        updateSearchParams({ month: date });
    };

    // Update search parameters
    const updateSearchParams = (newParams) => {
        const updatedParams = { ...searchParams, ...newParams };
        setSearchParams(updatedParams);

        if (updatedParams.from && updatedParams.destination && updatedParams.month) {
            console.log('Search params updated:', updatedParams);
        }
    };

    // Handle form changes
    const handleFromChange = (value) => {
        setFrom(value);
        updateSearchParams({ from: value });
    };

    const handleDestinationChange = (value) => {
        setDestination(value);
        updateSearchParams({ destination: value });
    };

    // Handle explore button click
    const handleExplore = () => {
        if (from && destination) {
            console.log('Exploring packages with params:', { from, destination, month });
            const updatedParams = { from, destination, month };
            setSearchParams(updatedParams);

            // Scroll to packages section
            const packagesSection = document.getElementById('packages-section');
            if (packagesSection) {
                packagesSection.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            alert('Please select both departure city and destination');
        }
    };

    // Handle main explore button click
    const handleMainExplore = () => {
        if (from && destination) {
            handleExplore();
        } else {
            alert('Please fill in departure city and destination to explore packages');
        }
    };

    // Custom DatePicker styles - Fixed and improved
    const customDatePickerStyles = `
        .react-datepicker-wrapper {
            width: 100%;
        }
        
        .react-datepicker {
            font-family: 'Inter', sans-serif;
            border: 2px solid #e5e7eb;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            border-radius: 16px;
            overflow: hidden;
            background: white;
            color: #374151;
        }
        
        .react-datepicker__header {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            border-bottom: none;
            border-radius: 14px 14px 0 0;
            color: white;
            padding: 20px 0;
            position: relative;
        }
        
        .react-datepicker__current-month {
            color: white;
            font-weight: 600;
            font-size: 18px;
            margin-bottom: 0;
        }
        
        .react-datepicker__navigation {
            top: 20px;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.2);
            border: none;
            backdrop-filter: blur(10px);
            transition: all 0.3s ease;
        }
        
        .react-datepicker__navigation:hover {
            background: rgba(255, 255, 255, 0.3);
            transform: scale(1.1);
        }
        
        .react-datepicker__navigation-icon::before {
            border-color: white;
            border-width: 2px 2px 0 0;
            width: 8px;
            height: 8px;
        }
        
        .react-datepicker__navigation--previous {
            left: 12px;
        }
        
        .react-datepicker__navigation--next {
            right: 12px;
        }
        
        .react-datepicker__month-container {
            background: white;
            border-radius: 0 0 14px 14px;
        }
        
        .react-datepicker__month {
            margin: 20px;
            text-align: center;
        }
        
        .react-datepicker__month-text {
            display: inline-block;
            width: 80px;
            height: 40px;
            line-height: 40px;
            margin: 5px;
            border-radius: 12px;
            color: #374151;
            font-weight: 500;
            transition: all 0.2s ease;
            cursor: pointer;
            border: 2px solid transparent;
        }
        
        .react-datepicker__month-text:hover {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }
        
        .react-datepicker__month-text--selected {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
            transform: translateY(-2px);
        }
        
        .react-datepicker__month-text--keyboard-selected {
            background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
            color: white;
        }
        
        .react-datepicker__month-text--today {
            background: #fef3c7;
            color: #92400e;
            font-weight: 600;
            border-color: #f59e0b;
        }
        
        .react-datepicker__month-text--disabled {
            color: #d1d5db;
            cursor: not-allowed;
            opacity: 0.5;
        }
        
        .react-datepicker__month-text--disabled:hover {
            background: transparent;
            transform: none;
            box-shadow: none;
        }
        
        .react-datepicker__year-read-view--down-arrow,
        .react-datepicker__month-read-view--down-arrow {
            border-color: white;
        }
        
        .react-datepicker-popper {
            z-index: 9999;
        }
        
        .react-datepicker-popper[data-placement^="bottom"] .react-datepicker__triangle {
            border-bottom-color: #10b981;
        }
        
        .react-datepicker-popper[data-placement^="top"] .react-datepicker__triangle {
            border-top-color: #10b981;
        }
    `;

    // Handle click outside calendar
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isCalendarOpen && !event.target.closest('.calendar-container')) {
                setIsCalendarOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isCalendarOpen]);

    useEffect(() => {
        // Inject custom styles
        const styleSheet = document.createElement('style');
        styleSheet.type = 'text/css';
        styleSheet.innerText = customDatePickerStyles;
        document.head.appendChild(styleSheet);

        return () => {
            if (document.head.contains(styleSheet)) {
                document.head.removeChild(styleSheet);
            }
        };
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                {/* Background Illustrations */}
                <div className="absolute inset-0">
                    {/* Left Illustration */}
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-80 h-80 bg-pink-200 rounded-full opacity-60">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-6xl"><img src={homebg} alt="vector" /></div>
                        </div>
                    </div>

                    {/* Right Illustration */}
                    <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-96 h-96 bg-yellow-200 rounded-full opacity-50">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-8xl"><img className="rounded-full" src={homevector1} alt="vector" /></div>
                        </div>
                    </div>

                    {/* Decorative Elements */}
                    <div className="absolute top-20 left-1/4 w-16 h-16 bg-green-200 rounded-full opacity-40"></div>
                    <div className="absolute top-40 right-1/4 w-12 h-12 bg-blue-200 rounded-full opacity-40"></div>
                    <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-purple-200 rounded-full opacity-30"></div>
                </div>

                {/* Main Content */}
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center font-cursive">
                        <h1 className="relative text-5xl sm:text-6xl md:text-7xl lg:text-8xl mb-4">
                            {/* Hajj in Black */}
                            <span
                                className="font-bold italic inline-block text-black transform hover:scale-105 transition-all duration-500 cursor-default"
                                style={{
                                    fontFamily: 'Dancing Script, Brush Script MT, cursive',
                                    textShadow: '0 4px 12px rgba(0,0,0,0.2)',
                                    filter: 'drop-shadow(0 0 15px rgba(0,0,0,0.15))',
                                }}
                            >
                                Hajj
                            </span>

                            &nbsp;

                            {/* Mubarak in Green with Gradient Effect */}
                            <span
                                className="font-bold italic inline-block bg-gradient-to-r from-emerald-600 via-green-500 to-emerald-700 bg-clip-text text-transparent transform hover:scale-105 transition-all duration-500 cursor-default"
                                style={{
                                    fontFamily: 'Dancing Script, Brush Script MT, cursive',
                                }}
                            >
                                Mubarak
                            </span>
                        </h1>

                        <h2 className="text-3xl md:text-5xl font-bold text-gray-800 mb-6"></h2>
                        <p className="text-lg text-gray-600 mb-12"></p>

                        {/* Enhanced Search Form */}
                        <div className="bg-white rounded-2xl shadow-xl p-6 max-w-4xl mx-auto backdrop-blur-sm bg-white/90">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                {/* From - Indian International Airports */}
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                    <select
                                        value={from}
                                        onChange={(e) => handleFromChange(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white transition-all duration-200 hover:border-green-300"
                                    >
                                        <option value="" disabled>From (Airport)</option>
                                        <option value="delhi">Delhi - DEL</option>
                                        <option value="mumbai">Mumbai - BOM</option>
                                        <option value="bangalore">Bangalore - BLR</option>
                                        <option value="chennai">Chennai - MAA</option>
                                        <option value="kolkata">Kolkata - CCU</option>
                                        <option value="hyderabad">Hyderabad - HYD</option>
                                        <option value="kochi">Kochi - COK</option>
                                        <option value="ahmedabad">Ahmedabad - AMD</option>
                                        <option value="jaipur">Jaipur - JAI</option>
                                        <option value="lucknow">Lucknow - LKO</option>
                                    </select>
                                </div>

                                {/* To - Destination */}
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                    <select
                                        value={destination}
                                        onChange={(e) => handleDestinationChange(e.target.value)}
                                        className="w-full pl-10 text-black pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white transition-all duration-200 hover:border-green-300"
                                    >
                                        <option value="" disabled>To (Destination)</option>
                                        <option value="makkah">Jeddah(JED)</option>
                                        <option value="madinah">Madinah</option>
                                        <option value="riyadh">Riyadh</option>
                                    </select>
                                </div>

                                {/* Enhanced Calendar Picker - Shows all months with disabled past months */}
                                <div className="relative calendar-container">
                                    <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" />
                                    <div
                                        className="w-full pl-10 pr-4 py-3 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white cursor-pointer transition-all duration-200 hover:border-green-300 flex items-center justify-between"
                                        onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                                    >
                                        <span className={month ? "text-black font-medium" : "text-gray-500"}>
                                            {month ? format(month, "MMMM yyyy") : "Choose a month"}
                                        </span>
                                        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isCalendarOpen ? 'rotate-180' : ''}`} />
                                    </div>

                                    {isCalendarOpen && (
                                        <div className="absolute bottom-full left-0 z-[9999] mb-2 w-full">
                                            <DatePicker
                                                selected={month}
                                                onChange={handleDateChange}
                                                dateFormat="MMMM yyyy"
                                                showMonthYearPicker
                                                inline
                                                maxDate={maxDate}
                                                className="shadow-2xl w-full"
                                                calendarClassName="custom-calendar"
                                                showDisabledMonthNavigation={false}
                                                openToDate={currentDate}
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Enhanced Explore Button */}
                                <button
                                    onClick={handleMainExplore}
                                    className="bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
                                >
                                    <span>Explore</span>
                                    <ArrowRight className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Search Summary */}
                            {(from || destination || month) && (
                                <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                                    <div className="flex flex-wrap items-center gap-2 text-green-700 text-sm">
                                        <Search className="h-4 w-4" />
                                        <span className="font-medium">Current Selection: </span>
                                        {from && (
                                            <span className="bg-white px-2 py-1 rounded shadow-sm border">
                                                From: {from.charAt(0).toUpperCase() + from.slice(1)}
                                            </span>
                                        )}
                                        {destination && (
                                            <span className="bg-white px-2 py-1 rounded shadow-sm border">
                                                To: {destination.charAt(0).toUpperCase() + destination.slice(1)}
                                            </span>
                                        )}
                                        {month && (
                                            <span className="bg-white px-2 py-1 rounded shadow-sm border">
                                                Month: {format(month, "MMMM yyyy")}
                                            </span>
                                        )}
                                        
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Explore by Theme Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex items-center justify-between mb-12">
                    <h2 className="text-3xl font-bold text-gray-900">Explore destinations by theme</h2>
                    <div className="flex items-center space-x-2 text-green-600">
                        <Phone className="h-5 w-5" />
                        <span className="text-sm">For best packages, call us at</span>
                        <span className="text-lg font-semibold">1800-123-5555</span>
                    </div>
                </div>

                {/* Theme Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                    {themes.map((theme, index) => (
                        <Link to={theme.path}
                            key={index}
                            className={`relative bg-gradient-to-br ${theme.gradient} rounded-2xl p-6 cursor-pointer hover:scale-105 transition-transform duration-300 group overflow-hidden`}
                        >
                            {/* Background Pattern */}
                            <div className="absolute inset-0 opacity-10">
                                <div className="text-8xl absolute top-4 right-4 transform rotate-12">
                                    {theme.icon}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="relative z-10">
                                <div className="text-4xl mb-4">{theme.icon}</div>
                                <h3 className="text-lg font-semibold text-gray-800 mb-2">{theme.title}</h3>
                                <p className="text-sm text-gray-700">{theme.description}</p>
                            </div>

                            {/* Hover Effect */}
                            <div className="absolute inset-0 bg-white bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
                        </Link>
                    ))}
                </div>
            </div>
            <ExclusiveDeals />
            <ServiceProviderCard searchParams={searchParams} />
            {/* Add id to packages section for smooth scrolling */}
            <div id="packages-section">

                <UmrahChaloHomepage searchParams={searchParams} />
                <CustomizeService searchParams={searchParams} />
                <HajjUmrahPackages searchParams={searchParams} />
                <TravelStories />
            </div>
        </div>
    );
};

export default UmrahChaloLanding;