import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { User, Lock, ArrowRight, ShieldCheck, UserCog, Key } from 'lucide-react';
import { verifySecretQuestionRequest } from '../lib/api';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotForm, setForgotForm] = useState({ username: '', secret_answer: '', new_password: '' });
  const [error, setError] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const { login } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // Get role from query params
  const searchParams = new URLSearchParams(location.search);
  const roleParam = searchParams.get('role');
  const isAdmin = roleParam === 'admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const success = await login(username, password, isAdmin ? 'admin' : 'employee');
      if (success) {
        const savedUser = JSON.parse(localStorage.getItem('user'));
        if (savedUser?.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/employee');
        }
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } catch (apiError) {
      setError(apiError.message || 'Unable to login with the backend right now.');
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotMessage('');

    try {
      const payload = {
        username: forgotForm.username.trim(),
        secret_answer: forgotForm.secret_answer.trim(),
        new_password: forgotForm.new_password.trim()
      };

      if (!payload.username || !payload.secret_answer || !payload.new_password) {
        throw new Error('Username, secret answer, and new password are required.');
      }

      await verifySecretQuestionRequest(payload);
      setForgotMessage('Password reset successfully. You can sign in with the new password.');
      setForgotForm({ username: '', secret_answer: '', new_password: '' });
    } catch (apiError) {
      setForgotError(apiError.message || 'Unable to reset password right now.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className={`p-8 ${isAdmin ? 'bg-indigo-600' : 'bg-blue-600'} text-center transition-colors duration-300`}>
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4 text-white">
            {isAdmin ? <UserCog size={32} /> : <ShieldCheck size={32} />}
          </div>
          <h1 className="text-2xl font-bold text-white">
            {isAdmin ? 'Administrator Access' : 'Manager Access'}
          </h1>
          <p className={`${isAdmin ? 'text-indigo-100' : 'text-blue-100'} text-sm mt-1`}>
            RFID Arcade Management System
          </p>
        </div>
        
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 block">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="password" 
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword((prev) => !prev);
                  setForgotError('');
                  setForgotMessage('');
                }}
                className={`${isAdmin ? 'text-indigo-600 hover:text-indigo-700' : 'text-blue-600 hover:text-blue-700'} text-sm font-semibold`}
              >
                Forgot Password?
              </button>
            </div>

            {showForgotPassword && (
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-4">
                <div className="flex items-center gap-2 text-gray-800">
                  <Key size={18} className={isAdmin ? 'text-indigo-600' : 'text-blue-600'} />
                  <h2 className="text-sm font-bold">Forgot Password</h2>
                </div>
                {forgotError && (
                  <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">
                    {forgotError}
                  </div>
                )}
                {forgotMessage && (
                  <div className="p-3 bg-green-50 text-green-700 text-sm rounded-lg border border-green-100 text-center">
                    {forgotMessage}
                  </div>
                )}
                <form onSubmit={handleForgotPassword} className="space-y-3">
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                    placeholder="Username"
                    value={forgotForm.username}
                    onChange={(e) => setForgotForm((prev) => ({ ...prev, username: e.target.value }))}
                  />
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                    placeholder="Secret answer"
                    value={forgotForm.secret_answer}
                    onChange={(e) => setForgotForm((prev) => ({ ...prev, secret_answer: e.target.value }))}
                  />
                  <input
                    type="password"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                    placeholder="New password"
                    value={forgotForm.new_password}
                    onChange={(e) => setForgotForm((prev) => ({ ...prev, new_password: e.target.value }))}
                  />
                  <button
                    type="submit"
                    className={`w-full ${isAdmin ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-blue-600 hover:bg-blue-700'} text-white py-2 rounded-lg font-bold transition-colors`}
                  >
                    Reset Password
                  </button>
                </form>
              </div>
            )}

            <button 
              type="submit" 
              className={`w-full ${isAdmin ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-blue-600 hover:bg-blue-700'} text-white py-3 rounded-lg font-bold transition-colors flex items-center justify-center space-x-2 group`}
            >
              <span>Sign In</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            
            <div className="text-center mt-4">
              <p className="text-xs text-gray-400">
                {isAdmin
                  ? 'Sign in with your backend administrator credentials.'
                  : 'Sign in with your backend credentials, or use the demo account: employee / employee123.'}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
