import React, { useState, useEffect } from 'react';
import { fetchPlaybooks, deployPlaybook } from '../services/api';
import { computePlaybooks } from '../data/defaultPlaybooks';

export default function EmergencyPlaybooks({ missionDayId, onNavigate, onRefresh }) {
  const [playbooks, setPlaybooks] = useState(() => computePlaybooks(75));
  const [selectedKey, setSelectedKey] = useState('spaceflight_nephrolithiasis');
  const [astronautWeight, setAstronautWeight] = useState(75);
  const [syncing, setSyncing] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [severity, setSeverity] = useState(4);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [deployResult, setDeployResult] = useState(null);
  const [error, setError] = useState(null);

  const loadPlaybooks = async (weight) => {
    setPlaybooks(computePlaybooks(weight));
    try {
      setError(null);
      setSyncing(true);
      const data = await fetchPlaybooks(weight);
      if (data && data.length > 0) {
        setPlaybooks(data);
      }
    } catch (err) {
      console.warn('Playbooks background sync notice:', err);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    loadPlaybooks(astronautWeight);
  }, [astronautWeight]);

  const activeProtocol = playbooks.find((p) => p.condition_key === selectedKey) || playbooks[0];

  const handleDeploy = async () => {
    if (!missionDayId || !activeProtocol) return;
    setDeploying(true);
    setDeployResult(null);
    setError(null);

    try {
      const payload = {
        mission_day_id: missionDayId,
        condition_key: activeProtocol.condition_key,
        severity: parseInt(severity, 10),
        notes: clinicalNotes.trim() || `CMO Emergency Protocol Triggered: ${activeProtocol.title}`,
      };

      const result = await deployPlaybook(payload);
      setDeployResult(result);
      if (onRefresh) {
        await onRefresh(false);
      }
    } catch (err) {
      console.error('Emergency playbook deployment failed:', err);
      setError(err?.response?.data?.detail || 'Failed to deploy emergency protocol to flight checklist.');
    } finally {
      setDeploying(false);
    }
  };

  const getUrgencyTextColor = (urgency) => {
    const u = (urgency || '').toUpperCase();
    if (u.includes('CRITICAL') || u.includes('IMMEDIATE')) return 'text-red-500';
    if (u.includes('URGENT')) return 'text-amber-500';
    return 'text-zinc-400';
  };

  const actionSteps = activeProtocol?.clinical_action_steps || activeProtocol?.procedure_steps || [];

  return (
    <div className="bg-zinc-950">
      {/* Sub-header Bar with Crew Mass Dosing Tuner */}
      <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider font-mono">
              Microgravity Emergency Clinical Playbooks
            </h1>
            {syncing && (
              <span className="text-[10px] font-mono text-zinc-500 uppercase">SYNCING</span>
            )}
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            NASA-STD-3001 CMO Level 4 formulary, mass-adjusted dosing, stowage locators, and checklist injection
          </p>
        </div>

        {/* Crew Mass Tuner */}
        <div className="flex items-center space-x-4 border border-zinc-800 bg-zinc-950 px-3 py-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
            CREW MASS:
          </span>
          <input
            type="range"
            min="50"
            max="115"
            step="1"
            value={astronautWeight}
            onChange={(e) => setAstronautWeight(Number(e.target.value))}
            className="w-32 accent-zinc-200 bg-zinc-800 h-1 cursor-pointer"
          />
          <span className="text-xs font-mono font-semibold text-zinc-100 tabular-nums w-12 text-right">
            {astronautWeight} kg
          </span>
        </div>
      </div>

      {error && (
        <div className="px-4 py-2.5 border-b border-red-500/40 bg-red-950/20 text-red-400 text-xs font-mono">
          ERROR: {error}
        </div>
      )}

      {deployResult && (
        <div className="px-4 py-3 border-b border-zinc-700 bg-zinc-900/70 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono text-zinc-200">
            DEPLOYED {deployResult.deployed_tasks_count} CLINICAL TASKS FOR{' '}
            <span className="font-semibold text-zinc-100">{deployResult.protocol_title}</span> //{' '}
            <span className="text-zinc-400">
              {deployResult.recommended_medication?.name} ({deployResult.recommended_medication?.calculated_dose})
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('dashboard')}
            className="px-2.5 py-1 rounded-[2px] border border-zinc-600 bg-zinc-950 hover:border-zinc-400 text-[11px] font-mono text-zinc-100 uppercase cursor-pointer"
          >
            VIEW DAILY CHECKLIST
          </button>
        </div>
      )}

      {/* Main 12-Col Hairline Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-zinc-800 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800">
        {/* Left: Scenario List (5 cols) */}
        <div className="lg:col-span-5 divide-y divide-zinc-800">
          <div className="px-4 py-2 bg-zinc-900/50 flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span className="uppercase tracking-wider">EMERGENCY SCENARIOS ({playbooks.length})</span>
            <span>SELECT PROTOCOL</span>
          </div>

          <div className="divide-y divide-zinc-800">
            {playbooks.map((p) => {
              const isSelected = p.condition_key === selectedKey;
              return (
                <button
                  key={p.condition_key}
                  type="button"
                  onClick={() => setSelectedKey(p.condition_key)}
                  className={`w-full p-4 text-left transition-colors cursor-pointer border-l-2 ${
                    isSelected
                      ? 'border-zinc-100 bg-zinc-900/70'
                      : 'border-transparent bg-zinc-950 hover:bg-zinc-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider mb-1">
                    <span className="text-zinc-500 truncate">{p.category}</span>
                    <span className={`font-semibold shrink-0 ${getUrgencyTextColor(p.urgency_tier)}`}>
                      {p.urgency_tier}
                    </span>
                  </div>

                  <div className="text-sm font-medium text-zinc-100">{p.title}</div>

                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                    <span className="truncate max-w-[200px]">{p.primary_drug?.name}</span>
                    <span className="text-zinc-500 shrink-0">{p.nasa_code}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Protocol & Pharmacopeia Detail Viewer (7 cols) */}
        {activeProtocol && (
          <div className="lg:col-span-7 divide-y divide-zinc-800">
            {/* Protocol Header */}
            <div className="p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider">
                <span className={`font-semibold ${getUrgencyTextColor(activeProtocol.urgency_tier)}`}>
                  {activeProtocol.urgency_tier}
                </span>
                <span className="text-zinc-400">{activeProtocol.nasa_code}</span>
              </div>
              <h2 className="text-base font-semibold text-zinc-100">{activeProtocol.title}</h2>
              <p className="text-xs text-zinc-400 leading-relaxed">{activeProtocol.description}</p>
            </div>

            {/* Primary Pharmacological Intervention */}
            {activeProtocol.primary_drug && (
              <div>
                <div className="px-4 py-2 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-zinc-100 uppercase tracking-wider font-semibold">
                    PRIMARY INTERVENTION: {activeProtocol.primary_drug.name}
                  </span>
                  <span className="text-zinc-500">{activeProtocol.primary_drug.drug_class}</span>
                </div>

                {/* Weight-Calculated Dose Table */}
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800 border-b border-zinc-800">
                  <div className="p-3 sm:col-span-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                      MASS-ADJUSTED DOSE ({astronautWeight} KG)
                    </span>
                    <span className="text-sm font-mono font-semibold text-zinc-100 tabular-nums mt-1 block">
                      {activeProtocol.primary_drug.calculated_dose}
                    </span>
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                      24H CEILING
                    </span>
                    <span className="text-xs font-mono text-amber-500 mt-1 block">
                      {activeProtocol.primary_drug.max_24h_limit}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800 border-b border-zinc-800 text-xs">
                  <div className="p-3">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 block">ROUTE</span>
                    <span className="text-zinc-200 mt-0.5 block">{activeProtocol.primary_drug.route}</span>
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 block">
                      STOWAGE KIT LOCATION
                    </span>
                    <span className="font-mono text-zinc-200 mt-0.5 block">
                      {activeProtocol.primary_drug.kit_location}
                    </span>
                  </div>
                </div>

                <div className="p-3 border-b border-zinc-800 bg-amber-950/15 border-l-2 border-l-amber-500">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-500 block">
                    MICROGRAVITY PHYSIOLOGICAL ADVISORY
                  </span>
                  <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">
                    {activeProtocol.primary_drug.microgravity_advisory}
                  </p>
                </div>
              </div>
            )}

            {/* Secondary Medication */}
            {activeProtocol.secondary_drug && (
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-zinc-300 uppercase tracking-wider font-semibold">
                    ADJUNCT THERAPY: {activeProtocol.secondary_drug.name}
                  </span>
                  <span className="text-zinc-500">{activeProtocol.secondary_drug.route}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  <div className="text-zinc-400">
                    DOSE: <span className="text-zinc-200">{activeProtocol.secondary_drug.calculated_dose}</span>
                  </div>
                  <div className="text-zinc-400">
                    STOWAGE: <span className="text-zinc-200">{activeProtocol.secondary_drug.kit_location}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Standardized Procedure Steps */}
            <div>
              <div className="px-4 py-2 bg-zinc-900/50 border-b border-zinc-800 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                Standardized Procedure Steps
              </div>
              <div className="divide-y divide-zinc-800/80">
                {actionSteps.map((step, idx) => (
                  <div key={idx} className="px-4 py-2.5 flex items-start space-x-3 text-xs text-zinc-300">
                    <span className="font-mono text-zinc-500 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Deploy Emergency Protocol Bar */}
            <div className="p-4 bg-zinc-900/40 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                    Clinical Severity (1–5)
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-[2px] px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-500"
                  >
                    <option value={1}>1 - Mild / Watchful Waiting</option>
                    <option value={2}>2 - Moderate / Ambulatory Impairment</option>
                    <option value={3}>3 - Serious / Operational Restriction</option>
                    <option value={4}>4 - Severe / Incapacitating</option>
                    <option value={5}>5 - Critical / Immediate Threat</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                    Operational Medical Notes
                  </label>
                  <input
                    type="text"
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder="Optional CMO diagnostic note..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-[2px] px-2.5 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleDeploy}
                  disabled={deploying}
                  className="px-4 py-2 rounded-[2px] border border-zinc-600 bg-zinc-100 hover:bg-white text-zinc-950 font-mono font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deploying ? 'DEPLOYING TO CHECKLIST...' : 'DEPLOY PROTOCOL TO CHECKLIST'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
