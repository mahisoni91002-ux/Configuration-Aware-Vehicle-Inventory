/**
 * Centralized API client for communicating with the FastAPI backend.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getHealth = () => api.get('/health');
export const getSystemInfo = () => api.get('/info');

// Vehicles & Trims
export const getMakes = () => api.get('/makes');
export const getVehicles = (makeId) => api.get('/vehicles', { params: { make_id: makeId } });
export const getVehicleById = (id) => api.get(`/vehicles/${id}`);
export const getTrims = (modelId) => api.get('/trims', { params: { model_id: modelId } });

// Features, Packages & Rules
export const getFeatures = (category) => api.get('/features', { params: { category } });
export const getPackages = () => api.get('/packages');
export const getRules = (ruleType) => api.get('/rules', { params: { rule_type: ruleType } });

// Configurations
export const getConfigurations = () => api.get('/configurations');
export const validateConfiguration = (payload) => api.post('/configurations/validate', payload);
export const createConfiguration = (payload) => api.post('/configurations', payload);

// Inventory
export const getInventory = (params = {}) => api.get('/inventory', { params });

export default api;
