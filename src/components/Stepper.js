import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BsCheckLg,
  BsHourglass,
  BsArrowRightShort,
  BsGraphUp,
  BsStars,
  BsPencilSquare
} from 'react-icons/bs';
import { FaStar } from "react-icons/fa";

const StepperPage = ({ currentStep = 1, onStepClick }) => {
  const navigate = useNavigate();

  const steps = [
    { 
      id: 1, 
      name: 'ESTIMATE', 
      path: '/estimate', 
      icon: <BsCheckLg className="w-5 h-5" />, 
      activeIcon: <BsHourglass className="w-5 h-5 animate-pulse" /> 
    },
    { 
      id: 2, 
      name: 'SUB-ESTIMATE', 
      path: '/subestimate', 
      icon: <BsHourglass className="w-5 h-5" />, 
      activeIcon: <BsHourglass className="w-5 h-5 animate-pulse" /> 
    },
    { 
      id: 3, 
      name: 'LEAD', 
      path: '/lead', 
      icon: <BsArrowRightShort className="w-5 h-5 " />, 
      activeIcon: <BsArrowRightShort className="w-5 h-5 " />, 
      disabled: false // CHANGED: Made LEAD active
    },
    { 
      id: 4, 
      name: 'ROYALTY', 
      path: '/royalty', 
      icon: <BsGraphUp className="w-5 h-5 " />, 
      activeIcon: <BsGraphUp className="w-5 h-5 " />, 
      disabled: false // CHANGED: Made ROYALTY active
    },
    { 
      id: 5, 
      name: 'MAT', 
      path: '/mat', 
      icon: <FaStar className="w-5 h-5 " />, 
      activeIcon: <BsStars className="w-5 h-5 " />, 
      disabled: false // CHANGED: Made MAT active
    },
    { 
      id: 6, 
      name: 'CMT/QTY', 
      path: '/cmt-qty', 
      icon: <FaStar className="w-5 h-5 " />, 
      activeIcon: <BsStars className="w-5 h-5 " />, 
      disabled: false // CHANGED: Made CMT/QTY active
    },
    { 
      id: 7, 
      name: 'REVIEW', 
      path: '/pdf-preview', 
      icon: <BsPencilSquare className="w-5 h-5" />, 
      activeIcon: <BsPencilSquare className="w-5 h-5" /> 
    }
  ];

  const getStepStatus = (stepId) => {
    // Check current page location
    const isOnEstimatePage = window.location.pathname === '/estimate';
    const isOnSubestimatePage = window.location.pathname === '/subestimate';
    const isOnLeadPage = window.location.pathname === '/lead';
    const isOnRoyaltyPage = window.location.pathname === '/royalty';
    const isOnMatPage = window.location.pathname === '/mat'; // ADDED: Check for MAT page
    const isOnCmtQtyPage = window.location.pathname === '/cmt-qty'; // ADDED: Check for CMT/QTY page
    const isOnReviewPage = window.location.pathname === '/pdf-preview';
    
    if (isOnEstimatePage) {
      // When on estimate page, only show estimate step as current (in progress)
      if (stepId === 1) return 'current';
      return 'pending';
    } else if (isOnSubestimatePage) {
      // When on subestimate page, show estimate as completed and subestimate as current
      if (stepId === 1) return 'completed';
      if (stepId === 2) return 'current';
      return 'pending';
    } else if (isOnLeadPage) {
      // When on lead page, show estimate and subestimate as completed, lead as current
      if (stepId === 1 || stepId === 2) return 'completed';
      if (stepId === 3) return 'current';
      return 'pending';
    } else if (isOnRoyaltyPage) {
      // When on royalty page, show previous steps as completed and royalty as current
      if (stepId === 1 || stepId === 2 || stepId === 3) return 'completed';
      if (stepId === 4) return 'current';
      return 'pending';
    } else if (isOnMatPage) {
      // ADDED: When on MAT page, show previous steps as completed and MAT as current
      if (stepId === 1 || stepId === 2 || stepId === 3 || stepId === 4) return 'completed';
      if (stepId === 5) return 'current';
      return 'pending';
    } else if (isOnCmtQtyPage) {
      // ADDED: When on CMT/QTY page, show previous steps as completed and CMT/QTY as current
      if (stepId === 1 || stepId === 2 || stepId === 3 || stepId === 4 || stepId === 5) return 'completed';
      if (stepId === 6) return 'current';
      return 'pending';
    } else if (isOnReviewPage) {
      // UPDATED: When on review page, show all steps except REVIEW as completed
      if (stepId === 1 || stepId === 2 || stepId === 3 || stepId === 4 || stepId === 5 || stepId === 6) return 'completed';
      if (stepId === 7) return 'current'; // REVIEW step is current
      return 'pending';
    } else {
      // For other pages, use the original logic
      if (stepId < currentStep) return 'completed';
      if (stepId === currentStep) return 'current';
      return 'pending';
    }
  };

  const getBackgroundColor = (status, disabled) => {
    if (disabled) return 'bg-gray-200 text-gray-400';
    switch (status) {
      case 'completed': return 'bg-green-500 text-white';
      case 'current': return 'bg-orange-400 text-white';
      default: return 'bg-gray-300 text-gray-600';
    }
  };

  // Fixed function to get the correct arrow color
  const getArrowColor = (status, disabled) => {
    if (disabled) return '#d1d5db'; // gray-300
    switch (status) {
      case 'completed': return '#10b981'; // green-500
      case 'current': return '#fb923c'; // orange-400
      default: return '#d1d5db'; // gray-300
    }
  };

  const handleStepClick = (step) => {
    // Wrap the onStepClick call in a try-catch to prevent errors
    if (onStepClick && typeof onStepClick === 'function') {
      try {
        onStepClick(step.id);
      } catch (error) {
        console.warn("Error in onStepClick callback:", error);
        // Fallback to default navigation behavior if callback fails
        handleDefaultNavigation(step);
      }
      return;
    }

    // For navigation between main pages
    handleDefaultNavigation(step);
  };

  const handleDefaultNavigation = (step) => {
    if (!step.disabled) {
      const isOnEstimatePage = window.location.pathname === '/estimate';
      const isOnSubestimatePage = window.location.pathname === '/subestimate';
      const isOnLeadPage = window.location.pathname === '/lead';
      const isOnRoyaltyPage = window.location.pathname === '/royalty';
      const isOnMatPage = window.location.pathname === '/mat'; // ADDED
      const isOnCmtQtyPage = window.location.pathname === '/cmt-qty'; // ADDED
      
      if (step.id === 1 && !isOnEstimatePage) {
        // Allow going back to estimate from other pages
        navigate(step.path);
      } else if (step.id === 2) {
        // Check if estimate is completed before allowing subestimate navigation
        const workOrderId = localStorage.getItem("workOrderId");
        const reviseId = localStorage.getItem("reviseId");
        
        if (workOrderId && reviseId) {
          navigate(step.path);
        } else if (!isOnSubestimatePage) {
          // Show message that estimate needs to be completed first
          console.warn("Please complete the estimate first");
          alert("Please complete the estimate first");
        }
      } else if (step.id === 3 && !isOnLeadPage) {
        // ADDED: Allow navigation to LEAD page
        navigate(step.path);
      } else if (step.id === 4 && !isOnRoyaltyPage) {
        // ADDED: Allow navigation to ROYALTY page
        navigate(step.path);
      } else if (step.id === 5 && !isOnMatPage) {
        // ADDED: Allow navigation to MAT page
        navigate(step.path);
      } else if (step.id === 6 && !isOnCmtQtyPage) {
        // ADDED: Allow navigation to CMT/QTY page
        navigate(step.path);
      } else if (step.id === 7) {
        // Allow navigation to review/pdf-preview
        navigate(step.path);
      }
    }
  };

  return (
    <div className="w-full flex flex-row justify-between items-center">
      {steps.map((step, index) => {
        const status = getStepStatus(step.id);
        const bgColor = getBackgroundColor(status, step.disabled);
        const arrowColor = getArrowColor(status, step.disabled);
        const isClickable = !step.disabled;

        return (
          <React.Fragment key={step.id}>
            <div
              className={`relative group ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              onClick={() => handleStepClick(step)}
            >
              <div
                className={`flex items-center ${bgColor} px-4 py-2 rounded-r-md transition-all duration-300 ${
                  index === 0 ? 'rounded-l-md' : ''
                }`}
              >
                <div className="mr-2">
                  {status === 'current' && !step.disabled ? step.activeIcon : step.icon}
                </div>
                <span className="font-bold">{step.name}</span>
              </div>

              {/* Tooltip */}
              {isClickable && (
                <div className="absolute left-0 -bottom-8 hidden group-hover:block bg-gray-800 text-white text-xs rounded p-1 whitespace-nowrap z-50">
                  {status === 'completed'
                    ? 'View completed step'
                    : status === 'current'
                    ? 'Current step'
                    : 'Go to step'}
                </div>
              )}
            </div>

            {/* Arrow between steps - Fixed styling */}
            {index < steps.length - 1 && (
              <div
                className="w-0 h-0 border-y-8 border-y-transparent border-l-8 z-10"
                style={{ 
                  borderLeftColor: arrowColor
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default StepperPage;