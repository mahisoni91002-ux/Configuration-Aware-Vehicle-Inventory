import React, { useState, useEffect, useMemo } from 'react';
import {
  GitFork,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Filter,
  CheckCircle2,
  Info,
  Database,
  Search,
} from 'lucide-react';
import { getRules } from '../api/client';

export const RulesPage = () => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedType, setSelectedType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchRules = async () => {
      try {
        setLoading(true);
        const res = await getRules();
        setRules(res.data);
        setError(null);
      } catch (err) {
        setError(err.message || 'Error fetching configuration rules');
      } finally {
        setLoading(false);
      }
    };

    fetchRules();
  }, []);

  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      if (selectedType !== 'ALL' && r.rule_type !== selectedType) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = r.name?.toLowerCase().includes(q);
        const matchesDesc = r.description?.toLowerCase().includes(q);
        const matchesMsg = r.error_message?.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesMsg) return false;
      }
      return true;
    });
  }, [rules, selectedType, searchQuery]);

  const getRuleBadge = (type) => {
    switch (type) {
      case 'CONFLICT':
        return {
          label: 'Conflict Rule',
          color: 'bg-rose-50 text-rose-700 border-rose-200',
          indicator: 'bg-rose-500',
        };
      case 'REQUIRES':
      case 'PACKAGE_REQUIREMENT':
        return {
          label: 'Prerequisite Dependency',
          color: 'bg-amber-50 text-amber-700 border-amber-200',
          indicator: 'bg-amber-500',
        };
      case 'TRIM_RESTRICTION':
        return {
          label: 'Trim Tier Restriction',
          color: 'bg-purple-50 text-purple-700 border-purple-200',
          indicator: 'bg-purple-500',
        };
      default:
        return {
          label: type,
          color: 'bg-slate-100 text-slate-700 border-slate-200',
          indicator: 'bg-slate-400',
        };
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-700"></div>
        <p className="text-sm font-medium text-slate-500">Querying configuration rule engine...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-2xl text-white p-6 sm:p-8 shadow-sm">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center space-x-2 bg-teal-500/20 text-teal-300 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border border-teal-500/30">
            <Database className="w-3.5 h-3.5" />
            <span>Data-Driven Automotive Constraint Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Configuration Compatibility Rules Explorer
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            In a genuine Configuration-Aware Inventory system, compatibility logic is stored as dynamic database records rather than hardcoded throughout application code. The rules below are actively queried and enforced whenever a user builds or orders a vehicle.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search rules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs text-slate-400 font-semibold whitespace-nowrap">Rule Type:</span>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 bg-slate-50/50 text-slate-700 w-full sm:w-auto"
          >
            <option value="ALL">All Rule Categories ({rules.length})</option>
            <option value="CONFLICT">Mutual Exclusion (Conflict)</option>
            <option value="REQUIRES">Prerequisite Dependency</option>
            <option value="TRIM_RESTRICTION">Trim Tier Restriction</option>
          </select>
        </div>
      </div>

      {/* Rules List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredRules.map((rule) => {
          const badge = getRuleBadge(rule.rule_type);

          return (
            <div
              key={rule.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 hover:border-slate-300 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <span
                    className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.color}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${badge.indicator}`}></span>
                    <span>{badge.label}</span>
                  </span>
                  <span className="text-xs font-bold text-slate-900">{rule.name}</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Rule ID #{rule.id}</span>
              </div>

              {/* Logic Flow Visualization Card */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-slate-500 uppercase text-[10px]">
                    Condition Source:
                  </span>
                  <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {rule.source_property
                      ? `${rule.source_property}: ${rule.source_value}`
                      : `${rule.source_type} #${rule.source_id || 'ANY'}`}
                  </span>
                </div>

                <div className="flex items-center space-x-1 font-bold text-slate-400 text-xs">
                  <span>{rule.condition_operator}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </div>

                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-slate-500 uppercase text-[10px]">
                    Target Requirement:
                  </span>
                  <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {rule.target_property
                      ? `${rule.target_property}: ${rule.target_value}`
                      : `${rule.target_type} #${rule.target_id || 'SPEC'}`}
                  </span>
                </div>
              </div>

              {/* Explanation and Error Text */}
              <div className="space-y-1 text-xs">
                <p className="text-slate-600">{rule.description}</p>
                <div className="p-2.5 bg-rose-50/60 border border-rose-200/80 rounded-lg text-rose-800 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-rose-900 uppercase">
                      Client-Facing Human Readable Message:
                    </span>
                    <p className="font-medium text-rose-900">{rule.error_message}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RulesPage;
