import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { VscBellDot } from "react-icons/vsc";
import { HiMiniUserCircle } from "react-icons/hi2";
import { FaBell, FaWallet } from "react-icons/fa";
import { toast } from 'react-toastify';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'your-api-base-url';

const Header = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [userFullName, setUserFullName] = useState('');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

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

  // Fetch user data from API
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        
        // Get current user ID
        const userId = getCurrentUserId();
        console.log('Retrieved User ID:', userId);
        
        // Get JWT token - try multiple possible keys
        const jwtToken = localStorage.getItem('authToken') || 
                         localStorage.getItem('token') || 
                         localStorage.getItem('accessToken');
        
        console.log('JWT Token exists:', !!jwtToken);
        
        if (!jwtToken) {
          // If no token, fallback to localStorage and show warning
          const storedUserName = localStorage.getItem('userName') || localStorage.getItem('username');
          const storedUserEmail = localStorage.getItem('userEmail') || localStorage.getItem('email');
          const storedFullName = localStorage.getItem('fullName') || localStorage.getItem('userFullName');
          
          if (storedUserName) setUserName(storedUserName);
          if (storedUserEmail) setUserEmail(storedUserEmail);
          if (storedFullName) setUserFullName(storedFullName);
          
          setIsLoading(false);
          
          toast.warn('Session may have expired. Please login again for updated information.', {
            position: "top-right",
            autoClose: 5000,
            theme: "colored"
          });
          return;
        }

        let response;
        let apiUrl;
        
        // Try different API endpoints in order of preference
        const endpointsToTry = [];
        
        if (userId && userId !== localStorage.getItem('username')) {
          // Try with numeric user ID first
          endpointsToTry.push(`${API_BASE_URL}/api/auth/user/${userId}`);
        }
        
        // Fallback to username-based endpoints
        const username = localStorage.getItem('username') || localStorage.getItem('userName');
        if (username) {
          endpointsToTry.push(`${API_BASE_URL}/api/auth/user/username/${username}`);
          endpointsToTry.push(`${API_BASE_URL}/api/auth/user/${username}`);
        }
        
        // Try current user endpoint
        endpointsToTry.push(`${API_BASE_URL}/api/auth/user/current`);
        endpointsToTry.push(`${API_BASE_URL}/api/auth/me`);
        
        let lastError;
        
        for (const endpoint of endpointsToTry) {
          try {
            console.log('Trying API URL:', endpoint);
            
            response = await fetch(endpoint, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${jwtToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              }
            });
            
            console.log('API Response Status:', response.status);
            
            if (response.ok) {
              apiUrl = endpoint;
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
        
        if (!response || !response.ok) {
          throw lastError || new Error('All API endpoints failed');
        }
        
        const data = await response.json();
        console.log('API Response Data:', data);
        
        // Store the correct user ID for future use
        if (data.id && data.id !== data.username) {
          localStorage.setItem('uid', data.id.toString());
        }
        
        // Update state with fetched data - prioritize fullName over username
        setUserFullName(data.fullName || data.name || '');
        setUserName(data.username || '');
        setUserEmail(data.email || '');
        
        // Update localStorage with fresh data from API
        if (data.fullName) localStorage.setItem('fullName', data.fullName);
        if (data.username) localStorage.setItem('userName', data.username);
        if (data.email) localStorage.setItem('userEmail', data.email);
        
        setIsLoading(false);
        
      } catch (err) {
        console.error("Error fetching user data:", err);
        setIsLoading(false);
        
        // Use fallback data from localStorage
        const storedUserName = localStorage.getItem('userName') || localStorage.getItem('username');
        const storedUserEmail = localStorage.getItem('userEmail') || localStorage.getItem('email');
        const storedFullName = localStorage.getItem('fullName') || localStorage.getItem('userFullName');
        
        setUserName(storedUserName || '');
        setUserEmail(storedUserEmail || '');
        setUserFullName(storedFullName || '');
        
        // Show toast for API error but don't redirect immediately
        if (err.message.includes('Authentication') || err.message.includes('login')) {
          toast.error('Session expired. Please login again for updated information.', {
            position: "top-right",
            autoClose: 5000,
            theme: "colored"
          });
        } else {
          toast.error('Failed to fetch user data. Using cached information.', {
            position: "top-right",
            autoClose: 3000,
            theme: "colored"
          });
        }
      }
    };

    fetchUserData();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  // Handle Sign Out - updated to match login implementation
  const handleSignOut = () => {
    try {
      // Clear all authentication data stored during login
      localStorage.removeItem('authToken');
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userRole');
      localStorage.removeItem('uid');
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('email');
      localStorage.removeItem('userData');
      localStorage.removeItem('user');
      localStorage.removeItem('fullName');
      localStorage.removeItem('userFullName');
      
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

  // Navigate to settings page
  const navigateToSettings = () => {
    navigate('/profile');
    setShowDropdown(false);
  };

  // Navigate to credits page
  const navigateToCredits = () => {
    navigate('/credits');
    setShowDropdown(false);
  };

  // Function to get display name - prioritize fullName, fallback to username
  const getDisplayName = () => {
    if (isLoading) return 'Loading...';
    
    // Priority: fullName > username > 'User'
    if (userFullName && userFullName.trim() !== '') {
      return userFullName;
    } else if (userName && userName.trim() !== '') {
      return userName;
    } else {
      return 'User';
    }
  };

  return (
    <header className="flex items-center justify-between w-full bg-white px-4 py-2 shadow-sm">
      <div>
        <h1 className="text-xl font-medium">
          Welcome {getDisplayName()}
        </h1>
      </div>

      {/* Right side icons */}
      <div className="flex items-center gap-3">
        <div className="flex items-center">
          <div className="bg-gray-100 px-3 py-1 rounded-md flex items-center gap-2">
            <FaWallet className="w-6 h-6 text-gray-800" />
            {/* <span className="font-medium">₹11,225</span> */}
          </div>
          <div className="mr-2">
            <div className="relative">
              <FaBell className="w-6 h-6 text-gray-800"/>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                3
              </span>
            </div>
          </div>
        </div>
        
        <div className="relative" ref={dropdownRef}>
          <button
            className="hover:bg-gray-100 rounded-full flex items-center"
            onClick={toggleDropdown}
          >
            <HiMiniUserCircle className="w-8 h-8 text-gray-800" />
          </button>

          {/* Dropdown menu */}
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
              <div className="py-1">
                {(userFullName || userName) && (
                  <div className="px-4 py-2 text-sm text-gray-700 border-b border-gray-200">
                    Signed in as <span className="font-medium">{userFullName || userName}</span>
                  </div>
                )}
                <button 
                  onClick={navigateToSettings}
                  className="w-full text-left block px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  Settings
                </button>
                <button 
                  onClick={navigateToCredits}
                  className="w-full text-left block px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  Credits
                </button>
                <div className="border-t border-gray-200"></div>
                <button 
                  onClick={handleSignOut}
                  className="w-full text-left block px-4 py-2 text-red-600 hover:bg-gray-100"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;