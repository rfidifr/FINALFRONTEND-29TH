const DEMO_ADMIN_STORAGE_KEY = 'demoAdminPanelData';

const DEFAULT_DEMO_ADMIN_DATA = {
  admin: {
    username: 'admin',
    password: '',
    arcade_id: 'DEMO-ADMIN'
  },
  superadmin: {
    username: 'superadmin',
    password: 'superpass123'
  },
  employee: {
    username: 'employee',
    password: 'employee123',
    arcade_id: 'DEMO-EMPLOYEE'
  },
  arcades: [
    {
      arcade_id: 'DEMO-ADMIN',
      name: 'Main Demo Arcade',
      location: 'Demo Location'
    },
    {
      arcade_id: 'DEMO-EMPLOYEE',
      name: 'Operator Demo Arcade',
      location: 'Demo Location'
    }
  ],
  managers: []
};

const cloneDemoData = (value) => JSON.parse(JSON.stringify(value));

export const getDemoAdminData = () => {
  try {
    const raw = localStorage.getItem(DEMO_ADMIN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};

    return {
      admin: {
        ...DEFAULT_DEMO_ADMIN_DATA.admin,
        ...(parsed?.admin || {})
      },
      superadmin: {
        ...DEFAULT_DEMO_ADMIN_DATA.superadmin,
        ...(parsed?.superadmin || {})
      },
      employee: {
        ...DEFAULT_DEMO_ADMIN_DATA.employee,
        ...(parsed?.employee || {})
      },
      arcades: Array.isArray(parsed?.arcades)
        ? parsed.arcades
        : cloneDemoData(DEFAULT_DEMO_ADMIN_DATA.arcades),
      managers: Array.isArray(parsed?.managers)
        ? parsed.managers
        : []
    };
  } catch {
    return cloneDemoData(DEFAULT_DEMO_ADMIN_DATA);
  }
};

export const saveDemoAdminData = (data) => {
  const normalized = {
    admin: {
      ...DEFAULT_DEMO_ADMIN_DATA.admin,
      ...(data?.admin || {})
    },
    superadmin: {
      ...DEFAULT_DEMO_ADMIN_DATA.superadmin,
      ...(data?.superadmin || {})
    },
    employee: {
      ...DEFAULT_DEMO_ADMIN_DATA.employee,
      ...(data?.employee || {})
    },
    arcades: Array.isArray(data?.arcades) ? data.arcades : [],
    managers: Array.isArray(data?.managers) ? data.managers : []
  };

  localStorage.setItem(DEMO_ADMIN_STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
};

export const resolveDemoCredentials = (username, password) => {
  const normalizedUsername = String(username || '').trim().toLowerCase();
  const normalizedPassword = String(password || '').trim();
  const data = getDemoAdminData();

  const accounts = [
    {
      username: data.employee.username,
      password: data.employee.password,
      role: 'employee',
      arcadeId: data.employee.arcade_id || null
    },
    ...data.managers.map((manager) => ({
      username: manager.username,
      password: manager.password,
      role: 'employee',
      arcadeId: manager.arcade_id || null,
      manager_id: manager.manager_id || null
    }))
  ];

  // Check for superadmin
  if (normalizedUsername === data.superadmin.username.toLowerCase() && 
      normalizedPassword === data.superadmin.password) {
    return {
      username: data.superadmin.username,
      password: data.superadmin.password,
      role: 'admin' // use admin role but we'll handle it specially in login
    };
  }

  return accounts.find(
    (entry) =>
      String(entry.username || '').trim().toLowerCase() === normalizedUsername &&
      String(entry.password || '').trim() === normalizedPassword
  ) || null;
};
