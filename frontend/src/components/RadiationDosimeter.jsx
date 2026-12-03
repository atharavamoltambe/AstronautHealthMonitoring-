import React, { useState, useEffect } from 'react';
import { fetchRadiationStatus, resetSPE, DEFAULT_MISSION_DAY_ID } from '../services/api';

const DEFAULT_RADIATION_DATA = {
  storm_active: false,
  operational_status: 'NOMINAL',
  operational_advisory:
    'Ambient galactic cosmic ray (GCR) exposure rate is within acceptable deep-space physiological baseline thresholds under NASA-STD-3001 Vol 1.',
  shielding_status: 'Passive Water-Wall Storm Shelter (20 g/cm²)',
  metrics: {
    hourly_rate_msv: 0.075,
    daily_projected_msv: 1.8,
    cumulative_30d_msv: 14.2,
    cumulative_career_msv: 216.3,
  },
  compliance: {
    pct_30d_used: 5.7,
    pct_career_used: 36.1,
    status_30d: 'WITHIN_LIMITS',
    status_career: 'WITHIN_LIMITS',
  },
};

export default function RadiationDosimeter({
  missionDayId,
  onRefresh,
  refreshKey = 0,
  externalSpeResult = null,
  onStormStateChange,
}) {
  const [radiationData, setRadiationData] = useState(DEFAULT_RADIATION_DATA);
  const [syncing, setSyncing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState(null);

  const loadRadiationData = async () => {
    const targetId = missionDayId || DEFAULT_MISSION_DAY_ID;
    if (!targetId) return;
    try {
      setSyncing(true);
      setError(null);
      const data = await fetchRadiationStatus(targetId);
      if (data && data.metrics) {
        setRadiationData(data);
        if (onStormStateChange) {
          onStormStateChange(Boolean(data.storm_active));
        }
      }
    } catch (err) {
      console.warn('Dosimeter background telemetry sync notice:', err);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    loadRadiationData();
    const interval = setInterval(() => {
      loadRadiationData();
    }, 15000);
    return () => clearInterval(interval);
  }, [missionDayId, refreshKey]);

  const handleResetSPE = async () => {
    const targetId = missionDayId || DEFAULT_MISSION_DAY_ID;
    setResetting(true);
    setError(null);
    try {
      await resetSPE(targetId);
      await loadRadiationData();
      if (onRefresh) {
        await onRefresh(false);
      }
    } catch (err) {
      console.error('Failed to reset storm:', err);
      setError('Failed to clear simulated solar flare.');
    } finally {
      setResetting(false);
    }
  };

  const isStormActive = Boolean(radiationData?.storm_active);
  const metrics = radiationData?.metrics || DEFAULT_RADIATION_DATA.metrics;
  const compliance = radiationData?.compliance || DEFAULT_RADIATION_DATA.compliance;

  const pct30d = Number(compliance?.pct_30d_used ?? 0);
  const pctCareer = Number(compliance?.pct_career_used ?? 0);

  const getBarColor = (pct, forceRed = false) => {
    if (forceRed || pct >= 85) return 'bg-red-500';
    if (pct >= 50) return 'bg-amber-500';
    return 'bg-zinc-300';
  };

  return (
    <section className="bg-zinc-950">
      {/* Header Row */}
      <div className="px-4 py-2.5 bg-zinc-900/70 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-100 font-semibold">
            Deep-Space Radiation & SPE Dosimetry
          </span>
          <span className="text-zinc-700">|</span>
          <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
            NASA-STD-3001 VOL 1
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {syncing && (
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              SYNCING
            </span>
          )}
          {isStormActive ? (
            <span className="flex items-center space-x-1.5 font-mono text-[11px] text-red-500 font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-red-500 inline-block"></span>
              <span>STATUS: SPE ALERT (CLASS-X)</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1.5 font-mono text-[11px] text-zinc-400 uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-emerald-500/70 inline-block"></span>
              <span>STATUS: NOMINAL</span>
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="px-4 py-2 border-b border-red-500/40 bg-red-950/30 text-red-400 text-xs font-mono">
          ERROR: {error}
        </div>
      )}

      {/* 4-Column Telemetry Matrix */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-zinc-800 border-b border-zinc-800">
        {/* 1. Real-Time Ambient Flux */}
        <div className={`p-4 ${isStormActive ? 'bg-red-950/20' : 'bg-zinc-950'}`}>
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
            Real-Time Ambient Flux
          </div>
          <div className="mt-2 flex items-baseline space-x-1.5">
            <span
              className={`text-2xl font-semibold font-mono tabular-nums ${
                isStormActive ? 'text-red-500' : 'text-zinc-100'
              }`}
            >
              {metrics.hourly_rate_msv}
            </span>
            <span className="text-[11px] font-mono text-zinc-500">mSv/hr</span>
          </div>
          <div
            className={`mt-2 text-[11px] font-mono tabular-nums ${
              isStormActive ? 'text-red-400' : 'text-zinc-500'
            }`}
          >
            {isStormActive ? 'BREACH: 380x BASELINE' : 'BASELINE: 0.075 mSv/hr'}
          </div>
        </div>

        {/* 2. Projected 24h Intake */}
        <div className="p-4 bg-zinc-950">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
            Projected 24h Intake
          </div>
          <div className="mt-2 flex items-baseline space-x-1.5">
            <span
              className={`text-2xl font-semibold font-mono tabular-nums ${
                isStormActive ? 'text-amber-500' : 'text-zinc-100'
              }`}
            >
              {metrics.daily_projected_msv}
            </span>
            <span className="text-[11px] font-mono text-zinc-500">mSv/day</span>
          </div>
          <div className="mt-2 text-[11px] font-mono text-zinc-500 tabular-nums">
            BASELINE: 1.80 mSv/day
          </div>
        </div>

        {/* 3. 30-Day Limit (250 mSv) */}
        <div className="p-4 bg-zinc-950">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-zinc-500">
            <span>30-Day Limit 250 mSv</span>
            <span
              className={`tabular-nums ${
                pct30d >= 85 ? 'text-red-500' : pct30d >= 50 ? 'text-amber-500' : 'text-zinc-300'
              }`}
            >
              {pct30d}%
            </span>
          </div>
          <div className="mt-2 flex items-baseline space-x-1.5">
            <span className="text-2xl font-semibold font-mono text-zinc-100 tabular-nums">
              {metrics.cumulative_30d_msv}
            </span>
            <span className="text-[11px] font-mono text-zinc-500">mSv</span>
          </div>
          <div className="mt-3 w-full h-[2px] bg-zinc-800">
            <div
              className={`h-full transition-all duration-300 ${getBarColor(pct30d, isStormActive && pct30d > 20)}`}
              style={{ width: `${Math.min(pct30d, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* 4. Career Ceiling (600 mSv) */}
        <div className="p-4 bg-zinc-950">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-zinc-500">
            <span>Career Ceiling 600 mSv</span>
            <span
              className={`tabular-nums ${
                pctCareer >= 85 ? 'text-red-500' : pctCareer >= 50 ? 'text-amber-500' : 'text-zinc-300'
              }`}
            >
              {pctCareer}%
            </span>
          </div>
          <div className="mt-2 flex items-baseline space-x-1.5">
            <span className="text-2xl font-semibold font-mono text-zinc-100 tabular-nums">
              {metrics.cumulative_career_msv}
            </span>
            <span className="text-[11px] font-mono text-zinc-500">mSv</span>
          </div>
          <div className="mt-3 w-full h-[2px] bg-zinc-800">
            <div
              className={`h-full transition-all duration-300 ${getBarColor(pctCareer)}`}
              style={{ width: `${Math.min(pctCareer, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Active SPE Emergency Briefing (Rendered ONLY when storm is triggered) */}
      {isStormActive && (
        <div className="p-4 border-b border-red-500/40 bg-red-950/20 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-red-500">
              AUTONOMOUS SPE EMERGENCY BRIEFING // NASA-STD-3001
            </span>
            <button
              type="button"
              onClick={handleResetSPE}
              disabled={resetting}
              className="px-2.5 py-1 rounded-[2px] border border-red-500/50 bg-zinc-950 hover:bg-zinc-900 text-[11px] font-mono text-red-400 uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              {resetting ? 'CLEARING...' : 'CLEAR SPE // RESET NOMINAL'}
            </button>
          </div>
          <p className="text-xs text-zinc-200 leading-relaxed font-sans border-l-2 border-red-500 pl-3">
            {externalSpeResult?.ai_emergency_briefing || radiationData?.operational_advisory}
          </p>
          <div className="text-[11px] font-mono text-amber-500 uppercase tracking-wider">
            ACTION: 4 CRITICAL COUNTERMEASURES INJECTED INTO DAILY FLIGHT CHECKLIST
          </div>
        </div>
      )}

      {/* Clean Shielding Footer Row */}
      <div className="px-4 py-2.5 bg-zinc-950 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-zinc-500">
        <span>
          SHIELDING:{' '}
          <span className="text-zinc-300">
            {radiationData?.shielding_status || 'Passive Water-Wall Storm Shelter (20 g/cm²)'}
          </span>
        </span>
        <span className="tabular-nums text-zinc-600">
          GCR NOMINAL: 1.80 mSv/DAY // WATER EQUIV: 20 g/cm²
        </span>
      </div>
    </section>
  );
}
