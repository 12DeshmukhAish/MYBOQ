import React, { useState, useEffect } from 'react';
import { 
  Check, Star, Zap, Shield, Crown, Calendar, User, 
  ArrowLeft, Calculator, TrendingDown, Gift, Clock, Repeat, 
  ChevronDown, Info, X, Loader, Plus, CreditCard
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const PlanDetailsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [autoRenewal, setAutoRenewal] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Coupon state
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [discount, setDiscount] = useState(0);
  
  // Get plan data from navigation state
  const { plan, credits, pricing, autoRenewal: defaultAutoRenewal } = location.state || {};

  useEffect(() => {
    if (defaultAutoRenewal !== undefined) {
      setAutoRenewal(defaultAutoRenewal);
    }
  }, [defaultAutoRenewal]);

  // Redirect if no plan data
  if (!plan) {
    navigate('/subscription');
    return null;
  }
    // Fetch user data with enhanced API calls
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        
        // Get current user ID
        const userId = getCurrentUserId();
        setCurrentUserId(userId);
        console.log('Retrieved User ID:', userId);
        
        // Get JWT token - try multiple possible keys
        const jwtToken = localStorage.getItem('authToken') || 
                         localStorage.getItem('token') || 
                         localStorage.getItem('accessToken');
        
        console.log('JWT Token exists:', !!jwtToken);
        
        if (!jwtToken) {
          // Fallback to stored username and fullName
          const username = localStorage.getItem('username');
          const fullName = localStorage.getItem('fullName');
          setUserData({ 
            userName: username || 'User',
            fullName: fullName || username || 'User'
          });
          setIsLoading(false);
          return;
        }

        // Try different API endpoints in order of preference
        const endpointsToTry = [];
        
        if (userId && userId !== localStorage.getItem('username')) {
          // Try with numeric user ID first
          endpointsToTry.push(`${API_BASE_URL}/api/auth/user/${userId}`);
        }
        
        // Fallback to username-based endpoints
        const username = localStorage.getItem('username');
        if (username) {
          endpointsToTry.push(`${API_BASE_URL}/api/auth/user/username/${username}`);
          endpointsToTry.push(`${API_BASE_URL}/api/auth/user/${username}`);
        }
        
        // Try current user endpoint
        endpointsToTry.push(`${API_BASE_URL}/api/auth/user/current`);
        endpointsToTry.push(`${API_BASE_URL}/api/auth/me`);
        
        let userData = null;
        let lastError;
        
        for (const endpoint of endpointsToTry) {
          try {
            console.log('Trying API URL:', endpoint);
            
            const response = await fetch(endpoint, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${jwtToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              }
            });
            
            console.log('API Response Status:', response.status);
            
            if (response.ok) {
              const data = await response.json();
              console.log('API Response Data:', data);
              
              // Store the correct user ID for future use
              if (data.id && data.id !== data.username) {
                setCurrentUserId(data.id.toString());
                localStorage.setItem('uid', data.id.toString());
              }
              
              userData = {
                id: data.id || 'N/A',
                userName: data.username || 'N/A',
                email: data.email || 'N/A',
                mobile: data.mobile || 'N/A',
                role: data.authorities ? data.authorities.map(auth => auth.authority.replace('ROLE_', '')) : ['N/A'],
                createdAt: data.createdAt || 'N/A',
                fullName: data.fullName || data.username || 'N/A',
                active: data.active !== undefined ? (data.active === 1 || data.active === true) : 'N/A'
              };
              break; // Success, exit the loop
            } else if (response.status === 401) {
              lastError = new Error('Authentication failed. Please login again.');
            } else if (response.status === 403) {
              lastError = new Error('Access forbidden. You do not have permission to view this profile.');
            } else if (response.status === 404) {
              lastError = new Error('User not found.');
              continue; // Try next endpoint
            } else {
              lastError = new Error(`API error: ${response.status}`);
            }
          } catch (fetchError) {
            console.error('Fetch error for endpoint:', endpoint, fetchError);
            lastError = fetchError;
            continue; // Try next endpoint
          }
        }
        
        if (!userData) {
          console.error("Error fetching user data:", lastError);
          // Use fallback data from localStorage
          const username = localStorage.getItem('username');
          const fullName = localStorage.getItem('fullName');
          userData = { 
            userName: username || 'User',
            fullName: fullName || username || 'User'
          };
        }
        
        console.log('Final User Data:', userData);
        setUserData(userData);
        setIsLoading(false);
        
      } catch (error) {
        console.error('Error fetching user data:', error);
        const username = localStorage.getItem('username');
        const fullName = localStorage.getItem('fullName');
        setUserData({ 
          userName: username || 'User',
          fullName: fullName || username || 'User'
        });
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);


  // Function to get current user ID
  const getCurrentUserId = () => {
    try {
      const storedUid = localStorage.getItem('uid');
      if (storedUid && storedUid !== localStorage.getItem('username')) {
        return storedUid;
      }

      const storedUserId = localStorage.getItem('userId') || localStorage.getItem('id');
      if (storedUserId && storedUserId !== localStorage.getItem('username')) {
        return storedUserId;
      }

      const jwtToken = localStorage.getItem('authToken') || localStorage.getItem('token');
      if (jwtToken) {
        try {
          const payload = JSON.parse(atob(jwtToken.split('.')[1]));
          const possibleIds = [payload.userId, payload.id, payload.uid, payload.sub];
          for (const id of possibleIds) {
            if (id && id !== payload.username && !isNaN(id)) {
              return id.toString();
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


  // Coupon validation function
  const validateCoupon = async (code) => {
    setCouponLoading(true);
    setCouponError('');
    
    try {
      const jwtToken = localStorage.getItem('authToken') || 
                       localStorage.getItem('token') || 
                       localStorage.getItem('accessToken');
      
      const response = await fetch(`${API_BASE_URL}/api/coupons/validate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${jwtToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          couponCode: code,
          planId: plan.id,
          userId: currentUserId,
          planPrice: plan.totalPrice
        })
      });

      const data = await response.json();

      if (response.ok && data.valid) {
        setAppliedCoupon(data.coupon);
        setDiscount(data.discount || 0);
        setShowCouponInput(false);
        setCouponError('');
      } else {
        setCouponError(data.message || 'Invalid coupon code');
        setAppliedCoupon(null);
        setDiscount(0);
      }
    } catch (error) {
      console.error('Coupon validation error:', error);
      setCouponError('Failed to validate coupon. Please try again.');
      setAppliedCoupon(null);
      setDiscount(0);
    } finally {
      setCouponLoading(false);
    }
  };

  // Apply coupon handler
  const handleApplyCoupon = () => {
    if (couponCode.trim()) {
      validateCoupon(couponCode.trim());
    } else {
      setCouponError('Please enter a coupon code');
    }
  };

  // Remove coupon handler
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscount(0);
    setCouponCode('');
    setCouponError('');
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
        return <Star className="w-6 h-6" />;
    }
  };

  const handleProceedToPayment = () => {
    navigate('/payment', {
      state: {
        plan: plan,
        credits: credits,
        pricing: pricing,
        autoRenewal: autoRenewal,
        appliedCoupon: appliedCoupon,
        discount: discount,
        finalPrice: plan.totalPrice - discount
      }
    });
  };

  // Calculate cost per credit
  const costPerCredit = plan.totalPrice / plan.totalCredits;
  
  // Calculate potential savings if it's a yearly plan
  const calculateYearlySavings = () => {
    if (plan.planDuration === 'yearly') {
      const monthlyEquivalent = (plan.totalPrice / 12);
      const monthlyCostPerCredit = monthlyEquivalent / (plan.totalCredits / 12);
      return costPerCredit < monthlyCostPerCredit ? monthlyCostPerCredit - costPerCredit : 0;
    }
    return 0;
  };

  const yearlySavings = calculateYearlySavings();
  const finalPrice = plan.totalPrice - discount;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50 overflow-x-hidden">
      {/* Reduced Header Height */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-8">
        <div className="container mx-auto px-4">
          <button
            onClick={() => navigate('/subscription')}
            className="flex items-center gap-2 text-white/90 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Plans
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Your Cart</h1>
          <p className="text-lg text-white/90">Review your selected plan and proceed to checkout</p>
        </div>
      </div>

      {/* Main Content with Scroll Handling */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Side - Plan Details (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Plan Card */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Plan Header */}
              <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-lg">
                    {getPlanIcon(plan.planName)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold capitalize">{plan.planName}</h2>
                    <p className="text-white/90">
                      {plan.planType} {plan.planDuration && `• ${plan.planDuration}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Period Selection */}
              <div className="p-6 border-b">
                {/* Pricing */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-6 gap-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">
                      ₹{plan.totalPrice.toLocaleString()}
                    </span>
                    {plan.planDuration && (
                      <span className="text-gray-500">/{plan.planDuration}</span>
                    )}
                  </div>
                  
                  {yearlySavings > 0 && (
                    <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-sm font-medium">
                      SAVE ₹{(yearlySavings * plan.totalCredits).toFixed(0)}
                    </div>
                  )}
                </div>

                <p className="text-gray-600 text-sm mt-4">
                  Renews at ₹{(plan.totalPrice * 1.2).toLocaleString()}/mo for a year. Cancel anytime.
                </p>
              </div>

              {/* Free Benefits */}
              {plan.planExtraCredit > 0 && (
                <div className="p-6 bg-green-50 border-l-4 border-green-400">
                  <div className="flex items-start gap-3">
                    <Gift className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-green-900">Great news!</h3>
                      <p className="text-green-700 mt-1">
                        Your <strong>FREE {plan.planExtraCredit} bonus credits</strong> are included with this order.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Features */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">What's included</h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900">{plan.totalCredits} Total Credits</div>
                    <div className="text-sm text-gray-600">
                      {plan.baseCredits} base + {plan.planExtraCredit} bonus
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900">{plan.creditExpirationDays} Days Validity</div>
                    <div className="text-sm text-gray-600">From activation date</div>
                  </div>
                </div>
                
                {plan.creditRollover === 1 && (
                  <div className="flex items-start gap-3">
                    <Repeat className="w-5 h-5 text-purple-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium text-gray-900">Credit Rollover</div>
                      <div className="text-sm text-gray-600">Unused credits carry forward</div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-gray-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900">24/7 Support</div>
                    <div className="text-sm text-gray-600">Chat, email & phone</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Extra Credit Pricing Information */}
            {plan.extraCreditPrice && plan.extraCreditPrice > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Additional Credit Information</h3>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Plus className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="font-semibold text-blue-900 mb-2">Need More Credits?</div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-blue-700">Extra Credit Price:</span>
                          <span className="font-bold text-blue-900">₹{plan.extraCreditPrice}/credit</span>
                        </div>
                        <div className="text-sm text-blue-600">
                          You can purchase additional credits at any time for ₹{plan.extraCreditPrice} per credit.
                        </div>
                        {plan.totalCredits > 0 && (
                          <div className="text-xs text-blue-500 mt-2">
                            <strong>Your current plan:</strong> ₹{costPerCredit.toFixed(2)} per credit 
                            {costPerCredit < plan.extraCreditPrice && (
                              <span className="text-green-600 ml-2">
                                (Save ₹{(plan.extraCreditPrice - costPerCredit).toFixed(2)} per credit!)
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Side - Order Summary (1/3 width) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h3>
              
              {/* Plan Summary */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-700">{plan.planName}</span>
                  <span className="line-through text-gray-400">₹{(plan.totalPrice * 1.2).toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-700">{plan.planDuration || 'One-time'} plan</span>
                  <span className="font-semibold">₹{plan.totalPrice.toLocaleString()}</span>
                </div>
                
                {/* Base Credits */}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{plan.baseCredits} base credits</span>
                  <span className="text-gray-600">₹{plan.basePrice.toLocaleString()}</span>
                </div>
                
                {/* Extra Credits */}
                {plan.planExtraCredit > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{plan.planExtraCredit} bonus credits</span>
                    <span className="text-green-600">FREE</span>
                  </div>
                )}
                
                {/* Extra Credit Price Information */}
                {plan.extraCreditPrice && plan.extraCreditPrice > 0 && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 my-3">
                    <div className="flex items-center gap-2 mb-2">
                      <CreditCard className="w-4 h-4 text-orange-600" />
                      <span className="text-sm font-medium text-orange-900">Extra Credits</span>
                    </div>
                    <div className="text-xs text-orange-700">
                      Additional credits: ₹{plan.extraCreditPrice} each
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Credit cost optimization</span>
                  <span className="text-green-600">₹0.00</span>
                </div>

                {/* Applied Coupon Display */}
                {appliedCoupon && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Gift className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-900">
                          Coupon: {appliedCoupon.code}
                        </span>
                      </div>
                      <button
                        onClick={handleRemoveCoupon}
                        className="text-green-600 hover:text-green-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex justify-between mt-2">
                      <span className="text-sm text-green-700">Discount</span>
                      <span className="text-sm font-semibold text-green-700">
                        -₹{discount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* User Info with Full Name */}
              <div className="border-t pt-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Account holder</span>
                </div>
                <div className="space-y-1">
                  <div className="font-medium text-gray-900">
                    {isLoading ? 'Loading...' : (userData?.fullName || userData?.userName || 'User')}
                  </div>
                  {userData?.email && userData?.email !== 'N/A' && (
                    <div className="text-sm text-gray-500">
                      {userData.email}
                    </div>
                  )}
                </div>
              </div>

              {/* Auto Renewal */}
              {plan.planType === 'Subscription' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoRenewal}
                      onChange={(e) => setAutoRenewal(e.target.checked)}
                      className="w-5 h-5 text-orange-600 bg-white border-2 border-gray-300 rounded focus:ring-orange-500 focus:ring-2 mt-0.5"
                    />
                    <div>
                      <div className="font-medium text-gray-900 mb-1">Auto-renewal</div>
                      <div className="text-sm text-gray-600">
                        Automatically renew every {plan.planDuration}. Cancel anytime.
                      </div>
                    </div>
                  </label>
                </div>
              )}

              {/* Taxes */}
              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Taxes</span>
                  <span className="text-gray-500">–</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Calculated after you provide your billing address
                </p>
              </div>

              {/* Total */}
              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Subtotal</span>
                  <div className="text-right">
                    {discount > 0 && (
                      <div className="line-through text-gray-400 text-sm">
                        ₹{plan.totalPrice.toLocaleString()}
                      </div>
                    )}
                    <div className="text-xl font-bold text-gray-900">
                      ₹{finalPrice.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Coupon Section */}
              <div className="mb-6">
                {!showCouponInput && !appliedCoupon ? (
                  <button 
                    onClick={() => setShowCouponInput(true)}
                    className="text-orange-600 hover:text-orange-700 text-sm font-medium flex items-center gap-1"
                  >
                    <Gift className="w-4 h-4" />
                    Have a coupon code?
                  </button>
                ) : showCouponInput ? (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
                        disabled={couponLoading}
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={couponLoading || !couponCode.trim()}
                        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium flex items-center gap-1"
                      >
                        {couponLoading ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          'Apply'
                        )}
                      </button>
                    </div>
                    
                    {couponError && (
                      <p className="text-red-600 text-xs">{couponError}</p>
                    )}
                    
                    <button
                      onClick={() => {
                        setShowCouponInput(false);
                        setCouponCode('');
                        setCouponError('');
                      }}
                      className="text-gray-500 hover:text-gray-700 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Continue Button */}
              <button
                onClick={handleProceedToPayment}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-bold text-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
              >
                Continue
              </button>

              {/* Trust Indicators */}
              <div className="mt-6 text-center">
                <div className="flex justify-center items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Shield className="w-4 h-4" />
                    <span>SSL Encrypted</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    <span>Money Back Guarantee</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanDetailsPage;