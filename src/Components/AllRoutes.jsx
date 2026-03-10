import React from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import Navbar from './Navbar';
import HomePage from './HomePage/Homepage';
import Footer from './Footer';
import ScrollToTop from '../ScrollToTop';
import HajjPackageListing from './PackagePage/Hajjpackage';
import UmrahPackageListing from './PackagePage/Umrahpackage';
import HotelsPage from './Services/HotelsPage';
import TransportPage from './Services/TransportPage';
import VisaServices from './Services/VisaServices';
import UserAuth from './UserAuth';
import ServiceProviderRegistration from './ServiceProviderRegistration';
import MainLayout from './ServiceProviderComponent/MainLayout';
import FoodServicesPage from './Services/FoodServicesPage';
import LaundryServices from './Services/LaundryServices';
import GroupFareBookings from './Services/GroupFareBookings';
import UmrahChatbot from './Services/ChatBotPage';
import DestinationGuide from './Services/DestinationGuide';
import UmrahKitsPage from './Services/UmrahKits';
import ZamzamWaterPage from './Services/ZamzamWater';
import { useLocationPermission } from '../services/LocationPermission';
import ExplorePackages from './Services/ExplorePackages';
import UmrahPackageItinerary from './Services/UmrahPackageItinerary';
import MakkahPremiumPackage from './Services/MakkahPremiumPackageViewDetails';
import Blog from './Blog';
import AboutUs from './AboutUs';
import ContactUsPage from './Services/ContactUs';
import FaQ from './Services/Faq';
import PrivacyPolicy from './Services/PrivacyPolicy';
import UmrahTravelTips from './Services/TravelTips';
import TermsAndConditions from './Services/TermsAndConditions';
import CancellationPolicy from './Services/CancellationPolicy';
import RefundPolicy from './Services/RefundPolicy';
import UmrahBookingTerms from './Services/BookingTerms';
import BlogReadArticle from './Services/BlogReadArticle';
import PackageDetails from './ServicesDetailspage/PackageDetails';
import ServiceDetailsPage from './ServicesDetailspage/ServiceDetailsPage';
import PilgrimProfile from './PilgrimProfile';
import PlansPage from './PlansPage';
// ✅ Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access_token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// ✅ Public Route Component
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('access_token');

  if (token) {
    // Redirect logged-in users to dashboard/home
    return <Navigate to="/main-layout" replace />;
  }

  return children;
};

// ✅ Layout component to conditionally show Navbar and Footer
const Layout = ({ children }) => {
  const location = useLocation();
  const locationData = useLocationPermission();

  React.useEffect(() => {
    if (locationData && !locationData.loading) {
      console.log('Current location data:', locationData);
    }
  }, [locationData]);

  // Routes without Navbar & Footer
  const noNavFooterRoutes = ['/login', '/service-register', '/main-layout'];
  const shouldShowNavFooter = !noNavFooterRoutes.includes(location.pathname);

  return (
    <div>
      {shouldShowNavFooter && <Navbar />}
      {shouldShowNavFooter && <UmrahChatbot />}
      <main>{children}</main>
      {shouldShowNavFooter && <Footer />}
    </div>
  );
};

// ✅ All Routes
const AllRoutes = () => {
  return (
    <Router>
      <ScrollToTop />
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <UserAuth />
              </PublicRoute>
            }
          />
          <Route
            path="/service-register"
            element={
              <PublicRoute>
                <ServiceProviderRegistration />
              </PublicRoute>
            }
          />

          {/* Protected Routes */}
          <Route
            path="/main-layout"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          />

          {/* Routes with Navbar & Footer */}
          <Route path="/" element={<HomePage />} />
          <Route path="/hajjpackages" element={<HajjPackageListing />} />
          <Route path="/umrahpackages" element={<UmrahPackageListing />} />
          <Route path="/VisaServices" element={<VisaServices />} />
          <Route path="/HotelServices" element={<HotelsPage />} />
          <Route path="/Transport" element={<TransportPage />} />
          <Route path="/FoodServices" element={<FoodServicesPage />} />
          <Route path="/Laundry" element={<LaundryServices />} />
          <Route path="/GroupBooking" element={<GroupFareBookings />} />
          <Route path="/DestinationGuide" element={<DestinationGuide />} />
          <Route path="/UmrahKits" element={<UmrahKitsPage />} />
          <Route path="/Zamzamwater" element={<ZamzamWaterPage />} />
          <Route path="/ExplorePackages" element={<ExplorePackages />} />
          <Route path="/UmrahPackageItinerary" element={<UmrahPackageItinerary />} />
          <Route path="/MakkahPremiumPackage" element={<MakkahPremiumPackage />} />
          <Route path="/UmrahChaloBlog" element={<Blog />} />
          <Route path="/AboutUs" element={<AboutUs />} />
          <Route path="/Contactus" element={<ContactUsPage />} />
          <Route path="/faq" element={<FaQ />} />
          <Route path="/PrivacyPolicy" element={<PrivacyPolicy />} />
          <Route path="/TravelTips" element={<UmrahTravelTips />} />
          <Route path="/TermsAndConditions" element={<TermsAndConditions />} />
          <Route path="/CancellationPolicy" element={<CancellationPolicy />} />
          <Route path="/RefundPolicy" element={<RefundPolicy />} />
          <Route path="/BookingTerms" element={<UmrahBookingTerms />} />
          <Route path="/BlogReadArticle" element={<BlogReadArticle />} />
          <Route path="/package-details/:id" element={<PackageDetails />} />
          <Route path="/services-details/:id" element={<ServiceDetailsPage />} />
          <Route path="/piligrim-profile" element={<PilgrimProfile />} />
          <Route path="/Plans" element={<PlansPage />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default AllRoutes;
