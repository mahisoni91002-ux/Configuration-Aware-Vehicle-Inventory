
import React from 'react';
import { TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';

const DemandPrediction = ({ inventory = [] }) => {
  const groups = {};

  inventory.forEach((item) => {
    const config = item.configuration || {};
    const trim = config.trim || {};
    const model = trim.model || {};
    const make = model.make || {};

    const name = `${make.name || 'Unknown'} ${model.name || 'Vehicle'} - ${trim.name || 'Standard'}`;

    if (!groups[name]) {
      groups[name] = {
        name,
        sold: 0,
        reserved: 0,
        inStock: 0,
        inTransit: 0,
      };
    }

    const group = groups[name];

    if (item.stock_status === 'SOLD') group.sold++;
    if (item.stock_status === 'RESERVED') group.reserved++;
    if (item.stock_status === 'IN_STOCK') group.inStock++;
    if (item.stock_status === 'IN_TRANSIT') group.inTransit++;
  });

  const predictions = Object.values(groups).map((item) => {
    const estimatedDemand = item.sold + item.reserved;
    const level =
      estimatedDemand >= 2 ? 'High' :
      estimatedDemand === 1 ? 'Medium' : 'Low';

    const suggestedStock = Math.max(
      0,
      estimatedDemand - item.inStock - item.inTransit
    );

    return { ...item, estimatedDemand, level, suggestedStock };
  });

  const colors = {
    High: 'text-rose-700 bg-rose-50',
    Medium: 'text-amber-700 bg-amber-50',
    Low: 'text-emerald-700 bg-emerald-50',
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-teal-600" />
            Vehicle Demand Prediction
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Configuration-wise estimated demand and stock suggestions
          </p>
        </div>
        <span className="text-xs bg-teal-50 text-teal-700 px-3 py-1 rounded-full font-semibold">
          Prototype
        </span>
      </div>

      {predictions.length === 0 ? (
        <p className="text-sm text-slate-500">No inventory data available.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="p-3 text-left">Vehicle Configuration</th>
                <th className="p-3 text-center">Estimated Demand</th>
                <th className="p-3 text-center">Demand Level</th>
                <th className="p-3 text-center">Available Stock</th>
                <th className="p-3 text-center">Suggested Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {predictions.map((item) => (
                <tr key={item.name}>
                  <td className="p-3 font-semibold text-slate-800">
                    {item.name}
                  </td>
                  <td className="p-3 text-center font-bold">
                    {item.estimatedDemand} units
                  </td>
                  <td className="p-3 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${colors[item.level]}`}>
                      {item.level}
                    </span>
                  </td>
                  <td className="p-3 text-center">{item.inStock + item.inTransit}</td>
                  <td className="p-3 text-center font-bold text-teal-700">
                    {item.suggestedStock}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-slate-500 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        Prototype estimate based on recorded sold and reserved inventory.
        It is not a trained machine-learning forecast.
      </p>
    </section>
  );
};

export default DemandPrediction;
