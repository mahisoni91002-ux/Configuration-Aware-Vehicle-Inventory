import DemandPrediction from '../components/DemandPrediction';
import React, { useState, useEffect } from 'react';
import {
  Car,
  Warehouse,
  Wrench,
  GitFork,
  Sliders,
  CheckCircle2,
  Clock,
  Check,
  Truck,
  ArrowRight,
  TrendingUp,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { getInventory, getVehicles, getConfigurations, getRules } from '../api/client';
import { formatCurrency, formatNumber, formatDate } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export const DashboardPage = ({ setActiveTab, onSelectVehicleForConfig }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [configurations, setConfigurations] = useState([]);
  const [rules, setRules] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [invRes, vehRes, cfgRes, rulesRes] = await Promise.all([
          getInventory(),
          getVehicles(),
          getConfigurations(),
          getRules(),
        ]);
        setInventory(invRes.data);
        setVehicles(vehRes.data);
        setConfigurations(cfgRes.data);
        setRules(rulesRes.data);
        setError(null);
      } catch (err) {
        setError(err.message || 'Unable to load dashboard data from backend API');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-700"></div>
        <p className="text-sm font-medium text-slate-500">Aggregating live inventory & telemetry...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 space-y-2">
        <div className="flex items-center space-x-2 font-bold text-base">
          <ShieldAlert className="w-5 h-5 text-rose-600" />
          <span>Backend Connection Notice</span>
        </div>
        <p className="text-sm">{error}</p>
        <p className="text-xs text-rose-600">
          Ensure FastAPI backend is running on port 8000 (`uvicorn app.main:app --reload`).
        </p>
      </div>
    );
  }

  // Metrics computation
  const totalVehicles = inventory.length;
  const inStock = inventory.filter((v) => v.stock_status === 'IN_STOCK').length;
  const reserved = inventory.filter((v) => v.stock_status === 'RESERVED').length;
  const sold = inventory.filter((v) => v.stock_status === 'SOLD').length;
  const inTransit = inventory.filter((v) => v.stock_status === 'IN_TRANSIT').length;

  const statusChartData = [
    { name: 'In Stock', value: inStock, color: '#10b981' },
    { name: 'Reserved', value: reserved, color: '#f59e0b' },
    { name: 'Sold', value: sold, color: '#94a3b8' },
    { name: 'In Transit', value: inTransit, color: '#3b82f6' },
  ];

  // Group by dealership location
  const locationCounts = {};
  inventory.forEach((item) => {
    const loc = item.dealership_location.replace(' Dealership', '').replace(' Showroom', '');
    locationCounts[loc] = (locationCounts[loc] || 0) + 1;
  });
  const locationChartData = Object.entries(locationCounts).map(([name, count]) => ({
    name,
    count,
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / Hero */}
      <div className="bg-slate-900 rounded-2xl text-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-2 bg-teal-500/20 text-teal-300 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border border-teal-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
            <span>Configuration-Aware Automotive Platform</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Intelligent Inventory & Dynamic Configurator
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Every inventory vehicle is intrinsically linked to verified powertrain trims, option packages,
            and dynamic compatibility constraint rules. Build custom vehicle builds with real-time constraint validation.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => setActiveTab('configurator')}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center space-x-2"
            >
              <Wrench className="w-4 h-4" />
              <span>Launch Vehicle Configurator</span>
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all border border-slate-700 flex items-center space-x-2"
            >
              <Warehouse className="w-4 h-4" />
              <span>Browse Real-Time Inventory</span>
            </button>
            <button
              onClick={() => setActiveTab('rules')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all border border-slate-700 flex items-center space-x-2"
            >
              <GitFork className="w-4 h-4" />
              <span>Inspect Rules ({rules.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total Inventory
          </span>
          <p className="text-2xl font-extrabold text-slate-900">{totalVehicles}</p>
          <span className="text-[11px] text-slate-500 flex items-center">
            <Car className="w-3 h-3 mr-1 text-slate-400" /> Physical units
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
            Available / Stock
          </span>
          <p className="text-2xl font-extrabold text-emerald-700">{inStock}</p>
          <span className="text-[11px] text-emerald-600 flex items-center">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Ready for delivery
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider">
            Reserved
          </span>
          <p className="text-2xl font-extrabold text-amber-700">{reserved}</p>
          <span className="text-[11px] text-amber-600 flex items-center">
            <Clock className="w-3 h-3 mr-1" /> Customer holds
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">
            In Transit
          </span>
          <p className="text-2xl font-extrabold text-blue-700">{inTransit}</p>
          <span className="text-[11px] text-blue-600 flex items-center">
            <Truck className="w-3 h-3 mr-1" /> Logistics pipeline
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Vehicle Models
          </span>
          <p className="text-2xl font-extrabold text-slate-900">{vehicles.length}</p>
          <span className="text-[11px] text-slate-500 flex items-center">
            <Car className="w-3 h-3 mr-1 text-slate-400" /> Catalog lines
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-semibold text-teal-600 uppercase tracking-wider">
            Configurations
          </span>
          <p className="text-2xl font-extrabold text-teal-800">{configurations.length}</p>
          <span className="text-[11px] text-teal-600 flex items-center">
            <Sliders className="w-3 h-3 mr-1" /> Verified builds
          </span>
        </div>
      </div>
{/* Vehicle Demand Prediction */}
<DemandPrediction inventory={inventory} />
      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Stock Status Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Inventory Status Distribution</h3>
              <p className="text-xs text-slate-500">Live operational stock breakdown</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              {totalVehicles} Units
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(val) => [`${val} Vehicles`, 'Count']}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Inventory by Dealership Hub */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Vehicles by Dealership Hub</h3>
              <p className="text-xs text-slate-500">Physical distribution across regional outlets</p>
            </div>
            <MapPin className="w-4 h-4 text-slate-400" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={locationChartData}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
              >
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" width={110} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#0d9488" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Inventory Table Preview */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden space-y-0">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Physical Inventory Units</h3>
            <p className="text-xs text-slate-500">Latest VIN tracked vehicles on showroom floor</p>
          </div>
          <button
            onClick={() => setActiveTab('inventory')}
            className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center"
          >
            <span>View All Stock</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4 text-left">VIN</th>
                <th className="py-3 px-4 text-left">Vehicle & Trim</th>
                <th className="py-3 px-4 text-left">Location</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Listed Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {inventory.slice(0, 6).map((item) => {
                const config = item.configuration || {};
                const trim = config.trim || {};
                const model = trim.model || {};
                const make = model.make || {};
                return (
                  <tr key={item.vin} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{item.vin}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {make.name} {model.name}
                      </div>
                      <div className="text-[11px] text-slate-500">{trim.name}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{item.dealership_location}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.stock_status} size="xs" />
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                      {formatCurrency(item.listed_price)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
