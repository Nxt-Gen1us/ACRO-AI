import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatar?: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  sendPhoneOTP: (phoneNumber: string) => Promise<void>;
  verifyPhoneOTP: (phoneNumber: string, otp: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('acroai_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('acroai_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Validation
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('Invalid email format');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      // Mock user creation
      const newUser: User = {
        id: `user_${Date.now()}`,
        email,
        fullName: email.split('@')[0],
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      };

      setUser(newUser);
      localStorage.setItem('acroai_user', JSON.stringify(newUser));
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (fullName: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Validation
      if (!fullName || !email || !password) {
        throw new Error('All fields are required');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('Invalid email format');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      // Mock user creation
      const newUser: User = {
        id: `user_${Date.now()}`,
        email,
        fullName,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      };

      setUser(newUser);
      localStorage.setItem('acroai_user', JSON.stringify(newUser));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('acroai_user');
  };

  const sendPhoneOTP = async (phoneNumber: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 600));

      if (!phoneNumber || phoneNumber.length < 10) {
        throw new Error('Invalid phone number');
      }

      // Store phone for OTP verification
      localStorage.setItem('acroai_phone_temp', phoneNumber);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyPhoneOTP = async (phoneNumber: string, otp: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (!otp || otp.length !== 6) {
        throw new Error('Invalid OTP format');
      }

      // Mock OTP verification (accept any 6-digit code)
      const newUser: User = {
        id: `user_${Date.now()}`,
        email: `${phoneNumber}@phone.acroai`,
        fullName: `User ${phoneNumber.slice(-4)}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${phoneNumber}`,
      };

      setUser(newUser);
      localStorage.setItem('acroai_user', JSON.stringify(newUser));
      localStorage.removeItem('acroai_phone_temp');
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setIsLoading(true);
    try {
      // Simulate Google OAuth flow
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock Google user
      const newUser: User = {
        id: `user_${Date.now()}`,
        email: `user${Date.now()}@gmail.com`,
        fullName: 'Google User',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=google${Date.now()}`,
      };

      setUser(newUser);
      localStorage.setItem('acroai_user', JSON.stringify(newUser));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        sendPhoneOTP,
        verifyPhoneOTP,
        loginWithGoogle,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
