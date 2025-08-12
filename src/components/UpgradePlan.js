import React, { useState, useEffect } from 'react';
import { Check, Star, Zap, Shield, Crown, Loader, AlertTriangle, RefreshCw, ArrowLeft, TrendingUp, Award, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const UpgradePlanPage = () => {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [upgradePlans, setUpgradePlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Plan hierarchy for upgrade logic
  const planHierarchy = {
    'pay as you go': 0,
    'basic': 1,
    'standard': 2,
    'pro': 3,
    'premium': 4,
    'enterprise': 5
  };

  // Function to get current user ID from localStorage or JWT token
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

      const storedUserData = localStorage.getItem('userData') || localStorage.getItem('user');
      if (storedUserData) {
        try {
          const userData = JSON.parse(storedUserData);
          if (userData.id && userData.id !== userData.username) {
            return userData.id.toString();
          }
        } catch (parseError) {
          console.error('Error parsing stored user data:', parseError);
        }
      }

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
           localStorage.getItem('token');
  };

  // Fetch current user's subscription
  const fetchCurrentSubscription = async () => {
    try {
      const userId = getCurrentUserId();
      const token = getAuthToken();
      
      if (!userId) {
        throw new Error('User ID not found');
      }

      const response = await fetch(`${API_BASE_URL}/api/user-subscriptions/${userId}`, {
        method: 'GET',
        headers: {
          'Accept': '*/*',
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch current subscription. Status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Current subscription data:', data);
      
      // Find active subscription
      const activeSubscription = Array.isArray(data) 
        ? data.find(sub => sub.isActive === true || sub.status === 'active')
        : (data.isActive === true || data.status === 'active') ? data : null;
      
      return activeSubscription;
    } catch (err) {
      console.error('Error fetching current subscription:', err);
      return null;
    }
  };

  // Fetch all available subscription plans
  const fetchAvailablePlans = async () => {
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
        throw new Error(`Failed to fetch subscription plans. Status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Available plans data:', data);
      
      // Filter only active plans
      const activePlans = data.filter(plan => plan.isActive === true);
      return activePlans;
    } catch (err) {
      console.error('Error fetching available plans:', err);
      throw err;
    }
  };

  // Check if current user has pay as you go plan
  const isPayAsYouGoPlan = (currentSub) => {
    return currentSub?.planName?.toLowerCase() === 'pay as you go';
  };

  // Filter upgrade plans based on current subscription
  const filterUpgradePlans = (currentSub, allPlans) => {
    if (!currentSub) {
      // If no current subscription, show all subscription plans (not pay as you go)
      return allPlans.filter(plan => plan.planType === 'Subscription');
    }

    // If current plan is pay as you go, show all subscription plans
    if (isPayAsYouGoPlan(currentSub)) {
      return allPlans.filter(plan => plan.planType === 'Subscription');
    }

    const currentPlanName = currentSub.planName?.toLowerCase() || '';
    const currentPlanLevel = planHierarchy[currentPlanName] || -1;

    // Filter plans that are higher tier than current plan
    const upgradePlans = allPlans.filter(plan => {
      const planLevel = planHierarchy[plan.planName?.toLowerCase()] || 0;
      return planLevel > currentPlanLevel;
    });

    return upgradePlans;
  };

  // Fetch all data
  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [currentSub, allPlans] = await Promise.all([
        fetchCurrentSubscription(),
        fetchAvailablePlans()
      ]);

      setCurrentSubscription(currentSub);
      setAvailablePlans(allPlans);
      
      const filteredUpgradePlans = filterUpgradePlans(currentSub, allPlans);
      setUpgradePlans(filteredUpgradePlans);
      
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message || 'Unable to load upgrade plans. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = (plan) => {
    const pricing = {
      finalPrice: plan.totalPrice,
      discount: 0,
      originalPrice: plan.totalPrice
    };

    // Navigate to plan details page with upgrade data
    navigate('/plandetails', {
      state: {
        plan: plan,
        credits: plan.totalCredits,
        pricing: pricing,
        autoRenewal: plan.planType === 'Subscription',
        isUpgrade: true,
        currentPlan: currentSubscription
      }
    });
  };

  const getPlanIcon = (planName) => {
    switch (planName?.toLowerCase()) {
      case 'pay as you go':
        return <Zap className="w-6 h-6" />;
      case 'basic':
        return <Shield className="w-6 h-6" />;
      case 'standard':
        return <Star className="w-6 h-6" />;
      case 'pro':
        return <Crown className="w-6 h-6" />;
      case 'premium':
        return <Award className="w-6 h-6" />;
      case 'enterprise':
        return <Sparkles className="w-6 h-6" />;
      default:
        return <Star className="w-6 h-6" />;
    }
  };

  const getFilteredUpgradePlans = () => {
    // If current plan is pay as you go, show both monthly and yearly based on selection
    if (currentSubscription && isPayAsYouGoPlan(currentSubscription)) {
      if (selectedPlan === 'monthly') {
        return upgradePlans.filter(plan => plan.planDuration === 'monthly');
      } else {
        return upgradePlans.filter(plan => plan.planDuration === 'yearly');
      }
    }

    // For other plans, maintain original logic
    if (selectedPlan === 'monthly') {
      return upgradePlans.filter(plan => 
        plan.planDuration === 'monthly' || plan.planName?.toLowerCase() === 'pay as you go'
      );
    } else {
      return upgradePlans.filter(plan => 
        plan.planDuration === 'yearly' || plan.planName?.toLowerCase() === 'pay as you go'
      );
    }
  };

  // Calculate credit cost and savings
  const calculateCreditCostAndSavings = (plan) => {
    const costPerCredit = plan.totalPrice / plan.totalCredits;
    let monthlySavings = null;
    let currentPlanSavings = null;
    
    if (plan.planDuration === 'yearly') {
      // Find corresponding monthly plan for comparison
      const monthlyPlan = availablePlans.find(p => 
        p.planName === plan.planName && 
        p.planDuration === 'monthly' && 
        p.planType === plan.planType
      );
      
      if (monthlyPlan) {
        const monthlyCostPerCredit = monthlyPlan.totalPrice / monthlyPlan.totalCredits;
        monthlySavings = monthlyCostPerCredit - costPerCredit;
      }
    }

    // Calculate savings compared to current plan
    if (currentSubscription) {
      const currentCostPerCredit = currentSubscription.totalPrice / currentSubscription.totalCredits;
      currentPlanSavings = currentCostPerCredit - costPerCredit;
    }
    
    return { costPerCredit, monthlySavings, currentPlanSavings };
  };

  // Get responsive grid classes based on number of cards
  const getGridClasses = (cardCount) => {
    if (cardCount === 1) {
      return "flex justify-center";
    } else if (cardCount === 2) {
      return "grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto";
    } else if (cardCount === 3) {
      return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto";
    } else {
      return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto";
    }
  };

  // Get card width for single card layout
  const getCardWidth = (cardCount) => {
    if (cardCount === 1) {
      return "w-full max-w-sm";
    }
    return "";
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchAllData();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading Upgrade Options</h2>
          <p className="text-gray-600 max-w-md">Analyzing your current plan and finding the best upgrade options...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="bg-red-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6 animate-pulse">
            <AlertTriangle className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Unable to Load Upgrade Plans</h2>
          <p className="text-gray-600 mb-6 leading-relaxed">{error}</p>
          <div className="space-y-3">
            <button
              onClick={fetchAllData}
              disabled={loading}
              className="w-full bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-all duration-300 font-semibold flex items-center justify-center gap-2 disabled:opacity-50 transform hover:scale-105"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Retrying...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </>
              )}
            </button>
            <p className="text-sm text-gray-500">
              If the issue persists, please contact support or try again later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const filteredPlans = getFilteredUpgradePlans();
  const subscriptionPlans = filteredPlans.filter(plan => plan.planType === 'Subscription');
  const hasUpgradePlans = filteredPlans.length > 0;
  const isCurrentPayAsYouGo = currentSubscription && isPayAsYouGoPlan(currentSubscription);

  // No upgrade plans available
  if (!hasUpgradePlans) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="bg-green-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6 animate-bounce">
            <Crown className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">You're on the Best Plan!</h2>
          <p className="text-gray-600 mb-6">
            {currentSubscription 
              ? `You're currently on the ${currentSubscription.planName} plan, which is our highest tier. No upgrades are needed!`
              : 'No higher-tier plans are available for upgrade at this time.'
            }
          </p>
          <button
            onClick={() => navigate('/subscription')}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-all duration-300 font-semibold flex items-center gap-2 mx-auto transform hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
            View All Plans
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          
          <button
                    onClick={() => navigate('/credit')}
                      className="flex items-center gap-2 text-orange/90 hover:text-orange mb-4 transition-colors"
                    >
                      <ArrowLeft className="w-5 h-5" />
                        Back to CreditPage
                    </button>
           <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6">
            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-orange-500 flex-shrink-0" />
            <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-gray-900 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent leading-relaxed pb-1">
              {isCurrentPayAsYouGo ? 'Switch to Subscription' : 'Upgrade Your Plan'}
            </h1>
          </div>
          
          <p className="text-xl text-gray-600 mb-6 max-w-2xl mx-auto">
            {isCurrentPayAsYouGo 
              ? 'Enjoy recurring benefits and better value with our subscription plans.'
              : 'Take your experience to the next level with our premium plans designed for growth.'
            }
          </p>

          {/* Current Plan Display */}
          {currentSubscription && (
            <div className="max-w-lg mx-auto mb-8">
              <div className={`border rounded-xl p-4 ${
                isCurrentPayAsYouGo 
                  ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200'
                  : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
              }`}>
                <p className={`text-sm font-medium mb-2 ${
                  isCurrentPayAsYouGo ? 'text-yellow-600' : 'text-blue-600'
                }`}>
                  Your Current Plan
                </p>
                <div className="flex items-center justify-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    isCurrentPayAsYouGo ? 'bg-yellow-100' : 'bg-blue-100'
                  }`}>
                    {getPlanIcon(currentSubscription.planName)}
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-bold text-gray-900 capitalize">
                      {currentSubscription.planName}
                    </h3>
                    <p className={`text-sm ${
                      isCurrentPayAsYouGo ? 'text-yellow-600' : 'text-blue-600'
                    }`}>
                      {currentSubscription.totalCredits?.toLocaleString()} credits
                      {currentSubscription.planDuration ? ` • ${currentSubscription.planDuration}` : ' • One-time'}
                    </p>
                  </div>
                </div>
                {isCurrentPayAsYouGo && (
                  <div className="mt-3 text-sm text-amber-700 bg-amber-100 px-3 py-2 rounded-lg">
                    💡 Switch to subscription for automatic renewals and better value!
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Plan Duration Toggle - Always show for pay as you go users, or when subscription plans exist */}
        {(isCurrentPayAsYouGo || subscriptionPlans.length > 0) && (
          <div className="text-center mb-12 animate-slide-up">
            <div className="inline-flex bg-white rounded-full p-1 shadow-lg border border-gray-200">
              <button
                onClick={() => setSelectedPlan('monthly')}
                className={`px-8 py-3 rounded-full text-sm font-semibold transition-all duration-500 transform ${
                  selectedPlan === 'monthly'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg scale-105'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:scale-102'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedPlan('yearly')}
                className={`px-8 py-3 rounded-full text-sm font-semibold transition-all duration-500 relative transform ${
                  selectedPlan === 'yearly'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg scale-105'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:scale-102'
                }`}
              >
                Yearly
                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-green-400 to-green-500 text-white text-xs px-2 py-1 rounded-full text-[10px] animate-pulse">
                  Save!
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Upgrade Plans Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            {isCurrentPayAsYouGo ? 'Available Subscription Plans' : 'Available Upgrades'}
          </h2>
          <div className={`${getGridClasses(filteredPlans.length)} animate-fade-in-up`}>
            {filteredPlans.map((plan, index) => {
              const isPayAsYouGo = plan.planName?.toLowerCase() === 'pay as you go';
              const isRecommended = plan.planName?.toLowerCase() === 'pro';
              const { costPerCredit, monthlySavings, currentPlanSavings } = calculateCreditCostAndSavings(plan);

              return (
                <div
                  key={plan.subscriptionId}
                  className={`relative bg-white rounded-xl shadow-lg transition-all duration-500 hover:shadow-2xl h-full flex flex-col transform hover:scale-105 hover:-translate-y-2 ${
                    isRecommended ? 'ring-2 ring-orange-500 scale-105' : ''
                  } ${getCardWidth(filteredPlans.length)} animate-slide-up`}
                  style={{ 
                    minHeight: '580px',
                    animationDelay: `${index * 100}ms`
                  }}
                >
                  {/* Recommended Badge */}
                  {isRecommended && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
                      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg">
                        RECOMMENDED
                      </div>
                    </div>
                  )}

                  {/* Upgrade/Switch Badge */}
                  <div className="absolute -top-2 -right-2 z-10">
                    <div className="bg-gradient-to-r from-green-400 to-green-500 text-white p-2 rounded-full shadow-lg animate-pulse">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-6 flex flex-col h-full">
                    {/* Plan Header */}
                    <div className="text-center mb-6">
                      <div className={`inline-flex p-3 rounded-full mb-4 transition-all duration-300 ${
                        isRecommended ? 'bg-gradient-to-r from-orange-100 to-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'
                      } hover:scale-110`}>
                        {getPlanIcon(plan.planName)}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 capitalize mb-2">
                        {plan.planName}
                      </h3>
                      <p className="text-gray-500 text-sm capitalize">
                        {isPayAsYouGo ? 'One-time purchase' : `${plan.planDuration} Plan`}
                      </p>
                    </div>

                    {/* Pricing */}
                    <div className="text-center mb-6">
                      <div className="flex items-baseline justify-center gap-1 mb-3">
                        <span className="text-lg text-gray-500">₹</span>
                        <span className="text-4xl font-bold text-gray-900 transition-all duration-300 hover:scale-110">
                          {plan.totalPrice.toLocaleString()}
                        </span>
                        {!isPayAsYouGo && (
                          <span className="text-gray-500 text-sm">
                            /{plan.planDuration === 'monthly' ? 'mo' : 'yr'}
                          </span>
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2">
                        ₹{costPerCredit.toFixed(2)} per credit
                      </div>
                      
                      {/* Savings Display */}
                      <div className="space-y-2">
                        {monthlySavings && monthlySavings > 0 && (
                          <div className="text-sm text-green-600 font-semibold bg-gradient-to-r from-green-50 to-green-100 px-3 py-1 rounded-full inline-block animate-pulse">
                            Save ₹{monthlySavings.toFixed(2)} per credit vs monthly
                          </div>
                        )}
                        
                        {currentPlanSavings && currentPlanSavings > 0 && (
                          <div className="text-sm text-blue-600 font-semibold bg-gradient-to-r from-blue-50 to-blue-100 px-3 py-1 rounded-full inline-block">
                            ₹{currentPlanSavings.toFixed(2)} better than current plan
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Features */}
                    <div className="mb-8 flex-grow">
                      <ul className="space-y-3 text-sm">
                        <li className="flex items-center group">
                          <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                          <span className="text-gray-700 font-medium">
                            {plan.totalCredits.toLocaleString()} Total Credits
                          </span>
                        </li>
                        <li className="flex items-center group">
                          <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                          <span className="text-gray-700">
                            {plan.creditExpirationDays} days validity
                          </span>
                        </li>
                        {!isPayAsYouGo && plan.creditRollover === 1 && (
                          <li className="flex items-center group">
                            <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                            <span className="text-gray-700">
                              Credit Rollover
                            </span>
                          </li>
                        )}
                        {!isPayAsYouGo && (
                          <li className="flex items-center group">
                            <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                            <span className="text-gray-700">
                              Auto Renewal
                            </span>
                          </li>
                        )}
                        <li className="flex items-center group">
                          <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                          <span className="text-gray-700">
                            24/7 Priority Support
                          </span>
                        </li>
                        <li className="flex items-center group">
                          <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                          <span className="text-gray-700">
                            Advanced Analytics
                          </span>
                        </li>
                        <li className="flex items-center group">
                          <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                          <span className="text-gray-700">
                            API Access
                          </span>
                        </li>
                        {planHierarchy[plan.planName?.toLowerCase()] >= 3 && (
                          <>
                            <li className="flex items-center group">
                              <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                              <span className="text-gray-700">
                                Dedicated Account Manager
                              </span>
                            </li>
                            <li className="flex items-center group">
                              <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0 transition-transform duration-300 group-hover:scale-125" />
                              <span className="text-gray-700">
                                Custom Integrations
                              </span>
                            </li>
                          </>
                        )}
                      </ul>
                    </div>

                    {/* Upgrade/Switch Button */}
                    <button 
                      onClick={() => handleUpgrade(plan)}
                      className="w-full py-3 rounded-lg font-semibold text-sm transition-all duration-300 mt-auto transform hover:scale-105 hover:-translate-y-1 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                    >
                      <TrendingUp className="w-4 h-4" />
                      {isCurrentPayAsYouGo ? `Switch to ${plan.planName}` : `Upgrade to ${plan.planName}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out forwards;
        }

        .animate-fade-in-up {
          animation: fade-in 1s ease-out;
        }

        .hover\\:scale-102:hover {
          transform: scale(1.02);
        }

        .shadow-3xl {
          box-shadow: 0 35px 60px -12px rgba(0, 0, 0, 0.25);
        }

        .border-3 {
          border-width: 3px;
        }
      `}</style>
    </div>
  );
};

export default UpgradePlanPage;