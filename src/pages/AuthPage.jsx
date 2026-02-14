import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Loader2,
  Github,
  AlertCircle
} from 'lucide-react';

const AuthPage = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // State for form inputs
  const [formData, setFormData] = useState({ 
      email: '', 
      password: '' 
      // Note: We ignore 'name' for now since backend User model only has email/password
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // 1. API Endpoint Selection
    const API_BASE = "http://127.0.0.1:8000/users";
    const endpoint = isLogin ? `${API_BASE}/login` : `${API_BASE}/signup`;

    try {
        // 2. Send Request
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: formData.email,
                password: formData.password
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Authentication failed');
        }

        // 3. Success Handling
        console.log("Auth Success:", data);
        
        // Save the User ID to LocalStorage (Backend sends 'user_id' on login, 'id' on signup)
        const userId = isLogin ? data.user_id : data.id;
        localStorage.setItem('user_id', userId);
        localStorage.setItem('user_email', data.email);

        if (onLoginSuccess) onLoginSuccess(); 

    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* --- BACKGROUND BLOBS --- */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-200/40 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-200/40 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-700"></div>
      </div>

      {/* --- AUTH CARD --- */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-indigo-100/50 border border-white/50 backdrop-blur-xl p-8 md:p-10">
        
        {/* Header */}
        <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
            Briefly
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600">.</span>
            </h1>
            <p className="text-slate-500 font-medium text-sm">
                {isLogin ? 'Welcome back! Ready to summarize?' : 'Create an account to get started.'}
            </p>
        </div>

        {/* Error Message Display */}
        {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 text-sm font-bold animate-pulse">
                <AlertCircle size={18} />
                {error}
            </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Name Input (Visual only for now) */}
            {!isLogin && (
                <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                    <input 
                        type="text" 
                        placeholder="Full Name"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                    />
                </div>
            )}

            {/* Email Input */}
            <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                <input 
                    type="email" 
                    placeholder="Email Address"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
            </div>

            {/* Password Input */}
            <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                <input 
                    type="password" 
                    placeholder="Password"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
            </div>

            {/* Login Options */}
            {isLogin && (
                <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                    <label className="flex items-center gap-2 cursor-pointer hover:text-slate-700">
                        <input type="checkbox" className="accent-indigo-600 w-4 h-4 rounded-md" />
                        Remember me
                    </label>
                    <a href="#" className="text-indigo-600 hover:text-indigo-700 hover:underline">Forgot password?</a>
                </div>
            )}

            {/* Submit Button */}
            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-[#1a1b4b] hover:bg-[#2e2e6e] text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
            >
                {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                ) : (
                    <>
                        {isLogin ? 'Sign In' : 'Create Account'}
                        <ArrowRight size={20} />
                    </>
                )}
            </button>
        </form>

        {/* Toggle Mode */}
        <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm font-medium">
                {isLogin ? "Don't have an account?" : "Already have an account?"}
                <button 
                    onClick={() => {
                        setIsLogin(!isLogin);
                        setError('');
                    }}
                    className="ml-2 text-indigo-600 font-bold hover:underline focus:outline-none"
                >
                    {isLogin ? 'Sign up' : 'Log in'}
                </button>
            </p>
        </div>

      </div>
    </div>
  );
};

export default AuthPage;