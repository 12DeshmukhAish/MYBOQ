import React, { useState, useEffect } from 'react';
import { Check, Star, Zap, Shield, Crown, Loader, AlertTriangle, X, Calendar, User, CreditCard } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useNavigate } from 'react-router-dom';
const SubscriptionPage = () => {
    const navigate = useNavigate(); 
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [selectedCredits, setSelectedCredits] = useState({});
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [autoRenewal, setAutoRenewal] = useState(false);
  
  // Function to get current user ID from localStorage or JWT token
  const getCurrentUserId = () => {
    try {
      // First try to get the numeric user ID (not username)
      const storedUid = localStorage.getItem('uid');
      if (storedUid && storedUid !== localStorage.getItem('username')) {
        console.log('Found uid in localStorage:', storedUid);
        return storedUid;
      }

      // Try other possible user ID keys
      const storedUserId = localStorage.getItem('userId') || localStorage.getItem('id');
      if (storedUserId && storedUserId !== localStorage.getItem('username')) {
        console.log('Found userId in localStorage:', storedUserId);
        return storedUserId;
      }

      // Decode JWT token to get user ID
      const jwtToken = localStorage.getItem('authToken') || localStorage.getItem('token');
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
              return id.toString();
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
            return userData.id.toString();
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

  // Fetch subscription data from API
  const fetchSubscriptionData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/api/master-subscriptions`, {
        method: 'GET',
        headers: {
          'Accept': '*/*',
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Fetched subscription data:', data);
      
      // Filter only active plans
      const activePlans = data.filter(plan => plan.isActive);
      setSubscriptionData(activePlans);
      
    } catch (err) {
      console.error('Error fetching subscription data:', err);
      setError('Failed to load subscription plans. Please try again.');
      
      // Fallback to sample data if API fails
      const fallbackData = [
        {
          "subscriptionId": 1,
          "planName": "pay as you go",
          "planType": "Per Estimate",
          "planDuration": "yearly",
          "creditExpirationDays": 365,
          "basePrice": 200,
          "baseCredits": 1,
          "planExtraCredit": 0,
          "totalCredits": 1,
          "extraCreditPrice": 200,
          "totalPrice": 200,
          "upgradeDiscount": 0,
          "creditRollover": 0,
          "isActive": true,
          "startDate": "2025-01-01T00:00:00"
        },
        {
          "subscriptionId": 2,
          "planName": "basic",
          "planType": "Subscription",
          "planDuration": "monthly",
          "creditExpirationDays": 30,
          "basePrice": 130,
          "baseCredits": 5,
          "planExtraCredit": 0,
          "totalCredits": 5,
          "extraCreditPrice": 100,
          "totalPrice": 650,
          "upgradeDiscount": 0,
          "creditRollover": 0,
          "isActive": true,
          "startDate": "2025-01-01T00:00:00"
        },
        {
          "subscriptionId": 3,
          "planName": "standard",
          "planType": "Subscription",
          "planDuration": "yearly",
          "creditExpirationDays": 365,
          "basePrice": 200,
          "baseCredits": 15,
          "planExtraCredit": 3,
          "totalCredits": 18,
          "extraCreditPrice": 80,
          "totalPrice": 2400,
          "upgradeDiscount": 10,
          "creditRollover": 1,
          "isActive": true,
          "startDate": "2025-01-01T00:00:00"
        },
        {
          "subscriptionId": 4,
          "planName": "pro",
          "planType": "Subscription",
          "planDuration": "monthly",
          "creditExpirationDays": 30,
          "basePrice": 300,
          "baseCredits": 10,
          "planExtraCredit": 2,
          "totalCredits": 12,
          "extraCreditPrice": 120,
          "totalPrice": 1200,
          "upgradeDiscount": 15,
          "creditRollover": 1,
          "isActive": true,
          "startDate": "2025-01-01T00:00:00"
        }
      ];
      setSubscriptionData(fallbackData);
    } finally {
      setLoading(false);
    }
  };
 const handleSubscriptionSubmit = async () => {
    if (!selectedPlanForCheckout) return;

    const credits = selectedCredits[selectedPlanForCheckout.subscriptionId] || selectedPlanForCheckout.baseCredits;
    const pricing = calculatePrice(selectedPlanForCheckout, credits);

    // Navigate to payment page with subscription data
    navigate('/payments', {
      state: {
        plan: selectedPlanForCheckout,
        credits: credits,
        pricing: pricing,
        autoRenewal: autoRenewal
      }
    });
  };


  const getPlanIcon = (planName) => {
    switch (planName.toLowerCase()) {
      case 'pay as you go':
        return <Zap className="w-6 h-6" />;
      case 'basic':
        return <Shield className="w-6 h-6" />;
      case 'standard':
        return <Star className="w-6 h-6" />;
      case 'pro':
        return <Crown className="w-6 h-6" />;
      default:
        return <Crown className="w-6 h-6" />;
    }
  };

  const calculatePrice = (plan, credits) => {
    const isPayAsYouGo = plan.planName.toLowerCase() === 'pay as you go';
    
    if (isPayAsYouGo) {
      const basePrice = plan.basePrice * credits;
      if (credits === 1) return { finalPrice: basePrice, discount: 0, originalPrice: basePrice };
      
      // Apply discount for bulk credits
      const discountPercent = credits === 5 ? 10 : credits === 25 ? 15 : 0;
      const discount = basePrice * (discountPercent / 100);
      return {
        finalPrice: basePrice - discount,
        discount: discount,
        originalPrice: basePrice
      };
    } else {
      // For subscription plans, calculate price based on selected credits
      const pricePerCredit = plan.totalPrice / plan.totalCredits;
      const basePrice = pricePerCredit * credits;
      
      // Apply discount based on credit selection percentage
      const creditPercentage = (credits / plan.totalCredits) * 100;
      let discountPercent = 0;
      
      if (creditPercentage >= 100) {
        discountPercent = 0; // No discount for full plan
      } else if (creditPercentage >= 50) {
        discountPercent = 5; // 5% discount for medium selection
      } else {
        discountPercent = 0; // No discount for single credit
      }
      
      const discount = basePrice * (discountPercent / 100);
      return {
        finalPrice: Math.round(basePrice - discount),
        discount: Math.round(discount),
        originalPrice: Math.round(basePrice)
      };
    }
  };

  // Get credit options for any plan
  const getCreditOptions = (plan) => {
    const isPayAsYouGo = plan.planName.toLowerCase() === 'pay as you go';
    
    if (isPayAsYouGo) {
      return [1, 5, 25];
    } else {
      const totalCredits = plan.totalCredits;
      const mediumCredits = Math.ceil(totalCredits / 2);
      
      // Return unique values in ascending order
      const options = [1, mediumCredits, totalCredits].filter((value, index, self) => 
        self.indexOf(value) === index
      ).sort((a, b) => a - b);
      
      return options;
    }
  };

  const getFilteredPlans = () => {
    if (selectedPlan === 'monthly') {
      return subscriptionData.filter(plan => 
        plan.planDuration === 'monthly' || plan.planName.toLowerCase() === 'pay as you go'
      );
    } else {
      return subscriptionData.filter(plan => 
        plan.planDuration === 'yearly' || plan.planName.toLowerCase() === 'pay as you go'
      );
    }
  };

  const handleCreditSelection = (planId, credits) => {
    setSelectedCredits(prev => ({
      ...prev,
      [planId]: credits
    }));
  };

  const handleChoosePlan = (plan) => {
    setSelectedPlanForCheckout(plan);
    setShowCheckoutModal(true);
    setAutoRenewal(plan.planType === 'Subscription');
  };

  // Initialize default credits when data is loaded
  useEffect(() => {
    if (subscriptionData.length > 0) {
      const initialCredits = {};
      subscriptionData.forEach(plan => {
        const isPayAsYouGo = plan.planName.toLowerCase() === 'pay as you go';
        initialCredits[plan.subscriptionId] = isPayAsYouGo ? 1 : plan.totalCredits;
      });
      setSelectedCredits(initialCredits);
    }
  }, [subscriptionData]);

  // Fetch data on component mount
  useEffect(() => {
    fetchSubscriptionData();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader className="w-12 h-12 text-orange-500 animate-spin mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading Plans</h2>
            <p className="text-gray-600">Fetching the latest subscription options for you...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && subscriptionData.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Plans</h2>
            <p className="text-gray-600 mb-6 text-center">{error}</p>
            <button
              onClick={fetchSubscriptionData}
              className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredPlans = getFilteredPlans();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Perfect Plan
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Flexible pricing to match your business needs
          </p>
          
          {/* Error banner if API failed but fallback data is shown */}
          {error && (
            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-6 max-w-2xl mx-auto">
              <p className="text-sm">
                <strong>Note:</strong> Showing sample plans. Please refresh to load latest pricing.
                <button
                  onClick={fetchSubscriptionData}
                  className="ml-2 underline hover:no-underline"
                >
                  Refresh
                </button>
              </p>
            </div>
          )}
          
          {/* Plan Duration Toggle */}
          <div className="inline-flex bg-gray-100 rounded-full p-1 mb-8">
            <button
              onClick={() => setSelectedPlan('monthly')}
              className={`px-8 py-3 rounded-full text-sm font-medium transition-all duration-300 ${
                selectedPlan === 'monthly'
                  ? 'bg-orange-500 text-white shadow-lg transform scale-105'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setSelectedPlan('yearly')}
              className={`px-8 py-3 rounded-full text-sm font-medium transition-all duration-300 relative ${
                selectedPlan === 'yearly'
                  ? 'bg-orange-500 text-white shadow-lg transform scale-105'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Yearly
              <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredPlans.map((plan, index) => {
            const credits = selectedCredits[plan.subscriptionId] || plan.baseCredits;
            const pricing = calculatePrice(plan, credits);
            const isPayAsYouGo = plan.planName.toLowerCase() === 'pay as you go';
            const isPopular = isPayAsYouGo;

            return (
              <div
                key={plan.subscriptionId}
                className={`relative bg-white rounded-2xl shadow-xl transition-all duration-500 transform hover:scale-105 hover:shadow-2xl ${
                  isPopular ? 'ring-2 ring-orange-500 scale-105' : ''
                }`}
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: 'fadeInUp 0.6s ease-out forwards'
                }}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      🔥 MOST POPULAR
                    </div>
                  </div>
                )}

                <div className="p-8">
                  {/* Plan Header */}
                  <div className="text-center mb-6">
                    <div className={`inline-flex p-3 rounded-full mb-4 ${
                      isPopular ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {getPlanIcon(plan.planName)}
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 capitalize mb-2">
                      {plan.planName}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {plan.planType}
                    </p>
                  </div>

                  {/* Pricing */}
                  <div className="text-center mb-6">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <span className="text-4xl font-bold text-gray-900">
                        ₹{pricing.finalPrice.toLocaleString()}
                      </span>
                      {!isPayAsYouGo && (
                        <span className="text-gray-500 text-lg">
                          /{selectedPlan}
                        </span>
                      )}
                    </div>
                    
                    {pricing.discount > 0 && (
                      <div className="flex items-center justify-center gap-2 text-sm">
                        <span className="line-through text-gray-400">
                          ₹{pricing.originalPrice.toLocaleString()}
                        </span>
                        <span className="text-green-600 font-semibold">
                          Save ₹{pricing.discount.toLocaleString()}
                        </span>
                      </div>
                    )}
                    
                    <p className="text-gray-600 text-sm mt-2">
                      {credits} {credits === 1 ? 'Credit' : 'Credits'}
                    </p>
                  </div>

                  {/* Credit Selection for All Plans */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Choose Credits:
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {getCreditOptions(plan).map((creditOption) => {
                        const optionPricing = calculatePrice(plan, creditOption);
                        const isSelected = credits === creditOption;
                        
                        return (
                          <button
                            key={creditOption}
                            onClick={() => handleCreditSelection(plan.subscriptionId, creditOption)}
                            className={`p-3 text-center rounded-lg border-2 transition-all duration-200 ${
                              isSelected
                                ? 'border-orange-500 bg-orange-50 text-orange-700'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="font-bold">{creditOption}</div>
                            <div className="text-xs text-gray-600 mb-1">
                              {creditOption === 1 ? 'Credit' : 'Credits'}
                            </div>
                            <div className="text-xs font-semibold text-green-600">
                              ₹{optionPricing.finalPrice.toLocaleString()}
                            </div>
                            {optionPricing.discount > 0 && (
                              <div className="text-xs text-red-500 line-through">
                                ₹{optionPricing.originalPrice.toLocaleString()}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    
                    {/* Credit Selection Labels */}
                    <div className="grid grid-cols-3 gap-2 mt-2 text-xs text-center text-gray-500">
                      {getCreditOptions(plan).map((creditOption, index) => {
                        const totalCredits = plan.totalCredits;
                        let label = '';
                        
                        if (creditOption === 1) {
                          label = 'Single';
                        } else if (creditOption === Math.ceil(totalCredits / 2)) {
                          label = 'Medium';
                        } else if (creditOption === totalCredits) {
                          label = 'Full Plan';
                        } else {
                          label = 'Custom';
                        }
                        
                        return (
                          <div key={index} className="py-1">
                            {label}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Features */}
                  <div className="mb-8">
                    <ul className="space-y-3">
                      <li className="flex items-center">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-gray-700">
                          {plan.totalCredits} Credits included
                        </span>
                      </li>
                      <li className="flex items-center">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-gray-700">
                          {plan.creditExpirationDays} days validity
                        </span>
                      </li>
                      {plan.planExtraCredit > 0 && (
                        <li className="flex items-center">
                          <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                          <span className="text-gray-700">
                            +{plan.planExtraCredit} Bonus Credits
                          </span>
                        </li>
                      )}
                      <li className="flex items-center">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-gray-700">
                          24/7 Support
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <button 
                    onClick={() => handleChoosePlan(plan)}
                    className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 ${
                      isPopular
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg hover:shadow-xl'
                        : 'bg-gray-900 text-white hover:bg-gray-800'
                    }`}
                  >
                    Choose {plan.planName.charAt(0).toUpperCase() + plan.planName.slice(1)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Checkout Modal */}
        {showCheckoutModal && selectedPlanForCheckout && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-2xl font-bold text-gray-900">Complete Your Subscription</h2>
                <button
                  onClick={() => setShowCheckoutModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left Side - Subscription Details */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Subscription Details</h3>
                      
                      {/* Plan Information */}
                      <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Plan Name:</span>
                          <span className="font-semibold capitalize">{selectedPlanForCheckout.planName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Plan Type:</span>
                          <span className="font-semibold">{selectedPlanForCheckout.planType}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Duration:</span>
                          <span className="font-semibold capitalize">{selectedPlanForCheckout.planDuration}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Credits:</span>
                          <span className="font-semibold">
                            {selectedCredits[selectedPlanForCheckout.subscriptionId] || selectedPlanForCheckout.baseCredits}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Validity:</span>
                          <span className="font-semibold">{selectedPlanForCheckout.creditExpirationDays} days</span>
                        </div>
                      </div>

                      {/* Dates */}
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm text-gray-600">Start Date</div>
                            <div className="font-semibold">{new Date().toLocaleDateString()}</div>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm text-gray-600">Expiry Date</div>
                            <div className="font-semibold">
                              {new Date(Date.now() + selectedPlanForCheckout.creditExpirationDays * 24 * 60 * 60 * 1000).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        {selectedPlanForCheckout.planType === 'Subscription' && (
                          <div className="flex items-center">
                            <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                            <div>
                              <div className="text-sm text-gray-600">Next Billing Date</div>
                              <div className="font-semibold">
                                {new Date(Date.now() + (selectedPlanForCheckout.planDuration === 'monthly' ? 30 : 365) * 24 * 60 * 60 * 1000).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                   {/* Auto Renewal - UPDATED VERSION */}
{(selectedPlanForCheckout.planType === 'Subscription' || selectedPlanForCheckout.planName.toLowerCase() === 'pay as you go') && (
  <div className="space-y-3 bg-blue-50 border border-blue-200 rounded-xl p-4">
    <h4 className="text-md font-semibold text-gray-900 mb-2">Auto Renewal Settings</h4>
    <label className="flex items-start space-x-3 cursor-pointer">
      <input
        type="checkbox"
        checked={autoRenewal}
        onChange={(e) => setAutoRenewal(e.target.checked)}
        className="w-5 h-5 text-orange-600 bg-white border-2 border-gray-300 rounded focus:ring-orange-500 focus:ring-2 mt-0.5"
      />
      <div className="flex-1">
        <div className="font-medium text-gray-900 mb-1">Enable Auto Renewal</div>
        <div className="text-sm text-gray-600 leading-relaxed">
          {selectedPlanForCheckout.planType === 'Subscription' ? 
            `Automatically renew your subscription every ${selectedPlanForCheckout.planDuration}. You can cancel anytime before the next billing date.` :
            'Automatically purchase the same credit package when your credits run low.'
          }
        </div>
        <div className="text-xs text-blue-600 mt-2 font-medium">
          {autoRenewal ? "✓ Auto renewal is ON" : "○ Auto renewal is OFF"}
        </div>
      </div>
    </label>
  </div>
)}

                      {/* User Information */}
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <User className="w-5 h-5 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm text-gray-600">User ID</div>
                            <div className="font-semibold">{getCurrentUserId() || 'Not found'}</div>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Shield className="w-5 h-5 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm text-gray-600">Status</div>
                            <div className="font-semibold text-green-600">Active</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side - Plan Summary */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
                      
                      {/* Selected Plan Card */}
                      <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-6">
                        <div className="flex items-center mb-4">
                          <div className="bg-orange-100 p-3 rounded-full mr-4">
                            {getPlanIcon(selectedPlanForCheckout.planName)}
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-gray-900 capitalize">
                              {selectedPlanForCheckout.planName}
                            </h4>
                            <p className="text-gray-600">{selectedPlanForCheckout.planType}</p>
                          </div>
                        </div>

                        {/* Pricing Breakdown */}
                        <div className="space-y-2 mb-4">
                          {(() => {
                            const credits = selectedCredits[selectedPlanForCheckout.subscriptionId] || selectedPlanForCheckout.baseCredits;
                            const pricing = calculatePrice(selectedPlanForCheckout, credits);
                            
                            return (
                              <>
                                <div className="flex justify-between text-sm">
                                  <span>Base Price ({credits} {credits === 1 ? 'Credit' : 'Credits'})</span>
                                  <span>₹{pricing.originalPrice.toLocaleString()}</span>
                                </div>
                                {pricing.discount > 0 && (
                                  <div className="flex justify-between text-sm text-green-600">
                                    <span>Discount</span>
                                    <span>-₹{pricing.discount.toLocaleString()}</span>
                                  </div>
                                )}
                                <div className="border-t pt-2 mt-2">
                                  <div className="flex justify-between text-lg font-bold">
                                    <span>Total Amount</span>
                                    <span>₹{pricing.finalPrice.toLocaleString()}</span>
                                  </div>
                                </div>
                              </>
                            );
                          })()}
                        </div>

                        {/* Features */}
                        <div className="space-y-2">
                          <div className="flex items-center text-sm text-gray-700">
                            <Check className="w-4 h-4 text-green-500 mr-2" />
                            <span>{selectedPlanForCheckout.totalCredits} Credits included</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-700">
                            <Check className="w-4 h-4 text-green-500 mr-2" />
                            <span>{selectedPlanForCheckout.creditExpirationDays} days validity</span>
                          </div>
                          {selectedPlanForCheckout.planExtraCredit > 0 && (
                            <div className="flex items-center text-sm text-gray-700">
                              <Check className="w-4 h-4 text-green-500 mr-2" />
                              <span>+{selectedPlanForCheckout.planExtraCredit} Bonus Credits</span>
                            </div>
                          )}
                          <div className="flex items-center text-sm text-gray-700">
                            <Check className="w-4 h-4 text-green-500 mr-2" />
                            <span>24/7 Support</span>
                          </div>
                          {selectedPlanForCheckout.creditRollover === 1 && (
                            <div className="flex items-center text-sm text-gray-700">
                              <Check className="w-4 h-4 text-green-500 mr-2" />
                              <span>Credit Rollover</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Payment Method */}
                      <div className="mt-6">
                        <h4 className="text-md font-semibold text-gray-900 mb-3">Payment Method</h4>
                        <div className="flex items-center p-4 border-2 border-gray-200 rounded-xl">
                          <CreditCard className="w-6 h-6 text-gray-400 mr-3" />
                          <div>
                            <div className="font-medium text-gray-900">Credit/Debit Card</div>
                            <div className="text-sm text-gray-600">Secure payment processing</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t">
                  <button
                    onClick={() => setShowCheckoutModal(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                   <button
    onClick={handleSubscriptionSubmit}
    className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 flex items-center justify-center"
  >
    Proceed to Payment
  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        
       
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default SubscriptionPage;