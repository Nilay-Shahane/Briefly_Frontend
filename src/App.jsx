import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Summarizer from './pages/Summarizer'; 
import AuthPage from './pages/AuthPage'; 
import './index.css';

// Wrapper component to handle navigation logic after login
const LoginWrapper = () => {
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    navigate('/summarizer');
  };

  return <AuthPage onLoginSuccess={handleLoginSuccess} />;
};

// Protected Route Wrapper to ensure user is logged in
const ProtectedRoute = ({ children }) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
        return <Navigate to="/" replace />;
    }
    return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Route for the Login/Signup page (Root URL) */}
        <Route path="/" element={<LoginWrapper />} />

        {/* Route for the main App - Protected */}
        <Route 
            path="/summarizer" 
            element={
                <ProtectedRoute>
                    <Summarizer />
                </ProtectedRoute>
            } 
        />

        {/* Optional: 404 Fallback */}
        <Route path="*" element={<div className="text-slate-500 p-10 font-sans">404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;