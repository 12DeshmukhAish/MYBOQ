import React, { useState, useEffect } from 'react';
import { X, Phone, CheckCircle, AlertCircle, Mail, Send } from 'lucide-react';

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
    publicKey: 'UHRY4qzQjBqLIfc1g',
    serviceId: 'service_myboq_titan',
    adminTemplateId: 'template_myboq_contact',
    autoReplyTemplateId: 'template_myboq_autoreply'
  };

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

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    const newTicketId = generateTicketId();
    setTicketId(newTicketId);

    const currentDate = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    try {
      const emailjs = await import('@emailjs/browser');

      // 1. Send notification email to admin (support@myboq.in)
      const adminTemplateParams = {
        to_email: 'support@myboq.in',
        from_name: 'myBOQ Contact Form',
        reply_to: formData.email,
        user_name: formData.name,
        user_email: formData.email,
        user_mobile: formData.mobile,
        user_message: formData.comments,
        ticket_id: newTicketId,
        submission_date: currentDate,
        subject: `New Contact Form Submission - ${newTicketId}`,
        admin_message: `New contact form submission received:\n\nTicket ID: ${newTicketId}\nName: ${formData.name}\nEmail: ${formData.email}\nMobile: ${formData.mobile}\nDate: ${currentDate}\n\nMessage:\n${formData.comments}\n\nPlease respond to this inquiry within 24-48 hours.`
      };

      console.log('Sending admin notification email...');
      const adminResponse = await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.adminTemplateId,
        adminTemplateParams,
        {
          publicKey: EMAILJS_CONFIG.publicKey
        }
      );

      console.log('Admin email sent successfully:', adminResponse);

      // 2. Send auto-reply email to the user - FIXED PARAMETERS
      const autoReplyTemplateParams = {
        to_name: formData.name,
        to_email: formData.email,
        user_name: formData.name,
        user_email: formData.email,
        user_mobile: formData.mobile,
        user_message: formData.comments,
        ticket_id: newTicketId,
        submission_date: currentDate,
        support_email: 'support@myboq.in',
        from_name: 'myBOQ Support Team',
        // FIXED: Use welcome@myboq.in to match your EmailJS template configuration
        reply_to: 'welcome@myboq.in',
        subject: `Thank you for contacting myBOQ - Your ticket ID: ${newTicketId}`,
        message: `Dear ${formData.name},

Thank you for contacting myBOQ! We have received your inquiry and our support team will review it shortly.

Your Request Details:
- Ticket ID: ${newTicketId}
- Submitted: ${currentDate}
- Email: ${formData.email}
- Mobile: ${formData.mobile}

Your Message:
"${formData.comments}"

What happens next:
• Our support team will review your request
• We'll respond within 24-48 hours
• You can reply directly to this email for any follow-up questions
• For urgent matters, contact us directly at support@myboq.in

Thank you for choosing myBOQ for your construction estimation needs!

Best regards,
myBOQ Support Team
support@myboq.in`
      };

      console.log('Sending auto-reply email...');
      const autoReplyResponse = await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.autoReplyTemplateId,
        autoReplyTemplateParams,
        {
          publicKey: EMAILJS_CONFIG.publicKey
        }
      );

      console.log('Auto-reply email sent successfully:', autoReplyResponse);

      setSubmitStatus('success');

      // Clear form data
      setFormData({ name: '', email: '', mobile: '', comments: '' });

      // Auto-close modal after 5 seconds
      setTimeout(() => {
        closeModal();
      }, 5000);

    } catch (error) {
      console.error('Error sending emails:', error);
      console.error('Error details:', error.status, error.text);
      
      // Enhanced error handling
      if (error.status === 412) {
        console.log('Auto-reply failed but admin notification sent successfully');
        setSubmitStatus('partial_success');
      } else if (error.status === 200) {
        // This shouldn't happen in catch block, but just in case
        setSubmitStatus('success');
      } else {
        setSubmitStatus('error');
      }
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
      {/* Floating Contact Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={openModal}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white p-4 rounded-full shadow-lg transition-all duration-300 hover:scale-110 group"
            title="Contact Support"
          >
            <div className="relative">
              <Phone size={24} className="group-hover:animate-pulse" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </button>
        </div>
      )}

      {/* Modal Overlay */}
      {modalIsOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 animate-slideUp">
            {/* Modal Header */}
            <div className="relative bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Contact myBOQ Support</h2>
                    <p className="text-blue-100 text-sm">We're here to help you!</p>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="text-white hover:text-blue-200 transition-colors p-2 hover:bg-white hover:bg-opacity-20 rounded-full"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {submitStatus === 'success' ? (
                <div className="text-center py-8 animate-fadeIn">
                  <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="text-green-600" size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-green-600 mb-2">
                    Request Submitted Successfully!
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Thank you for contacting myBOQ. We've sent confirmation emails to both you and our support team.
                  </p>
                  
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <span className="text-green-800 font-medium">Ticket ID:</span>
                      <span className="font-mono text-green-900 font-bold text-lg">{ticketId}</span>
                    </div>
                    <p className="text-sm text-green-700">
                      Please save this ticket ID for future reference
                    </p>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-left">
                    <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
                      <Send size={16} className="mr-2" />
                      What happens next:
                    </h4>
                    <ul className="text-sm text-blue-700 space-y-2">
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">📧</span>
                        Confirmation email sent to your inbox
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">🔔</span>
                        Our support team has been notified
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">👩‍💼</span>
                        We'll review your inquiry shortly
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">📞</span>
                        Response within 24-48 hours
                      </li>
                    </ul>
                  </div>

                  <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                    <p>📩 Check your email for confirmation message</p>
                    <p className="mt-1">This window will close automatically in a few seconds...</p>
                  </div>
                </div>
              ) : submitStatus === 'partial_success' ? (
                <div className="text-center py-8 animate-fadeIn">
                  <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle className="text-yellow-600" size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-yellow-600 mb-2">
                    Request Submitted Successfully!
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Your request has been sent to our support team. There was a minor issue with the auto-reply email, but we've received your message.
                  </p>
                  
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <span className="text-yellow-800 font-medium">Ticket ID:</span>
                      <span className="font-mono text-yellow-900 font-bold text-lg">{ticketId}</span>
                    </div>
                    <p className="text-sm text-yellow-700">
                      Please save this ticket ID for future reference
                    </p>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-left">
                    <h4 className="font-semibold text-blue-800 mb-2">What happens next:</h4>
                    <ul className="text-sm text-blue-700 space-y-2">
                      <li>✅ Our support team has been notified</li>
                      <li>✅ We'll review your inquiry shortly</li>
                      <li>✅ Response within 24-48 hours</li>
                      <li>⚠️ Auto-reply email may be delayed</li>
                    </ul>
                  </div>

                  <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                    <p>For urgent matters, contact us directly at support@myboq.in</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center text-blue-800 mb-2">
                      <Mail size={16} className="mr-2" />
                      <span className="font-medium">Direct Contact: support@myboq.in</span>
                    </div>
                    <p className="text-sm text-blue-700">
                      Fill out the form below and we'll send you a confirmation email along with our response within 24-48 hours
                    </p>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="+91 XXXXX XXXXX"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Your Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="comments"
                      value={formData.comments}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
                      placeholder="Tell us about your requirements, questions, or how we can help you with BOQ estimations..."
                      required
                    />
                  </div>

                  {/* Error Message */}
                  {submitStatus === 'error' && (
                    <div className="flex items-center text-red-600 text-sm bg-red-50 border border-red-200 p-4 rounded-lg">
                      <AlertCircle size={18} className="mr-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Failed to submit your request</p>
                        <p className="text-xs mt-1">
                          Please try again or contact us directly at{' '}
                          <a href="mailto:support@myboq.in" className="underline hover:text-red-800">
                            support@myboq.in
                          </a>
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white font-semibold py-4 px-6 rounded-lg transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none disabled:shadow-none"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                        Sending Emails...
                      </>
                    ) : (
                      <>
                        <Send size={18} className="mr-2" />
                        Send to Support Team
                      </>
                    )}
                  </button>

                  {/* Footer */}
                  <div className="text-center pt-4 border-t border-gray-200">
                    <div className="text-xs text-gray-600 space-y-1">
                      <p className="flex items-center justify-center">
                        <span className="mr-2">🔒</span>
                        Your information is secure and confidential
                      </p>
                      <p className="flex items-center justify-center">
                        <span className="mr-2">📧</span>
                        You'll receive a confirmation email instantly
                      </p>
                      <p className="flex items-center justify-center">
                        <span className="mr-2">⏰</span>
                        Response time: 24-48 hours
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ContactModal;