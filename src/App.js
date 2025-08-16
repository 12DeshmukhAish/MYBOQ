import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { MdPhone } from "react-icons/md";
import { FiPhone } from "react-icons/fi";

// Import Error Handling Components
import ErrorBoundary, { 
  ErrorDisplay, 
  NetworkStatusHandler, 
  useNetworkStatus 
} from "./components/ErrorBoundary";

// Import all your existing components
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
import MeasurementComponent from "./components/MeasurementComponent";
import MaterialSummaryComponent from "./components/MaterialSummary";
import SSLCertificateInstallation from "./components/SSL_Certificate";
import PaymentPage from "./components/PaymentPage";
import SubscriptionPage from "./components/SubscriptionPage";
import PlanDetailsPage from "./components/PlanDetails";
import CreditPage from "./components/Credit";
import UpgradePlanPage from "./components/UpgradePlan";
import ModifySubscriptionPage from "./components/ModifyPlan";
import BuyExtraCreditsPage from "./components/ExtraCredit";
import RenewPlanPage from "./components/RenewPlan";

// Authentication Helper Functions
const isUserAuthenticated = () => {
  try {
    const user = localStorage.getItem('user');
    const authToken = localStorage.getItem('authToken');
    const jwt = localStorage.getItem('jwt');
    const userId = localStorage.getItem('Id') || localStorage.getItem('id');
    
    return user && (authToken || jwt || userId);
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};

const clearAllUserData = () => {
  try {
    const keysToRemove = [
      'user', 'authToken', 'jwt', 'token', 'accessToken', 'refreshToken',
      'Id', 'id', 'userId', 'fullName', 'userName', 'userEmail', 'userRole',
      'mobile', 'email', 'phone', 'userProfile', 'userData', 'loginTime',
      'sessionData', 'userPreferences', 'userSettings'
    ];
    
    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing user data:', error);
  }
};

// Enhanced Protected Route Component with Error Handling
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const isOnline = useNetworkStatus();
  
  // Check network status first
  if (!isOnline) {
    return <ErrorDisplay errorType="NO_INTERNET" />;
  }
  
  if (!isUserAuthenticated()) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }
  
  return (
    <ErrorBoundary>
      {children}
    </ErrorBoundary>
  );
};

// Enhanced Public Route Component
const PublicRoute = ({ children }) => {
  if (isUserAuthenticated()) {
    return <Navigate to="/mywork" replace />;
  }
  
  return (
    <ErrorBoundary>
      {children}
    </ErrorBoundary>
  );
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

// Enhanced Layout with Error Boundary
function Layout({ children }) {
  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <div className="flex flex-1 pt-20">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

// Enhanced Simple Layout with Error Boundary
function SimpleLayout({ children }) {
  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col">
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

// Custom 404 Component using ErrorDisplay
const NotFoundPage = () => {
  const isAuthenticated = isUserAuthenticated();
  
  return (
    <ErrorDisplay 
      errorType="PAGE_NOT_FOUND"
      onGoHome={() => {
        window.location.href = isAuthenticated ? '/mywork' : '/signin';
      }}
      showBackButton={true}
      showHomeButton={true}
    />
  );
};

// Loading Component with Error Handling
const LoadingScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <motion.div 
          className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <motion.p 
          className="mt-4 text-gray-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Loading...
        </motion.p>
      </div>
    </div>
  );
};

function App() {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [appError, setAppError] = useState(null);

  // Check authentication status on app load
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        // Simulate a small delay to show loading state
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const authStatus = isUserAuthenticated();
        setIsAuthenticated(authStatus);
        setIsLoading(false);
      } catch (error) {
        console.error('Error checking auth status:', error);
        setAppError('GENERAL_ERROR');
        setIsLoading(false);
      }
    };

    checkAuthStatus();

    // Listen for storage changes (in case user logs out in another tab)
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'authToken' || e.key === 'jwt') {
        try {
          const newAuthStatus = isUserAuthenticated();
          setIsAuthenticated(newAuthStatus);
        } catch (error) {
          console.error('Error updating auth status:', error);
          setAppError('GENERAL_ERROR');
        }
      }
    };

    // Listen for online/offline events
    const handleOnline = () => {
      setAppError(null);
      // Recheck authentication when coming back online
      const authStatus = isUserAuthenticated();
      setIsAuthenticated(authStatus);
    };

    const handleOffline = () => {
      setAppError('NO_INTERNET');
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle contact button click
  const handleContactClick = () => {
    setIsContactModalOpen(true);
  };

  // Handle modal close
  const handleCloseContactModal = () => {
    setIsContactModalOpen(false);
  };

  // Handle app-level errors
  const handleAppError = (error) => {
    console.error('App-level error:', error);
    setAppError('GENERAL_ERROR');
  };

  // Show loading screen while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show app-level error if any
  if (appError) {
    return (
      <ErrorDisplay 
        errorType={appError}
        onRetry={() => {
          setAppError(null);
          window.location.reload();
        }}
        customMessage="Something went wrong with the application. Please try again."
      />
    );
  }

  return (
    <ErrorBoundary>
      <NetworkStatusHandler>
        <Router>
          <div className="App">
            <ErrorBoundary>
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
                    <ErrorBoundary>
                      <SimpleLayout>
                        <TermsAndConditions />
                      </SimpleLayout>
                    </ErrorBoundary>
                  }
                />
                <Route 
                  path="/policy" 
                  element={
                    <ErrorBoundary>
                      <SimpleLayout>
                        <PrivacyPolicy />
                      </SimpleLayout>
                    </ErrorBoundary>
                  }
                />
                <Route 
                  path="/ssl" 
                  element={
                    <ErrorBoundary>
                      <SimpleLayout>
                        <SSLCertificateInstallation />
                      </SimpleLayout>
                    </ErrorBoundary>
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
                  path="/renew-plan" 
                  element={
                    <ProtectedRoute>
                      <SimpleLayout>
                        <RenewPlanPage />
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
 <Route 
                  path="/buy-extra-credits" 
                  element={
                    <ProtectedRoute>
                      <SimpleLayout>
                        <BuyExtraCreditsPage />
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

                {/* 404 - Catch-all route with custom error display */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </ErrorBoundary>

            {/* Floating Contact Button */}
            <FloatingContactButton onClick={handleContactClick} />

            {/* Contact Modal */}
            {isContactModalOpen && (
              <ErrorBoundary>
                <ContactModal 
                  isOpen={isContactModalOpen} 
                  onClose={handleCloseContactModal} 
                />
              </ErrorBoundary>
            )}
          </div>
        </Router>
      </NetworkStatusHandler>
    </ErrorBoundary>
  );
}

export default App;