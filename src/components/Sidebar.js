import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { FaCalculator, FaCreditCard } from "react-icons/fa6";
import { IoIosDocument } from "react-icons/io";
import { GoGraph } from "react-icons/go";
import { MdHome } from "react-icons/md";
import { FaTrash } from "react-icons/fa";
import { toast } from 'react-toastify';

const MenuItem = ({ icon: Icon, label, path, isActive, isCollapsed, isDisabled = false, onClick }) => {
  const itemClasses = `
    flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-4'} py-3 cursor-pointer
    ${isActive ? 'text-white bg-blue-600 shadow-md' : 
      isDisabled ? 'text-gray-400 bg-gray-100 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-200 hover:text-gray-900'}
    transition-all duration-200 rounded-lg mx-2 relative
  `;

  // Tooltip content for collapsed state
  const tooltipContent = isCollapsed && (
    <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
      {label}
      <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-800"></div>
    </div>
  );

  if (isDisabled) {
    return (
      <div className={`${itemClasses} group`} title={isCollapsed ? "" : "This feature is not available"}>
        <Icon size={24} />
        {!isCollapsed && <span className="text-sm font-medium">{label}</span>}
        {isCollapsed && (
          <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            {label} (Not Available)
            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-800"></div>
          </div>
        )}
      </div>
    );
  }

  if (onClick) {
    return (
      <div onClick={onClick} className={`${itemClasses} group`}>
        <Icon size={24} />
        {!isCollapsed && <span className="text-sm font-medium">{label}</span>}
        {tooltipContent}
      </div>
    );
  }

  return (
    <Link to={path} className={`${itemClasses} group`}>
      <Icon size={24} />
      {!isCollapsed && <span className="text-sm font-medium">{label}</span>}
      {tooltipContent}
    </Link>
  );
};

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  
  // Always start collapsed, only expand on hover
  const isCollapsed = !isHovered;
  
  const isPathActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Handle Sign Out function
  const handleSignOut = () => {
    try {
      // Clear all authentication data stored during login
      localStorage.removeItem('authToken');
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userRole');
      
      // Show success toast
      toast.success('Signed out successfully!', {
        position: "top-right",
        autoClose: 3000,
        theme: "colored"
      });
      
      // Redirect to sign-in page
      navigate('/signin');
    } catch (error) {
      // Handle any errors during sign out
      console.error('Sign out error:', error);
      toast.error('Failed to sign out. Please try again.', {
        position: "top-right",
        autoClose: 3000,
        theme: "colored"
      });
    }
  };
  
  return (
    <>
      {/* Fixed Sidebar */}
      <div
        className={`${isCollapsed ? 'w-20' : 'w-64'} h-screen bg-gray-50 border-r border-gray-200 transition-all duration-300 ease-in-out flex flex-col fixed top-0 left-0 z-30 shadow-lg`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Logo Section */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} p-4 mb-2 border-b border-gray-200 bg-white group relative`}>
          <img src="/logo.png" alt="SSR Logo" className="w-12 h-12" />
          {!isCollapsed && <span className="text-xl font-bold text-gray-800">myBOQ</span>}
          {isCollapsed && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              myBOQ
              <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-800"></div>
            </div>
          )}
        </div>
        
        {/* Navigation Menu - with scrollable area */}
        <div className="flex-1 flex flex-col overflow-y-auto py-2 space-y-1">
          {/* Disabled menu items */}
          <MenuItem
            icon={MdHome}
            label="Dashboard"
            path="/dashboard"
            isActive={isPathActive('/dashboard')}
            isCollapsed={isCollapsed}
            isDisabled={true}
          />
          
          {/* Active menu items */}
          <MenuItem
            icon={FaCalculator}
            label="My Work"
            path="/mywork"
            isActive={isPathActive('/mywork')}
            isCollapsed={isCollapsed}
          />
          
          {/* Disabled menu items */}
          <MenuItem
            icon={FaCalculator}
            label="Estimate"
            path="/estimate"
            isActive={isPathActive('/estimate')}
            isCollapsed={isCollapsed}
            isDisabled={true}
          />
          
          
          <MenuItem
            icon={IoIosDocument}
            label="My Template"
            path="/my-template"
            isActive={isPathActive('/my-template')}
            isCollapsed={isCollapsed}
            isDisabled={true}
          />
          <MenuItem
            icon={GoGraph}
            label="Market Place"
            path="/market-place"
            isActive={isPathActive('/market-place')}
            isCollapsed={isCollapsed}
            isDisabled={true}
          />
          
          {/* Active menu items */}
          <MenuItem
            icon={FaTrash}
            label="Trash"
            path="/trash"
            isActive={isPathActive('/trash')}
            isCollapsed={isCollapsed}
            isDisabled={true}
          />
          
          {/* Credit Section - shows disabled state initially */}
          <div className={`${isCollapsed ? 'mx-2 items-center' : 'mx-2'} mt-4 py-3 rounded-lg bg-white border border-gray-200 flex flex-col ${isCollapsed ? 'items-center' : 'px-4'} group relative`}>
            {!isCollapsed ? (
              <>
                <div className="font-medium text-sm text-gray-500">Available Credit</div>
                <button 
                  className="w-full mt-2 bg-gray-100 text-gray-400 cursor-not-allowed py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center gap-2 border border-gray-200"
                  onClick={(e) => e.preventDefault()}
                  title="This feature is not available"
                  disabled
                >
                  <span>Buy Credit</span>
                </button>
              </>
            ) : (
              <>
                <FaCreditCard size={24} className="mb-1 text-gray-400" />
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  Buy Credit (Not Available)
                  <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-800"></div>
                </div>
              </>
            )}
          </div>
          
          {/* Logout - functional */}
          <MenuItem
            icon={LogOut}
            label="Logout"
            isActive={false}
            isCollapsed={isCollapsed}
            onClick={handleSignOut}
          />
        </div>
      </div>
      
      {/* This div creates space for the main content */}
      <div className={`${isCollapsed ? 'ml-20' : 'ml-64'} transition-all duration-300 ease-in-out`}>
        {/* Your main content will go here */}
      </div>
    </>
  );
};

export default Sidebar;