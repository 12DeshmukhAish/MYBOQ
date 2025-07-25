import React, { useState } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { motion } from "framer-motion";
import { MdPhone } from "react-icons/md";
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
import EditEstimatePage from "./components/EditEstimate";
import EditSubEstimateForm from "./components/EditSubEstimate";
// import WorkorderManagement from "./components/Trash";
import CoverPageCreator from "./components/Cover";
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

// Footer Component
function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="w-full bg-gray-100 border-t border-gray-200 flex-shrink-0">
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
  return (
    <motion.button
      onClick={onClick}
      className="fixed bottom-6 right-6 bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition-colors z-50"
      title="Contact Us"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <MdPhone size={20} />
    </motion.button>
  );
}

// Layout Component with Footer and Contact Button
function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <div className="flex-1 p-4">{children}</div>
        <Footer />
      </div>
    </div>
  );
}

// Layout for pages without Sidebar/Header but with Footer and Contact Button
function SimpleLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}

function App() {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  // Handle contact button click
  const handleContactClick = () => {
    setIsContactModalOpen(true);
  };

  // Handle modal close
  const handleCloseModal = () => {
    setIsContactModalOpen(false);
  };

  return (
    <Router>
      <div className="relative">
        <Routes>
          {/* Pages without Sidebar/Header */}
          <Route 
            path="/signup" 
            element={
              <SimpleLayout>
                <SignupForm />
              </SimpleLayout>
            } 
          />
          <Route 
            path="/signin" 
            element={
              <SimpleLayout>
                <SignInPage />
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
          <Route 
            path="/forgotpwd" 
            element={
              <SimpleLayout>
                <ForgotPasswordPage />
              </SimpleLayout>
            } 
          />
          <Route 
            path="/reset-password" 
            element={
              <SimpleLayout>
                <ResetPasswordPage />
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
            path="/termsandconditions"
            element={
              <SimpleLayout>
                <TermsAndConditions />
              </SimpleLayout>
            }
          />

          {/* Pages with Sidebar/Header */}
          <Route
            path="/estimate"
            element={
              <Layout>
                <EstimateForm />
              </Layout>
            }
          />
          <Route
            path="/duplicateestimate"
            element={
              <Layout>
                <DuplicateEstimate />
              </Layout>
            }
          />
          {/* <Route
            path="/trash"
            element={
              <Layout>
                <WorkorderManagement />
              </Layout>
            }
          /> */}
          <Route
            path="/editestimate"
            element={
              <Layout>
                <EditEstimatePage />
              </Layout>
            }
          />
          <Route
            path="/pdf-preview"
            element={
              <Layout>
                <PDFGenerator />
              </Layout>
            }
          />
          <Route
            path="/cover"
            element={
              <Layout>
                <CoverPageGenerator />
              </Layout>
            }
          />
          <Route
            path="/report"
            element={
              <Layout>
                <PDFPage />
              </Layout>
            }
          />
          <Route
            path="/abstract"
            element={
              <Layout>
                <ConstructionEstimateComponent />
              </Layout>
            }
          />
            <Route
            path="/measurementcomponent"
            element={
              <Layout>
                <MeasurementComponent />
              </Layout>
            }
          />
           <Route
            path="/matsum"
            element={
              <Layout>
                <MaterialSummaryComponent />
              </Layout>
            }
          />
          <Route
            path="/subestimate"
            element={
              <Layout>
                <SubEstimate />
              </Layout>
            }
          />
          <Route
            path="/stepper"
            element={
              <Layout>
                <StepperPage />
              </Layout>
            }
          />
          <Route
            path="/editsubestimate"
            element={
              <Layout>
                <EditSubEstimateForm />
              </Layout>
            }
          />
          <Route
            path="/profile"
            element={
              <Layout>
                <ProfilePage />
              </Layout>
            }
          />
          <Route
            path="/mywork"
            element={
              <Layout>
                <MyWork />
              </Layout>
            }
          />

          {/* Default Landing Page */}
          <Route
            path="/"
            element={
              <SimpleLayout>
                <SignInPage />
              </SimpleLayout>
            }
          />
          <Route
            path="/payments"
            element={<SimpleLayout>
              <PaymentPage/>
            </SimpleLayout>
            }
          />
        </Routes>
        

        {/* Floating Contact Button - appears on all pages */}
        <FloatingContactButton onClick={handleContactClick} />

        {/* Contact Modal */}
        {isContactModalOpen && (
          <ContactModal 
            isOpen={isContactModalOpen} 
            onClose={handleCloseModal} 
          />
        )}
      </div>
    </Router>
  );
}

export default App;