import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, Search, MapPin, Phone, Mail, BarChart3, CreditCard,Star, Users, Package, Plane, Building2, UserCircle, ChevronDown, Bell, Heart, Filter, Download, MessageCircle, LogOut, User } from 'lucide-react';
import { Link, useNavigate } from "react-router-dom";
import authService from '../services/authService';
import userService from '../services/userService';
import Logo from "../assets/logo1-remove.png"
const UmrahChaloNavbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isServicesOpen, setIsServicesOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isMobileServicesOpen, setIsMobileServicesOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const mobileMenuRef = useRef(null);
    const userMenuRef = useRef(null);
    const servicesMenuRef = useRef(null);
    const navigate = useNavigate();

    // Check authentication status and load user data
    useEffect(() => {
        const checkAuthStatus = async () => {
            setIsLoading(true);
            try {
                // Check if user is authenticated
                const authenticated = userService.isAuthenticated();
                setIsAuthenticated(authenticated);

                if (authenticated) {
                    // Get user data from localStorage
                    const userData = localStorage.getItem('user');
                    if (userData) {
                        const parsedUser = JSON.parse(userData);
                        setUser(parsedUser);
                    } else {
                        // If no user data in localStorage, fetch from API
                        try {
                            const response = await userService.getProfile();
                            setUser(response.data);
                            localStorage.setItem('user', JSON.stringify(response.data));
                        } catch (error) {
                            console.error('Failed to fetch user profile:', error);
                            // Clear invalid auth data
                            handleLogout();
                        }
                    }
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                setIsAuthenticated(false);
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuthStatus();
    }, []);

    // Listen for storage changes (login/logout from other tabs)
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'access_token' || e.key === 'user') {
                const token = localStorage.getItem('access_token');
                const userData = localStorage.getItem('user');

                if (token && userData) {
                    setIsAuthenticated(true);
                    setUser(JSON.parse(userData));
                } else {
                    setIsAuthenticated(false);
                    setUser(null);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // Close menus when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setIsUserMenuOpen(false);
            }
            if (servicesMenuRef.current && !servicesMenuRef.current.contains(event.target)) {
                setIsServicesOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Close mobile menu when window is resized to desktop
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024) {
                setIsMenuOpen(false);
                setIsMobileServicesOpen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isMenuOpen]);

    // Handle navigation and close mobile menu
    const handleNavigation = (path) => {
        setIsMenuOpen(false);
        setIsMobileServicesOpen(false);
        navigate(path);
        console.log(`Navigating to: ${path}`);
    };

    // Handle logout
    const handleLogout = async () => {
        try {
            setIsLoading(true);
            await authService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Clear local state regardless of API call success
            setUser(null);
            setIsAuthenticated(false);
            setIsUserMenuOpen(false);
            setIsMenuOpen(false);
            localStorage.removeItem('user');
            setIsLoading(false);
            navigate('/');
            console.log('Logged out successfully');
        }
    };

    // Get user initials for profile circle
    const getUserInitials = (userData) => {
        if (!userData) return 'U';

        // Try different name fields based on your user object structure
        const name = userData.name || userData.full_name || userData.first_name + ' ' + userData.last_name || userData.username;

        if (!name || name.trim() === '') return 'U';

        const names = name.trim().split(' ');
        if (names.length >= 2) {
            return (names[0][0] + names[1][0]).toUpperCase();
        }
        return name[0].toUpperCase();
    };

    // Get user display name
    const getUserDisplayName = (userData) => {
        if (!userData) return 'User';
        return userData.name || userData.full_name ||
            (userData.first_name && userData.last_name ? `${userData.first_name} ${userData.last_name}` : '') ||
            userData.username || 'User';
    };

    // Get user email
    const getUserEmail = (userData) => {
        if (!userData) return '';
        return userData.email || '';
    };

    // Check if user is pilgrim (adjust based on your user object structure)
    const isPilgrim = user && (user.role === 'pilgrim' || user.user_type === 'pilgrim');
    const isServiceProviderAdmin = user && (user.role === 'provider' || user.user_type === 'provider' || user.role === 'super_admin' || user.user_type === 'super_admin' || user.role === 'admin' || user.user_type === 'admin');
    const services = [
        { name: 'Visa Services', path: "/VisaServices" },
        { name: 'Hotels', path: "/HotelServices" },
        { name: 'Transport', path: "/Transport" },
        { name: 'Food Services', path: "/FoodServices" },
        { name: 'Laundry', path: "/Laundry" },
        { name: 'Air Tickets', path: "/GroupBooking" },
        { name: 'Umrah Guide', path: "/DestinationGuide" },
        { name: 'Umrah Kits', path: "/UmrahKits" },
        { name: 'Zamzam Water', path: "/ZamzamWater" }
    ];

    // Loading skeleton for user profile
    const UserProfileSkeleton = () => (
        <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
    );

    return (
        <div className="bg-white shadow-lg sticky top-0 z-50">
            {/* Top Action Bar */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-12">
                        {/* Left side actions */}
                        <div className="flex items-center space-x-2 sm:space-x-4 lg:space-x-6 shrink-0">
                            <div className="flex items-center space-x-1 sm:space-x-2 text-[10px] sm:text-xs md:text-sm text-gray-600 hover:text-green-600 transition-colors duration-200">
                                <Phone className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                                <span className="hidden xs:inline">1800-123-5555</span>
                                <span className="xs:hidden">Call</span>
                            </div>
                            {!isAuthenticated && (
                                <button
                                    onClick={() => handleNavigation('/service-register')}
                                    className="hidden md:flex items-center space-x-2 text-sm text-gray-600 hover:text-green-600 transition-colors duration-200"
                                >
                                    <UserCircle className="h-4 w-4" />
                                    <span>Travel Agent? Join Us</span>
                                </button>
                            )}
                            <Link to="/UmrahChaloBlog" className="hidden lg:flex items-center space-x-2 text-sm text-gray-600 hover:text-green-600 transition-colors duration-200">
                                <MessageCircle className="h-4 w-4" />
                                <span>Blog</span>
                            </Link>
                            <Link to="/Plans" className="hidden lg:flex items-center space-x-2 text-sm text-gray-600 hover:text-green-600 transition-colors duration-200">
                                <CreditCard className="h-4 w-4" />
                                <span>Plans</span>
                            </Link>
                        </div>

                        {/* Right side actions */}
                        <div className="flex items-center space-x-3 sm:space-x-4">
                            <button className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-gray-600 hover:text-green-600 transition-colors duration-200">
                                <Star className="h-3 w-3 sm:h-4 sm:w-4" />
                                <span>Offers</span>
                            </button>
                            <button className="hidden md:flex items-center space-x-2 text-sm text-gray-600 hover:text-green-600 transition-colors duration-200">
                                <Download className="h-4 w-4" />
                                <span>Download App</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Navigation */}
            <nav className="border-b border-gray-100">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <button
                            onClick={() => handleNavigation('/')}
                            className="flex items-center group shrink-0"
                        >
                            <div className="flex-shrink-0 flex items-center py-1">
                                <img
                                    src={Logo}
                                    alt="Umrah Chalo Logo"
                                    className="h-10 w-auto sm:h-12 md:h-14 lg:h-16 transition-all duration-300 object-contain"
                                />
                            </div>
                        </button>

                        {/* Desktop Navigation Links */}
                        <div className="hidden lg:flex items-center space-x-1 lg:space-x-1">
                            <button
                                onClick={() => handleNavigation('/hajjpackages')}
                                className="text-gray-700 hover:text-green-600 px-1 py-2 text-sm font-medium transition-all duration-200 relative group"
                            >
                                Hajj Packages
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all duration-200 group-hover:w-full"></span>
                            </button>

                            <button
                                onClick={() => handleNavigation('/umrahpackages')}
                                className="text-gray-700 hover:text-green-600 px-1 py-2 text-sm font-medium transition-all duration-200 relative group"
                            >
                                Umrah Packages
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all duration-200 group-hover:w-full"></span>
                            </button>

                            {/* Services Dropdown */}
                            <div className="relative" ref={servicesMenuRef}>
                                <button
                                    onClick={() => setIsServicesOpen(!isServicesOpen)}
                                    className="flex items-center text-gray-700 hover:text-green-600 px-1 py-2 text-sm font-medium transition-all duration-200 relative group"
                                >
                                    Customize
                                    <ChevronDown className={`ml-1 h-4 w-4 transition-transform duration-200 ${isServicesOpen ? 'rotate-180' : ''}`} />
                                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all duration-200 group-hover:w-full"></span>
                                </button>

                                <div className={`absolute top-full left-0 mt-2 w-75 bg-white rounded-xl shadow-2xl border border-gray-200 transition-all duration-300 ${isServicesOpen ? 'opacity-100 visible transform translate-y-0' : 'opacity-0 invisible transform -translate-y-2'}`}>
                                    <div className="p-6">
                                        <div className="grid grid-cols-1 gap-3">
                                            {services.map((service, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => {
                                                        handleNavigation(service.path);
                                                        setIsServicesOpen(false);
                                                    }}
                                                    className="flex items-center p-3 rounded-lg hover:bg-green-50 transition-all duration-200 text-left group"
                                                >
                                                    <div>
                                                        <p className="font-semibold text-gray-900 text-sm group-hover:text-green-600 transition-colors duration-200 ">{service.name}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => handleNavigation('/GroupBooking')}
                                className="text-gray-700 hover:text-green-600 px-1 py-2 text-sm font-medium transition-all duration-200 relative group"
                            >
                                Air Ticket
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all duration-200 group-hover:w-full"></span>
                            </button>
                            <button
                                onClick={() => handleNavigation('/VisaServices')}
                                className="text-gray-700 hover:text-green-600 px-1 py-2 text-sm font-medium transition-all duration-200 relative group"
                            >
                                Visa Services
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all duration-200 group-hover:w-full"></span>
                            </button>
                            <button
                                onClick={() => handleNavigation('/HotelServices')}
                                className="text-gray-700 hover:text-green-600 px-1 py-2 text-sm font-medium transition-all duration-200 relative group"
                            >
                                Hotels
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all duration-200 group-hover:w-full"></span>
                            </button>

                            <button
                                onClick={() => handleNavigation('/DestinationGuide')}
                                className="text-gray-700 hover:text-green-600 px-1 py-2 text-sm font-medium transition-all duration-200 relative group"
                            >
                                Umrah Guides
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all duration-200 group-hover:w-full"></span>
                            </button>
                        </div>

                        {/* Right Side Actions */}
                        <div className="hidden lg:flex items-center space-x-4">
                            {/* Authentication Section */}
                            {isLoading ? (
                                <UserProfileSkeleton />
                            ) : isAuthenticated && (isPilgrim || isServiceProviderAdmin) ? (
                                /* User Profile Dropdown */
                                <div className="relative" ref={userMenuRef}>
                                    <button
                                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                        className="flex items-center space-x-2 text-gray-700 hover:text-green-600 focus:outline-none group"
                                    >
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-md group-hover:shadow-lg transition-shadow duration-200 ${isServiceProviderAdmin
                                            ? 'bg-gradient-to-r from-blue-600 to-indigo-700'
                                            : 'bg-gradient-to-r from-green-600 to-emerald-700'
                                            }`}>
                                            {getUserInitials(user)}
                                        </div>
                                        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    <div className={`absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-200 transition-all duration-300 ${isUserMenuOpen ? 'opacity-100 visible transform translate-y-0' : 'opacity-0 invisible transform -translate-y-2'}`}>
                                        <div className="py-2">
                                            <div className="px-4 py-3 border-b border-gray-100">
                                                <p className="text-sm font-semibold text-gray-900">{getUserDisplayName(user)}</p>
                                                <p className="text-xs text-gray-600 mt-1">{getUserEmail(user)}</p>
                                                {isServiceProviderAdmin && (
                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-2">
                                                        {user.role || user.user_type}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Dashboard option for service provider admins */}
                                            {isServiceProviderAdmin && (
                                                <button
                                                    onClick={() => {
                                                        handleNavigation('/main-layout');
                                                        setIsUserMenuOpen(false);
                                                    }}
                                                    className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200"
                                                >
                                                    <BarChart3 className="mr-3 h-4 w-4" />
                                                    Dashboard
                                                </button>
                                            )}
                                            {isPilgrim && (
                                                <button
                                                    onClick={() => handleNavigation('/piligrim-profile')}
                                                    className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 text-bold "                                                >
                                                    <span>Profile</span>
                                                </button>
                                            )}

                                            <button
                                                onClick={handleLogout}
                                                className="flex items-center w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200 border-t border-gray-100"
                                                disabled={isLoading}
                                            >
                                                <LogOut className="mr-3 h-4 w-4" />
                                                {isLoading ? 'Logging out...' : 'Logout'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Login Button */
                                <button
                                    onClick={() => handleNavigation('/login')}
                                    className="bg-gradient-to-r from-green-600 to-emerald-700 text-white px-6 py-2 rounded-lg text-sm font-medium hover:from-green-700 hover:to-emerald-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                                >
                                    LOGIN
                                </button>
                            )}
                        </div>

                        {/* Mobile menu button and user profile */}
                        <div className="flex items-center lg:hidden space-x-3 sm:space-x-4">
                            {/* Mobile Search - Visible on tablets */}
                            <button className="hidden sm:flex md:hidden p-2 text-gray-600 hover:text-green-600 transition-colors">
                                <Search className="w-5 h-5" />
                            </button>

                            {!isLoading && !isAuthenticated && (
                                <button
                                    onClick={() => handleNavigation('/login')}
                                    className="text-gray-700 hover:text-green-600 p-2 transition-colors relative group"
                                >
                                    <UserCircle className="w-6 h-6" />
                                    <span className="sr-only">Login</span>
                                </button>
                            )}

                            {/* Mobile User Profile for Pilgrim or Provider */}
                            {!isLoading && isAuthenticated && (
                                <div className="relative" ref={userMenuRef}>
                                    <button
                                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs shadow-md ${isServiceProviderAdmin
                                            ? 'bg-gradient-to-r from-blue-600 to-indigo-700'
                                            : 'bg-gradient-to-r from-green-600 to-emerald-700'
                                            }`}
                                    >
                                        {getUserInitials(user)}
                                    </button>

                                    <div className={`absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 transition-all duration-300 ${isUserMenuOpen ? 'opacity-100 visible transform translate-y-0' : 'opacity-0 invisible transform -translate-y-2'}`}>
                                        <div className="py-2">
                                            <div className="px-4 py-3 border-b border-gray-100">
                                                <p className="text-sm font-semibold text-gray-900 truncate">{getUserDisplayName(user)}</p>
                                                <p className="text-xs text-gray-600 truncate">{getUserEmail(user)}</p>
                                            </div>
                                            {(isPilgrim || isServiceProviderAdmin) && (
                                                <button
                                                    onClick={() => {
                                                        const path = isPilgrim ? '/piligrim-profile' : '/main-layout';
                                                        handleNavigation(path);
                                                        setIsUserMenuOpen(false);
                                                    }}
                                                    className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors duration-200"
                                                >
                                                    {isPilgrim ? <User className="mr-3 h-4 w-4" /> : <BarChart3 className="mr-3 h-4 w-4" />}
                                                    {isPilgrim ? 'Profile' : 'Dashboard'}
                                                </button>
                                            )}

                                            <button
                                                onClick={handleLogout}
                                                className="flex items-center w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200 border-t border-gray-100"
                                                disabled={isLoading}
                                            >
                                                <LogOut className="mr-3 h-4 w-4" />
                                                Logout
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {isLoading && <UserProfileSkeleton />}

                            {/* Hamburger Menu Button */}
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="inline-flex items-center justify-center p-2 rounded-lg text-gray-700 hover:text-green-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500 transition-all duration-200"
                            >
                                <Menu className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            <div className={`lg:hidden fixed inset-0 z-40 transition-opacity duration-300 ease-in-out ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)}></div>
            </div>

            {/* Mobile Menu */}
            <div
                ref={mobileMenuRef}
                className={`lg:hidden fixed top-0 right-0 h-full w-[280px] sm:w-[350px] max-w-[85vw] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 overscroll-contain flex flex-col ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                <div className="flex flex-col h-full bg-white">
                    {/* Mobile Menu Header */}
                    <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gradient-to-r from-green-50 to-white">
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-8 bg-green-600 rounded-full"></div>
                            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Navigation</h2>
                        </div>
                        <button
                            onClick={() => setIsMenuOpen(false)}
                            className="p-2.5 rounded-xl text-gray-500 hover:text-green-600 hover:bg-green-50 transition-all duration-200 active:scale-95"
                        >
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    {/* Mobile Menu Content */}
                    <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
                        <style jsx>{`
                .scrollbar-hide {
                    -ms-overflow-style: none;  /* IE and Edge */
                    scrollbar-width: none;  /* Firefox */
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;  /* Chrome, Safari and Opera */
                }
            `}</style>
                        {/* Navigation Links */}
                        <div className="space-y-1">
                            <button
                                onClick={() => handleNavigation('/hajjpackages')}
                                className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group"
                            >
                                <Plane className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Hajj Packages
                            </button>

                            <button
                                onClick={() => handleNavigation('/umrahpackages')}
                                className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group"
                            >
                                <Building2 className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Umrah Packages
                            </button>

                            {/* Mobile Services Accordion */}
                            <div>
                                <button
                                    onClick={() => setIsMobileServicesOpen(!isMobileServicesOpen)}
                                    className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center justify-between group"
                                >
                                    <div className="flex items-center">
                                        <Users className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                        Customize
                                    </div>
                                    <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isMobileServicesOpen ? 'rotate-180' : ''}`} />
                                </button>

                                <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isMobileServicesOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <div className="bg-gray-50/50 py-2 border-y border-gray-100/50">
                                        {services.map((service, index) => (
                                            <button
                                                key={index}
                                                onClick={() => handleNavigation(service.path)}
                                                className="w-full text-left px-8 py-2 text-sm text-gray-600 hover:text-green-600 hover:bg-green-100 transition-colors duration-200 flex items-center group font-semibold"
                                            >
                                                {service.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => handleNavigation('/GroupBooking')}
                                className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group"
                            >
                                <Plane className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Air Ticket
                            </button>

                            <button
                                onClick={() => handleNavigation('/HotelServices')}
                                className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group"
                            >
                                <Building2 className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Hotels
                            </button>

                            <button
                                onClick={() => handleNavigation('/DestinationGuide')}
                                className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group"
                            >
                                <MapPin className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Destination Guides
                            </button>
                        </div>

                        {/* Mobile Menu Actions */}
                        <div className="border-t border-gray-200 mt-4 pt-4 space-y-2">
                            <button
                                onClick={() => handleNavigation('/service-register')}
                                className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group"
                            >
                                <UserCircle className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Travel Agent? Join Us
                            </button>

                            <button className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group">
                                <Star className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Offers
                            </button>

                            <button className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group">
                                <Download className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Download App
                            </button>

                            <button className="w-full text-left px-4 py-3 text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-all duration-200 flex items-center group">
                                <MessageCircle className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                Blog
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu Footer */}
                    {!isAuthenticated ? (
                        <div className="border-t border-gray-200 p-4">
                            <button
                                onClick={() => handleNavigation('/login')}
                                className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white py-3 rounded-lg text-base font-medium hover:from-green-700 hover:to-emerald-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                                LOGIN
                            </button>
                        </div>
                    ) : (
                        <div className="border-t border-gray-200 p-4 space-y-3">
                            <div className="text-center pb-2 border-b border-gray-200">
                                <p className="text-sm font-medium text-gray-900">{getUserDisplayName(user)}</p>
                                <p className="text-xs text-gray-600">{getUserEmail(user)}</p>
                                {isServiceProviderAdmin && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-2">
                                        {user.role || user.user_type}
                                    </span>
                                )}
                            </div>

                            {/* Dashboard option for service provider admins in mobile */}
                            {isServiceProviderAdmin && (
                                <button
                                    onClick={() => handleNavigation('/main-layout')}
                                    className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 rounded-lg text-base font-medium hover:from-blue-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg"
                                >
                                    <BarChart3 className="h-5 w-5" />
                                    <span>Dashboard</span>
                                </button>
                            )}

                            {/* Profile option for pilgrims in mobile */}
                            {isPilgrim && (
                                <button
                                    onClick={() => handleNavigation('/piligrim-profile')}
                                    className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-green-600 to-emerald-700 text-white py-3 rounded-lg text-base font-medium hover:from-green-700 hover:to-emerald-800 transition-all duration-200 shadow-md hover:shadow-lg"
                                >
                                    <User className="h-5 w-5" />
                                    <span>Profile</span>
                                </button>
                            )}

                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white py-3 rounded-lg text-base font-medium hover:bg-red-700 transition-all duration-200 shadow-md hover:shadow-lg"
                                disabled={isLoading}
                            >
                                <LogOut className="h-5 w-5" />
                                <span>{isLoading ? 'Logging out...' : 'Logout'}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UmrahChaloNavbar;