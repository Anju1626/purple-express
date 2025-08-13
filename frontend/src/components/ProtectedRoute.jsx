import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  // For now, we'll just check if we're on the login page
  // In Phase 2, we'll implement proper authentication
  const isAuthenticated = true; // Temporary - will be replaced with real auth
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute;
