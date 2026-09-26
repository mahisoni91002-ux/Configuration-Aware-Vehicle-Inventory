import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Wrench,
  CheckCircle2,
  Calendar,
  Box,
  Sparkles,
  Eye,
  Plus,
} from 'lucide-react';
import { getConfigurations } from '../api/client';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import VehicleConfigModal from '../components/VehicleConfigModal';

export const ConfigurationsPage = ({ setActiveTab, onConfigureSimilar }) => {
  const [configurations, setConfigurations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedConfig, setSelectedConfig] = useState(null);

  useEffect(() => {
    const fetchConfigs = async () => {
      try {
        setLoading(true);
        const res = await getConfigurations();
        setConfigurations(res.data);
        setError(null);
      } catch (err) {
        setError(err.message || 'Error fetching saved configurations');
      } finally {
        setLoading(false);
      }
    };

    fetchConfigs();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-700"></div>
        <p className="text-sm font-medium text-slate-500">Retrieving saved build configurations...</p>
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
              <Sliders className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Saved Vehicle Configurations
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            History of custom-built, verified configurations stored in the database.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('configurator')}
          className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center space-x-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Build New Configuration</span>
        </button>
      </div>

      {/* Configurations Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {configurations.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
            <Sliders className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-600">No saved configurations found yet.</p>
            <p className="text-xs text-slate-400 mt-1">
              Use the Vehicle Configurator to customize a trim and save your build.
            </p>
          </div>
        ) : (
          configurations.map((cfg) => {
            const trim = cfg.trim || {};
            const model = trim.model || {};
            const make = model.make || {};

            return (
              <div
                key={cfg.id}
                onClick={() => setSelectedConfig(cfg)}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 space-y-4 hover:border-slate-300 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                        {make.name || 'Automobile'}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 mt-1">
                        {model.name} — {trim.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {trim.engine} • {trim.transmission} • {trim.drivetrain}
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {cfg.configuration_status}
                    </span>
                  </div>

                  {/* Bundled Equipment Badges */}
                  <div className="space-y-1.5 pt-1">
                    {cfg.packages?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {cfg.packages.map((p) => (
                          <span
                            key={p.id}
                            className="text-[10px] font-bold px-2 py-0.5 bg-teal-50 text-teal-800 rounded border border-teal-200 flex items-center"
                          >
                            <Box className="w-2.5 h-2.5 mr-1" />
                            {p.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {cfg.features?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {cfg.features.map((f) => (
                          <span
                            key={f.id}
                            className="text-[10px] font-medium px-2 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200 flex items-center"
                          >
                            <Sparkles className="w-2.5 h-2.5 mr-1 text-teal-600" />
                            {f.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer and Price */}
                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <div className="text-[11px] text-slate-400 flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {formatDate(cfg.created_at)}
                  </div>
                  <div className="text-right">
                    <span className="text-base font-extrabold text-slate-900">
                      {formatCurrency(cfg.calculated_price)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Detailed Modal */}
      {selectedConfig && (
        <VehicleConfigModal
          vehicle={{ configuration: selectedConfig }}
          onClose={() => setSelectedConfig(null)}
          onConfigureSimilar={onConfigureSimilar}
        />
      )}
    </div>
  );
};

export default ConfigurationsPage;
