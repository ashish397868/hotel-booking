import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import { ToastContainer } from "react-toastify";
// import HomePage from './pages/HomePage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import HotelManagement from './pages/HotelManagement';
import AddEditHotel from './pages/AddEditHotel';
import BookingManagement from './pages/BookingManagement';
import HotelListings from './pages/HotelListings';
import HotelDetails from './pages/HotelDetails';
import UserManagement from './pages/UserManagement';
import ReviewManagement from './pages/ReviewManagement';
import UserProfile from './pages/UserProfile';

const AppRoutes = () => {
  const { auth, login, logout } = useAuth();

  return (
    <>
      <Navbar auth={auth} onLogout={logout} />
      <ToastContainer />
      <Routes>
        <Route path="/" element={<HotelListings />} />
        <Route path="/hotels/:id" element={<HotelDetails />} />
        {/* <Route path="/hotels/:hotelId/:roomType" element={<HotelRoomPage />} /> */}
        <Route 
          path="/login" 
          element={auth.isLoggedIn ? 
            <Navigate to={auth.isAdmin ? "/admin" : "/"} replace /> : 
            <Login onLogin={login} />} 
        />        <Route 
          path="/signup" 
          element={auth.isLoggedIn ? 
            <Navigate to={auth.isAdmin ? "/admin" : "/"} replace /> : 
            <Signup onSignup={login} />} 
        />
        <Route 
          path="/forgot-password" 
          element={auth.isLoggedIn ? 
            <Navigate to="/" replace /> : 
            <ForgotPassword />} 
        />
        <Route 
          path="/profile"
          element={
            auth.isLoggedIn ? 
              <UserProfile /> : 
              <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            auth.isLoggedIn && !auth.isAdmin ? 
              <Dashboard /> : 
              <Navigate to="/login" replace />
          } 
        />
        
        {/* Admin Routes */}        <Route 
          path="/admin/*" 
          element={
            auth.isLoggedIn && auth.user?.role === 'admin' ? 
              <AdminDashboard /> : 
              <Navigate to="/login" replace />
          }
        >
          <Route index element={<div />} />
          <Route path="hotels" element={<HotelManagement />} />
          <Route path="bookings" element={<BookingManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="reviews" element={<ReviewManagement />} />
          <Route path="hotels/add" element={<AddEditHotel />} />
          <Route path="hotels/edit/:id" element={<AddEditHotel />} />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;