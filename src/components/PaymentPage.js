// // src/components/PaymentPage.js
// import React from 'react';
// import axios from 'axios';
// import { useEffect } from "react";


// const PaymentPage = () => {
//     useEffect(() => {
//   const script = document.createElement("script");
//   script.src = "https://checkout.razorpay.com/v1/checkout.js";
//   script.async = true;
//   document.body.appendChild(script);
// }, []);
//   const payNow = async () => {
//     try {
//       const amount = 500; // in INR

//       // 1. Create Razorpay order on backend
//       const url = "https://24.101.103.87:8082";
//       const jwtToken = localStorage.getItem('authToken');
//       const orderResponse = await axios.post(url+'/api/payments/create', null, {
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": `Bearer ${jwtToken}`
//         },
//         params: {
//           amount: amount,
//           currency: 'INR',
//           userId: 3
//         //   receipt: `TXN-${Date.now()}`
//         }
//       });

//       const { orderId, razorpayKey } = orderResponse.data;
    
//       // 2. Load Razorpay checkout
//       const options = {
//         key: razorpayKey,
//         // amount: order.amount,
//         // currency: order.currency,
//         name: 'SiliconMount',
//         description: 'Test Transaction',
//         //order_id: order.id,
//         handler: async function (response) {
//           // 3. Send payment verification to backend
//           const verificationData = {
//             orderId: response.razorpay_order_id,
//             paymentId: response.razorpay_payment_id,
//             signature: response.razorpay_signature
//           };

//           const verify = await axios.post(url+'/api/payments/verify', verificationData,{ 
//             headers: {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${jwtToken}`
//             }});
//           if (verify.data === true) {
//             alert("✅ Payment Successful!");
//           } else {
//             alert("❌ Payment verification failed.");
//           }
//         },
//         prefill: {
//           name: "Yogesh",
//           email: "yogeshbshinde160@gmail.com",
//           contact: "7276251710"
//         },
//         theme: {
//           color: "#3399cc"
//         }
//       };

//       const razorpay = new window.Razorpay(options);
//       razorpay.open();
//     } catch (err) {
//       console.error(err);
//       alert("Error occurred. Please try again.");
//     }
//   };

//   return (
//     <div style={{ textAlign: 'center', marginTop: '50px' }}>
//       <h2>Razorpay Payment</h2>
//       <button onClick={payNow} style={{ padding: '10px 20px', fontSize: '16px' }}>
//         Pay ₹500
//       </button>
//     </div>
//   );
// };

// export default PaymentPage;

// src/components/PaymentPage.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { Loader, CreditCard, Shield, Check, AlertTriangle, ArrowLeft } from 'lucide-react';

const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    // Get subscription data from location state
    if (location.state) {
      setSubscriptionData(location.state);
      console.log('Payment page data:', location.state);
    } else {
      // Redirect back to subscription page if no data
      alert('No subscription data found. Redirecting to subscription page.');
      navigate('/plan');
    }
  }, [location.state, navigate]);

  // Function to get current user ID from localStorage or JWT token
  const getCurrentUserId = () => {
    try {
      // First try to get the numeric user ID (not username)
      const storedUid = localStorage.getItem('uid');
      if (storedUid && storedUid !== localStorage.getItem('username')) {
        console.log('Found uid in localStorage:', storedUid);
        return parseInt(storedUid);
      }

      // Try other possible user ID keys
      const storedUserId = localStorage.getItem('userId') || localStorage.getItem('id');
      if (storedUserId && storedUserId !== localStorage.getItem('username')) {
        console.log('Found userId in localStorage:', storedUserId);
        return parseInt(storedUserId);
      }

      // Decode JWT token to get user ID
      const jwtToken = getAuthToken();
      if (jwtToken) {
        try {
          const payload = JSON.parse(atob(jwtToken.split('.')[1]));
          console.log('JWT Payload:', payload);

          // Look for numeric ID fields in the JWT payload
          const possibleIds = [
            payload.userId,
            payload.id,
            payload.uid,
            payload.sub
          ];

          for (const id of possibleIds) {
            if (id && id !== payload.username && !isNaN(id)) {
              console.log('Found numeric ID in JWT:', id);
              return parseInt(id);
            }
          }
        } catch (decodeError) {
          console.error('Error decoding JWT token:', decodeError);
        }
      }

      // If we still don't have a numeric ID, try to find it from stored user data
      const storedUserData = localStorage.getItem('userData') || localStorage.getItem('user');
      if (storedUserData) {
        try {
          const userData = JSON.parse(storedUserData);
          if (userData.id && userData.id !== userData.username) {
            console.log('Found ID in stored user data:', userData.id);
            return parseInt(userData.id);
          }
        } catch (parseError) {
          console.error('Error parsing stored user data:', parseError);
        }
      }

      console.error('No valid numeric user ID found');
      return null;
    } catch (error) {
      console.error('Error getting current user ID:', error);
      return null;
    }
  };

  // Get token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('jwtToken') || 
           localStorage.getItem('authToken') || 
           localStorage.getItem('token') 

  };

  // Get user info for prefill
  const getUserInfo = () => {
    try {
      // Try to get user data from localStorage
      const storedUserData = localStorage.getItem('userData') || localStorage.getItem('user');
      if (storedUserData) {
        const userData = JSON.parse(storedUserData);
        return {
          name: userData.name || userData.username || 'User',
          email: userData.email || 'user@example.com',
          contact: userData.phone || userData.mobile || '1234567890'
        };
      }

      // Try to get from JWT token
      const jwtToken = getAuthToken();
      if (jwtToken) {
        try {
          const payload = JSON.parse(atob(jwtToken.split('.')[1]));
          return {
            name: payload.name || payload.username || 'User',
            email: payload.email || 'user@example.com',
            contact: payload.phone || payload.mobile || '1234567890'
          };
        } catch (decodeError) {
          console.error('Error decoding JWT for user info:', decodeError);
        }
      }

      // Default values
      return {
        name: 'User',
        email: 'user@example.com',
        contact: '1234567890'
      };
    } catch (error) {
      console.error('Error getting user info:', error);
      return {
        name: 'User',
        email: 'user@example.com',
        contact: '1234567890'
      };
    }
  };

  const payNow = async () => {
    if (!subscriptionData) {
      alert('Subscription data not found. Please try again.');
      return;
    }

    setLoading(true);
    try {
      const userId = getCurrentUserId();
      if (!userId) {
        throw new Error('User ID not found. Please login again.');
      }

      const amount = subscriptionData.pricing.finalPrice; // Amount from subscription data
      const jwtToken = getAuthToken();

      console.log('Creating payment order with amount:', amount);

      // 1. Create Razorpay order on backend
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
      console.log('Order created:', { orderId, razorpayKey });

      // Get user info for prefill
      const userInfo = getUserInfo();
    
      // 2. Load Razorpay checkout
      const options = {
        key: razorpayKey,
        amount: amount * 100, // Razorpay expects amount in paisa
        currency: 'INR',
        name: 'SiliconMount',
        description: `${subscriptionData.plan.planName.toUpperCase()} Plan - ${subscriptionData.credits} Credits`,
        order_id: orderId,
        handler: async function (response) {
          try {
            setLoading(true);
            
            // 3. Send payment verification to backend
            const verificationData = {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            };

            console.log('Verifying payment:', verificationData);

            const verify = await axios.post(`${API_BASE_URL}/api/payments/verify`, verificationData, { 
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${jwtToken}`
              }
            });

            if (verify.data === true) {
              // 4. Create subscription after successful payment
              await createSubscription(response.razorpay_payment_id);
            } else {
              alert("❌ Payment verification failed.");
            }
          } catch (verifyError) {
            console.error('Payment verification error:', verifyError);
            alert("❌ Payment verification failed. Please contact support.");
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: userInfo.name,
          email: userInfo.email,
          contact: userInfo.contact
        },
        theme: {
          color: "#f97316" // Orange theme to match subscription page
        },
        modal: {
          ondismiss: function(){
            setLoading(false);
            console.log('Payment modal closed');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (err) {
      console.error('Payment initiation error:', err);
      alert("Error occurred while initiating payment. Please try again.");
      setLoading(false);
    }
  };

  // Create subscription after successful payment
  const createSubscription = async (paymentId) => {
    try {
      const userId = getCurrentUserId();
      const jwtToken = getAuthToken();
      
      // Calculate dates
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
        paymentId: paymentId // Include payment ID
      };

      console.log('Creating subscription:', subscriptionPayload);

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
        const errorText = await response.text();
        console.error('Subscription creation failed:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Subscription created successfully:', result);
      
      alert("✅ Payment Successful! Your subscription has been activated.");
      navigate('/dashboard'); // Redirect to dashboard or subscription page
      
    } catch (err) {
      console.error('Error creating subscription:', err);
      alert("Payment successful but subscription creation failed. Please contact support.");
    }
  };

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Subscription
        </button>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Complete Your Payment
          </h1>
          <p className="text-xl text-gray-600">
            Secure payment powered by Razorpay
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Side - Payment Details */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Details</h2>
            
            {/* Selected Plan Summary */}
            <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 capitalize">
                {subscriptionData.plan.planName} Plan
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Plan Type:</span>
                  <span className="font-semibold">{subscriptionData.plan.planType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-semibold capitalize">{subscriptionData.plan.planDuration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Credits:</span>
                  <span className="font-semibold">{subscriptionData.credits}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Validity:</span>
                  <span className="font-semibold">{subscriptionData.plan.creditExpirationDays} days</span>
                </div>
                {subscriptionData.plan.planType === 'Subscription' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Auto Renewal:</span>
                    <span className="font-semibold">{subscriptionData.autoRenewal ? 'Yes' : 'No'}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing Breakdown */}
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Price Breakdown</h4>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Base Price ({subscriptionData.credits} {subscriptionData.credits === 1 ? 'Credit' : 'Credits'})
                  </span>
                  <span>₹{subscriptionData.pricing.originalPrice.toLocaleString()}</span>
                </div>
                
                {subscriptionData.pricing.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{subscriptionData.pricing.discount.toLocaleString()}</span>
                  </div>
                )}
                
                <div className="border-t pt-2 mt-4">
                  <div className="flex justify-between text-xl font-bold">
                    <span>Total Amount</span>
                    <span>₹{subscriptionData.pricing.finalPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Features */}
            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-700">
                <Shield className="w-4 h-4 text-green-500 mr-2" />
                <span>256-bit SSL encrypted payment</span>
              </div>
              <div className="flex items-center text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 mr-2" />
                <span>PCI DSS compliant</span>
              </div>
              <div className="flex items-center text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 mr-2" />
                <span>Instant activation after payment</span>
              </div>
            </div>
          </div>

          {/* Right Side - Payment Action */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center">
              <div className="bg-orange-100 p-6 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <CreditCard className="w-12 h-12 text-orange-600" />
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Pay ₹{subscriptionData.pricing.finalPrice.toLocaleString()}
              </h3>
              
              <p className="text-gray-600 mb-8">
                Click the button below to proceed with secure payment via Razorpay
              </p>

              <button 
                onClick={payNow} 
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-8 rounded-xl font-semibold text-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 mr-2" />
                    Pay Now
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 mt-4">
                By clicking "Pay Now", you agree to our terms of service and privacy policy.
              </p>
            </div>

            {/* Payment Methods */}
            <div className="mt-8 pt-8 border-t">
              <h4 className="text-sm font-semibold text-gray-900 mb-4 text-center">
                Accepted Payment Methods
              </h4>
              <div className="flex justify-center space-x-4 text-xs text-gray-500">
                <span>Credit Cards</span>
                <span>•</span>
                <span>Debit Cards</span>
                <span>•</span>
                <span>Net Banking</span>
                <span>•</span>
                <span>UPI</span>
                <span>•</span>
                <span>Wallets</span>
              </div>
            </div>
          </div>
        </div>

 
       
      </div>
    </div>
  );
};

export default PaymentPage;