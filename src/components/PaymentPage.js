import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Loader, 
  CreditCard, 
  Shield, 
  Check, 
  ArrowLeft, 
  User, 
  MapPin, 
  Phone, 
  Mail,
  ChevronDown,
  Lock,
  Smartphone,
  Banknote,
  Wallet,
  X,
  AlertCircle,
  Save,
  CheckCircle,
  Edit
} from 'lucide-react';
import { API_BASE_URL } from '../config';

const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [currentStep, setCurrentStep] = useState(1); // 1: Billing, 2: Payment
  const [isEditingBilling, setIsEditingBilling] = useState(false);
  const [billingInfo, setBillingInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India'
  });
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('card');
  const [billingInfoSaved, setBillingInfoSaved] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [dialogType, setDialogType] = useState('error'); // 'error' or 'success'
  const [savingBilling, setSavingBilling] = useState(false);

  // Indian states for dropdown
  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  // Custom Dialog Component
  const CustomDialog = ({ isOpen, onClose, message, type }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 transform animate-scale-in">
          <div className={`flex items-center p-6 rounded-t-2xl ${type === 'error' ? 'bg-red-50 border-b border-red-100' : 'bg-green-50 border-b border-green-100'}`}>
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${type === 'error' ? 'bg-red-100' : 'bg-green-100'}`}>
              {type === 'error' ? 
                <AlertCircle className="w-6 h-6 text-red-600" /> : 
                <CheckCircle className="w-6 h-6 text-green-600" />
              }
            </div>
            <div className="ml-4 flex-1">
              <h3 className={`text-lg font-semibold ${type === 'error' ? 'text-red-800' : 'text-green-800'}`}>
                {type === 'error' ? 'Validation Error' : 'Success'}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 ml-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="p-6">
            <p className="text-gray-700 leading-relaxed">{message}</p>
            <div className="mt-6 flex justify-end">
              <button
                onClick={onClose}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  type === 'error' 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const showCustomDialog = (message, type = 'error') => {
    setDialogMessage(message);
    setDialogType(type);
    setShowDialog(true);
  };

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    if (location.state) {
      setSubscriptionData(location.state);
      prefillBillingInfo();
    } else {
      showCustomDialog('No subscription data found. Redirecting to subscription page.');
      setTimeout(() => navigate('/plan'), 2000);
    }
  }, [location.state, navigate]);

  const prefillBillingInfo = () => {
    try {
      const storedUserData = localStorage.getItem('userData') || localStorage.getItem('user');
      if (storedUserData) {
        const userData = JSON.parse(storedUserData);
        setBillingInfo(prev => ({
          ...prev,
          firstName: userData.name?.split(' ')[0] || '',
          lastName: userData.name?.split(' ').slice(1).join(' ') || '',
          email: userData.email || '',
          phone: userData.phone || userData.mobile || ''
        }));
      }
    } catch (error) {
      console.error('Error prefilling billing info:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBillingInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateBillingForm = () => {
    const required = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'zipCode'];
    
    for (let field of required) {
      if (!billingInfo[field].trim()) {
        const fieldName = field.replace(/([A-Z])/g, ' $1').toLowerCase();
        const displayName = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
        showCustomDialog(`Please fill in ${displayName.replace('first name', 'First Name').replace('last name', 'Last Name').replace('zip code', 'PIN Code')}`);
        return false;
      }
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(billingInfo.email)) {
      showCustomDialog('Please enter a valid email address');
      return false;
    }

    // Phone validation
    if (billingInfo.phone.length < 10) {
      showCustomDialog('Please enter a valid phone number (minimum 10 digits)');
      return false;
    }

    // PIN code validation
    if (billingInfo.zipCode.length !== 6) {
      showCustomDialog('Please enter a valid 6-digit PIN code');
      return false;
    }

    return true;
  };

  const handleSaveBillingInfo = async () => {
    if (!validateBillingForm()) {
      return;
    }

    setSavingBilling(true);
    
    // Simulate saving process
    setTimeout(() => {
      setBillingInfoSaved(true);
      setIsEditingBilling(false);
      setSavingBilling(false);
      showCustomDialog('Billing information saved successfully! You can now proceed to payment.', 'success');
    }, 1500);
  };

  const handleEditBilling = () => {
    setIsEditingBilling(true);
    setBillingInfoSaved(false);
  };

  const handleContinueToPayment = () => {
    if (!billingInfoSaved) {
      showCustomDialog('Please save your billing information first before proceeding to payment.');
      return;
    }
    setCurrentStep(2);
  };

  const getCurrentUserId = () => {
    try {
      const storedUid = localStorage.getItem('uid');
      if (storedUid && storedUid !== localStorage.getItem('username')) {
        return parseInt(storedUid);
      }

      const storedUserId = localStorage.getItem('userId') || localStorage.getItem('id');
      if (storedUserId && storedUserId !== localStorage.getItem('username')) {
        return parseInt(storedUserId);
      }

      const jwtToken = getAuthToken();
      if (jwtToken) {
        try {
          const payload = JSON.parse(atob(jwtToken.split('.')[1]));
          const possibleIds = [payload.userId, payload.id, payload.uid, payload.sub];
          for (const id of possibleIds) {
            if (id && id !== payload.username && !isNaN(id)) {
              return parseInt(id);
            }
          }
        } catch (decodeError) {
          console.error('Error decoding JWT token:', decodeError);
        }
      }

      return null;
    } catch (error) {
      console.error('Error getting current user ID:', error);
      return null;
    }
  };

  const getAuthToken = () => {
    return localStorage.getItem('jwtToken') || 
           localStorage.getItem('authToken') || 
           localStorage.getItem('token');
  };

  const processPayment = async () => {
    if (!subscriptionData) {
      showCustomDialog('Subscription data not found. Please try again.');
      return;
    }

    setLoading(true);
    try {
      const userId = getCurrentUserId();
      if (!userId) {
        throw new Error('User ID not found. Please login again.');
      }

      const amount = subscriptionData.pricing.finalPrice;
      const jwtToken = getAuthToken();

      // Create Razorpay order
      const orderResponse = await axios.post(`${API_BASE_URL}/api/payments/create`, null, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        params: {
          amount: amount,
          currency: 'INR',
          userId: userId
        }
      });

      const { orderId, razorpayKey } = orderResponse.data;

      // Razorpay options
      const options = {
        key: razorpayKey,
        amount: amount * 100,
        currency: 'INR',
        name: 'myBOQ',
        description: `${subscriptionData.plan.planName.toUpperCase()} Plan - ${subscriptionData.credits} Credits`,
        order_id: orderId,
        handler: async function (response) {
          try {
            setLoading(true);
            
            const verificationData = {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            };

            const verify = await axios.post(`${API_BASE_URL}/api/payments/verify`, verificationData, { 
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${jwtToken}`
              }
            });

            if (verify.data === true) {
              await createSubscription(response.razorpay_payment_id);
            } else {
              showCustomDialog("Payment verification failed.");
            }
          } catch (verifyError) {
            console.error('Payment verification error:', verifyError);
            showCustomDialog("Payment verification failed. Please contact support.");
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: `${billingInfo.firstName} ${billingInfo.lastName}`,
          email: billingInfo.email,
          contact: billingInfo.phone
        },
        theme: {
          color: "#f97316"
        },
        modal: {
          ondismiss: function(){
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (err) {
      console.error('Payment initiation error:', err);
      showCustomDialog("Error occurred while initiating payment. Please try again.");
      setLoading(false);
    }
  };

  const createSubscription = async (paymentId) => {
    try {
      const userId = getCurrentUserId();
      const jwtToken = getAuthToken();
      
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + subscriptionData.plan.creditExpirationDays);
      
      const nextBillingDate = subscriptionData.plan.planType === 'Subscription' ? 
        new Date(startDate.getTime() + (subscriptionData.plan.planDuration === 'monthly' ? 30 : 365) * 24 * 60 * 60 * 1000) :
        null;

      const subscriptionPayload = {
        masterSubscriptionId: subscriptionData.plan.subscriptionId,
        userId: parseInt(userId),
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        price: subscriptionData.pricing.finalPrice,
        status: "active",
        autoRenewal: subscriptionData.autoRenewal ? "yes" : "no",
        nextBillingDate: nextBillingDate ? nextBillingDate.toISOString() : null,
        prevUserSubscriptionId: 0,
        paymentId: paymentId
      };

      const response = await fetch(`${API_BASE_URL}/api/user-subscriptions`, {
        method: 'POST',
        headers: {
          'Accept': '*/*',
          'Authorization': `Bearer ${jwtToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(subscriptionPayload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      showCustomDialog("Payment Successful! Your subscription has been activated.", 'success');
      setTimeout(() => navigate('/dashboard'), 2000);
      
    } catch (err) {
      console.error('Error creating subscription:', err);
      showCustomDialog("Payment successful but subscription creation failed. Please contact support.");
    }
  };

  // Billing Information Card Component
  const BillingInfoCard = () => (
    <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full mr-4 shadow-lg">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Billing Information</h2>
            <p className="text-green-600 font-medium">Information saved successfully</p>
          </div>
        </div>
        <button
          onClick={handleEditBilling}
          className="flex items-center px-4 py-2 bg-orange-100 text-orange-700 rounded-xl hover:bg-orange-200 transition-colors font-medium"
        >
          <Edit className="w-4 h-4 mr-2" />
          Edit
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
            <p className="text-lg font-semibold text-gray-900">{billingInfo.firstName} {billingInfo.lastName}</p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
            <div className="flex items-center">
              <Mail className="w-4 h-4 text-gray-400 mr-2" />
              <p className="text-gray-900">{billingInfo.email}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
            <div className="flex items-center">
              <Phone className="w-4 h-4 text-gray-400 mr-2" />
              <p className="text-gray-900">+91 {billingInfo.phone}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
            <div className="flex items-start">
              <MapPin className="w-4 h-4 text-gray-400 mr-2 mt-1 flex-shrink-0" />
              <div>
                <p className="text-gray-900">{billingInfo.address}</p>
                <p className="text-gray-900">{billingInfo.city}, {billingInfo.state}</p>
                <p className="text-gray-900">{billingInfo.zipCode}, {billingInfo.country}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button
          onClick={handleContinueToPayment}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          Continue to Payment →
        </button>
      </div>
    </div>
  );

  // Billing Form Component
  const BillingForm = () => (
    <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
      <div className="flex items-center mb-8">
        <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full mr-4 shadow-lg">
          <User className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900">Billing Information</h2>
          <p className="text-gray-600">Enter your billing details for invoice generation</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* First Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            First Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              name="firstName"
              value={billingInfo.firstName}
              onChange={handleInputChange}
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl transition-all focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 focus:bg-white"
              placeholder="Enter first name"
            />
          </div>
        </div>

        {/* Last Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Last Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="lastName"
            value={billingInfo.lastName}
            onChange={handleInputChange}
            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl transition-all focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 focus:bg-white"
            placeholder="Enter last name"
          />
        </div>

        {/* Email */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="email"
              name="email"
              value={billingInfo.email}
              onChange={handleInputChange}
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl transition-all focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 focus:bg-white"
              placeholder="Enter email address"
            />
          </div>
        </div>

        {/* Phone Number */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <div className="flex rounded-xl border-2 border-gray-200 bg-gray-50 focus-within:bg-white focus-within:border-orange-500 transition-all">
            <div className="flex items-center px-4 py-4 bg-gray-100 rounded-l-xl border-r border-gray-200">
              <span className="text-gray-700 font-medium">+91</span>
            </div>
            <div className="relative flex-1">
              <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="tel"
                name="phone"
                value={billingInfo.phone}
                onChange={handleInputChange}
                className="w-full pl-12 pr-4 py-4 bg-transparent rounded-r-xl focus:outline-none"
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Street Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MapPin className="absolute left-4 top-4 text-gray-400 w-5 h-5" />
            <textarea
              name="address"
              value={billingInfo.address}
              onChange={handleInputChange}
              rows="3"
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl transition-all resize-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 focus:bg-white"
              placeholder="Enter full address"
            />
          </div>
        </div>

        {/* City and State */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            City <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="city"
            value={billingInfo.city}
            onChange={handleInputChange}
            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl transition-all focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 focus:bg-white"
            placeholder="Enter city"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            State <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              name="state"
              value={billingInfo.state}
              onChange={handleInputChange}
              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl transition-all appearance-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 focus:bg-white"
            >
              <option value="">Select state</option>
              {indianStates.map(state => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* ZIP Code and Country */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            PIN Code <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="zipCode"
            value={billingInfo.zipCode}
            onChange={handleInputChange}
            maxLength="6"
            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl transition-all focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 focus:bg-white"
            placeholder="Enter PIN code"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Country <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="country"
            value="India"
            disabled
            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl bg-gray-100 text-gray-600 cursor-not-allowed"
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-10">
        <button
          onClick={handleSaveBillingInfo}
          disabled={savingBilling}
          className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center ${
            savingBilling 
              ? 'bg-orange-400 text-white cursor-not-allowed' 
              : 'bg-orange-600 hover:bg-orange-700 text-white'
          }`}
        >
          {savingBilling ? (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Saving Information...
            </>
          ) : (
            <>
              <Save className="w-5 h-5 mr-2" />
              Save Billing Information
            </>
          )}
        </button>
      </div>
    </div>
  );

  if (!subscriptionData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading payment page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 py-6 px-4">
      {/* Custom Dialog */}
      <CustomDialog
        isOpen={showDialog}
        onClose={() => setShowDialog(false)}
        message={dialogMessage}
        type={dialogType}
      />

      <div className="max-w-6xl mx-auto">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-orange-600 transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Plans
          </button>
          
          <div className="text-right">
            <h1 className="text-2xl font-bold text-gray-900">Secure Checkout</h1>
            <p className="text-sm text-gray-600">Complete your purchase in 2 simple steps</p>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-10">
          <div className="flex items-center bg-white rounded-full px-8 py-4 shadow-lg border">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${billingInfoSaved ? 'bg-green-500 text-white shadow-lg' : currentStep >= 1 ? 'bg-orange-500 text-white shadow-lg' : 'bg-gray-200 text-gray-400'}`}>
              {billingInfoSaved ? <Check className="w-5 h-5" /> : '1'}
            </div>
            <span className={`mx-4 text-sm font-semibold ${currentStep >= 1 ? 'text-orange-600' : 'text-gray-400'}`}>
              Billing Details
            </span>
            <div className={`w-20 h-1 rounded-full mx-2 transition-all ${currentStep > 1 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${currentStep >= 2 ? 'bg-orange-500 text-white shadow-lg' : 'bg-gray-200 text-gray-400'}`}>
              2
            </div>
            <span className={`ml-4 text-sm font-semibold ${currentStep >= 2 ? 'text-orange-600' : 'text-gray-400'}`}>
              Payment
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {currentStep === 1 ? (
              /* Billing Address Section */
              billingInfoSaved && !isEditingBilling ? <BillingInfoCard /> : <BillingForm />
            ) : (
              /* Payment Methods */
              <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <div className="flex items-center mb-6">
                  <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full mr-4 shadow-lg">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Choose Payment Method</h2>
                    <p className="text-gray-600">Select your preferred payment option</p>
                  </div>
                </div>

                {/* Payment Options */}
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  {/* Card Payment */}
                 
                    {/* <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`w-5 h-5 rounded-full border-2 mr-3 ${selectedPaymentMethod === 'card' ? 'border-orange-500 bg-orange-500' : 'border-gray-300'}`}>
                          {selectedPaymentMethod === 'card' && <div className="w-3 h-3 bg-white rounded-full mx-auto mt-0.5"></div>}
                        </div>
                        <CreditCard className="w-5 h-5 text-gray-600 mr-2" />
                        <span className="font-semibold text-gray-900">Credit/Debit Card</span>
                      </div>
                      <div className="flex items-center space-x-1 text-xs">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-medium">VISA</span>
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded font-medium">MC</span>
                      </div>
                    </div> */}
                

                  {/* UPI Payment */}
                  {/* <div 
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${selectedPaymentMethod === 'upi' ? 'border-orange-500 bg-orange-50 shadow-md' : 'border-gray-200 hover:border-orange-200'}`}
                    onClick={() => setSelectedPaymentMethod('upi')}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`w-5 h-5 rounded-full border-2 mr-3 ${selectedPaymentMethod === 'upi' ? 'border-orange-500 bg-orange-500' : 'border-gray-300'}`}>
                          {selectedPaymentMethod === 'upi' && <div className="w-3 h-3 bg-white rounded-full mx-auto mt-0.5"></div>}
                        </div>
                        <Smartphone className="w-5 h-5 text-gray-600 mr-2" />
                        <span className="font-semibold text-gray-900">UPI Payment</span>
                      </div>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded font-medium">INSTANT</span>
                    </div>
                  </div> */}

                  {/* Net Banking */}
                  {/* <div 
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${selectedPaymentMethod === 'netbanking' ? 'border-orange-500 bg-orange-50 shadow-md' : 'border-gray-200 hover:border-orange-200'}`}
                    onClick={() => setSelectedPaymentMethod('netbanking')}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`w-5 h-5 rounded-full border-2 mr-3 ${selectedPaymentMethod === 'netbanking' ? 'border-orange-500 bg-orange-500' : 'border-gray-300'}`}>
                          {selectedPaymentMethod === 'netbanking' && <div className="w-3 h-3 bg-white rounded-full mx-auto mt-0.5"></div>}
                        </div>
                        <Banknote className="w-5 h-5 text-gray-600 mr-2" />
                        <span className="font-semibold text-gray-900">Net Banking</span>
                      </div>
                    </div>
                  </div> */}

                  {/* Wallet */}
                  {/* <div 
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${selectedPaymentMethod === 'wallet' ? 'border-orange-500 bg-orange-50 shadow-md' : 'border-gray-200 hover:border-orange-200'}`}
                    onClick={() => setSelectedPaymentMethod('wallet')}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`w-5 h-5 rounded-full border-2 mr-3 ${selectedPaymentMethod === 'wallet' ? 'border-orange-500 bg-orange-500' : 'border-gray-300'}`}>
                          {selectedPaymentMethod === 'wallet' && <div className="w-3 h-3 bg-white rounded-full mx-auto mt-0.5"></div>}
                        </div>
                        <Wallet className="w-5 h-5 text-gray-600 mr-2" />
                        <span className="font-semibold text-gray-900">Digital Wallet</span>
                      </div>
                    </div>
                  </div> */}
                </div>

                {/* Security Badge */}
                <div className="flex items-center justify-center p-4 bg-green-50 rounded-xl border border-green-200 mb-6">
                  <Shield className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-sm font-medium text-green-800">256-bit SSL Encrypted Payment Gateway</span>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={processPayment}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-5 h-5 animate-spin mr-2" />
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        <Lock className="w-5 h-5 mr-2" />
                        Complete Payment - ₹{subscriptionData.pricing.finalPrice.toLocaleString()}
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setCurrentStep(1)}
                    className="w-full text-orange-600 hover:text-orange-700 font-medium py-3 px-6 rounded-xl border border-orange-200 hover:bg-orange-50 transition-all"
                  >
                    ← Back to Billing Details
                  </button>
                </div>

                {/* Terms */}
                <p className="text-xs text-gray-500 mt-6 text-center leading-relaxed">
                  By completing your purchase, you agree to our{' '}
                  <a href="/terms" className="text-orange-600 hover:underline font-medium">Terms of Service</a> and{' '}
                  <a href="/privacy" className="text-orange-600 hover:underline font-medium">Privacy Policy</a>.
                  <br />
                  You can cancel recurring payments anytime from your dashboard.
                </p>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-xl p-6 sticky top-6 border border-gray-100">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <CreditCard className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Order Summary</h3>
                <p className="text-sm text-gray-600">Review your purchase</p>
              </div>

              {/* Plan Badge */}
              <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl p-4 mb-6 text-center">
                <h4 className="font-bold text-lg capitalize mb-1">
                  {subscriptionData.plan.planName} Plan
                </h4>
                <p className="text-orange-100 text-sm capitalize">
                  {subscriptionData.plan.planDuration} subscription
                </p>
              </div>

              {/* Price Details */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Credits:</span>
                  <span className="font-bold text-lg text-orange-600">{subscriptionData.credits}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Validity:</span>
                  <span className="font-semibold">{subscriptionData.plan.creditExpirationDays} days</span>
                </div>

                <hr className="border-gray-200" />

                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Original Price:</span>
                  <span className="line-through text-gray-400 text-sm">
                    ₹{subscriptionData.pricing.originalPrice.toLocaleString()}
                  </span>
                </div>

                {subscriptionData.pricing.discount > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-green-600 font-medium">Discount:</span>
                    <span className="text-green-600 font-bold">
                      -₹{subscriptionData.pricing.discount.toLocaleString()}
                    </span>
                  </div>
                )}

                <hr className="border-gray-200" />

                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-gray-900">Total:</span>
                  <span className="text-2xl font-bold text-orange-600">
                    ₹{subscriptionData.pricing.finalPrice.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Features List */}
              <div className="bg-gray-50 rounded-2xl p-4 mb-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  What's Included
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-3"></div>
                    <span>{subscriptionData.credits} BOQ Credits</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-3"></div>
                    <span>Instant activation</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-3"></div>
                    <span>Priority support</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-3"></div>
                    <span>Mobile app access</span>
                  </div>
                </div>
              </div>

              {/* Security Badges */}
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600 bg-green-50 p-3 rounded-lg">
                  <Shield className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                  <span>SSL secured payment gateway</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                  <Lock className="w-4 h-4 text-blue-500 mr-3 flex-shrink-0" />
                  <span>Your data is encrypted & protected</span>
                </div>
              </div>

              {/* Satisfaction Guarantee */}
              <div className="mt-4 text-center">
                <div className="inline-flex items-center text-xs text-gray-500 bg-gray-100 px-3 py-2 rounded-full">
                  <Check className="w-3 h-3 text-green-500 mr-1" />
                  30-day money-back guarantee
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Trust Indicators */}
        <div className="mt-12 grid md:grid-cols-3 gap-6 text-center">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <Shield className="w-8 h-8 text-green-500 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">Bank-Level Security</h3>
            <p className="text-sm text-gray-600">Your payment information is protected with industry-standard encryption</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <Check className="w-8 h-8 text-blue-500 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">Instant Activation</h3>
            <p className="text-sm text-gray-600">Your credits will be activated immediately after successful payment</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <CreditCard className="w-8 h-8 text-orange-500 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">Multiple Payment Options</h3>
            <p className="text-sm text-gray-600">Pay using cards, UPI, net banking, or digital wallets</p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        @keyframes scale-in {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default PaymentPage;