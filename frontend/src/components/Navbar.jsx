import React from 'react';
import {
  Car,
  LayoutDashboard,
  Wrench,
  Warehouse,
  BookOpen,
  GitFork,
  Sliders,
  Shield,
  Activity,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab, backendStatus, activeRole, setActiveRole }) => {
  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'configurator', label: 'Vehicle Configurator', icon: Wrench, highlight: true },
    { id: 'inventory', label: 'Inventory', icon: Warehouse },
    { id: 'vehicles', label: 'Vehicles', icon: Car },
    { id: 'rules', label: 'Rules Explorer', icon: GitFork },
    { id: 'configurations', label: 'Configurations', icon: Sliders },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Navbar Top Row */}
        <div className="h-16 flex items-center justify-between">
          {/* Logo and Brand */}
          <div
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="bg-slate-900 group-hover:bg-teal-700 text-white p-2 rounded-xl transition-colors shadow-sm flex items-center justify-center">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-base font-bold text-slate-900 tracking-tight">
                  AutoConfig
                </span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                  Inventory
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Configuration-Aware Vehicle Management
              </p>
            </div>
          </div>

          {/* Right Action Controls: API Health & Role Preview */}
          <div className="flex items-center space-x-4">
            {/* Backend Connectivity Indicator */}
            <div className="hidden sm:flex items-center space-x-2 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              <Activity className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-500 font-medium">API:</span>
              {backendStatus.loading ? (
                <span className="text-amber-600 font-medium animate-pulse">Connecting...</span>
              ) : backendStatus.online ? (
                <span className="text-emerald-700 font-medium flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                  Online
                </span>
              ) : (
                <span className="text-rose-600 font-medium flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5"></span>
                  Offline
                </span>
              )}
            </div>

            {/* Prototype Role Switcher */}
            <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
              <span className="text-[11px] font-semibold text-slate-500 px-2 hidden md:inline-flex items-center">
                <Shield className="w-3 h-3 mr-1 text-slate-400" /> Demo Role:
              </span>
              {['Customer', 'Dealer', 'Admin'].map((role) => (
                <button
                  key={role}
                  onClick={() => setActiveRole(role)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                    activeRole === role
                      ? 'bg-white text-slate-900 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Navigation Row */}
        <nav className="flex space-x-1 overflow-x-auto py-1 scrollbar-none border-t border-slate-100">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : tab.highlight
                    ? 'text-teal-700 hover:bg-teal-50 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-300' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
