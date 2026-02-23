import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {  const [auth, setAuth] = useState({
    isLoggedIn: false,
    user: null
  });
  
  useEffect(() => {    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    
    if (token && user) {
      setAuth({
        isLoggedIn: true,
        user
      });
    }
  }, []);  const login = (token, userData) => {
    console.log('Login called with userData:', userData); // Debug log
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    
    setAuth({
      isLoggedIn: true,
      user: userData
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('user');
    setAuth({
      isLoggedIn: false,
      isAdmin: false,
      user: null
    });
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}