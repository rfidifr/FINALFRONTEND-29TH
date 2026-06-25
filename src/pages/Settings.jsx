import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Save, AlertTriangle, Plus, Trash2, Database, UserPlus, Search, UserCheck, Key, Layers } from 'lucide-react';
import {
  createArcadeRequest,
  createManagerRequest,
  deleteManagerRequest,
  getManagerDetailsRequest,
  setDiscountRequest,
  setSecretQuestionRequest,
  updateAdminPasswordRequest,
  updateAdminUsernameRequest,
  updateArcadeRequest,
  updateManagerRequest,
  verifySecretQuestionRequest,
  viewDiscountRequest,
  viewArcadesRequest
} from '../lib/api';
import { getDemoAdminData, saveDemoAdminData } from '../lib/demoAdmin';

const Settings = () => {
  const { user, getExportData, updateDemoSession } = useApp();

  const [arcadeCreateForm, setArcadeCreateForm] = useState({ name: '', location: '' });
  const [managerCreateForm, setManagerCreateForm] = useState({ username: '', password: '', arcade_id: '', phone_number: '' });
  const [managerDetailsForm, setManagerDetailsForm] = useState({ username: '', id: '' });
  const [passwordForm, setPasswordForm] = useState({ old_password: '', new_password: '' });
  const [usernameForm, setUsernameForm] = useState({ username: '', new_username: '' });
  const [arcadeUpdateForm, setArcadeUpdateForm] = useState({ arcade_id: '', name: '', location: '' });
  const [managerDeleteForm, setManagerDeleteForm] = useState({ username: '' });
  const [managerUpdateForm, setManagerUpdateForm] = useState({ manager_id: '', username: '', phone_number: '' });
  const [discountForm, setDiscountForm] = useState({ arcade_id: '', discount_percentage: '' });
  const [discountViewForm, setDiscountViewForm] = useState({ arcade_id: '' });
  const [secretQuestionForm, setSecretQuestionForm] = useState({ secret_question: '', secret_answer: '' });
  const [secretRecoveryForm, setSecretRecoveryForm] = useState({ username: '', secret_answer: '', new_password: '' });
  const [adminApiError, setAdminApiError] = useState('');
  const [adminApiResult, setAdminApiResult] = useState(null);
  const [actionErrors, setActionErrors] = useState({});
  const [arcadeDirectory, setArcadeDirectory] = useState([]);
  const [selectedArcadeId, setSelectedArcadeId] = useState('');

  // The settings page is visible in navigation, but only admin users can edit it.
  // Non-admin users see an explanatory access-restricted state instead.
  if (user?.role !== 'admin') {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 rounded-full bg-red-50 p-6">
          <AlertTriangle size={48} className="text-red-500" />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-gray-800">Access Restricted</h2>
        <p className="max-w-md text-gray-500">
          Only the Super Administrator can modify system configuration and bonus rules.
          Please contact the administrator if you need changes.
        </p>
      </div>
    );
  }

  const isDemoAdmin = Boolean(user?.isDemo);
  const trimValue = (value) => String(value || '').trim();
  const normalizeKey = (value) => trimValue(value).toLowerCase();
  const sanitizeIdPart = (value) =>
    trimValue(value)
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'ITEM';

  const alertSuccess = (message) => {
    window.alert(message);
  };

  const normalizeArcadeRecord = (arcade, index = 0) => ({
    arcade_id: String(arcade?.arcade_id || arcade?.id || arcade?.arcadeId || `ARCADE-${index + 1}`),
    name: arcade?.name || arcade?.arcade_name || arcade?.arcade || `Arcade ${index + 1}`,
    location: arcade?.location || arcade?.arcade_location || arcade?.address || 'Not provided',
    ...arcade
  });

  const extractArcades = (payload) => {
    const candidates = Array.isArray(payload)
      ? payload
      : payload?.arcades || payload?.data || payload?.items || payload?.results || [];

    if (!Array.isArray(candidates)) {
      return [];
    }

    return candidates.map(normalizeArcadeRecord);
  };

  const selectedArcade = arcadeDirectory.find((arcade) => arcade.arcade_id === selectedArcadeId) || null;

  const syncArcadeDirectory = (updater) => {
    setArcadeDirectory((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (!selectedArcadeId && next[0]?.arcade_id) {
        setSelectedArcadeId(next[0].arcade_id);
      }
      return next;
    });
  };

  const createDemoArcadeAction = async () => {
    const name = trimValue(arcadeCreateForm.name);
    const location = trimValue(arcadeCreateForm.location);

    if (!name || !location) {
      throw new Error('Arcade name and location are required');
    }

    const data = getDemoAdminData();
    const existingIds = new Set(data.arcades.map((arcade) => arcade.arcade_id));
    const baseId = `ARC_${sanitizeIdPart(name)}`;
    let arcadeId = baseId;
    let counter = 2;

    while (existingIds.has(arcadeId)) {
      arcadeId = `${baseId}_${counter}`;
      counter += 1;
    }

    const arcade = {
      arcade_id: arcadeId,
      name,
      location
    };

    saveDemoAdminData({
      ...data,
      arcades: [arcade, ...data.arcades]
    });

    return {
      message: 'Arcade created successfully',
      arcade,
      arcades: [arcade, ...data.arcades]
    };
  };

  const viewDemoArcadesAction = async () => {
    const data = getDemoAdminData();
    return {
      message: 'Arcades loaded successfully',
      count: data.arcades.length,
      arcades: data.arcades.map(normalizeArcadeRecord)
    };
  };

  const updateDemoArcadeAction = async () => {
    const arcadeId = trimValue(arcadeUpdateForm.arcade_id);
    const name = trimValue(arcadeUpdateForm.name);
    const location = trimValue(arcadeUpdateForm.location);

    if (!arcadeId) {
      throw new Error('Arcade ID is required');
    }

    if (!name && !location) {
      throw new Error('Enter a new arcade name or location');
    }

    const data = getDemoAdminData();
    const arcadeIndex = data.arcades.findIndex((arcade) => arcade.arcade_id === arcadeId);

    if (arcadeIndex === -1) {
      throw new Error('Arcade not found');
    }

    const updatedArcade = {
      ...data.arcades[arcadeIndex],
      ...(name ? { name } : {}),
      ...(location ? { location } : {})
    };

    const nextArcades = [...data.arcades];
    nextArcades[arcadeIndex] = updatedArcade;

    saveDemoAdminData({
      ...data,
      arcades: nextArcades
    });

    return {
      message: 'Arcade updated successfully',
      arcade: updatedArcade,
      arcades: nextArcades
    };
  };

  const createDemoManagerAction = async () => {
    const username = trimValue(managerCreateForm.username);
    const password = trimValue(managerCreateForm.password);
    const arcadeId = trimValue(managerCreateForm.arcade_id);
    const phoneNumber = trimValue(managerCreateForm.phone_number);

    if (!username || !password || !arcadeId || !phoneNumber) {
      throw new Error('Username, password, arcade ID, and phone number are required');
    }

    const data = getDemoAdminData();
    const usernameTaken = [
      data.admin.username,
      data.employee.username,
      ...data.managers.map((manager) => manager.username)
    ].some((entry) => normalizeKey(entry) === normalizeKey(username));

    if (usernameTaken) {
      throw new Error('Username already exists');
    }

    const manager = {
      manager_id: String(Date.now()).slice(-6),
      username,
      password,
      arcade_id: arcadeId,
      phone_number: phoneNumber
    };

    saveDemoAdminData({
      ...data,
      managers: [manager, ...data.managers]
    });

    return {
      message: 'Manager created successfully',
      manager
    };
  };

  const getDemoManagerDetailsAction = async () => {
    const username = trimValue(managerDetailsForm.username);
    const managerId = trimValue(managerDetailsForm.id);

    if (!username && !managerId) {
      throw new Error('Enter a username or manager ID');
    }

    const data = getDemoAdminData();
    const manager = data.managers.find((entry) => {
      const usernameMatches = username ? normalizeKey(entry.username) === normalizeKey(username) : true;
      const idMatches = managerId ? String(entry.manager_id) === managerId : true;
      return usernameMatches && idMatches;
    });

    if (!manager) {
      throw new Error('Manager not found');
    }

    return {
      message: 'Manager details fetched successfully',
      manager
    };
  };

  const updateDemoUsernameAction = async () => {
    const currentUsername = trimValue(usernameForm.username);
    const newUsername = trimValue(usernameForm.new_username);

    if (!currentUsername || !newUsername) {
      throw new Error('Current username and new username are required');
    }

    const data = getDemoAdminData();
    const takenByOtherAccount = [
      data.admin.username,
      data.employee.username,
      ...data.managers.map((manager) => manager.username)
    ].some(
      (entry) =>
        normalizeKey(entry) === normalizeKey(newUsername) &&
        normalizeKey(entry) !== normalizeKey(currentUsername)
    );

    if (takenByOtherAccount) {
      throw new Error('New username already exists');
    }

    let updatedRecord = null;
    let nextData = { ...data };

    if (normalizeKey(data.admin.username) === normalizeKey(currentUsername)) {
      updatedRecord = {
        ...data.admin,
        username: newUsername
      };
      nextData = {
        ...nextData,
        admin: updatedRecord
      };
      if (normalizeKey(user?.username) === normalizeKey(currentUsername)) {
        updateDemoSession({ username: newUsername });
      }
    } else if (normalizeKey(data.employee.username) === normalizeKey(currentUsername)) {
      updatedRecord = {
        ...data.employee,
        username: newUsername
      };
      nextData = {
        ...nextData,
        employee: updatedRecord
      };
    } else {
      const managerIndex = data.managers.findIndex(
        (manager) => normalizeKey(manager.username) === normalizeKey(currentUsername)
      );

      if (managerIndex === -1) {
        throw new Error('Username not found');
      }

      updatedRecord = {
        ...data.managers[managerIndex],
        username: newUsername
      };

      const nextManagers = [...data.managers];
      nextManagers[managerIndex] = updatedRecord;
      nextData = {
        ...nextData,
        managers: nextManagers
      };
    }

    saveDemoAdminData(nextData);

    return {
      message: 'Username updated successfully',
      account: updatedRecord
    };
  };

  const updateDemoPasswordAction = async () => {
    const oldPassword = trimValue(passwordForm.old_password);
    const newPassword = trimValue(passwordForm.new_password);

    if (!oldPassword || !newPassword) {
      throw new Error('Old password and new password are required');
    }

    const data = getDemoAdminData();
    if (data.admin.password !== oldPassword) {
      throw new Error('Old password is incorrect');
    }

    const updatedRecord = {
      ...data.admin,
      password: newPassword
    };

    saveDemoAdminData({
      ...data,
      admin: updatedRecord
    });

    return {
      message: 'Password updated successfully',
      account: {
        ...updatedRecord,
        password: '********'
      }
    };
  };

  const buildPasswordUpdatePayload = () => {
    const oldPassword = trimValue(passwordForm.old_password);
    const newPassword = trimValue(passwordForm.new_password);

    if (!oldPassword || !newPassword) {
      throw new Error('Old password and new password are required');
    }

    return {
      old_password: oldPassword,
      new_password: newPassword
    };
  };

  const buildManagerUpdatePayload = () => {
    const managerId = trimValue(managerUpdateForm.manager_id);
    const username = trimValue(managerUpdateForm.username);
    const phoneNumber = trimValue(managerUpdateForm.phone_number);

    if (!managerId) {
      throw new Error('Manager ID is required');
    }

    if (!username && !phoneNumber) {
      throw new Error('Enter username or phone number');
    }

    return {
      manager_id: managerId,
      username: username || undefined,
      phone_number: phoneNumber || undefined
    };
  };

  const buildDiscountPayload = () => {
    const arcadeId = trimValue(discountForm.arcade_id);
    const discountPercentage = trimValue(discountForm.discount_percentage);

    if (!arcadeId || discountPercentage === '') {
      throw new Error('Arcade ID and discount percentage are required');
    }

    return {
      arcade_id: arcadeId,
      discount_percentage: discountPercentage
    };
  };

  const buildSecretQuestionPayload = () => {
    const secretQuestion = trimValue(secretQuestionForm.secret_question);
    const secretAnswer = trimValue(secretQuestionForm.secret_answer);

    if (!secretQuestion || !secretAnswer) {
      throw new Error('Secret question and secret answer are required');
    }

    return {
      secret_question: secretQuestion,
      secret_answer: secretAnswer
    };
  };

  const buildSecretRecoveryPayload = () => {
    const username = trimValue(secretRecoveryForm.username);
    const secretAnswer = trimValue(secretRecoveryForm.secret_answer);
    const newPassword = trimValue(secretRecoveryForm.new_password);

    if (!username || !secretAnswer || !newPassword) {
      throw new Error('Username, secret answer, and new password are required');
    }

    return {
      username,
      secret_answer: secretAnswer,
      new_password: newPassword
    };
  };

  const deleteDemoManagerAction = async () => {
    const username = trimValue(managerDeleteForm.username);

    if (!username) {
      throw new Error('Username is required');
    }

    const data = getDemoAdminData();
    const nextManagers = data.managers.filter((manager) => normalizeKey(manager.username) !== normalizeKey(username));

    if (nextManagers.length === data.managers.length) {
      throw new Error('Manager not found');
    }

    saveDemoAdminData({
      ...data,
      managers: nextManagers
    });

    return {
      message: 'Manager deleted successfully',
      username
    };
  };

  const updateDemoManagerAction = async () => {
    const payload = buildManagerUpdatePayload();
    const data = getDemoAdminData();
    const managerIndex = data.managers.findIndex((manager) => String(manager.manager_id) === String(payload.manager_id));

    if (managerIndex === -1) {
      throw new Error('Manager not found');
    }

    const updatedManager = {
      ...data.managers[managerIndex],
      ...(payload.username ? { username: payload.username } : {}),
      ...(payload.phone_number ? { phone_number: payload.phone_number } : {})
    };

    const nextManagers = [...data.managers];
    nextManagers[managerIndex] = updatedManager;

    saveDemoAdminData({
      ...data,
      managers: nextManagers
    });

    return {
      message: 'Manager updated successfully',
      manager: updatedManager
    };
  };

  const setDemoDiscountAction = async () => ({
    message: 'Discount set successfully',
    ...buildDiscountPayload()
  });

  const viewDemoDiscountAction = async () => {
    const arcadeId = trimValue(discountViewForm.arcade_id);

    if (!arcadeId) {
      throw new Error('Arcade ID is required');
    }

    return {
      arcade_id: arcadeId,
      discount_percentage: 0
    };
  };

  const setDemoSecretQuestionAction = async () => ({
    message: 'Secret question set successfully',
    secret_question: buildSecretQuestionPayload().secret_question
  });

  const verifyDemoSecretQuestionAction = async () => ({
    message: 'Password recovery request accepted',
    username: buildSecretRecoveryPayload().username
  });

  const token = user?.token;
  const runAdminAction = async ({ request, demoRequest, fallbackMessage, successMessage, resetForm, errorKey, onSuccess }) => {
    try {
      if (errorKey) {
        setActionErrors((prev) => ({ ...prev, [errorKey]: '' }));
      } else {
        setAdminApiError('');
      }
      if (!isDemoAdmin && !token) {
        throw new Error('Your login session expired or is invalid. Please log out and sign in again.');
      }
      const action = isDemoAdmin && demoRequest ? demoRequest : request;
      const result = await action();
      setAdminApiResult(result);
      onSuccess?.(result);
      if (typeof resetForm === 'function') {
        resetForm();
      }
      if (successMessage) {
        alertSuccess(successMessage);
      }
    } catch (error) {
      setAdminApiResult(null);
      if (errorKey) {
        setActionErrors((prev) => ({ ...prev, [errorKey]: error.message || fallbackMessage }));
      } else {
        setAdminApiError(error.message || fallbackMessage);
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-8 text-white shadow-xl">
        <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-100">
          Admin Control Center
        </span>
        <h2 className="mt-4 text-3xl font-black tracking-tight">Separated admin tools</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
          Admin credentials, arcade setup, and manager maintenance are split into their own sections so each action is easier to find and safer to use.
        </p>
      </div>

      {/* Utility actions for exporting data. */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center text-lg font-bold text-gray-800">
          <span className="mr-3 h-6 w-1 rounded-full bg-purple-500"></span>
          Data Management
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => {
              const data = getExportData();
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `rfid_export_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
            className="flex w-full items-center justify-center rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-100"
          >
            <Database size={18} className="mr-2" /> Export Data (JSON)
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-10">
        <div className="border-b border-slate-100 pb-4">
           <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mb-2">
             <UserCheck size={12} className="mr-1" /> ADMIN PANEL TOOLS
           </span>
          <h3 className="text-xl font-bold text-slate-900">Backend Admin Actions</h3>
          <p className="mt-1 text-sm text-slate-500">Each group has a single responsibility: admin account security, arcade records, or manager accounts.</p>
        </div>

        {adminApiError && <p className="text-sm text-red-500 font-medium p-3 bg-red-50 rounded-lg border border-red-100">{adminApiError}</p>}

        <div className="rounded-3xl border border-rose-100 bg-gradient-to-br from-rose-50 to-white p-6">
          <div className="mb-5">
            <h4 className="text-lg font-bold text-slate-900">Admin Credentials</h4>
            <p className="text-sm text-slate-500">Admin-only account changes stay separate from manager maintenance.</p>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="bg-white rounded-2xl border border-rose-100 p-6 shadow-sm space-y-6 flex flex-col lg:col-span-1">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-rose-50 rounded-xl text-rose-600">
                  <Key size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Admin Password Reset</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Changes the logged-in admin password using old_password and new_password.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Current Admin Password</label>
                  <input type="password" value={passwordForm.old_password} onChange={(e) => setPasswordForm((prev) => ({ ...prev, old_password: e.target.value }))} className="w-full rounded-xl border border-rose-100 bg-white p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-rose-500/20" placeholder="old_password" />
                  <p className="text-[9px] text-slate-400 mt-1">Required query value</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">New Admin Password</label>
                  <input type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm((prev) => ({ ...prev, new_password: e.target.value }))} className="w-full rounded-xl border border-rose-100 bg-white p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-rose-500/20" placeholder="new_password" />
                  <p className="text-[9px] text-slate-400 mt-1">Required query value</p>
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => updateAdminPasswordRequest(token, buildPasswordUpdatePayload()),
                  demoRequest: updateDemoPasswordAction,
                  fallbackMessage: 'Unable to update admin password',
                  successMessage: 'Admin password updated successfully',
                  resetForm: () => setPasswordForm({ old_password: '', new_password: '' }),
                  errorKey: 'passwordUpdate'
                })}
                className="w-full rounded-xl bg-rose-500 py-3 text-white font-bold text-sm shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-all active:scale-[0.98]"
              >
                Reset Admin Password
              </button>
              {actionErrors.passwordUpdate && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.passwordUpdate}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Arcade Controls Section */}
        <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-6 space-y-4">
          <h4 className="text-lg font-bold text-slate-800">Arcade Controls</h4>
          <p className="text-sm text-slate-500">Create, review, and update arcade records from one place.</p>
          
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Create Arcade Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                  <Plus size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Create Arcade</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Add a new arcade with the basic name and location fields from the backend docs.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Arcade Name</label>
                  <input type="text" value={arcadeCreateForm.name} onChange={(e) => setArcadeCreateForm((prev) => ({ ...prev, name: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="Enter arcade name" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Location</label>
                  <input type="text" value={arcadeCreateForm.location} onChange={(e) => setArcadeCreateForm((prev) => ({ ...prev, location: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="Enter arcade location" />
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => createArcadeRequest(token, arcadeCreateForm),
                  demoRequest: createDemoArcadeAction,
                  fallbackMessage: 'Unable to create arcade',
                  successMessage: 'Arcade created successfully',
                  resetForm: () => setArcadeCreateForm({ name: '', location: '' }),
                  errorKey: 'arcadeCreate',
                  onSuccess: (result) => {
                    const nextArcades = extractArcades(result);
                    if (nextArcades.length > 0) {
                      syncArcadeDirectory(nextArcades);
                      setSelectedArcadeId(nextArcades[0].arcade_id);
                    } else if (result?.arcade) {
                      const createdArcade = normalizeArcadeRecord(result.arcade);
                      syncArcadeDirectory((prev) => [createdArcade, ...prev.filter((item) => item.arcade_id !== createdArcade.arcade_id)]);
                      setSelectedArcadeId(createdArcade.arcade_id);
                    }
                  }
                })}
                className="w-full rounded-xl bg-indigo-600 py-3 text-white font-bold text-sm shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-[0.98]"
              >
                Create Arcade
              </button>
              {actionErrors.arcadeCreate && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.arcadeCreate}
                </p>
              )}
            </div>

            {/* View Arcades Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-slate-100 rounded-xl text-slate-600">
                  <Database size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">View Arcades</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Load the full arcade list for the current admin from the backend.</p>
                </div>
              </div>
              <div className="flex-grow flex items-center justify-center p-4">
                {arcadeDirectory.length === 0 ? (
                  <p className="text-center text-xs text-slate-400">No filters are required for this doc endpoint. Use it whenever you need a quick synced arcade list.</p>
                ) : (
                  <div className="w-full space-y-3">
                    <div className="max-h-40 space-y-2 overflow-auto pr-1">
                      {arcadeDirectory.map((arcade) => (
                        <button
                          key={arcade.arcade_id}
                          type="button"
                          onClick={() => {
                            setSelectedArcadeId(arcade.arcade_id);
                            setArcadeUpdateForm((prev) => ({ ...prev, arcade_id: arcade.arcade_id }));
                          }}
                          className={`w-full rounded-xl border px-3 py-2 text-left text-sm font-medium transition-colors ${
                            selectedArcadeId === arcade.arcade_id
                              ? 'border-slate-800 bg-slate-800 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {arcade.name}
                        </button>
                      ))}
                    </div>
                    {selectedArcade && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs text-slate-600">
                        <p><span className="font-bold text-slate-800">Arcade ID:</span> {selectedArcade.arcade_id}</p>
                        <p><span className="font-bold text-slate-800">Name:</span> {selectedArcade.name}</p>
                        <p><span className="font-bold text-slate-800">Location:</span> {selectedArcade.location}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => viewArcadesRequest(token),
                  demoRequest: viewDemoArcadesAction,
                  fallbackMessage: 'Unable to fetch arcades',
                  successMessage: 'Arcades loaded successfully',
                  errorKey: 'arcadeView',
                  onSuccess: (result) => {
                    const nextArcades = extractArcades(result);
                    syncArcadeDirectory(nextArcades);
                    setSelectedArcadeId((current) => {
                      if (nextArcades.some((arcade) => arcade.arcade_id === current)) {
                        return current;
                      }
                      return nextArcades[0]?.arcade_id || '';
                    });
                  }
                })}
                className="w-full rounded-xl bg-slate-800 py-3 text-white font-bold text-sm shadow-lg shadow-slate-800/20 hover:bg-slate-900 transition-all active:scale-[0.98]"
              >
                View Arcades
              </button>
              {actionErrors.arcadeView && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.arcadeView}
                </p>
              )}
            </div>

            {/* Update Arcade Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
                  <Save size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Update Arcade</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Change an arcade's name, location, or both with the arcade id from the docs.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Arcade ID</label>
                  <input type="text" value={arcadeUpdateForm.arcade_id} onChange={(e) => setArcadeUpdateForm((prev) => ({ ...prev, arcade_id: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-amber-500/20" placeholder="Enter arcade id" />
                  <p className="text-[9px] text-slate-400 mt-1">Required path value</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">New Arcade Name</label>
                  <input type="text" value={arcadeUpdateForm.name} onChange={(e) => setArcadeUpdateForm((prev) => ({ ...prev, name: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-amber-500/20" placeholder="Leave blank if unchanged" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">New Location</label>
                  <input type="text" value={arcadeUpdateForm.location} onChange={(e) => setArcadeUpdateForm((prev) => ({ ...prev, location: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-amber-500/20" placeholder="Leave blank if unchanged" />
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => updateArcadeRequest(token, arcadeUpdateForm),
                  demoRequest: updateDemoArcadeAction,
                  fallbackMessage: 'Unable to update arcade',
                  successMessage: 'Arcade updated successfully',
                  resetForm: () => setArcadeUpdateForm({ arcade_id: '', name: '', location: '' }),
                  errorKey: 'arcadeUpdate',
                  onSuccess: (result) => {
                    const nextArcades = extractArcades(result);
                    if (nextArcades.length > 0) {
                      syncArcadeDirectory(nextArcades);
                    } else if (result?.arcade) {
                      const updatedArcade = normalizeArcadeRecord(result.arcade);
                      syncArcadeDirectory((prev) => prev.map((item) => (
                        item.arcade_id === updatedArcade.arcade_id ? updatedArcade : item
                      )));
                    }
                    if (result?.arcade?.arcade_id) {
                      setSelectedArcadeId(result.arcade.arcade_id);
                    }
                  }
                })}
                className="w-full rounded-xl bg-amber-500 py-3 text-white font-bold text-sm shadow-lg shadow-amber-500/20 hover:bg-amber-600 transition-all active:scale-[0.98]"
              >
                Update Arcade
              </button>
              {actionErrors.arcadeUpdate && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.arcadeUpdate}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-6">
          <h4 className="text-lg font-bold text-slate-800 mb-4">Manager Account Tools</h4>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-4">
            {/* Create Manager Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                  <UserPlus size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Create Manager</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Create a manager under a selected arcade with the required account details.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Username</label>
                  <input type="text" value={managerCreateForm.username} onChange={(e) => setManagerCreateForm((prev) => ({ ...prev, username: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="Enter username" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
                  <input type="password" value={managerCreateForm.password} onChange={(e) => setManagerCreateForm((prev) => ({ ...prev, password: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="Enter password" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Arcade ID</label>
                  <input type="text" value={managerCreateForm.arcade_id} onChange={(e) => setManagerCreateForm((prev) => ({ ...prev, arcade_id: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="Assign arcade id" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Phone Number</label>
                  <input type="text" value={managerCreateForm.phone_number} onChange={(e) => setManagerCreateForm((prev) => ({ ...prev, phone_number: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="Enter phone number" />
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => createManagerRequest(token, managerCreateForm),
                  demoRequest: createDemoManagerAction,
                  fallbackMessage: 'Unable to create manager',
                  successMessage: 'Manager created successfully',
                  resetForm: () => setManagerCreateForm({ username: '', password: '', arcade_id: '', phone_number: '' })
                })}
                className="w-full rounded-xl bg-emerald-500 py-3 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all active:scale-[0.98]"
              >
                Create Manager
              </button>
            </div>

            {/* Manager Details Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                  <Search size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Manager Details</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Search by username, manager id, or use both when you want a precise match.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Username</label>
                  <input type="text" value={managerDetailsForm.username} onChange={(e) => setManagerDetailsForm((prev) => ({ ...prev, username: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Optional username" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Manager ID</label>
                  <input type="number" value={managerDetailsForm.id} onChange={(e) => setManagerDetailsForm((prev) => ({ ...prev, id: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="Optional manager id" />
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => getManagerDetailsRequest(token, {
                    username: managerDetailsForm.username || undefined,
                    id: managerDetailsForm.id || undefined
                  }),
                  demoRequest: getDemoManagerDetailsAction,
                  fallbackMessage: 'Unable to fetch manager details',
                  successMessage: 'Manager details loaded successfully'
                })}
                className="w-full rounded-xl bg-blue-500 py-3 text-white font-bold text-sm shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-all active:scale-[0.98]"
              >
                Fetch Details
              </button>
            </div>

            {/* Update Username Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-cyan-50 rounded-xl text-cyan-600">
                  <UserCheck size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Update Username</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Rename an existing account while keeping the manager under the same record.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Current Username</label>
                  <input type="text" value={usernameForm.username} onChange={(e) => setUsernameForm((prev) => ({ ...prev, username: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-cyan-500/20" placeholder="Enter current username" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">New Username</label>
                  <input type="text" value={usernameForm.new_username} onChange={(e) => setUsernameForm((prev) => ({ ...prev, new_username: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-cyan-500/20" placeholder="Enter new username" />
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => updateAdminUsernameRequest(token, usernameForm),
                  demoRequest: updateDemoUsernameAction,
                  fallbackMessage: 'Unable to update username',
                  successMessage: 'Username updated successfully',
                  resetForm: () => setUsernameForm({ username: '', new_username: '' })
                })}
                className="w-full rounded-xl bg-cyan-600 py-3 text-white font-bold text-sm shadow-lg shadow-cyan-600/20 hover:bg-cyan-700 transition-all active:scale-[0.98]"
              >
                Update Username
              </button>
            </div>

            {/* Delete Manager Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-50 rounded-xl text-red-600">
                  <Trash2 size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Delete Manager</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Delete/remove a manager using the username query value from the backend docs.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Username</label>
                  <input type="text" value={managerDeleteForm.username} onChange={(e) => setManagerDeleteForm((prev) => ({ ...prev, username: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-red-500/20" placeholder="username" />
                  <p className="text-[9px] text-slate-400 mt-1">Required query value</p>
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => deleteManagerRequest(token, managerDeleteForm),
                  demoRequest: deleteDemoManagerAction,
                  fallbackMessage: 'Unable to delete manager',
                  successMessage: 'Manager deleted successfully',
                  resetForm: () => setManagerDeleteForm({ username: '' }),
                  errorKey: 'managerDelete'
                })}
                className="w-full rounded-xl bg-red-500 py-3 text-white font-bold text-sm shadow-lg shadow-red-500/20 hover:bg-red-600 transition-all active:scale-[0.98]"
              >
                Delete Manager
              </button>
              {actionErrors.managerDelete && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.managerDelete}
                </p>
              )}
            </div>

            {/* Update Manager Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-50 rounded-xl text-orange-600">
                  <Save size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Update Manager</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Update manager details with manager_id path and optional username or phone_number query values.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Manager ID</label>
                  <input type="number" value={managerUpdateForm.manager_id} onChange={(e) => setManagerUpdateForm((prev) => ({ ...prev, manager_id: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="manager_id" />
                  <p className="text-[9px] text-slate-400 mt-1">Required path value</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Username</label>
                  <input type="text" value={managerUpdateForm.username} onChange={(e) => setManagerUpdateForm((prev) => ({ ...prev, username: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="username" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Phone Number</label>
                  <input type="text" value={managerUpdateForm.phone_number} onChange={(e) => setManagerUpdateForm((prev) => ({ ...prev, phone_number: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="phone_number" />
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => updateManagerRequest(token, buildManagerUpdatePayload()),
                  demoRequest: updateDemoManagerAction,
                  fallbackMessage: 'Unable to update manager',
                  successMessage: 'Manager updated successfully',
                  resetForm: () => setManagerUpdateForm({ manager_id: '', username: '', phone_number: '' }),
                  errorKey: 'managerUpdate'
                })}
                className="w-full rounded-xl bg-orange-500 py-3 text-white font-bold text-sm shadow-lg shadow-orange-500/20 hover:bg-orange-600 transition-all active:scale-[0.98]"
              >
                Update Manager
              </button>
              {actionErrors.managerUpdate && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.managerUpdate}
                </p>
              )}
            </div>

            {/* Set Discount Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                  <Layers size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Set Discount</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Set discount percentage for an arcade using arcade_id path and discount_percentage query.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Arcade ID</label>
                  <input type="text" value={discountForm.arcade_id} onChange={(e) => setDiscountForm((prev) => ({ ...prev, arcade_id: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="arcade_id" />
                  <p className="text-[9px] text-slate-400 mt-1">Required path value</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Discount Percentage</label>
                  <input type="number" min="0" max="100" value={discountForm.discount_percentage} onChange={(e) => setDiscountForm((prev) => ({ ...prev, discount_percentage: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="discount_percentage" />
                  <p className="text-[9px] text-slate-400 mt-1">Required query value</p>
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => setDiscountRequest(token, buildDiscountPayload()),
                  demoRequest: setDemoDiscountAction,
                  fallbackMessage: 'Unable to set discount',
                  successMessage: 'Discount set successfully',
                  resetForm: () => setDiscountForm({ arcade_id: '', discount_percentage: '' }),
                  errorKey: 'discountSet'
                })}
                className="w-full rounded-xl bg-emerald-500 py-3 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all active:scale-[0.98]"
              >
                Set Discount
              </button>
              {actionErrors.discountSet && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.discountSet}
                </p>
              )}
            </div>

            {/* View Discount Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-sky-50 rounded-xl text-sky-600">
                  <Search size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">View Discount</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">View discount percentage for an arcade using arcade_id path value.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Arcade ID</label>
                  <input type="text" value={discountViewForm.arcade_id} onChange={(e) => setDiscountViewForm((prev) => ({ ...prev, arcade_id: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-sky-500/20" placeholder="arcade_id" />
                  <p className="text-[9px] text-slate-400 mt-1">Required path value</p>
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => viewDiscountRequest(token, discountViewForm.arcade_id),
                  demoRequest: viewDemoDiscountAction,
                  fallbackMessage: 'Unable to view discount',
                  successMessage: 'Discount loaded successfully',
                  errorKey: 'discountView'
                })}
                className="w-full rounded-xl bg-sky-500 py-3 text-white font-bold text-sm shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all active:scale-[0.98]"
              >
                View Discount
              </button>
              {actionErrors.discountView && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.discountView}
                </p>
              )}
            </div>

            {/* Set Secret Question Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-teal-50 rounded-xl text-teal-600">
                  <Key size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Set Secret Question</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Set secret question and answer for password recovery using query values.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Secret Question</label>
                  <input type="text" value={secretQuestionForm.secret_question} onChange={(e) => setSecretQuestionForm((prev) => ({ ...prev, secret_question: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-teal-500/20" placeholder="secret_question" />
                  <p className="text-[9px] text-slate-400 mt-1">Required query value</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Secret Answer</label>
                  <input type="text" value={secretQuestionForm.secret_answer} onChange={(e) => setSecretQuestionForm((prev) => ({ ...prev, secret_answer: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-teal-500/20" placeholder="secret_answer" />
                  <p className="text-[9px] text-slate-400 mt-1">Required query value</p>
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => setSecretQuestionRequest(token, buildSecretQuestionPayload()),
                  demoRequest: setDemoSecretQuestionAction,
                  fallbackMessage: 'Unable to set secret question',
                  successMessage: 'Secret question set successfully',
                  resetForm: () => setSecretQuestionForm({ secret_question: '', secret_answer: '' }),
                  errorKey: 'secretQuestionSet'
                })}
                className="w-full rounded-xl bg-teal-500 py-3 text-white font-bold text-sm shadow-lg shadow-teal-500/20 hover:bg-teal-600 transition-all active:scale-[0.98]"
              >
                Set Secret Question
              </button>
              {actionErrors.secretQuestionSet && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.secretQuestionSet}
                </p>
              )}
            </div>

            {/* Forgot Password Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-lime-50 rounded-xl text-lime-600">
                  <UserCheck size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Forgot Password</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">Recover password with username, secret_answer, and new_password query values.</p>
                </div>
              </div>
              <div className="space-y-3 flex-grow">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Username</label>
                  <input type="text" value={secretRecoveryForm.username} onChange={(e) => setSecretRecoveryForm((prev) => ({ ...prev, username: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-lime-500/20" placeholder="username" />
                  <p className="text-[9px] text-slate-400 mt-1">Required query value</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Secret Answer</label>
                  <input type="text" value={secretRecoveryForm.secret_answer} onChange={(e) => setSecretRecoveryForm((prev) => ({ ...prev, secret_answer: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-lime-500/20" placeholder="secret_answer" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">New Password</label>
                  <input type="password" value={secretRecoveryForm.new_password} onChange={(e) => setSecretRecoveryForm((prev) => ({ ...prev, new_password: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:bg-white transition-all outline-none focus:ring-2 focus:ring-lime-500/20" placeholder="new_password" />
                </div>
              </div>
              <button
                onClick={() => runAdminAction({
                  request: () => verifySecretQuestionRequest(buildSecretRecoveryPayload()),
                  demoRequest: verifyDemoSecretQuestionAction,
                  fallbackMessage: 'Unable to verify secret question',
                  successMessage: 'Password recovery verified successfully',
                  resetForm: () => setSecretRecoveryForm({ username: '', secret_answer: '', new_password: '' }),
                  errorKey: 'secretQuestionVerify'
                })}
                className="w-full rounded-xl bg-lime-600 py-3 text-white font-bold text-sm shadow-lg shadow-lime-600/20 hover:bg-lime-700 transition-all active:scale-[0.98]"
              >
                Forgot Password
              </button>
              {actionErrors.secretQuestionVerify && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {actionErrors.secretQuestionVerify}
                </p>
              )}
            </div>
          </div>
        </div>

        {adminApiResult && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-900">Admin API Response</p>
              <button onClick={() => setAdminApiResult(null)} className="text-[10px] font-bold text-slate-400 hover:text-slate-600">CLEAR</button>
            </div>
            <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-xl bg-white border border-slate-200 p-4 text-[11px] font-mono text-slate-600 leading-relaxed shadow-inner">
              {JSON.stringify(adminApiResult, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
