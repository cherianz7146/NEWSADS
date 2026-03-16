import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '../components/AdminLayout';
import { apiFetch } from '../utils/api';
import {
  ExclamationTriangleIcon,
  ArrowPathIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

interface Detection {
  _id: string;
  label: string;
  probability: number; // can be 0–1 or 0–100
  detectedAt: string;
  propertyName?: string;
  propertyId?: {
    _id: string;
    name: string;
  };
}

interface Plantation {
  _id: string;
  name: string;
  plantation?: {
    name?: string;
  };
}

type RiskLevel = 'high' | 'medium' | 'low';

interface PlantationRisk {
  id: string;
  name: string;
  totalDetections: number;
  recent24hDetections: number;
  recent7dDetections: number;
  highestProbability: number; // normalized 0–1
  lastDetectionAt: string | null;
  riskScore: number;
  riskLevel: RiskLevel;
  topAnimal: string | null;
  topAnimalCount: number;
  animals: { label: string; count: number }[];
}

interface AnimalStat {
  label: string;
  count: number;
  percentage: number;
}

const normalizeProbability = (value: number | undefined | null): number => {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return value > 1 ? value / 100 : value;
};

const AdminPredictionPage: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [plantations, setPlantations] = useState<Plantation[]>([]);
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<RiskLevel | 'all'>('high');
  const [selectedPlantationId, setSelectedPlantationId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [detectionsRes, plantationsRes] = await Promise.all([
          apiFetch<{ success: boolean; data: Detection[] }>('/api/detections?limit=1000'),
          apiFetch<Plantation[]>('/api/plantations')
        ]);

        if (!detectionsRes.data || !('data' in detectionsRes.data)) {
          throw new Error('Unexpected response from detections API');
        }

        setDetections(detectionsRes.data.data || []);
        setPlantations(plantationsRes.data || []);
      } catch (err: any) {
        console.error('Failed to load detections for prediction module:', err);
        setError(err.message || 'Failed to load detection data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const plantationRisks: PlantationRisk[] = useMemo(() => {
    if (!plantations || plantations.length === 0) return [];

    const now = new Date();

    type Acc = {
      id: string;
      name: string;
      totalDetections: number;
      recent24hDetections: number;
      recent7dDetections: number;
      highestProbability: number;
      lastDetectionAt: string | null;
      riskScore: number;
      animalCounts: Record<string, { count: number }>;
    };

    const byPlantation: Record<string, Acc> = {};
    const nameToId: Record<string, string> = {};

    // Initialize all registered plantations so ones with zero detections are included
    for (const p of plantations) {
      const id = p._id;
      const name = p.plantation?.name || p.name;
      byPlantation[id] = {
        id,
        name,
        totalDetections: 0,
        recent24hDetections: 0,
        recent7dDetections: 0,
        highestProbability: 0,
        lastDetectionAt: null,
        riskScore: 0,
        animalCounts: {}
      };

      if (name) {
        nameToId[name.toLowerCase()] = id;
      }
    }

    // Aggregate detections per registered plantation (prefer propertyId, fall back to matching name)
    for (const det of detections) {
      let propertyId = det.propertyId?._id;

      if (!propertyId) {
        const nameKey = (det.propertyName || det.propertyId?.name || '').toLowerCase();
        if (nameKey && nameToId[nameKey]) {
          propertyId = nameToId[nameKey];
        }
      }

      if (!propertyId || !byPlantation[propertyId]) {
        // Detection not linked to a registered plantation; skip for ranking,
        // but it will still be counted in global stats.
        continue;
      }

      const group = byPlantation[propertyId];
      group.totalDetections += 1;

      const detectedAtDate = det.detectedAt ? new Date(det.detectedAt) : null;
      const hoursAgo =
        detectedAtDate && !Number.isNaN(detectedAtDate.getTime())
          ? (now.getTime() - detectedAtDate.getTime()) / (1000 * 60 * 60)
          : null;

      let timeWeight = 0.5;
      if (hoursAgo !== null) {
        if (hoursAgo <= 24) {
          timeWeight = 3;
          group.recent24hDetections += 1;
          group.recent7dDetections += 1;
        } else if (hoursAgo <= 24 * 7) {
          timeWeight = 1.5;
          group.recent7dDetections += 1;
        }
      }

      const probability = normalizeProbability(det.probability);
      // Risk score is driven primarily by detection count and recency
      group.riskScore += 1 * timeWeight;
      if (probability > group.highestProbability) {
        group.highestProbability = probability;
      }

      if (!group.lastDetectionAt || (detectedAtDate && detectedAtDate > new Date(group.lastDetectionAt))) {
        group.lastDetectionAt = det.detectedAt;
      }

      const animalKey = det.label || 'Unknown';
      if (!group.animalCounts[animalKey]) {
        group.animalCounts[animalKey] = { count: 0 };
      }
      group.animalCounts[animalKey].count += 1;
    }

    const provisional: PlantationRisk[] = Object.values(byPlantation).map((acc) => {
      const animalsArray = Object.entries(acc.animalCounts)
        .map(([label, data]) => ({ label, count: data.count }))
        .sort((a, b) => b.count - a.count);

      const top = animalsArray[0] ?? null;

      return {
        id: acc.id,
        name: acc.name,
        totalDetections: acc.totalDetections,
        recent24hDetections: acc.recent24hDetections,
        recent7dDetections: acc.recent7dDetections,
        highestProbability: acc.highestProbability,
        lastDetectionAt: acc.lastDetectionAt,
        riskScore: acc.riskScore,
        riskLevel: 'low', // temporary, set below
        topAnimal: top ? top.label : null,
        topAnimalCount: top ? top.count : 0,
        animals: animalsArray
      };
    });

    if (provisional.length === 0) return [];

    // Rank plantations strictly by total detections (most detections = highest risk)
    const sorted = [...provisional].sort((a, b) => b.totalDetections - a.totalDetections);

    const nonZeroCount = sorted.filter((p) => p.totalDetections > 0).length;
    const highCount = nonZeroCount > 0 ? Math.max(1, Math.ceil(nonZeroCount * 0.3)) : 0;
    const mediumCount = nonZeroCount > 0 ? Math.ceil(nonZeroCount * 0.3) : 0;

    sorted.forEach((plant, index) => {
      if (plant.totalDetections === 0) {
        plant.riskLevel = 'low';
      } else if (index < highCount) {
        plant.riskLevel = 'high';
      } else if (index < highCount + mediumCount) {
        plant.riskLevel = 'medium';
      } else {
        plant.riskLevel = 'low';
      }
    });

    return sorted;
  }, [detections, plantations]);

  const filteredPlantations = useMemo(() => {
    if (selectedRiskFilter === 'all') return plantationRisks;
    return plantationRisks.filter((p) => p.riskLevel === selectedRiskFilter);
  }, [plantationRisks, selectedRiskFilter]);

  const highRiskCount = plantationRisks.filter((p) => p.riskLevel === 'high').length;
  const mediumRiskCount = plantationRisks.filter((p) => p.riskLevel === 'medium').length;
  const lowRiskCount = plantationRisks.filter((p) => p.riskLevel === 'low').length;

  const globalAnimalStats: AnimalStat[] = useMemo(() => {
    if (!detections || detections.length === 0) return [];

    const counts: Record<string, number> = {};
    for (const det of detections) {
      const key = det.label || 'Unknown';
      counts[key] = (counts[key] || 0) + 1;
    }

    const total = detections.length || 1;

    return Object.entries(counts)
      .map(([label, count]) => ({
        label,
        count,
        percentage: (count / total) * 100
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [detections]);

  const selectedPlantation =
    selectedPlantationId != null
      ? plantationRisks.find((p) => p.id === selectedPlantationId) || plantationRisks[0]
      : plantationRisks[0];

  const formatDateTime = (value: string | null) => {
    if (!value) return 'No detections yet';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Invalid date';
    return date.toLocaleString();
  };

  const formatRiskLabel = (level: RiskLevel) => {
    switch (level) {
      case 'high':
        return 'High Risk';
      case 'medium':
        return 'Medium Risk';
      case 'low':
      default:
        return 'Low Risk';
    }
  };

  const riskBadgeClasses = (level: RiskLevel) => {
    switch (level) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Animal Risk Prediction</h1>
                <p className="text-sm text-gray-500">
                  Uses actual detection history to highlight plantations with the highest wildlife risk.
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-800">Failed to load prediction data</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* KPI cards */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Plantations</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">{plantations.length}</p>
                <p className="mt-1 text-xs text-gray-500">registered plantations</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <ShieldCheckIcon className="h-6 w-6 text-emerald-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">High Risk</p>
                <p className="mt-1 text-2xl font-bold text-red-600">{highRiskCount}</p>
                <p className="mt-1 text-xs text-red-500">needs immediate attention</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Medium Risk</p>
                <p className="mt-1 text-2xl font-bold text-yellow-600">{mediumRiskCount}</p>
                <p className="mt-1 text-xs text-yellow-600">monitor closely</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                <ChartBarIcon className="h-6 w-6 text-yellow-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Low Risk</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600">{lowRiskCount}</p>
                <p className="mt-1 text-xs text-emerald-600">currently stable</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <ShieldCheckIcon className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </section>

          {/* Plantation risk table */}
          <section className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-900">Plantation Risk Overview</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                  {plantationRisks.length} plantations
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="inline-flex rounded-lg bg-gray-50 p-1">
                  {(['all', 'high', 'medium', 'low'] as const).map((level) => {
                    const label =
                      level === 'all'
                        ? 'All'
                        : level === 'high'
                        ? 'High'
                        : level === 'medium'
                        ? 'Medium'
                        : 'Low';
                    const isActive = selectedRiskFilter === level;
                    return (
                      <button
                        key={level}
                        onClick={() => setSelectedRiskFilter(level)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                          isActive ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  <ArrowPathIcon className="h-4 w-4" />
                  Refresh
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mx-auto" />
                  <p className="mt-4 text-sm text-gray-500">Analyzing recent detections...</p>
                </div>
              </div>
            ) : plantationRisks.length === 0 ? (
              <div className="py-16 text-center">
                <EyeIcon className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700">No detection data available yet</p>
                <p className="mt-1 text-xs text-gray-500">
                  Once detections start coming in from plantations, this module will highlight risk levels.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Plantation
                      </th>
                      <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Risk Level
                      </th>
                      <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Recent (24h)
                      </th>
                      <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Last 7 days
                      </th>
                      <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Total Detections
                      </th>
                      <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Top Animal
                      </th>
                      <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Max Confidence
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Last Detection
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {filteredPlantations.map((plantation, index) => {
                      const isSelected = selectedPlantation && selectedPlantation.id === plantation.id;
                      return (
                        <motion.tr
                          key={plantation.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className={`hover:bg-gray-50 cursor-pointer ${
                            isSelected ? 'bg-emerald-50/60' : ''
                          }`}
                          onClick={() => setSelectedPlantationId(plantation.id)}
                        >
                          <td className="px-5 py-4 text-sm text-gray-900">
                            <div className="flex flex-col">
                              <span className="font-semibold">{plantation.name}</span>
                              <span className="mt-0.5 text-xs text-gray-500">
                                Risk score: {plantation.riskScore.toFixed(2)}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm text-center">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${riskBadgeClasses(
                                plantation.riskLevel
                              )}`}
                            >
                              {formatRiskLabel(plantation.riskLevel)}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-sm text-center text-gray-900">
                            {plantation.recent24hDetections}
                          </td>
                          <td className="px-5 py-4 text-sm text-center text-gray-900">
                            {plantation.recent7dDetections}
                          </td>
                          <td className="px-5 py-4 text-sm text-center text-gray-900">
                            {plantation.totalDetections}
                          </td>
                          <td className="px-5 py-4 text-sm text-center text-gray-900">
                            {plantation.topAnimal ? `${plantation.topAnimal} (${plantation.topAnimalCount})` : '—'}
                          </td>
                          <td className="px-5 py-4 text-sm text-center text-gray-900">
                            {(plantation.highestProbability * 100).toFixed(1)}%
                          </td>
                          <td className="px-5 py-4 text-sm text-right text-gray-700">
                            {formatDateTime(plantation.lastDetectionAt)}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Graphs: global top animals + selected plantation breakdown */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Global top animals */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Frequent Animals (All Plantations)</h3>
              {globalAnimalStats.length === 0 ? (
                <div className="py-8 text-center text-sm text-gray-500">No detection data available.</div>
              ) : (
                <div className="space-y-4">
                  {globalAnimalStats.map((animal, index) => (
                    <div key={animal.label} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-gray-500 w-6">#{index + 1}</span>
                          <span className="text-sm font-semibold text-gray-900">{animal.label}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-gray-700">{animal.count}</span>
                          <span className="text-xs font-semibold text-emerald-600 w-12 text-right">
                            {animal.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${animal.percentage}%` }}
                          transition={{ duration: 0.8 }}
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected plantation breakdown */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Risk Breakdown by Plantation</h3>
              {selectedPlantation ? (
                <>
                  <p className="text-sm text-gray-500 mb-4">
                    For&nbsp;
                    <span className="font-semibold text-gray-900">{selectedPlantation.name}</span>, the system
                    estimates future animal risk based on its detection history.
                    {selectedPlantation.totalDetections > 0 ? (
                      <>
                        &nbsp;This plantation is currently categorized as&nbsp;
                        <span className="font-semibold">
                          {formatRiskLabel(selectedPlantation.riskLevel)}
                        </span>
                        , with {selectedPlantation.totalDetections} detection
                        {selectedPlantation.totalDetections > 1 ? 's' : ''} so far. The most likely visitor in the
                        coming days is the animal that appears most frequently below.
                      </>
                    ) : (
                      <>
                        &nbsp;No animals have been detected here yet, so it is considered&nbsp;
                        <span className="font-semibold">Low Risk / idle</span> at the moment.
                      </>
                    )}
                  </p>
                  {selectedPlantation.animals.length === 0 ? (
                    <div className="py-8 text-center text-sm text-gray-500">No detections for this plantation.</div>
                  ) : (
                    <div className="space-y-3">
                      {selectedPlantation.animals.map((animal) => {
                        const percentage =
                          (animal.count / Math.max(selectedPlantation.totalDetections, 1)) * 100;
                        return (
                          <div key={animal.label} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-900">{animal.label}</span>
                              <span className="text-xs font-semibold text-gray-700">
                                {animal.count} detections ({percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 0.8 }}
                                className="h-full bg-gradient-to-r from-orange-500 to-red-500"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <div className="py-8 text-center text-sm text-gray-500">
                  No plantation selected. Click a row in the table above to view details.
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </AdminLayout>
  );
};

export default AdminPredictionPage;


