import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldAlert, UserPlus, Key, Users, RefreshCw, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SuperAdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, generateRecoveryKey, createAdminAccount, viewAdminRecoveryKey, superAdminChangePassword } = useApp();
  
  const [activeModal, setActiveModal] = useState(null);
  const [modalData, setModalData] = useState({});
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalSuccess, setModalSuccess] = useState('');

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');
    setModalSuccess('');
    try {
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
    <div className="min-h-screen bg-slate-900 text-white p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/')}
            className="bg-slate-800 hover:bg-slate-700 p-3 rounded-lg transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-3xl font-bold flex items-center space-x-3">
              <ShieldAlert className="text-red-500" size={36} />
              <span>Super Admin Console</span>
            </h1>
            <p className="text-slate-400 mt-2">
              Welcome back, {user?.username}
            </p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl">
        {/* Create Admin Card */}
        <button 
          onClick={() => {
            setActiveModal('createAdmin');
            setModalData({});
            setModalError('');
            setModalSuccess('');
          }}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-indigo-500 rounded-2xl p-8 transition-all duration-300 text-left shadow-xl hover:shadow-2xl"
        >
          <div className="p-4 bg-indigo-500/10 rounded-xl mb-6 inline-block">
            <UserPlus size={32} className="text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold mb-3">Create Admin Account</h2>
          <p className="text-slate-400 text-sm">Register new admin accounts with full system access</p>
        </button>

        {/* Generate Recovery Keys Card */}
        <button 
          onClick={() => {
            setActiveModal('generateRecovery');
            setModalData({});
            setModalError('');
            setModalSuccess('');
          }}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-purple-500 rounded-2xl p-8 transition-all duration-300 text-left shadow-xl hover:shadow-2xl"
        >
          <div className="p-4 bg-purple-500/10 rounded-xl mb-6 inline-block">
            <Key size={32} className="text-purple-400" />
          </div>
          <h2 className="text-xl font-bold mb-3">Generate Recovery Keys</h2>
          <p className="text-slate-400 text-sm">Set up 4 recovery keys for locked-out admin accounts</p>
        </button>

        {/* View Recovery Keys Card */}
        <button 
          onClick={() => {
            setActiveModal('viewRecovery');
            setModalData({});
            setModalError('');
            setModalSuccess('');
          }}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-blue-500 rounded-2xl p-8 transition-all duration-300 text-left shadow-xl hover:shadow-2xl"
        >
          <div className="p-4 bg-blue-500/10 rounded-xl mb-6 inline-block">
            <Users size={32} className="text-blue-400" />
          </div>
          <h2 className="text-xl font-bold mb-3">View Recovery Keys</h2>
          <p className="text-slate-400 text-sm">Retrieve active recovery keys for any admin account</p>
        </button>

        {/* Change Password Card */}
        <button 
          onClick={() => {
            setActiveModal('changePassword');
            setModalData({});
            setModalError('');
            setModalSuccess('');
          }}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500 rounded-2xl p-8 transition-all duration-300 text-left shadow-xl hover:shadow-2xl"
        >
          <div className="p-4 bg-emerald-500/10 rounded-xl mb-6 inline-block">
            <RefreshCw size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold mb-3">Change Password</h2>
          <p className="text-slate-400 text-sm">Update your super admin account password</p>
        </button>
      </div>

      {/* Modals */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-700">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
              <h3 className="text-xl font-bold text-white">
                {activeModal === 'createAdmin' && 'Create Admin Account'}
                {activeModal === 'generateRecovery' && 'Generate Recovery Keys'}
                {activeModal === 'viewRecovery' && 'View Admin Recovery Keys'}
                {activeModal === 'changePassword' && 'Change Super Admin Password'}
              </h3>
              <button 
                onClick={() => setActiveModal(null)} 
                className="text-slate-400 hover:text-white transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-8 space-y-4">
              {modalError && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-lg text-center">
                  {modalError}
                </div>
              )}
              {modalSuccess && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm rounded-lg text-center">
                  {modalSuccess}
                </div>
              )}

              {/* Create Admin Modal */}
              {activeModal === 'createAdmin' && (
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
                    <input
                      type="text"
                      required
                      value={modalData.username || ''}
                      onChange={(e) => setModalData({ ...modalData, username: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white"
                      placeholder="Username"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                    <input
                      type="password"
                      required
                      value={modalData.password || ''}
                      onChange={(e) => setModalData({ ...modalData, password: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white"
                      placeholder="Password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={modalData.phoneNumber || ''}
                      onChange={(e) => setModalData({ ...modalData, phoneNumber: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white"
                      placeholder="10 digit phone number"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white py-3 rounded-lg font-bold transition-all"
                  >
                    {modalLoading ? 'Creating...' : 'Create Admin'}
                  </button>
                </form>
              )}

              {/* Generate Recovery Key Modal */}
              {activeModal === 'generateRecovery' && (
                <form onSubmit={handleGenerateRecoveryKey} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Admin Username</label>
                    <input
                      type="text"
                      required
                      value={modalData.adminUsername || ''}
                      onChange={(e) => setModalData({ ...modalData, adminUsername: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-white"
                      placeholder="Admin username"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-2">Key 1</label>
                      <input
                        type="text"
                        required
                        value={modalData.key1 || ''}
                        onChange={(e) => setModalData({ ...modalData, key1: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-white"
                        placeholder="Key 1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-2">Key 2</label>
                      <input
                        type="text"
                        required
                        value={modalData.key2 || ''}
                        onChange={(e) => setModalData({ ...modalData, key2: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-white"
                        placeholder="Key 2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-2">Key 3</label>
                      <input
                        type="text"
                        required
                        value={modalData.key3 || ''}
                        onChange={(e) => setModalData({ ...modalData, key3: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-white"
                        placeholder="Key 3"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-2">Key 4</label>
                      <input
                        type="text"
                        required
                        value={modalData.key4 || ''}
                        onChange={(e) => setModalData({ ...modalData, key4: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-white"
                        placeholder="Key 4"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white py-3 rounded-lg font-bold transition-all"
                  >
                    {modalLoading ? 'Generating...' : 'Generate Keys'}
                  </button>
                </form>
              )}

              {/* View Recovery Key Modal */}
              {activeModal === 'viewRecovery' && (
                <div className="space-y-4">
                  {!modalData.result ? (
                    <form onSubmit={handleViewRecoveryKey} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Admin Username</label>
                        <input
                          type="text"
                          required
                          value={modalData.adminUsername || ''}
                          onChange={(e) => setModalData({ ...modalData, adminUsername: e.target.value })}
                          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-white"
                          placeholder="Admin username"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={modalLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-3 rounded-lg font-bold transition-all"
                      >
                        {modalLoading ? 'Fetching...' : 'View Keys'}
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-slate-300 mb-2">Recovery Keys:</p>
                      <ul className="space-y-2">
                        {Array.isArray(modalData.result.recovery_keys) ? (
                          modalData.result.recovery_keys.map((key, idx) => (
                            <li key={idx} className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg text-sm font-mono text-blue-300">
                              {key}
                            </li>
                          ))
                        ) : (
                          <pre className="p-3 bg-slate-900 rounded-lg text-sm text-slate-300">
                            {JSON.stringify(modalData.result, null, 2)}
                          </pre>
                        )}
                      </ul>
                      <button
                        type="button"
                        onClick={() => {
                          setModalData({});
                          setModalSuccess('');
                        }}
                        className="w-full bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg font-semibold transition-all"
                      >
                        Check Another Admin
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Change Password Modal */}
              {activeModal === 'changePassword' && (
                <form onSubmit={handleSuperAdminChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Old Password</label>
                    <input
                      type="password"
                      required
                      value={modalData.oldPassword || ''}
                      onChange={(e) => setModalData({ ...modalData, oldPassword: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-white"
                      placeholder="Old password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">New Password</label>
                    <input
                      type="password"
                      required
                      value={modalData.newPassword || ''}
                      onChange={(e) => setModalData({ ...modalData, newPassword: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-white"
                      placeholder="New password"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white py-3 rounded-lg font-bold transition-all"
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

export default SuperAdminDashboard;
