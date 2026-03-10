import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import AdminNavbar from './AdminNavbar';

import ServiceProviderDashboard from './ServiceProviderDashboard';
import AdminPackageManagement from '../../AdminComponent/AdminPackageManagement';
import AdminLeadManagement from '../../AdminComponent/AdminLeadManagement';
import AdminSubscriptionManagement from '../../AdminComponent/AdminSubscriptionManagement';
import SystemSettings from './SystemSettings';
import PlatformAnalytics from '../../AdminComponent/PlatformAnalytics';
import SuperAdminDashboard from '../../AdminComponent/SuperAdminDashboard';
import ServiceImageManagement from '../../AdminComponent/ServiceImageManagement';
import PackageManagement from './PackageManagement';
import LeadManagement from './LeadManagement';
import UserManagement from './UserManagement';
import SubscriptionManagement from './SubscriptionManagement';
import AdminNotificationManagement from '../../AdminComponent/AdminNotificationManagement';
import ServiceProviderNotifications from './NotificationCenter';
import ProviderManagement from '../../AdminComponent/ProviderManagement';
import UploadService from './UploadService';
import Analytics from '../../AdminComponent/Analytics';
import ProfileSettings from '../../AdminComponent/ProfileSettings';
import ServiceProviderVerification from '../../AdminComponent/ServiceProviderVerification';
import ServicePackageVerification from '../../AdminComponent/ServicePackageVerification';


import authService from '../../services/authService';
import BannerManagement from '../../AdminComponent/BannerManagement';
import DestinationManagement from '../../AdminComponent/DestinationManagement';

// Helper to map backend user types to frontend role names
const normalizeRole = backendRole => {
  if (!backendRole) return '';
  if (backendRole === "admin") return "super_admin";
  if (backendRole === "provider") return "service_provider";
  if (backendRole === "pilgrim") return "pilgrim";
  return backendRole;
};

const MainLayout = () => {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Fetch the user object from localStorage and normalize the role
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        let user = localStorage.getItem('user');
        if (user) {
          user = JSON.parse(user);
          // Normalize the role for frontend understanding
          user.role = normalizeRole(user.user_type);
          setUserData(user);
        } else {
          // No user data, redirect to login
          window.location.href = '/login';
        }
      } catch (error) {
        // On error, clear all and redirect
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  // Handle logout through authService
  const handleMenuSelect = async (menuId) => {
    if (menuId === 'logout') {
      try {
        await authService.logout();
      } catch (e) {
        // ignore possible errors on logout
      }
      localStorage.removeItem('user');
      window.location.href = '/login';
      return;
    }
    setActiveMenu(menuId);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const handleToggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  // Detect window resize and auto-close sidebar on large screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Content rendering based on normalized role
  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
        </div>
      );
    }
    const { role } = userData || {};
    // Service Provider
    if (role === 'service_provider') {
      switch (activeMenu) {
        case 'dashboard':
          return <ServiceProviderDashboard userData={userData} onMenuSelect={handleMenuSelect} />;
        case 'packages':
          return <PackageManagement userData={userData} />;
        case 'leads':
          return <LeadManagement userData={userData} />;
        case 'subscription':
          return <SubscriptionManagement userData={userData} />;
        case 'upload':
          return <UploadService userData={userData} />;
        case 'profile':
          return <ProfileSettings userData={userData} />;
        case 'notifications':
          return <ServiceProviderNotifications userData={userData} />;
        case 'analytics':
          return <Analytics userData={userData} />;
        default:
          return <ServiceProviderDashboard userData={userData} />;
      }
    }
    // Super Admin
    if (role === 'super_admin') {
      switch (activeMenu) {
        case 'dashboard':
          return <SuperAdminDashboard userData={userData} />;
        case 'users':
          return <UserManagement userData={userData} />;
        case 'providers':
          return <ProviderManagement userData={userData} />;
        case 'packages':
          return <AdminPackageManagement userData={userData} />;
        case 'serviceproviderverification':
          return <ServiceProviderVerification userData={userData} />;
        case 'servicepackageverification':
          return <ServicePackageVerification userData={userData} />;
        case 'leads':
          return <AdminLeadManagement userData={userData} />;
        case 'subscriptions':
          return <AdminSubscriptionManagement userData={userData} />;
        case 'analytics':
          return <PlatformAnalytics userData={userData} />;
        case 'notifications':
          return <AdminNotificationManagement userData={userData} />;
        case 'settings':
          return <SystemSettings userData={userData} />;
        case 'service-image':
          return <ServiceImageManagement />;
        case 'banner-management':
          return <BannerManagement />;
        case 'destination-management':
          return <DestinationManagement />;
        default:
          return <SuperAdminDashboard userData={userData} />;
      }
    }
    // (Optional) Pilgrim and others
    if (role === 'pilgrim') {
      return (
        <div className="flex items-center justify-center h-screen text-xl font-bold">
          Welcome, Pilgrim!
        </div>
      );
    }

    return <div>Invalid user role</div>;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out fixed lg:relative z-50 h-full`}>
        <Sidebar
          userRole={userData?.role}
          userData={userData}
          onMenuSelect={handleMenuSelect}
          activeMenu={activeMenu}
        />
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 bg-opacity-50 z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main section */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Navbar */}
        <AdminNavbar
          userData={userData}
          activeMenu={activeMenu}
          onMenuSelect={handleMenuSelect}
          onToggleSidebar={handleToggleSidebar}
          isSidebarOpen={isSidebarOpen}
        />

        {/* Page content */}
        <main className="flex-1 overflow-y-scroll [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
