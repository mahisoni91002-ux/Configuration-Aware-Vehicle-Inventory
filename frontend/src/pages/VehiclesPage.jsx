import React, { useState, useEffect, useMemo } from 'react';
import {
  Car,
  Filter,
  Wrench,
  Search,
  Check,
  ChevronDown,
  Layers,
  Sparkles,
  Info,
} from 'lucide-react';
import { getVehicles, getMakes } from '../api/client';
import { formatCurrency } from '../utils/formatters';

export const VehiclesPage = ({ onSelectVehicleForConfig }) => {
  const [vehicles, setVehicles] = useState([]);
  const [makes, setMakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [selectedMake, setSelectedMake] = useState('ALL');
  const [selectedBodyType, setSelectedBodyType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Expanded vehicle card for inspection
  const [expandedVehicleId, setExpandedVehicleId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [vehRes, makesRes] = await Promise.all([getVehicles(), getMakes()]);
        setVehicles(vehRes.data);
        setMakes(makesRes.data);
        if (vehRes.data.length > 0) {
          setExpandedVehicleId(vehRes.data[0].id);
        }
        setError(null);
      } catch (err) {
        setError(err.message || 'Error fetching vehicle models');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const bodyTypes = useMemo(() => {
    const set = new Set();
    vehicles.forEach((v) => {
      if (v.body_type) set.add(v.body_type);
    });
    return Array.from(set);
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const makeName = v.make?.name;
      if (selectedMake !== 'ALL' && makeName !== selectedMake) return false;
      if (selectedBodyType !== 'ALL' && v.body_type !== selectedBodyType) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = v.name?.toLowerCase().includes(q);
        const matchesDesc = v.description?.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc) return false;
      }
      return true;
    });
  }, [vehicles, selectedMake, selectedBodyType, searchQuery]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-700"></div>
        <p className="text-sm font-medium text-slate-500">Loading automotive catalog...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-teal-100 text-teal-800 rounded-lg">
              <Car className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Vehicle Catalog & Architecture
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Explore supported vehicle lines, available trim levels, factory powertrains, and baseline pricing.
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
          {filteredVehicles.length} Models Available
        </span>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search model name or feature..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 bg-slate-50/50"
            />
          </div>

          {/* Make Filter */}
          <div>
            <select
              value={selectedMake}
              onChange={(e) => setSelectedMake(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 bg-slate-50/50 text-slate-700"
            >
              <option value="ALL">All Manufacturers</option>
              {makes.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Body Type Filter */}
          <div>
            <select
              value={selectedBodyType}
              onChange={(e) => setSelectedBodyType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 bg-slate-50/50 text-slate-700"
            >
              <option value="ALL">All Body Types</option>
              {bodyTypes.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Models Grid */}
      <div className="grid grid-cols-1 gap-6">
        {filteredVehicles.map((vehicle) => {
          const isExpanded = expandedVehicleId === vehicle.id;
          const minPrice = vehicle.trims?.length
            ? Math.min(...vehicle.trims.map((t) => t.base_price))
            : 0;

          return (
            <div
              key={vehicle.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all"
            >
              {/* Card Header Row */}
              <div className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100">
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                      {vehicle.make?.name || 'Manufacturer'}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {vehicle.body_type}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{vehicle.model_year} Model</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    {vehicle.name}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-2xl">{vehicle.description}</p>
                </div>

                <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-slate-400 font-medium block">Starting From</span>
                    <span className="text-lg font-extrabold text-slate-900">
                      {formatCurrency(minPrice)}
                    </span>
                  </div>
                  <button
                    onClick={() => onSelectVehicleForConfig(vehicle.id)}
                    className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center space-x-1.5"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Configure</span>
                  </button>
                </div>
              </div>

              {/* Trims Section */}
              <div className="p-6 bg-slate-50/40 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Available Factory Trims ({vehicle.trims?.length || 0})
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {vehicle.trims?.map((trim) => (
                    <div
                      key={trim.id}
                      className="p-4 bg-white rounded-xl border border-slate-200/90 shadow-sm space-y-3 hover:border-teal-600/40 transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between">
                          <h5 className="font-extrabold text-xs text-slate-900">{trim.name}</h5>
                          <span className="text-xs font-extrabold text-teal-800">
                            {formatCurrency(trim.base_price)}
                          </span>
                        </div>
                        <div className="space-y-1 text-[11px] text-slate-600">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Engine:</span>
                            <span className="font-medium text-slate-800">{trim.engine}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Transmission:</span>
                            <span className="font-medium text-slate-800">{trim.transmission}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Drivetrain:</span>
                            <span className="font-medium text-slate-800 font-mono">{trim.drivetrain}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectVehicleForConfig(vehicle.id, trim.id)}
                        className="w-full py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 rounded-lg transition-colors border border-slate-200"
                      >
                        Customize {trim.name.split(' ')[0]} →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VehiclesPage;
