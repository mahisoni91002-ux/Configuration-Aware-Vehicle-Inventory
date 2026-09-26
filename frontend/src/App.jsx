import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Car,
  Server,
  Layers,
  CheckCircle2,
  AlertCircle,
  Shield,
  Activity,
  Database,
  Cpu,
  BarChart3
} from 'lucide-react';

function App() {
  const [backendStatus, setBackendStatus] = useState({
    loading: true,
    online: false,
    data: null,
    error: null,
  });

  const [activeRole, setActiveRole] = useState('Customer');

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await axios.get('/api/health');
        setBackendStatus({
          loading: false,
          online: response.data.status === 'online',
          data: response.data,
          error: null,
        });
      } catch (err) {
        setBackendStatus({
          loading: false,
          online: false,
          data: null,
          error: err.message || 'Could not reach backend',
        });
      }
    };

    checkBackend();
  }, []);

  const stackItems = [
    { name: 'React 19 + Vite', type: 'Frontend Framework', status: 'Ready', icon: Layers },
    { name: 'Tailwind CSS', type: 'Styling & Design System', status: 'Configured', icon: Cpu },
    { name: 'Python FastAPI', type: 'High-Performance REST Backend', status: 'Scaffolded', icon: Server },
    { name: 'SQLite + SQLAlchemy', type: 'Relational Database & ORM', status: 'Initialized', icon: Database },
    { name: 'Recharts & Lucide', type: 'Visualizations & Icons', status: 'Installed', icon: BarChart3 },
    { name: 'Role-Based Auth Ready', type: 'Admin / Dealer / Customer', status: 'Prepared', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-teal-600 text-white p-2 rounded-lg shadow-sm">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">
                Configuration-Aware Vehicle Inventory
              </h1>
              <p className="text-xs text-slate-500">Full-Stack Prototype Scaffolding</p>
            </div>
          </div>

          {/* Role Preview Switcher */}
          <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <span className="text-xs font-medium text-slate-500 px-2 flex items-center">
              <Shield className="w-3.5 h-3.5 mr-1" /> Prototype Role:
            </span>
            {['Customer', 'Dealer', 'Admin'].map((role) => (
              <button
                key={role}
                onClick={() => setActiveRole(role)}
                className={`text-xs px-2.5 py-1 rounded font-medium transition-all ${
                  activeRole === role
                    ? 'bg-white text-teal-700 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Phase Status Banner */}
        <div className="bg-gradient-to-r from-teal-700 to-cyan-800 rounded-2xl text-white p-6 sm:p-8 shadow-md">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center space-x-2 bg-teal-500/20 text-teal-200 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
                <span>Phase 1 Completed: Environment & Scaffolding</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Project Foundation Ready
              </h2>
              <p className="text-teal-100 text-sm max-w-2xl leading-relaxed">
                Both frontend and backend scaffolds are initialized with complete toolchains.
                Ready for Phase 2: Domain Data Models & Configuration Constraint Rules.
              </p>
            </div>

            {/* Backend Connectivity Status Widget */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 min-w-[220px]">
              <div className="flex items-center justify-between text-xs text-teal-200 mb-2 font-medium">
                <span className="flex items-center">
                  <Activity className="w-3.5 h-3.5 mr-1" /> Backend Health
                </span>
                <span>/api/health</span>
              </div>
              {backendStatus.loading ? (
                <div className="flex items-center text-sm font-medium text-teal-100">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Checking service...
                </div>
              ) : backendStatus.online ? (
                <div className="flex items-center text-sm font-semibold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  API Online & Ready
                </div>
              ) : (
                <div className="flex items-center text-sm font-semibold text-amber-300">
                  <AlertCircle className="w-4 h-4 mr-1.5" />
                  FastAPI Server Offline
                </div>
              )}
              <div className="text-[11px] text-teal-200/80 mt-1">
                {backendStatus.online
                  ? `DB: ${backendStatus.data?.database}`
                  : 'Start backend using uvicorn'}
              </div>
            </div>
          </div>
        </div>

        {/* System Stack Overview */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Configured Architecture</h3>
            <span className="text-xs text-slate-500 font-mono">v1.0.0 Scaffolding</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stackItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all flex items-start space-x-4"
                >
                  <div className="p-3 bg-teal-50 text-teal-700 rounded-lg">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-slate-900 text-sm truncate">{item.name}</h4>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{item.type}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Next Implementation Steps */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            Upcoming Phases (Awaiting Your Approval)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Phase 2</span>
              <h4 className="font-semibold text-slate-900">Data Models & Rules</h4>
              <p className="text-xs text-slate-500">
                SQLAlchemy models for Vehicles, Trims, Options, and Compatibility Constraints.
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Phase 3</span>
              <h4 className="font-semibold text-slate-900">Configuration Engine</h4>
              <p className="text-xs text-slate-500">
                REST APIs for vehicle validation, conflict detection, and real-time pricing.
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Phase 4</span>
              <h4 className="font-semibold text-slate-900">Interactive UI & Analytics</h4>
              <p className="text-xs text-slate-500">
                Vehicle configurator, inventory stock management, and Recharts analytics.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        Configuration-Aware Vehicle Inventory Management System • Ready for college presentation
      </footer>
    </div>
  );
}

export default App;
