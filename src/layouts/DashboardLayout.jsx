import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Gamepad2,
  Database, 
  RefreshCcw, 
  FileText, 
  Download, 
  Radio,
  Menu,
  X,
  LogOut,
  Info,
  ChevronDown,
  ChevronRight,
  Clock,
  LogIn,
  CreditCard,
  Layers,
  ArrowLeft
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const SidebarItem = ({ icon: Icon, label, to, active, onClick, hasSubmenu, isOpen }) => (
  <div>
    <Link 
      to={to} 
      onClick={onClick}
      className={`flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
        active 
          ? 'bg-blue-600 text-white' 
          : 'text-gray-300 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <div className="flex items-center space-x-3">
        <Icon size={20} />
        <span>{label}</span>
      </div>
      {hasSubmenu && (
        isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />
      )}
    </Link>
  </div>
);

const SubMenuItem = ({ icon: Icon, label, to, active }) => (
  <Link 
    to={to} 
    className={`flex items-center space-x-3 pl-12 pr-4 py-2 rounded-lg transition-colors text-sm ${
      active 
        ? 'text-blue-400 font-bold' 
        : 'text-gray-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <Icon size={16} />
    <span>{label}</span>
  </Link>
);

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLogsOpen, setIsLogsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useApp();

  // Set Page Title
  useEffect(() => {
    document.title = "Manager Dashboard | Arcade System";
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Alt + N to open "Issue New Card" modal (redirects to storage page)
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        navigate('/employee/storage', { state: { openModal: true, timestamp: Date.now() } });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/employee' },
    { icon: Gamepad2, label: 'Machines', to: '/employee/machines' },
    { icon: Database, label: 'Cards Info', to: '/employee/storage' },
    { icon: RefreshCcw, label: 'Refunds', to: '/employee/refunds' },
    { 
      icon: FileText, 
      label: 'Logs', 
      to: '/employee/logs', 
      hasSubmenu: true,
      subItems: [
        { icon: Clock, label: 'Punch History', to: '/employee/logs?view=PUNCH' },
        { icon: CreditCard, label: 'Recharge History', to: '/employee/logs?view=RECHARGE' },
        { icon: Layers, label: 'Mixed Logs', to: '/employee/logs?view=MIXED' },
      ]
    },
    { icon: Download, label: 'Export Reports', to: '/employee/reports' },
    { icon: Info, label: 'About & Support', to: '/employee/about' },
  ];

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={`bg-slate-900 text-white w-64 flex-shrink-0 transition-all duration-300 flex flex-col ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-64 absolute h-full z-20'
        }`}
      >
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-wider">Arcade System</h1>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {navItems.map((item) => (
            <React.Fragment key={item.to}>
              <SidebarItem 
                {...item} 
                active={location.pathname === item.to || (item.hasSubmenu && location.pathname.startsWith(item.to))}
                onClick={(e) => {
                  if (item.hasSubmenu) {
                    e.preventDefault();
                    setIsLogsOpen(!isLogsOpen);
                  }
                }}
                isOpen={isLogsOpen}
              />
              {item.hasSubmenu && isLogsOpen && (
                <div className="mt-1 space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                  {item.subItems.map((sub) => (
                    <SubMenuItem 
                      key={sub.to} 
                      {...sub} 
                      active={location.pathname + location.search === sub.to} 
                    />
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-4">
          <button 
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-2 text-red-400 hover:bg-slate-800 hover:text-red-300 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
          <div className="text-xs text-gray-500 text-center">v1.1.0 Manager Build</div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-slate-900 text-white shadow-md h-16 flex items-center justify-between px-6 z-10">
          <div className="flex items-center">
            <button 
              onClick={() => navigate('/')} 
              className="mr-4 text-gray-300 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)} 
                className="mr-4 text-gray-300 hover:text-white"
              >
                <Menu size={24} />
              </button>
            )}
            <h2 className="text-lg font-semibold">Manager Dashboard</h2>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-400">{user?.role === 'employee' ? 'manager' : (user?.username || 'Manager')}</span>
              <span className="bg-blue-600 px-3 py-1 rounded-full text-xs font-bold">MANAGER</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
