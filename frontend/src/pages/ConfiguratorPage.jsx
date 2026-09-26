import React, { useState, useEffect, useMemo } from 'react';
import {
  Car,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Info,
  Shield,
  Layers,
  Sparkles,
  Box,
  Save,
  Check,
  ChevronRight,
  ArrowRight,
  Flame,
  RotateCcw,
} from 'lucide-react';
import {
  getMakes,
  getVehicles,
  getFeatures,
  getPackages,
  validateConfiguration,
  createConfiguration,
} from '../api/client';
import { formatCurrency } from '../utils/formatters';

export const ConfiguratorPage = ({ initialModelId, initialTrimId, setActiveTab }) => {
  // Catalog Data
  const [makes, setMakes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [features, setFeatures] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Configuration Selections
  const [selectedMakeId, setSelectedMakeId] = useState(null);
  const [selectedModelId, setSelectedModelId] = useState(null);
  const [selectedTrimId, setSelectedTrimId] = useState(null);
  const [selectedFeatureIds, setSelectedFeatureIds] = useState([]);
  const [selectedPackageIds, setSelectedPackageIds] = useState([]);

  // Validation & Pricing State (From Backend)
  const [validationResult, setValidationResult] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(null);
  const [saveError, setSaveError] = useState(null);

  // 1. Initial Data Fetch
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const [makesRes, vehRes, featRes, pkgRes] = await Promise.all([
          getMakes(),
          getVehicles(),
          getFeatures(),
          getPackages(),
        ]);
        setMakes(makesRes.data);
        setVehicles(vehRes.data);
        setFeatures(featRes.data);
        setPackages(pkgRes.data);

        // Pre-selection if directed from Vehicles or Inventory
        if (initialModelId) {
          const model = vehRes.data.find((v) => v.id === Number(initialModelId));
          if (model) {
            setSelectedMakeId(model.make_id);
            setSelectedModelId(model.id);
            if (initialTrimId) {
              setSelectedTrimId(Number(initialTrimId));
            } else if (model.trims && model.trims.length > 0) {
              setSelectedTrimId(model.trims[0].id);
            }
          }
        } else if (makesRes.data.length > 0) {
          // Default to first make & model
          const firstMake = makesRes.data[0];
          setSelectedMakeId(firstMake.id);
          const firstModel = vehRes.data.find((v) => v.make_id === firstMake.id);
          if (firstModel) {
            setSelectedModelId(firstModel.id);
            if (firstModel.trims && firstModel.trims.length > 0) {
              setSelectedTrimId(firstModel.trims[0].id);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load configurator catalog:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [initialModelId, initialTrimId]);

  // Derived filtered models and current active model & trim
  const availableModels = useMemo(() => {
    return vehicles.filter((v) => v.make_id === selectedMakeId);
  }, [vehicles, selectedMakeId]);

  const activeModel = useMemo(() => {
    return vehicles.find((v) => v.id === selectedModelId) || null;
  }, [vehicles, selectedModelId]);

  const availableTrims = useMemo(() => {
    return activeModel?.trims || [];
  }, [activeModel]);

  const activeTrim = useMemo(() => {
    return availableTrims.find((t) => t.id === selectedTrimId) || null;
  }, [availableTrims, selectedTrimId]);

  // 2. Real-time Validation whenever trim, features, or packages change
  useEffect(() => {
    if (!selectedTrimId) {
      setValidationResult(null);
      return;
    }

    let isMounted = true;
    const runValidation = async () => {
      setIsValidating(true);
      try {
        const response = await validateConfiguration({
          trim_id: selectedTrimId,
          feature_ids: selectedFeatureIds,
          package_ids: selectedPackageIds,
        });
        if (isMounted) {
          setValidationResult(response.data);
        }
      } catch (err) {
        console.error('Validation request failed:', err);
      } finally {
        if (isMounted) setIsValidating(false);
      }
    };

    // Immediate validation
    runValidation();

    return () => {
      isMounted = false;
    };
  }, [selectedTrimId, selectedFeatureIds, selectedPackageIds]);

  // Selection handlers
  const handleMakeChange = (makeId) => {
    setSelectedMakeId(makeId);
    const firstMatchingModel = vehicles.find((v) => v.make_id === makeId);
    if (firstMatchingModel) {
      setSelectedModelId(firstMatchingModel.id);
      setSelectedTrimId(firstMatchingModel.trims[0]?.id || null);
    } else {
      setSelectedModelId(null);
      setSelectedTrimId(null);
    }
    setSelectedFeatureIds([]);
    setSelectedPackageIds([]);
  };

  const handleModelChange = (modelId) => {
    setSelectedModelId(modelId);
    const model = vehicles.find((v) => v.id === modelId);
    setSelectedTrimId(model?.trims[0]?.id || null);
    setSelectedFeatureIds([]);
    setSelectedPackageIds([]);
  };

  const handleTrimChange = (trimId) => {
    setSelectedTrimId(trimId);
  };

  const toggleFeature = (featureId) => {
    setSelectedFeatureIds((prev) =>
      prev.includes(featureId) ? prev.filter((id) => id !== featureId) : [...prev, featureId]
    );
  };

  const togglePackage = (packageId) => {
    setSelectedPackageIds((prev) =>
      prev.includes(packageId) ? prev.filter((id) => id !== packageId) : [...prev, packageId]
    );
  };

  const resetConfiguration = () => {
    setSelectedFeatureIds([]);
    setSelectedPackageIds([]);
    setSaveSuccess(null);
    setSaveError(null);
  };

  // Preset Demo Builders for Quick Demonstration
  const loadDemoACompatible = () => {
    // Demo A: Fearless Plus (Top) + Tech Luxury Package (Valid)
    const nexon = vehicles.find((v) => v.name.includes('Nexon'));
    if (nexon) {
      setSelectedMakeId(nexon.make_id);
      setSelectedModelId(nexon.id);
      const fearless = nexon.trims.find((t) => t.name.includes('Fearless'));
      if (fearless) setSelectedTrimId(fearless.id);
    }
    const techPkg = packages.find((p) => p.code === 'PKG_TECH_LUXURY');
    if (techPkg) setSelectedPackageIds([techPkg.id]);
    setSelectedFeatureIds([]);
    setSaveSuccess(null);
  };

  const loadDemoBConflict = () => {
    // Demo B: Creative (Manual) + ADAS L2 Suite (Invalid Conflict!)
    const nexon = vehicles.find((v) => v.name.includes('Nexon'));
    if (nexon) {
      setSelectedMakeId(nexon.make_id);
      setSelectedModelId(nexon.id);
      const creative = nexon.trims.find((t) => t.name.includes('Creative')); // Manual
      if (creative) setSelectedTrimId(creative.id);
    }
    const adas = features.find((f) => f.code === 'FEAT_ADAS');
    if (adas) setSelectedFeatureIds([adas.id]);
    setSelectedPackageIds([]);
    setSaveSuccess(null);
  };

  const loadDemoCMissingReq = () => {
    // Demo C: Towing Hitch without AWD (Missing Prerequisite!)
    const creta = vehicles.find((v) => v.name.includes('Creta'));
    if (creta) {
      setSelectedMakeId(creta.make_id);
      setSelectedModelId(creta.id);
      const sx = creta.trims.find((t) => t.name.includes('SX (Mid)'));
      if (sx) setSelectedTrimId(sx.id);
    }
    const tow = features.find((f) => f.code === 'FEAT_TOW');
    if (tow) setSelectedFeatureIds([tow.id]);
    setSelectedPackageIds([]);
    setSaveSuccess(null);
  };

  // Save Configuration to Database
  const handleSaveConfiguration = async () => {
    if (!validationResult || !validationResult.is_valid) return;
    setSaveLoading(true);
    setSaveError(null);
    try {
      const response = await createConfiguration({
        trim_id: selectedTrimId,
        feature_ids: selectedFeatureIds,
        package_ids: selectedPackageIds,
      });
      setSaveSuccess(response.data);
    } catch (err) {
      setSaveError(err.response?.data?.detail?.message || 'Error saving configuration');
    } finally {
      setSaveLoading(false);
    }
  };

  // Group features by Category
  const categorizedFeatures = useMemo(() => {
    const groups = {};
    features.forEach((feat) => {
      const cat = feat.category || 'Other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(feat);
    });
    return groups;
  }, [features]);

  // Set of features bundled in currently selected packages
  const bundledFeatureIdsInSelectedPackages = useMemo(() => {
    const set = new Set();
    selectedPackageIds.forEach((pkgId) => {
      const pkg = packages.find((p) => p.id === pkgId);
      if (pkg && pkg.features) {
        pkg.features.forEach((f) => set.add(f.id));
      }
    });
    return set;
  }, [selectedPackageIds, packages]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-700"></div>
        <p className="text-sm font-medium text-slate-500">Loading vehicle configuration catalog...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header and Quick Demo Presets */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-teal-100 text-teal-800 rounded-lg">
              <Wrench className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Interactive Vehicle Configurator
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Build your personalized vehicle. Compatibility rules and pricing are evaluated in real time.
          </p>
        </div>

        {/* Quick Demo Test Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center">
            <Flame className="w-3.5 h-3.5 mr-1 text-amber-500" /> Presets:
          </span>
          <button
            onClick={loadDemoACompatible}
            className="text-xs px-2.5 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 rounded-lg font-medium transition-all"
            title="Load valid Fearless Plus + Tech Luxury Package build"
          >
            Demo A: Valid Build
          </button>
          <button
            onClick={loadDemoBConflict}
            className="text-xs px-2.5 py-1.5 bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 rounded-lg font-medium transition-all"
            title="Load Manual Transmission + ADAS conflict"
          >
            Demo B: Conflict
          </button>
          <button
            onClick={loadDemoCMissingReq}
            className="text-xs px-2.5 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 rounded-lg font-medium transition-all"
            title="Load Towing Hitch without AWD requirement"
          >
            Demo C: Missing Req
          </button>
          <button
            onClick={resetConfiguration}
            className="text-xs p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all"
            title="Reset options"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Configurator Layout (Left: Steps / Right: Live Sticky Summary) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Step-by-Step Selection Panels (Cols 1-7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* STEP 1: Select Make */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center space-x-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                1
              </span>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Select Manufacturer (Make)
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {makes.map((make) => {
                const isSelected = selectedMakeId === make.id;
                return (
                  <button
                    key={make.id}
                    onClick={() => handleMakeChange(make.id)}
                    className={`p-4 rounded-xl border text-center font-bold text-sm transition-all ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {make.name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 2: Select Model */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center space-x-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                2
              </span>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Select Vehicle Model
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {availableModels.map((model) => {
                const isSelected = selectedModelId === model.id;
                return (
                  <button
                    key={model.id}
                    onClick={() => handleModelChange(model.id)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-teal-700 bg-teal-50/50 ring-2 ring-teal-600/20'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 text-[10px]">
                        {model.body_type}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">{model.model_year}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 mt-2">{model.name}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{model.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 3: Select Trim */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                  3
                </span>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Select Powertrain & Trim Level
                </h3>
              </div>
              <span className="text-xs text-slate-400">{availableTrims.length} Trims Available</span>
            </div>

            <div className="space-y-2.5">
              {availableTrims.map((trim) => {
                const isSelected = selectedTrimId === trim.id;
                return (
                  <div
                    key={trim.id}
                    onClick={() => handleTrimChange(trim.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-teal-700 bg-teal-50/40 ring-2 ring-teal-600/30'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="vehicleTrim"
                          checked={isSelected}
                          onChange={() => handleTrimChange(trim.id)}
                          className="text-teal-600 focus:ring-teal-500 h-4 w-4"
                        />
                        <h4 className="text-sm font-bold text-slate-900">{trim.name}</h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
                        <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                          {trim.engine}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                          {trim.transmission}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 font-medium font-mono">
                          {trim.drivetrain}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-400 font-medium">Base MSRP</span>
                      <p className="text-sm font-extrabold text-slate-900">
                        {formatCurrency(trim.base_price)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* STEP 4: Select Features / Options */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                  4
                </span>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Select Individual Options & Features
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {selectedFeatureIds.length} Selected
              </span>
            </div>

            <div className="space-y-5">
              {Object.entries(categorizedFeatures).map(([category, items]) => (
                <div key={category} className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {category}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {items.map((feat) => {
                      const isSelected = selectedFeatureIds.includes(feat.id);
                      const isBundled = bundledFeatureIdsInSelectedPackages.has(feat.id);

                      return (
                        <div
                          key={feat.id}
                          onClick={() => toggleFeature(feat.id)}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                            isSelected
                              ? 'border-teal-700 bg-teal-50/30'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-start justify-between">
                              <span className="font-bold text-xs text-slate-900 flex items-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected || isBundled}
                                  onChange={() => {}}
                                  className="rounded text-teal-600 focus:ring-teal-500 mr-2 h-4 w-4"
                                />
                                {feat.name}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 pl-6">
                              {feat.description}
                            </p>
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs pl-6">
                            {isBundled ? (
                              <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                                Included in Package
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold text-slate-800">
                                +{formatCurrency(feat.additional_price)}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* STEP 5: Select Bundled Packages */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                  5
                </span>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Select Bundled Equipment Packages
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {selectedPackageIds.length} Selected
              </span>
            </div>

            <div className="space-y-3">
              {packages.map((pkg) => {
                const isSelected = selectedPackageIds.includes(pkg.id);
                return (
                  <div
                    key={pkg.id}
                    onClick={() => togglePackage(pkg.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-teal-700 bg-teal-50/40 ring-2 ring-teal-600/30'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="rounded text-teal-600 focus:ring-teal-500 h-4 w-4"
                          />
                          <h4 className="text-sm font-extrabold text-slate-900 flex items-center">
                            <Box className="w-4 h-4 mr-1.5 text-teal-700" />
                            {pkg.name}
                          </h4>
                        </div>
                        <p className="text-xs text-slate-500 pl-6">{pkg.description}</p>
                      </div>
                      <div className="text-right pl-6 sm:pl-0">
                        <span className="text-xs font-extrabold text-teal-800">
                          +{formatCurrency(pkg.price)}
                        </span>
                      </div>
                    </div>

                    {/* Included Features Tags */}
                    {pkg.features && pkg.features.length > 0 && (
                      <div className="mt-3 pl-6 flex flex-wrap gap-1.5 items-center">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">
                          Includes:
                        </span>
                        {pkg.features.map((f) => (
                          <span
                            key={f.id}
                            className="text-[11px] font-medium px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md border border-slate-200"
                          >
                            {f.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Persistent Sticky Live Summary & Validator (Cols 8-12) */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400">
                  Build Summary
                </span>
                {isValidating && (
                  <span className="text-[11px] text-teal-200 animate-pulse">Evaluating rules...</span>
                )}
              </div>
              <h3 className="text-base font-extrabold">
                {activeModel?.name || 'Select Model'} — {activeTrim?.name || 'Select Trim'}
              </h3>
              <p className="text-xs text-slate-300">
                {activeTrim?.engine} • {activeTrim?.transmission} • {activeTrim?.drivetrain}
              </p>
            </div>

            {/* Validation State Banner */}
            <div className="p-5 border-b border-slate-100">
              {validationResult?.is_valid ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 text-emerald-900">
                  <div className="flex items-center space-x-2 font-bold text-sm text-emerald-800">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>Configuration Valid</span>
                  </div>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    All powertrain constraints, option rules, and package dependencies are satisfied.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-2 text-rose-900">
                  <div className="flex items-center space-x-2 font-bold text-sm text-rose-800">
                    <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                    <span>Configuration Not Available</span>
                  </div>

                  {/* Human-Readable Conflict List */}
                  {validationResult?.conflicts?.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-rose-900 block">Conflicts Detected:</span>
                      <ul className="list-disc list-inside text-xs text-rose-800 space-y-0.5">
                        {validationResult.conflicts.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Human-Readable Missing Requirements */}
                  {validationResult?.missing_requirements?.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <span className="text-[11px] font-bold text-rose-900 block">
                        Missing Prerequisites:
                      </span>
                      <ul className="list-disc list-inside text-xs text-rose-800 space-y-0.5">
                        {validationResult.missing_requirements.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Informational Warnings (e.g. Bundled Deduplication) */}
              {validationResult?.warnings?.length > 0 && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 space-y-1">
                  <div className="flex items-center space-x-1 font-bold text-[11px] text-amber-900">
                    <Info className="w-3.5 h-3.5" />
                    <span>Package Pricing Notice</span>
                  </div>
                  {validationResult.warnings.map((w, idx) => (
                    <p key={idx} className="text-[11px] text-amber-700">
                      {w}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Price Ledger */}
            <div className="p-5 space-y-3 bg-slate-50/50">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Price Calculation
              </h4>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Base Vehicle ({activeTrim?.name})</span>
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(validationResult?.base_price || activeTrim?.base_price || 0)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Standalone Options ({selectedFeatureIds.length})</span>
                  <span className="font-semibold text-slate-800">
                    +{formatCurrency(validationResult?.options_price || 0)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Equipment Packages ({selectedPackageIds.length})</span>
                  <span className="font-semibold text-slate-800">
                    +{formatCurrency(validationResult?.packages_price || 0)}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2.5 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-slate-900">Total Configuration Price</span>
                  <span className="text-xl font-extrabold text-teal-800">
                    {formatCurrency(validationResult?.total_price || activeTrim?.base_price || 0)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="p-5 bg-white border-t border-slate-100 space-y-2">
              <button
                disabled={!validationResult?.is_valid || saveLoading}
                onClick={handleSaveConfiguration}
                className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-2 ${
                  validationResult?.is_valid
                    ? 'bg-teal-700 hover:bg-teal-800 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {saveLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    <span>Saving Configuration...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Valid Configuration</span>
                  </>
                )}
              </button>

              {saveError && (
                <p className="text-xs text-rose-600 font-medium text-center">{saveError}</p>
              )}

              {saveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-2 text-center">
                  <p className="font-bold flex items-center justify-center">
                    <Check className="w-4 h-4 mr-1 text-emerald-600" /> Configuration Saved
                    Successfully!
                  </p>
                  <button
                    onClick={() => setActiveTab('configurations')}
                    className="text-[11px] font-bold text-teal-700 underline hover:text-teal-800"
                  >
                    View in Configurations Tab →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfiguratorPage;
