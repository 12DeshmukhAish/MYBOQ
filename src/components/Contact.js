import React, { useState, useEffect } from 'react';
import { X, Phone, CheckCircle, AlertCircle } from 'lucide-react';

const ContactModal = ({ isOpen = false, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    comments: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [ticketId, setTicketId] = useState('');
  const [internalIsOpen, setInternalIsOpen] = useState(false);

  // EmailJS Configuration
  const EMAILJS_CONFIG = {
    publicKey: 'QsA5gN3INBSGLPoG2', // Your EmailJS public key
    serviceId: 'service_wxeu9i6', // Your EmailJS service ID
    adminTemplateId: 'contact_form_admin', // Template for admin to receive form submissions
    userTemplateId: 'contact_form_user' // Template for auto-reply to users
  };

  // Admin email address (Aishwarya's email)
  const ADMIN_EMAIL = 'aishwarya.deshmukh@siliconmount.com';

  // Use external isOpen prop or internal state
  const modalIsOpen = isOpen || internalIsOpen;

  // Initialize EmailJS when component mounts
  useEffect(() => {
    const initEmailJS = async () => {
      try {
        const emailjs = await import('@emailjs/browser');
        emailjs.init(EMAILJS_CONFIG.publicKey);
      } catch (error) {
        console.error('Failed to initialize EmailJS:', error);
      }
    };

    initEmailJS();
  }, []);

  const generateTicketId = () => {
    return 'BOQ-' + Math.random().toString(36).substr(2, 8).toUpperCase();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const { name, email, mobile, comments } = formData;
    
    if (!name.trim()) {
      alert('Please enter your name');
      return false;
    }
    
    if (!email.trim()) {
      alert('Please enter your email');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Please enter a valid email address');
      return false;
    }
    
    if (!mobile.trim()) {
      alert('Please enter your mobile number');
      return false;
    }
    
    const mobileRegex = /^[\+]?[\d\s\-\(\)]{7,15}$/;
    if (!mobileRegex.test(mobile.replace(/\s/g, ''))) {
      alert('Please enter a valid mobile number');
      return false;
    }
    
    if (!comments.trim()) {
      alert('Please enter your comments');
      return false;
    }
    
    return true;
  };

  const sendEmailViaEmailJS = async (templateId, templateParams) => {
    try {
      const emailjs = await import('@emailjs/browser');
      
      const response = await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        templateId,
        templateParams,
        {
          publicKey: EMAILJS_CONFIG.publicKey
        }
      );

      console.log('EmailJS Response:', response);
      return response;
    } catch (error) {
      console.error('EmailJS Error:', error);
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setSubmitStatus(null);
    
    const newTicketId = generateTicketId();
    setTicketId(newTicketId);
    
    try {
      // 1. Send form submission to Admin (Aishwarya)
      // This email will be sent TO Aishwarya containing user's form details
      const adminTemplateParams = {
        ticket_id: newTicketId,
        user_name: formData.name,
        user_email: formData.email,
        user_mobile: formData.mobile,
        user_message: formData.comments,
        to_email: ADMIN_EMAIL, // Aishwarya receives this email
        to_name: 'Aishwarya',
        from_name: 'myBOQ Contact Form',
        reply_to: formData.email, // Aishwarya can reply directly to user
        submission_date: new Date().toLocaleString()
      };

      console.log('Sending admin email with params:', adminTemplateParams);
      await sendEmailViaEmailJS(EMAILJS_CONFIG.adminTemplateId, adminTemplateParams);

      // 2. Send auto-reply confirmation to User
      // This email will be sent TO the user as confirmation
      const userTemplateParams = {
        ticket_id: newTicketId,
        user_name: formData.name,
        to_email: formData.email, // User receives this email
        to_name: formData.name,
        from_name: 'Aishwarya - myBOQ Team',
        from_email: ADMIN_EMAIL, // Appears to come from Aishwarya
        reply_to: ADMIN_EMAIL, // User can reply to Aishwarya
        admin_name: 'Aishwarya',
        company_name: 'myBOQ',
        submission_date: new Date().toLocaleString(),
        user_mobile: formData.mobile,
        user_message: formData.comments
      };

      console.log('Sending user confirmation email with params:', userTemplateParams);
      await sendEmailViaEmailJS(EMAILJS_CONFIG.userTemplateId, userTemplateParams);

      setSubmitStatus('success');
      
      // Clear form data
      setFormData({ name: '', email: '', mobile: '', comments: '' });
      
      // Auto-close modal after 5 seconds
      setTimeout(() => {
        closeModal();
      }, 5000);

    } catch (error) {
      setSubmitStatus('error');
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    if (onClose) {
      onClose();
    } else {
      setInternalIsOpen(false);
    }
    
    setSubmitStatus(null);
    setTicketId('');
  };

  const openModal = () => {
    setInternalIsOpen(true);
  };

  return (
    <div className="relative">
      {/* Contact Icon Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={openModal}
            className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 hover:scale-110 group"
            title="Contact Us"
          >
            <Phone size={24} className="group-hover:animate-pulse" />
          </button>
        </div>
      )}

      {/* Modal Overlay */}
      {modalIsOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 animate-slideUp">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  Request a Demo/Contact us
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  We'd love to hear from you!
                </p>
              </div>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {submitStatus === 'success' ? (
                <div className="text-center py-8 animate-fadeIn">
                  <CheckCircle className="mx-auto text-green-500 mb-4 animate-bounce" size={48} />
                  <h3 className="text-lg font-semibold text-green-600 mb-2">
                    Thank you for contacting us!
                  </h3>
                  <p className="text-gray-600 mb-2">
                    Your request has been submitted successfully.
                  </p>
                  <div className="bg-green-50 p-3 rounded-lg mb-4">
                    <p className="text-sm text-green-800">
                      Ticket ID: <span className="font-mono font-semibold">{ticketId}</span>
                    </p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg mb-4 text-left">
                    <p className="text-sm text-blue-800 mb-2">
                      ✅ <strong>What happens next:</strong>
                    </p>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>📧 You'll receive a confirmation email shortly</li>
                      <li>👩‍💼 Aishwarya from myBOQ will review your request</li>
                      <li>📞 She'll contact you within 24-48 hours</li>
                    </ul>
                  </div>
                  <div className="mt-4 text-xs text-gray-400">
                    This modal will close automatically in a few seconds...
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Name Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      placeholder="Enter your email address"
                      required
                    />
                  </div>

                  {/* Mobile Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mobile <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      placeholder="Enter your mobile number"
                      required
                    />
                  </div>

                  {/* Comments Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Comments <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="comments"
                      value={formData.comments}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-colors"
                      placeholder="Tell us about your requirements, questions, or how we can help you..."
                      required
                    />
                  </div>

                  {/* Error Message */}
                  {submitStatus === 'error' && (
                    <div className="flex items-center text-red-600 text-sm bg-red-50 p-3 rounded-md">
                      <AlertCircle size={16} className="mr-2 flex-shrink-0" />
                      <span>
                        Failed to submit form. Please try again or contact us directly at{' '}
                        <a href={`mailto:${ADMIN_EMAIL}`} className="underline hover:text-red-800">
                          {ADMIN_EMAIL}
                        </a>
                      </span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-400 text-white font-medium py-3 px-4 rounded-md transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none disabled:shadow-none"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Phone size={16} className="mr-2" />
                        Submit Request
                      </>
                    )}
                  </button>

                  {/* Footer Note */}
                  <div className="text-xs text-gray-500 text-center mt-4 pt-4 border-t">
                    <p>
                      🔒 Your information is secure and will only be used to respond to your inquiry.
                    </p>
                    <p className="mt-1">
                      📧 You'll receive a confirmation email from <strong>Aishwarya</strong>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ContactModal;