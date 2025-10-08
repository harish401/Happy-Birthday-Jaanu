import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '@/lib/authService';
import studentService from '@/lib/studentService'; // Import studentService
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext({
  user: null,
  isLoading: true,
  login: async (email, password) => {},
  logout: () => {},
  isAuthenticated: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const userData = JSON.parse(userStr);
        setUser(userData);

        // Fetch student profile if the user is a student
        if (userData.role === 'student') {
          studentService.getStudentByUserId(userData._id)
            .then((studentData) => {
              setUser((prev) => ({
                ...prev,
                studentProfile: studentData, // Add student profile to user object
              }));
            })
            .catch((error) => {
              console.error('Error fetching student profile:', error);
            });
        }
      } catch (error) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }

    setIsLoading(false);
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await authService.login({ email, password });
      const token = response.access_token;
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );

      const userData = JSON.parse(jsonPayload);
      const user = {
        _id: userData.sub,
        email: userData.email,
        name: userData.name || 'User',
        role: userData.role,
      };

      // Fetch student profile if the user is a student
      if (user.role === 'student') {
        const studentData = await studentService.getStudentByUserId(user._id);
        user.studentProfile = studentData; // Add student profile to user object
      }

      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);

      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/dashboard');
      } else if (user.role === 'student') {
        navigate('/student-profile');
      } else if (user.role === 'staff') {
        navigate('/staff-profile');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};