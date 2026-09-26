import React, { useState, useEffect, useMemo } from 'react';
import {
  Warehouse,
  Search,
  Filter,
  Eye,
  Car,
  MapPin,
  Calendar,
  Gauge,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';
import { getInventory, getMakes } from '../api/client';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import VehicleConfigModal from '../components/VehicleConfigModal';

export const InventoryPage = ({ onConfigureSimilar }) => {
  const [inventory, setInventory] = useState([]);
  const [makes, setMakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [selectedMake, setSelectedMake] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected vehicle for configuration inspection modal
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [invRes, makesRes] = await Promise.all([getInventory(), getMakes()]);
        setInventory(invRes.data);
        setMakes(makesRes.data);
        setError(null);
      } catch (err) {
        setError(err.message || 'Error fetching inventory');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter options
  const locations = useMemo(() => {
    const set = new Set();
    inventory.forEach((i) => set.add(i.dealership_location));
    return Array.from(set);
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const config = item.configuration || {};
      const trim = config.trim || {};
      const model = trim.model || {};
      const make = model.make || {};

      // Status
      if (selectedStatus !== 'ALL' && item.stock_status !== selectedStatus) {
        return false;
      }
      // Location
      if (selectedLocation !== 'ALL' && item.dealership_location !== selectedLocation) {
        return false;
      }
      // Make
      if (selectedMake !== 'ALL' && make.name !== selectedMake) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesVin = item.vin.toLowerCase().includes(query);
        const matchesModel = model.name?.toLowerCase().includes(query);
        const matchesTrim = trim.name?.toLowerCase().includes(query);
        if (!matchesVin && !matchesModel && !matchesTrim) {
          return false;
        }
      }
      return true;
    });
  }, [inventory, selectedStatus, selectedLocation, selectedMake, searchQuery]);

  const resetFilters = () => {
    setSelectedStatus('ALL');
    setSelectedLocation('ALL');
    setSelectedMake('ALL');
    setSearchQuery('');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-700"></div>
        <p className="text-sm font-medium text-slate-500">Querying dealership stock inventory...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-teal-100 text-teal-800 rounded-lg">
              <Warehouse className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Physical Inventory Browser
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Browse real-time dealership stock. Every physical vehicle is tied to an exact verified build configuration.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
          <span>Total Units: {filteredInventory.length} of {inventory.length}</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search VIN, Model, Trim..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 bg-slate-50/50"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 bg-slate-50/50 text-slate-700"
            >
              <option value="ALL">All Stock Statuses</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="RESERVED">Reserved</option>
              <option value="SOLD">Sold</option>
              <option value="IN_TRANSIT">In Transit</option>
            </select>
          </div>

          {/* Location Filter */}
          <div>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 bg-slate-50/50 text-slate-700"
            >
              <option value="ALL">All Dealership Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Make Filter */}
          <div>
            <select
              value={selectedMake}
              onChange={(e) => setSelectedMake(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 bg-slate-50/50 text-slate-700"
            >
              <option value="ALL">All Manufacturers (Makes)</option>
              {makes.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Filters */}
          <div>
            <button
              onClick={resetFilters}
              className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 text-left">VIN</th>
                <th className="py-3.5 px-4 text-left">Vehicle & Spec</th>
                <th className="py-3.5 px-4 text-left">Location</th>
                <th className="py-3.5 px-4 text-left">Status</th>
                <th className="py-3.5 px-4 text-left">Odometer</th>
                <th className="py-3.5 px-4 text-right">Listed MSRP</th>
                <th className="py-3.5 px-4 text-center">Configuration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No physical vehicles match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const config = item.configuration || {};
                  const trim = config.trim || {};
                  const model = trim.model || {};
                  const make = model.make || {};

                  return (
                    <tr
                      key={item.vin}
                      className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                      onClick={() => setSelectedVehicle(item)}
                    >
                      {/* VIN */}
                      <td className="py-4 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {item.vin}
                      </td>

                      {/* Vehicle & Spec */}
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900">
                          {make.name} {model.name}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center space-x-1.5 mt-0.5">
                          <span>{trim.name}</span>
                          <span>•</span>
                          <span>{trim.transmission}</span>
                          <span>•</span>
                          <span className="font-mono">{trim.drivetrain}</span>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                        <span className="flex items-center">
                          <MapPin className="w-3 h-3 text-slate-400 mr-1" />
                          {item.dealership_location}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <StatusBadge status={item.stock_status} size="xs" />
                      </td>

                      {/* Mileage */}
                      <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                        {item.mileage} km
                      </td>

                      {/* Price */}
                      <td className="py-4 px-4 text-right font-extrabold text-slate-900 whitespace-nowrap">
                        {formatCurrency(item.listed_price)}
                      </td>

                      {/* View Action */}
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVehicle(item);
                          }}
                          className="px-2.5 py-1 text-[11px] font-bold text-teal-700 bg-teal-50 group-hover:bg-teal-700 group-hover:text-white rounded-lg transition-all border border-teal-200/80 inline-flex items-center space-x-1"
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          <span>Inspect Config</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal to view vehicle's verified configuration */}
      {selectedVehicle && (
        <VehicleConfigModal
          vehicle={selectedVehicle}
          onClose={() => setSelectedVehicle(null)}
          onConfigureSimilar={onConfigureSimilar}
        />
      )}
    </div>
  );
};

export default InventoryPage;
