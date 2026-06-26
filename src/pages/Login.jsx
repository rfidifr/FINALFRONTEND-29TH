import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { User, Lock, ArrowRight, ShieldCheck, UserCog, Key, ArrowLeft, Users, UserPlus, RefreshCw, X, ShieldAlert } from 'lucide-react';

const Login = () => {
  const { user, login, generateRecoveryKey, createAdminAccount, viewAdminRecoveryKey, superAdminChangePassword, getSecretQuestion, verifySecretQuestion, verifyRecoveryKey } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // Get role from query params
  const searchParams = new URLSearchParams(location.search);
  const roleParam = searchParams.get('role');
  const isAdmin = roleParam === 'admin' || roleParam === 'superadmin';
  const isSuperAdmin = roleParam === 'superadmin';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotMethod, setForgotMethod] = useState('question'); // 'question' | 'recovery'
  const [forgotStep, setForgotStep] = useState(1); // 1: enter username, 2: answer question/enter recovery key, 3: success
  const [forgotForm, setForgotForm] = useState({ 
    username: '', 
    secret_answer: '', 
    new_password: '',
    confirm_password: '',
    recovery_key: '' 
  });
  const [secretQuestion, setSecretQuestion] = useState('');
  const [error, setError] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [hasTriedForgot, setHasTriedForgot] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // null | 'createAdmin' | 'generateRecovery' | 'viewRecovery' | 'changePassword'
  const [modalData, setModalData] = useState({});
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalSuccess, setModalSuccess] = useState('');

  // Check if user is already logged in as admin
  const isLoggedInAsAdmin = user?.role === 'admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const success = await login(username, password, isAdmin ? 'admin' : 'employee');
      if (success) {
        const savedUser = JSON.parse(localStorage.getItem('user'));
        if (savedUser?.username === 'superadmin') {
          navigate('/superadmin');
        } else if (savedUser?.role === 'admin') {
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

  const handleForgotUsernameSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    try {
      if (!forgotForm.username.trim()) {
        setForgotError('Username is required.');
        return;
      }
      
      let question = null;
      try {
        // Try to fetch actual secret question from backend
        question = await getSecretQuestion(forgotForm.username.trim());
      } catch (err) {
        console.error('Error fetching secret question:', err);
      }
      
      // If we have a question, use it, else show error
      if (question && question.trim()) {
        setSecretQuestion(question);
        setForgotStep(2);
      } else {
        setForgotError('No secret question found for this username. Please set a secret question first in your admin panel.');
      }
    } catch (err) {
      console.error('Error in forgot password:', err);
      setForgotError(err.message || 'Something went wrong. Please try again.');
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotMessage('');

    if (hasTriedForgot) {
      setForgotError('You have already tried to reset your password. Please contact support for further assistance.');
      return;
    }

    try {
      if (forgotMethod === 'question') {
        if (!forgotForm.username.trim() || !forgotForm.secret_answer.trim() || !forgotForm.new_password.trim() || !forgotForm.confirm_password.trim()) {
          throw new Error('All fields are required.');
        }
      } else {
        if (!forgotForm.username.trim() || !forgotForm.recovery_key.trim() || !forgotForm.new_password.trim() || !forgotForm.confirm_password.trim()) {
          throw new Error('All fields are required.');
        }
      }

      if (forgotForm.new_password !== forgotForm.confirm_password) {
        throw new Error('New password and confirm password do not match.');
      }

      if (forgotMethod === 'question') {
        await verifySecretQuestion(forgotForm.username.trim(), forgotForm.secret_answer.trim(), forgotForm.new_password.trim());
      } else {
        await verifyRecoveryKey(forgotForm.username.trim(), forgotForm.recovery_key.trim(), forgotForm.new_password.trim());
      }
      
      setForgotStep(3);
      setForgotMessage('Password reset successfully. You can sign in with the new password.');
    } catch (apiError) {
      setHasTriedForgot(true);
      setForgotError(apiError.message || 'Unable to reset password right now.');
    }
  };

  const handleForgotReset = () => {
    setShowForgotPassword(false);
    setForgotStep(1);
    setForgotForm({ username: '', secret_answer: '', new_password: '', recovery_key: '' });
    setForgotError('');
    setForgotMessage('');
    setSecretQuestion('');
    setHasTriedForgot(false);
  };

  const openModal = (type) => {
    setActiveModal(type);
    setModalData({});
    setModalError('');
    setModalSuccess('');
    setModalLoading(false);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalData({});
    setModalError('');
    setModalSuccess('');
    setModalLoading(false);
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');
    setModalSuccess('');
    try {
      // Validate phone number
      const phone = modalData.phoneNumber || '';
      if (!/^\d{10}$/.test(phone)) {
        throw new Error('Phone number must be exactly 10 digits and numeric only');
      }
      
      await createAdminAccount(modalData.username, modalData.password, phone);
      setModalSuccess('Admin account created successfully!');
      setModalData({});
    } catch (err) {
      setModalError(err.message || 'Failed to create admin account');
    } finally {
      setModalLoading(false);
    }
  };

  const handleGenerateRecoveryKey = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');
    setModalSuccess('');
    try {
      const keysArray = [
        modalData.key1,
        modalData.key2,
        modalData.key3,
        modalData.key4
      ].filter(Boolean);
      
      if (keysArray.length < 4) {
        throw new Error('Please fill in all 4 recovery keys');
      }
      
      await generateRecoveryKey(modalData.adminUsername, keysArray);
      setModalSuccess('Recovery keys generated successfully!');
    } catch (err) {
      setModalError(err.message || 'Failed to generate recovery keys');
    } finally {
      setModalLoading(false);
    }
  };

  const handleViewRecoveryKey = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');
    setModalSuccess('');
    try {
      const result = await viewAdminRecoveryKey(modalData.adminUsername);
      setModalData({ result });
      setModalSuccess('Recovery keys retrieved successfully!');
    } catch (err) {
      setModalError(err.message || 'Failed to retrieve recovery keys');
    } finally {
      setModalLoading(false);
    }
  };

  const handleSuperAdminChangePassword = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');
    setModalSuccess('');
    try {
      await superAdminChangePassword(modalData.oldPassword, modalData.newPassword);
      setModalSuccess('Password changed successfully!');
      setModalData({});
    } catch (err) {
      setModalError(err.message || 'Failed to change password');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 relative overflow-hidden">
      {/* Navigation Links - Top Left */}
      <div className="absolute top-4 left-4 z-50 flex flex-col gap-2">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg transition-all shadow-lg backdrop-blur-sm"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-semibold">Back</span>
        </button>
      </div>

      {/* Developer Tools Link - Discreet hyperlink */}
      <div className="absolute bottom-4 left-4 z-50">
        <button
          onClick={() => {
            if (isLoggedInAsAdmin) {
              // Already logged in, navigate to super admin dashboard
              navigate('/superadmin');
            } else {
              // Just use main login form with superadmin role
              navigate('/login?role=superadmin');
            }
          }}
          className="text-xs text-slate-400 hover:text-slate-300 transition-all backdrop-blur-sm"
        >
          Developer Tools
        </button>
      </div>



      {/* Main Login Container */}
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative">
          <div className={`p-8 ${isSuperAdmin ? 'bg-red-600' : isAdmin ? 'bg-indigo-600' : 'bg-blue-600'} text-center transition-colors duration-300`}>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4 text-white">
              {isSuperAdmin ? <ShieldAlert size={32} /> : isAdmin ? <UserCog size={32} /> : <ShieldCheck size={32} />}
            </div>
            <h1 className="text-2xl font-bold text-white">
              {isSuperAdmin ? 'Super Admin Console' : isAdmin ? 'Administrator Access' : 'Manager Access'}
            </h1>
            <p className={`${isSuperAdmin ? 'text-red-100' : isAdmin ? 'text-indigo-100' : 'text-blue-100'} text-sm mt-1`}>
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

              {/* Forgot Password - Only for Admin */}
              {isAdmin && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      handleForgotReset();
                      setShowForgotPassword(true);
                    }}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              {showForgotPassword && (
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-4">
                  <div className="flex items-center justify-between text-gray-800">
                    <div className="flex items-center gap-2">
                      <Key size={18} className="text-indigo-600" />
                      <h2 className="text-sm font-bold">Forgot Password</h2>
                    </div>
                    <button
                      type="button"
                      onClick={handleForgotReset}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      Cancel
                    </button>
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

                  {/* Step 1: Enter Username and Choose Method */}
                  {forgotStep === 1 && (
                    <div className="space-y-3">
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="text"
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                          placeholder="Enter your admin username"
                          value={forgotForm.username}
                          onChange={(e) => setForgotForm((prev) => ({ ...prev, username: e.target.value }))}
                          autoFocus
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setForgotMethod('question');
                            handleForgotUsernameSubmit({ preventDefault: () => {} });
                          }}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-bold transition-colors shadow-md"
                        >
                          Secret Question
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotMethod('recovery');
                            setForgotStep(2);
                          }}
                          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-bold transition-colors shadow-md"
                        >
                          Recovery Key
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Answer Secret Question or Enter Recovery Key */}
                  {forgotStep === 2 && (
                    <div className="space-y-4">
                      {forgotMethod === 'question' && (
                        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-4">
                          <p className="text-xs text-indigo-700 font-semibold uppercase mb-2 flex items-center gap-2">
                            <Key size={14} />
                            Secret Question
                          </p>
                          <p className="text-sm text-indigo-900 font-medium">{secretQuestion}</p>
                        </div>
                      )}
                      {forgotMethod === 'question' && (
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="text"
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                            placeholder="Your answer"
                            value={forgotForm.secret_answer}
                            onChange={(e) => setForgotForm((prev) => ({ ...prev, secret_answer: e.target.value }))}
                            autoFocus
                          />
                        </div>
                      )}
                      {forgotMethod === 'recovery' && (
                        <div className="relative">
                          <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="text"
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
                            placeholder="Enter recovery key"
                            value={forgotForm.recovery_key}
                            onChange={(e) => setForgotForm((prev) => ({ ...prev, recovery_key: e.target.value }))}
                            autoFocus
                          />
                        </div>
                      )}
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="password"
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                          placeholder="New password"
                          value={forgotForm.new_password}
                          onChange={(e) => setForgotForm((prev) => ({ ...prev, new_password: e.target.value }))}
                        />
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="password"
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                          placeholder="Confirm new password"
                          value={forgotForm.confirm_password}
                          onChange={(e) => setForgotForm((prev) => ({ ...prev, confirm_password: e.target.value }))}
                        />
                      </div>
                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setForgotStep(1)}
                          className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-bold transition-colors shadow-sm"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={handleForgotPasswordSubmit}
                          className={`flex-1 ${forgotMethod === 'question' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-purple-600 hover:bg-purple-700'} text-white py-3 rounded-lg font-bold transition-colors shadow-md`}
                        >
                          Reset Password
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Success */}
                  {forgotStep === 3 && (
                    <div className="space-y-3 text-center">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-green-700 font-medium">Password reset successful!</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleForgotReset}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-bold transition-colors"
                      >
                        Back to Login
                      </button>
                    </div>
                  )}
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

      {/* Super Admin Modals */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-xl font-bold text-gray-900">
                {activeModal === 'createAdmin' && 'Create Admin Account'}
                {activeModal === 'generateRecovery' && 'Generate Recovery Keys'}
                {activeModal === 'viewRecovery' && 'View Admin Recovery Keys'}
                {activeModal === 'changePassword' && 'Change Super Admin Password'}
              </h3>
              <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            <div className="p-8 space-y-4 overflow-y-auto max-h-[80vh]">
              {modalError && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">
                  {modalError}
                </div>
              )}
              {modalSuccess && (
                <div className="p-3 bg-green-50 text-green-700 text-sm rounded-lg border border-green-100 text-center">
                  {modalSuccess}
                </div>
              )}

              {/* Create Admin Modal */}
              {activeModal === 'createAdmin' && (
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                    <input
                      type="text"
                      required
                      value={modalData.username || ''}
                      onChange={(e) => setModalData({ ...modalData, username: e.target.value })}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="Username"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={modalData.password || ''}
                      onChange={(e) => setModalData({ ...modalData, password: e.target.value })}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="Password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={modalData.phoneNumber || ''}
                      onChange={(e) => setModalData({ ...modalData, phoneNumber: e.target.value })}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="10 digit phone number"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white py-3 rounded-xl font-bold transition-all"
                  >
                    {modalLoading ? 'Creating...' : 'Create Admin'}
                  </button>
                </form>
              )}

              {/* Generate Recovery Key Modal */}
              {activeModal === 'generateRecovery' && (
                <form onSubmit={handleGenerateRecoveryKey} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Admin Username</label>
                    <input
                      type="text"
                      required
                      value={modalData.adminUsername || ''}
                      onChange={(e) => setModalData({ ...modalData, adminUsername: e.target.value })}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                      placeholder="Admin username"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Key 1</label>
                      <input
                        type="text"
                        required
                        value={modalData.key1 || ''}
                        onChange={(e) => setModalData({ ...modalData, key1: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        placeholder="Key 1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Key 2</label>
                      <input
                        type="text"
                        required
                        value={modalData.key2 || ''}
                        onChange={(e) => setModalData({ ...modalData, key2: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        placeholder="Key 2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Key 3</label>
                      <input
                        type="text"
                        required
                        value={modalData.key3 || ''}
                        onChange={(e) => setModalData({ ...modalData, key3: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        placeholder="Key 3"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Key 4</label>
                      <input
                        type="text"
                        required
                        value={modalData.key4 || ''}
                        onChange={(e) => setModalData({ ...modalData, key4: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        placeholder="Key 4"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white py-3 rounded-xl font-bold transition-all"
                  >
                    {modalLoading ? 'Generating...' : 'Generate Keys'}
                  </button>
                </form>
              )}

              {/* View Recovery Key Modal */}
              {activeModal === 'viewRecovery' && (
                <div className="space-y-4">
                  <form onSubmit={handleViewRecoveryKey} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Admin Username</label>
                      <input
                        type="text"
                        required
                        value={modalData.adminUsername || ''}
                        onChange={(e) => setModalData({ ...modalData, adminUsername: e.target.value })}
                        className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Admin username"
                      />
                    </div>
                    {!modalData.result && (
                      <button
                        type="submit"
                        disabled={modalLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-3 rounded-xl font-bold transition-all"
                      >
                        {modalLoading ? 'Fetching...' : 'View Keys'}
                      </button>
                    )}
                  </form>
                  {modalData.result && (
                    <div className="mt-4">
                      <p className="text-sm font-semibold mb-2">Recovery Keys:</p>
                      <ul className="space-y-2">
                        {Array.isArray(modalData.result.recovery_keys) && modalData.result.recovery_keys.map((key, idx) => (
                          <li key={idx} className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm font-mono">
                            {key}
                          </li>
                        ))}
                        {!Array.isArray(modalData.result.recovery_keys) && (
                          <pre className="p-3 bg-gray-50 rounded-lg text-sm">
                            {JSON.stringify(modalData.result, null, 2)}
                          </pre>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              )}



              {/* Change Password Modal */}
              {activeModal === 'changePassword' && (
                <form onSubmit={handleSuperAdminChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Old Password</label>
                    <input
                      type="password"
                      required
                      value={modalData.oldPassword || ''}
                      onChange={(e) => setModalData({ ...modalData, oldPassword: e.target.value })}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="Old password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      value={modalData.newPassword || ''}
                      onChange={(e) => setModalData({ ...modalData, newPassword: e.target.value })}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="New password"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white py-3 rounded-xl font-bold transition-all"
                  >
                    {modalLoading ? 'Changing...' : 'Change Password'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
