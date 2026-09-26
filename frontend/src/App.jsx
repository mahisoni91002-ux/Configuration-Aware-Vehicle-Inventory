import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import ConfiguratorPage from './pages/ConfiguratorPage';
import InventoryPage from './pages/InventoryPage';
import VehiclesPage from './pages/VehiclesPage';
import RulesPage from './pages/RulesPage';
import ConfigurationsPage from './pages/ConfigurationsPage';
import { getHealth } from './api/client';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeRole, setActiveRole] = useState('Customer');
  const [backendStatus, setBackendStatus] = useState({
    loading: true,
    online: false,
    data: null,
    error: null,
  });

  // State for navigating into the configurator with a pre-selected model and trim
  const [configuratorTarget, setConfiguratorTarget] = useState({
    modelId: null,
    trimId: null,
  });

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const res = await getHealth();
        setBackendStatus({
          loading: false,
          online: res.data?.status === 'online',
          data: res.data,
          error: null,
        });
      } catch (err) {
        setBackendStatus({
          loading: false,
          online: false,
          data: null,
          error: err.message || 'Cannot connect to backend',
        });
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectVehicleForConfig = (modelId, trimId = null) => {
    setConfiguratorTarget({ modelId, trimId });
    setActiveTab('configurator');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        backendStatus={backendStatus}
        activeRole={activeRole}
        setActiveRole={setActiveRole}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardPage
            setActiveTab={setActiveTab}
            onSelectVehicleForConfig={handleSelectVehicleForConfig}
          />
        )}

        {activeTab === 'configurator' && (
          <ConfiguratorPage
            initialModelId={configuratorTarget.modelId}
            initialTrimId={configuratorTarget.trimId}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryPage onConfigureSimilar={handleSelectVehicleForConfig} />
        )}

        {activeTab === 'vehicles' && (
          <VehiclesPage onSelectVehicleForConfig={handleSelectVehicleForConfig} />
        )}

        {activeTab === 'rules' && <RulesPage />}

        {activeTab === 'configurations' && (
          <ConfigurationsPage
            setActiveTab={setActiveTab}
            onConfigureSimilar={handleSelectVehicleForConfig}
          />
        )}
      </main>

      {/* Professional Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-500 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-800">AutoConfig</span>
            <span>•</span>
            <span>Configuration-Aware Vehicle Inventory Management</span>
          </div>
          <div className="flex items-center space-x-4 text-[11px] text-slate-400">
            <span>Powered by FastAPI & React</span>
            <span>•</span>
            <span>Zero-Config SQLite</span>
            <span>•</span>
            <span className="text-teal-700 font-semibold">Demo Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
