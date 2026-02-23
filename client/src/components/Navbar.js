import React, { useState } from 'react';
import {  useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FiMenu,
  FiX,
  FiUser,
  FiBriefcase
} from 'react-icons/fi';

import {RiHotelLine } from 'react-icons/ri';

const Navbar = () => {
  const { auth, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Debug logging
  console.log('Auth state in Navbar:', {
    isLoggedIn: auth.isLoggedIn,
    userRole: auth.user?.role,
    user: auth.user
  });

  // Add useEffect to handle scroll events
  React.useEffect(() => {
    const handleScroll = () => {
      if (userMenuOpen) {
        setUserMenuOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [userMenuOpen]);
  const handleProfileClick = () => {
    handleNavigation('/profile');
    setUserMenuOpen(false);
  };
  const handleNavigation = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    console.log("Navigating to:", path); // Add debug log
  };

  return (
    <nav className="bg-gray-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and brand name */}
          <div className="flex items-center flex-shrink-0">
            <button 
              onClick={() => handleNavigation('/')}
              className="flex items-center"
            >
              <RiHotelLine className="h-8 w-8 text-cyan-400" />
              <span className="ml-2 text-xl font-bold">HotelBooking</span>
            </button>
          </div>

          {/* Desktop Navigation */}          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-4">                {auth.user?.role === 'admin' && !window.location.pathname.startsWith('/admin') && (
                <>
                  <button
                    onClick={() => handleNavigation('/admin')}
                    className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700 hover:text-white transition"
                  >
                    <FiBriefcase className="inline mr-1" /> Admin Panel
                  </button>
                </>
              )}

              {!auth.isLoggedIn ? (
                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => handleNavigation('/login')}
                    className="px-4 py-2 text-sm font-medium rounded-md bg-cyan-600 text-white hover:bg-cyan-700 transition"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => handleNavigation('/signup')}
                    className="px-4 py-2 text-sm font-medium rounded-md border border-cyan-600 text-cyan-400 hover:bg-cyan-600 hover:text-white transition"
                  >
                    Sign Up
                  </button>
                </div>
              ) : (
                <div className="relative ml-4">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center text-sm rounded-full focus:outline-none"
                  >
                    <span className="sr-only">Open user menu</span>
                    <div className="h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center">
                      <FiUser className="h-5 w-5" />
                    </div>
                    <span className="ml-2">{auth.user?.name || 'User'}</span>
                  </button>

                  {userMenuOpen && (
                    <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 z-50">
                      <button
                        onClick={handleProfileClick}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                      >
                        Your Profile
                      </button>                      <button
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="block px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            {auth.isLoggedIn && (
              <div className="relative mr-3">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center text-sm rounded-full focus:outline-none"
                >
                  <span className="sr-only">Open user menu</span>
                  <div className="h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center">
                    <FiUser className="h-5 w-5" />
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 z-50">
                    <button
                      onClick={handleProfileClick}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                    >
                      Your Profile
                    </button>                      <button
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left text-red-600"
                      >
                        Sign out
                      </button>
                  </div>
                )}
              </div>
            )}
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {mobileMenuOpen ? (
                <FiX className="block h-6 w-6" />
              ) : (
                <FiMenu className="block h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-gray-800">          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">            {auth.isLoggedIn ? (
              <>                {auth.user?.role === 'admin' && !window.location.pathname.startsWith('/admin') && (
                  <button
                    onClick={() => handleNavigation('/admin')}
                    className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-gray-700 w-full text-left"
                  >
                    Admin Dashboard
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={() => handleNavigation('/login')}
                  className="block px-3 py-2 rounded-md text-base font-medium text-white bg-cyan-600 w-full text-left"
                >
                  Login
                </button>
                <button
                  onClick={() => handleNavigation('/signup')}
                  className="block px-3 py-2 rounded-md text-base font-medium text-cyan-400 border border-cyan-400 hover:bg-cyan-600 hover:text-white w-full text-left mt-2"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;