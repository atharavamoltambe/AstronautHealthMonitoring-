import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { simulateSPE, resetSPE, DEFAULT_MISSION_DAY_ID } from '../services/api';

export default function TopMissionBar({
  activeMission,
  activeDay,
  stormActive,
  onNavigate,
  onRadiationUpdated,
  onRefresh,
}) {
  const [utcTime, setUtcTime] = useState(() => new Date().toISOString().slice(11, 19));
  const [scenarioOpen, setScenarioOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setUtcTime(new Date().toISOString().slice(11, 19));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setScenarioOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const missionLabel = (activeMission?.name || 'ARTEMIS III - LUNAR BASE')
    .toUpperCase()
    .replace(/\s*-\s*/, ' // ');

  const flightDay = String(activeDay?.day_number || 1).padStart(2, '0');
  const missionDayId = activeDay?.id || DEFAULT_MISSION_DAY_ID;

  const handleTriggerSPE = async () => {
    if (busy) return;
    setBusy(true);
    setScenarioOpen(false);
    try {
      const res = await simulateSPE({
        mission_day_id: missionDayId,
        storm_class: 'Class X4.2 Solar Flare',
        flux_rate_msv_hr: 28.5,
        notes: 'High-energy coronal mass ejection heading directly along lunar orbital plane',
      });
      if (onRadiationUpdated) {
        onRadiationUpdated({ stormActive: true, speResult: res });
      }
      if (onRefresh) {
        await onRefresh(false);
      }
    } catch (err) {
      console.error('SPE trigger failed:', err);
    } finally {
      setBusy(false);
    }
  };

  const handleResetSPE = async () => {
    if (busy) return;
    setBusy(true);
    setScenarioOpen(false);
    try {
      await resetSPE(missionDayId);
      if (onRadiationUpdated) {
        onRadiationUpdated({ stormActive: false, speResult: null });
      }
      if (onRefresh) {
        await onRefresh(false);
      }
    } catch (err) {
      console.error('SPE reset failed:', err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <header className="h-11 border-b border-zinc-800 bg-zinc-950 px-4 flex items-center justify-between gap-4 shrink-0 select-none">
      {/* Left: Mission Title + Status */}
      <div className="flex items-center space-x-3 min-w-0">
        <span className="font-mono text-xs font-semibold text-zinc-100 tracking-wider truncate">
          {missionLabel}
        </span>
        <span className="text-zinc-700">|</span>
        {stormActive ? (
          <span className="flex items-center space-x-1.5 font-mono text-[11px] text-red-500 font-semibold tracking-wider shrink-0">
            <span className="w-1.5 h-1.5 bg-red-500 inline-block"></span>
            <span>SPE ALERT</span>
          </span>
        ) : (
          <span className="flex items-center space-x-1.5 font-mono text-[11px] text-zinc-400 tracking-wider shrink-0">
            <span className="w-1.5 h-1.5 bg-emerald-500/70 inline-block"></span>
            <span>NOMINAL</span>
          </span>
        )}
      </div>

      {/* Center: Live Monospace Telemetry Strip */}
      <div className="hidden lg:flex items-center space-x-3 font-mono text-[11px] text-zinc-400 tabular-nums">
        <span>FLIGHT DAY {flightDay}</span>
        <span className="text-zinc-700">•</span>
        <span>UTC {utcTime}</span>
        <span className="text-zinc-700">•</span>
        <span>UPLINK: 8.4 GHz LOCKED</span>
      </div>

      {/* Right: Scenario Dropdown + Action Triggers */}
      <div className="flex items-center space-x-2 shrink-0">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            disabled={busy}
            onClick={() => setScenarioOpen((prev) => !prev)}
            className="h-7 px-2.5 rounded-[2px] border border-zinc-800 bg-zinc-900/70 hover:border-zinc-600 text-[11px] font-mono text-zinc-300 flex items-center space-x-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <span>{busy ? 'EXEC...' : 'SCENARIO'}</span>
            <ChevronDown className="w-3 h-3 text-zinc-500" />
          </button>

          {scenarioOpen && (
            <div className="absolute right-0 mt-1 w-64 bg-zinc-950 border border-zinc-800 z-50 divide-y divide-zinc-800">
              <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500 bg-zinc-900/70">
                Telemetry Fault Injection
              </div>
              {!stormActive ? (
                <button
                  type="button"
                  onClick={handleTriggerSPE}
                  className="w-full text-left px-3 py-2 text-xs font-mono text-zinc-200 hover:bg-zinc-900 hover:text-amber-500 transition-colors cursor-pointer"
                >
                  Trigger Class-X Solar Flare (SPE)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetSPE}
                  className="w-full text-left px-3 py-2 text-xs font-mono text-zinc-200 hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  Clear SPE // Reset to Nominal
                </button>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="hidden sm:flex h-7 px-2.5 rounded-[2px] border border-zinc-800 bg-zinc-900/70 hover:border-zinc-600 text-[11px] font-mono text-zinc-200 items-center transition-colors cursor-pointer"
        >
          BODY SCANNER
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ai')}
          className="h-7 px-2.5 rounded-[2px] border border-zinc-700 bg-zinc-900 hover:border-zinc-500 text-[11px] font-mono text-zinc-100 flex items-center transition-colors cursor-pointer"
        >
          AI FLIGHT SURGEON
        </button>
      </div>
    </header>
  );
}
