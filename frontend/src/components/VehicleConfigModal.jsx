import React from 'react';
import { X, Car, Check, Box, Tag, MapPin, Gauge, Calendar, ShieldCheck, Sparkles } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatusBadge from './StatusBadge';

export const VehicleConfigModal = ({ vehicle, onClose, onConfigureSimilar }) => {
  if (!vehicle) return null;

  const config = vehicle.configuration || vehicle;
  const trim = config.trim || {};
  const model = trim.model || {};
  const make = model.make || {};

  const isInventory = !!vehicle.vin;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                {model.model_year || '2024'} {model.body_type || 'SUV'}
              </span>
              {isInventory && <StatusBadge status={vehicle.stock_status} size="xs" />}
            </div>
            <h3 className="text-xl font-bold tracking-tight">
              {make.name || 'Vehicle'} {model.name} — {trim.name}
            </h3>
            {isInventory && (
              <p className="text-xs text-slate-400 font-mono tracking-wider">
                VIN: <span className="text-slate-200 font-bold">{vehicle.vin}</span>
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Inventory Physical Stock Metadata (if opened from inventory) */}
          {isInventory && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div className="space-y-0.5">
                <span className="text-slate-400 flex items-center">
                  <MapPin className="w-3 h-3 mr-1" /> Dealership
                </span>
                <p className="font-semibold text-slate-800 truncate">{vehicle.dealership_location}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-slate-400 flex items-center">
                  <Gauge className="w-3 h-3 mr-1" /> Odometer
                </span>
                <p className="font-semibold text-slate-800">{vehicle.mileage} km</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-slate-400 flex items-center">
                  <Tag className="w-3 h-3 mr-1" /> Color
                </span>
                <p className="font-semibold text-slate-800">{vehicle.exterior_color}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-slate-400 flex items-center">
                  <Calendar className="w-3 h-3 mr-1" /> Stock Date
                </span>
                <p className="font-semibold text-slate-800">{formatDate(vehicle.date_added)}</p>
              </div>
            </div>
          )}

          {/* Powertrain & Technical Specifications */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Powertrain & Architecture
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
                <span className="text-[11px] text-slate-400 font-medium">Engine</span>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{trim.engine || 'Standard'}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
                <span className="text-[11px] text-slate-400 font-medium">Transmission</span>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{trim.transmission || 'Manual'}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
                <span className="text-[11px] text-slate-400 font-medium">Drivetrain</span>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{trim.drivetrain || 'FWD'}</p>
              </div>
            </div>
          </div>

          {/* Installed Equipment & Features */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Configuration Details & Equipment
              </h4>
              <span className="text-[11px] text-teal-700 font-semibold flex items-center">
                <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                Compatibility Verified
              </span>
            </div>

            {/* Packages */}
            {config.packages && config.packages.length > 0 ? (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 block">Bundled Packages:</span>
                <div className="grid grid-cols-1 gap-2">
                  {config.packages.map((pkg) => (
                    <div
                      key={pkg.id || pkg.name}
                      className="p-3 bg-teal-50/60 border border-teal-200/80 rounded-xl text-xs flex items-start justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Box className="w-3.5 h-3.5 text-teal-700" />
                          <span className="font-bold text-teal-900">{pkg.name}</span>
                        </div>
                        <p className="text-slate-500 text-[11px]">{pkg.description}</p>
                      </div>
                      <span className="font-bold text-teal-900 whitespace-nowrap ml-3">
                        {formatCurrency(pkg.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No optional packages selected.</p>
            )}

            {/* Standalone Features */}
            {config.features && config.features.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold text-slate-700 block">
                  Configured Standalone Options:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {config.features.map((feat) => (
                    <div
                      key={feat.id || feat.name}
                      className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs flex items-center justify-between"
                    >
                      <span className="font-medium text-slate-700 flex items-center">
                        <Sparkles className="w-3 h-3 text-teal-600 mr-1.5 flex-shrink-0" />
                        {feat.name}
                      </span>
                      <span className="text-slate-500 font-mono text-[11px]">
                        +{formatCurrency(feat.additional_price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Pricing Ledger Breakdown */}
          <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2 text-xs">
            <h4 className="font-semibold text-slate-300 text-xs border-b border-slate-800 pb-2">
              Price Ledger Breakdown
            </h4>
            <div className="flex justify-between text-slate-300">
              <span>Trim Base Price ({trim.name})</span>
              <span>{formatCurrency(config.base_price || trim.base_price)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Installed Options</span>
              <span>+{formatCurrency(config.options_price || 0)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Selected Packages</span>
              <span>+{formatCurrency(config.packages_price || 0)}</span>
            </div>
            <div className="border-t border-slate-800 pt-2 flex justify-between font-bold text-sm text-teal-300">
              <span>Total Verified Price</span>
              <span>{formatCurrency(vehicle.listed_price || config.calculated_price)}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Close
          </button>
          {onConfigureSimilar && trim.model_id && (
            <button
              onClick={() => {
                onClose();
                onConfigureSimilar(trim.model_id, trim.id);
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-all shadow-sm"
            >
              Build & Customize Similar Unit →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VehicleConfigModal;
