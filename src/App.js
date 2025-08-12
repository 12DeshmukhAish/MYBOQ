import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { MdPhone } from "react-icons/md";
import { AiOutlineInfoCircle } from "react-icons/ai"; // About Us icon
import SignupForm from "./components/Signup";
import SignInPage from "./components/SignIn";
import MyWork from "./components/MyWork";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import EstimateForm from "./components/Estimate";
import SubEstimate from "./components/SubEstimate";
import StepperPage from "./components/Stepper";
import ProfilePage from "./components/Profile";
import ForgotPasswordPage from "./components/ForgotPassword";
import PDFGenerator from "./components/PDFGenerator";
import PDFPage from "./components/PDFPage";
import DuplicateEstimate from "./components/DuplicateModal";
import CoverPageGenerator from "./components/Cover";
import ConstructionEstimateComponent from "./components/ConstructionEstimate";
import TermsAndConditions from "./components/TermandCondition";
import PrivacyPolicy from "./components/Privacy";
import ResetPasswordPage from "./components/ResetPassword";
import ContactModal from './components/Contact';
import AboutUsModal from "./components/AboutUs"; // Import as modal component
import MeasurementComponent from "./components/MeasurementComponent";
import MaterialSummaryComponent from "./components/MaterialSummary";
import SSLCertificateInstallation from "./components/SSL_Certificate";
import PaymentPage from "./components/PaymentPage";
import SubscriptionPage from "./components/SubscriptionPage";
import PlanDetailsPage from "./components/PlanDetails";
import CreditPage from "./components/Credit";
import { FiPhone } from "react-icons/fi";
import UpgradePlanPage from "./components/UpgradePlan";
import ModifySubscriptionPage from "./components/ModifyPlan";

// Authentication Helper Functions
const isUserAuthenticated = () => {
  // Check multiple authentication indicators
  const user = localStorage.getItem('user');
  const authToken = localStorage.getItem('authToken');
  const jwt = localStorage.getItem('jwt');
  const userId = localStorage.getItem('Id') || localStorage.getItem('id');
  
  // User is authenticated if they have user data and either a token or user ID
  return user && (authToken || jwt || userId);
};

const clearAllUserData = () => {
  // Clear all possible authentication and user data
  const keysToRemove = [
    'user',
    'authToken',
    'jwt',
    'token',
    'accessToken',
    'refreshToken',
    'Id',
    'id',
    'userId',
    'fullName',
    'userName',
    'userEmail',
    'userRole',
    'mobile',
    'email',
    'phone',
    'userProfile',
    'userData',
    'loginTime',
    'sessionData',
    'userPreferences',
    'userSettings'
  ];
  
  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key); // Also clear session storage
  });
  
  // Clear any other custom data your app might store
  // Add any additional keys specific to your application here
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  
  if (!isUserAuthenticated()) {
    // Redirect to signin page with the attempted route as state
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }
  
  return children;
};

// Public Route Component (redirects to dashboard if already authenticated)
const PublicRoute = ({ children }) => {
  if (isUserAuthenticated()) {
    // If user is already authenticated, redirect to main app
    return <Navigate to="/mywork" replace />;
  }
  
  return children;
};

// Footer Component
function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="w-full bg-gray-100 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="text-center text-gray-600 text-sm">
          © {currentYear} SiliconMount Tech Services Pvt. Ltd. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

// Floating Contact Button Component
function FloatingContactButton({ onClick }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative">
      <motion.button
        onClick={onClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="fixed bottom-6 right-6 bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition-colors z-50"
        title="Contact Us"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <FiPhone size={20} />
      </motion.button>
      
      {/* Tooltip */}
      {showTooltip && (
        <div className="fixed bottom-20 right-6 bg-gray-800 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap z-50 shadow-lg">
          Contact Us
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
        </div>
      )}
    </div>
  );
}

// Floating About Us Button Component with conditional rendering
function FloatingAboutButton({ onClick, shouldShow }) {
  const [showTooltip, setShowTooltip] = useState(false);

  // Don't render the button if shouldShow is false
  if (!shouldShow) {
    return null;
  }

  return (
    <div className="relative">
      <motion.button
        onClick={onClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="fixed bottom-24 right-6 bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition-colors z-50"
        title="About Us"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <AiOutlineInfoCircle size={20} />
      </motion.button>
      
      {/* Tooltip */}
      {showTooltip && (
        <div className="fixed bottom-36 right-6 bg-gray-800 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap z-50 shadow-lg">
          About Us
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
        </div>
      )}
    </div>
  );
}

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <div className="flex flex-1 pt-20"> {/* Added pt-20 to account for fixed header */}
        <Sidebar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}

// Layout for pages without Sidebar/Header but with Footer and Contact Button (for public pages)
function SimpleLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

// Component to track current location and manage floating buttons
function FloatingButtonsManager({ onContactClick, onAboutClick }) {
  const location = useLocation();
  
  // Define pages where About Us button should be hidden
  const hideAboutUsPages = ['/mywork', '/estimate'];
  
  // Check if current page should show About Us button
  const shouldShowAboutUs = !hideAboutUsPages.includes(location.pathname);
  
  return (
    <>
      <FloatingContactButton onClick={onContactClick} />
      <FloatingAboutButton onClick={onAboutClick} shouldShow={shouldShowAboutUs} />
    </>
  );
}

function App() {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication status on app load
  useEffect(() => {
    const checkAuthStatus = () => {
      const authStatus = isUserAuthenticated();
      setIsAuthenticated(authStatus);
      setIsLoading(false);
    };

    checkAuthStatus();

    // Listen for storage changes (in case user logs out in another tab)
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'authToken' || e.key === 'jwt') {
        const newAuthStatus = isUserAuthenticated();
        setIsAuthenticated(newAuthStatus);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Handle contact button click
  const handleContactClick = () => {
    setIsContactModalOpen(true);
  };

  // Handle about button click
  const handleAboutClick = () => {
    setIsAboutModalOpen(true);
  };

  // Handle modal close
  const handleCloseContactModal = () => {
    setIsContactModalOpen(false);
  };

  const handleCloseAboutModal = () => {
    setIsAboutModalOpen(false);
  };

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes - Accessible without authentication */}
          <Route 
            path="/signin" 
            element={
              <PublicRoute>
                <SimpleLayout>
                  <SignInPage />
                </SimpleLayout>
              </PublicRoute>
            } 
          />
          <Route 
            path="/signup" 
            element={
              <PublicRoute>
                <SimpleLayout>
                  <SignupForm />
                </SimpleLayout>
              </PublicRoute>
            } 
          />
          <Route 
            path="/forgotpwd" 
            element={
              <PublicRoute>
                <SimpleLayout>
                  <ForgotPasswordPage />
                </SimpleLayout>
              </PublicRoute>
            } 
          />
          <Route 
            path="/reset-password" 
            element={
              <PublicRoute>
                <SimpleLayout>
                  <ResetPasswordPage />
                </SimpleLayout>
              </PublicRoute>
            } 
          />
          <Route 
            path="/termsandconditions" 
            element={
              <SimpleLayout>
                <TermsAndConditions />
              </SimpleLayout>
            }
          />
          <Route 
            path="/policy" 
            element={
              <SimpleLayout>
                <PrivacyPolicy />
              </SimpleLayout>
            }
          />
         
          <Route 
            path="/ssl" 
            element={
              <SimpleLayout>
                <SSLCertificateInstallation />
              </SimpleLayout>
            }
          />

          {/* Protected Routes - Require authentication */}
          <Route 
            path="/mywork" 
            element={
              <ProtectedRoute>
                <Layout>
                  <MyWork />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/history" 
            element={
              <ProtectedRoute>
                <Layout>
                  <CreditPage/>
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/estimate" 
            element={
              <ProtectedRoute>
                <Layout>
                  <EstimateForm />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/upgradeplan" 
            element={
              <ProtectedRoute>
                <Layout>
                  <UpgradePlanPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/modifyplan" 
            element={
              <ProtectedRoute>
                <Layout>
                  <ModifySubscriptionPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route 
            path="/subestimate" 
            element={
              <ProtectedRoute>
                <Layout>
                  <SubEstimate />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/stepper" 
            element={
              <ProtectedRoute>
                <Layout>
                  <StepperPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Layout>
                  <ProfilePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/pdf-preview" 
            element={
              <ProtectedRoute>
                <Layout>
                  <PDFGenerator />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/report" 
            element={
              <ProtectedRoute>
                <Layout>
                  <PDFPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/duplicateestimate" 
            element={
              <ProtectedRoute>
                <Layout>
                  <DuplicateEstimate />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/cover" 
            element={
              <ProtectedRoute>
                <Layout>
                  <CoverPageGenerator />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/abstract" 
            element={
              <ProtectedRoute>
                <Layout>
                  <ConstructionEstimateComponent />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/measurementcomponent" 
            element={
              <ProtectedRoute>
                <Layout>
                  <MeasurementComponent />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/matsum" 
            element={
              <ProtectedRoute>
                <Layout>
                  <MaterialSummaryComponent />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/payment" 
            element={
              <ProtectedRoute>
                <SimpleLayout>
                  <PaymentPage />
                </SimpleLayout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/subscription" 
            element={
              <ProtectedRoute>
                <SimpleLayout>
                  <SubscriptionPage />
                </SimpleLayout>
              </ProtectedRoute>
            }
          />
          <Route 
            path="/plandetails" 
            element={
              <ProtectedRoute>
                <SimpleLayout>
                  <PlanDetailsPage />
                </SimpleLayout>
              </ProtectedRoute>
            }
          />

          {/* Default route - redirect based on authentication */}
          <Route 
            path="/" 
            element={
              isAuthenticated ? 
                <Navigate to="/mywork" replace /> : 
                <Navigate to="/signin" replace />
            }
          />

          {/* Catch-all route for undefined paths */}
          <Route 
            path="*" 
            element={
              <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
                  <p className="text-gray-600 mb-4">Page not found</p>
                  <button 
                    onClick={() => window.location.href = isAuthenticated ? '/mywork' : '/signin'}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                  >
                    Go {isAuthenticated ? 'Home' : 'to Login'}
                  </button>
                </div>
              </div>
            }
          />
        </Routes>

        {/* Floating Buttons Manager - Handles conditional rendering */}
        <FloatingButtonsManager 
          onContactClick={handleContactClick}
          onAboutClick={handleAboutClick}
        />

        {/* Modals */}
        {isContactModalOpen && (
          <ContactModal 
            isOpen={isContactModalOpen} 
            onClose={handleCloseContactModal} 
          />
        )}

        {isAboutModalOpen && (
          <AboutUsModal 
            isOpen={isAboutModalOpen} 
            onClose={handleCloseAboutModal} 
          />
        )}
      </div>
    </Router>
  );
}

export default App;