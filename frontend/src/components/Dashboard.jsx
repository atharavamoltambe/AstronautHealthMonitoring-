import React from 'react';
import RadiationDosimeter from './RadiationDosimeter';

function VitalSparkline({ points, bandY, bandHeight, strokeColor = '#d4d4d8' }) {
  return (
    <svg className="w-full h-11 overflow-visible" viewBox="0 0 180 44" preserveAspectRatio="none">
      {/* Shaded band marking nominal NASA-STD-3001 range */}
      <rect
        x="0"
        y={bandY}
        width="180"
        height={bandHeight}
        fill="rgba(161, 161, 170, 0.08)"
      />
      <line x1="0" y1={bandY} x2="180" y2={bandY} stroke="#27272a" strokeWidth="0.75" strokeDasharray="2 2" />
      <line
        x1="0"
        y1={bandY + bandHeight}
        x2="180"
        y2={bandY + bandHeight}
        stroke="#27272a"
        strokeWidth="0.75"
        strokeDasharray="2 2"
      />
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
        points={points}
      />
    </svg>
  );
}

export default function Dashboard({
  activeDay,
  vitalsSummary,
  healthRecords = [],
  checklists = [],
  onToggleChecklist,
  assessments = [],
  onNavigate,
  onRefresh,
  radiationRefreshKey = 0,
  lastSpeResult = null,
  onStormStateChange,
}) {
  const latestAssessment = assessments?.[0];

  const completedChecklists = checklists?.filter((c) => c.is_completed).length || 0;
  const totalChecklists = checklists?.length || 0;
  const checklistPercent =
    totalChecklists > 0 ? Math.round((completedChecklists / totalChecklists) * 100) : 0;

  // Prioritize critical remedies and SPE emergency tasks to the very top
  const sortedChecklists = [...(checklists || [])].sort((a, b) => {
    if (a.is_completed !== b.is_completed) {
      return a.is_completed ? 1 : -1;
    }
    const aText = (a.task_name || '').toLowerCase();
    const bText = (b.task_name || '').toLowerCase();
    const aIsSpe = aText.includes('[critical spe]') || aText.includes('storm shelter');
    const bIsSpe = bText.includes('[critical spe]') || bText.includes('storm shelter');
    if (aIsSpe && !bIsSpe) return -1;
    if (!aIsSpe && bIsSpe) return 1;

    const aIsEmergency = aText.includes('administer') || aText.includes('[critical]');
    const bIsEmergency = bText.includes('administer') || bText.includes('[critical]');
    if (aIsEmergency && !bIsEmergency) return -1;
    if (!aIsEmergency && bIsEmergency) return 1;

    return 0;
  });

  const activeSpeTasksCount =
    checklists?.filter(
      (c) => !c.is_completed && c.task_name?.toLowerCase().includes('[critical spe]')
    ).length || 0;

  const getLatestVital = (type, fallback) => {
    const match = healthRecords?.find((r) => r.measurement_type === type);
    if (match && match.value !== undefined && match.value !== null) {
      return match.value;
    }
    if (vitalsSummary?.latest_metrics?.[type]?.value !== undefined) {
      return vitalsSummary.latest_metrics[type].value;
    }
    return fallback;
  };

  const hrValue = getLatestVital('heart_rate', 74);
  const spo2Value = getLatestVital('oxygen_saturation', 98.5);
  const tempValue = getLatestVital('body_temperature', 36.7);
  const waterValue = getLatestVital('water_intake', 2250);

  const vitalCells = [
    {
      key: 'heart_rate',
      label: 'HEART RATE',
      limit: '50–100 BPM',
      value: hrValue,
      unit: 'bpm',
      delta: '+2 bpm / 1h',
      breach: hrValue < 50 || hrValue > 100,
      critical: hrValue < 45 || hrValue > 120,
      points: '0,24 30,22 60,25 90,19 120,21 150,18 180,20',
      bandY: 12,
      bandHeight: 20,
    },
    {
      key: 'oxygen_saturation',
      label: 'OXYGEN SPO2',
      limit: '≥95% NASA',
      value: spo2Value,
      unit: '%',
      delta: '+0.1% / 1h',
      breach: spo2Value < 95,
      critical: spo2Value < 90,
      points: '0,18 30,19 60,17 90,18 120,16 150,17 180,15',
      bandY: 8,
      bandHeight: 18,
    },
    {
      key: 'body_temperature',
      label: 'CORE TEMP',
      limit: '36.1–37.2°C',
      value: tempValue,
      unit: '°C',
      delta: '-0.1°C / 1h',
      breach: tempValue < 36.1 || tempValue > 37.2,
      critical: tempValue < 35.5 || tempValue > 38.0,
      points: '0,22 30,21 60,23 90,22 120,20 150,21 180,22',
      bandY: 14,
      bandHeight: 16,
    },
    {
      key: 'water_intake',
      label: 'HYDRATION',
      limit: '≥2000 ML',
      value: waterValue,
      unit: 'ml',
      delta: '+150 ml / 1h',
      breach: waterValue < 2000,
      critical: waterValue < 1500,
      points: '0,30 30,27 60,25 90,22 120,19 150,17 180,15',
      bandY: 10,
      bandHeight: 20,
    },
  ];

  return (
    <div className="bg-zinc-950">
      {/* Top Row: 4-Column Hairline Vital Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-zinc-800 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800">
        {vitalCells.map((cell) => {
          const strokeColor = cell.critical
            ? '#ef4444'
            : cell.breach
            ? '#f59e0b'
            : '#d4d4d8';
          const valueColor = cell.critical
            ? 'text-red-500'
            : cell.breach
            ? 'text-amber-500'
            : 'text-zinc-100';

          return (
            <div key={cell.key} className="p-4 bg-zinc-950 flex flex-col justify-between space-y-3">
              {/* Top: Label + NASA-STD-3001 Limit */}
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
                <span className="text-zinc-500">{cell.label}</span>
                <span className={cell.breach ? 'text-amber-500' : 'text-zinc-500'}>
                  {cell.limit}
                </span>
              </div>

              {/* Middle: Readout + 1h Delta */}
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline space-x-1.5">
                  <span className={`text-2xl font-semibold font-mono tabular-nums ${valueColor}`}>
                    {cell.value}
                  </span>
                  <span className="text-xs font-mono text-zinc-500">{cell.unit}</span>
                </div>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  {cell.delta}
                </span>
              </div>

              {/* Bottom: 44px Inline SVG Sparkline with Nominal Band */}
              <VitalSparkline
                points={cell.points}
                bandY={cell.bandY}
                bandHeight={cell.bandHeight}
                strokeColor={strokeColor}
              />
            </div>
          );
        })}
      </div>

      {/* Main Split: Bottom-Left (Radiation + AI Briefing) & Bottom-Right (Daily Flight Checklist) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800 border-b border-zinc-800">
        {/* Bottom-Left Panel (8 cols) */}
        <div className="lg:col-span-8 divide-y divide-zinc-800">
          <RadiationDosimeter
            missionDayId={activeDay?.id}
            onRefresh={onRefresh}
            refreshKey={radiationRefreshKey}
            externalSpeResult={lastSpeResult}
            onStormStateChange={onStormStateChange}
          />

          {/* Compact AI Flight Surgeon Briefing Snapshot */}
          <section className="bg-zinc-950">
            <div className="px-4 py-2.5 bg-zinc-900/70 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-100 font-semibold">
                  Edge AI Flight Surgeon Briefing
                </span>
                <span className="text-zinc-700">|</span>
                <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
                  {latestAssessment?.details?.ai_model || 'LLAMA 3.2'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="px-2 py-0.5 rounded-[2px] border border-zinc-800 bg-zinc-950 hover:border-zinc-600 text-[11px] font-mono text-zinc-300 uppercase tracking-wider cursor-pointer transition-colors"
              >
                OPEN FULL PANEL
              </button>
            </div>
            <div className="p-4">
              {latestAssessment?.details?.ai_summary ? (
                <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line font-sans">
                  {latestAssessment.details.ai_summary}
                </p>
              ) : (
                <p className="text-xs font-mono text-zinc-500">
                  NO FLIGHT DAY BRIEFING RECORDED. SELECT [ AI FLIGHT SURGEON ] TO EXECUTE NASA-STD-3001 EVALUATION.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Bottom-Right Panel (4 cols): Daily Flight Checklist */}
        <div className="lg:col-span-4 bg-zinc-950 flex flex-col">
          {/* Header */}
          <div className="px-4 py-2.5 bg-zinc-900/70 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-100 font-semibold">
                Daily Flight Checklist
              </span>
              {activeSpeTasksCount > 0 && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border border-red-500/50 text-red-500 uppercase">
                  SPE PRIORITY
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono text-zinc-300 tabular-nums">
              {completedChecklists}/{totalChecklists} ({checklistPercent}%)
            </span>
          </div>

          {/* 2px Linear Progress Bar */}
          <div className="w-full h-[2px] bg-zinc-800">
            <div
              className="h-full bg-zinc-300 transition-all duration-300"
              style={{ width: `${checklistPercent}%` }}
            ></div>
          </div>

          {/* Dense Task List */}
          <div className="divide-y divide-zinc-800/80 flex-1">
            {sortedChecklists && sortedChecklists.length > 0 ? (
              sortedChecklists.map((item) => {
                const isSpeCritical = item.task_name?.toLowerCase().includes('[critical spe]');
                const isEmergencyRx =
                  !isSpeCritical &&
                  (item.task_name?.toLowerCase().includes('administer') ||
                    item.task_name?.toLowerCase().includes('[critical]'));

                const rowBorder =
                  !item.is_completed && isSpeCritical
                    ? 'border-l-2 border-red-500 bg-red-950/15'
                    : !item.is_completed && isEmergencyRx
                    ? 'border-l-2 border-amber-500 bg-amber-950/15'
                    : 'border-l-2 border-transparent hover:bg-zinc-900/40';

                return (
                  <label
                    key={item.id}
                    className={`px-4 py-2.5 flex items-start justify-between gap-2 cursor-pointer select-none transition-colors ${rowBorder}`}
                  >
                    <div className="flex items-start space-x-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={item.is_completed}
                        onChange={(e) => onToggleChecklist(item.id, e.target.checked)}
                        className={`w-3.5 h-3.5 rounded-[2px] border border-zinc-700 bg-zinc-950 mt-0.5 shrink-0 cursor-pointer ${
                          isSpeCritical && !item.is_completed ? 'accent-red-500' : 'accent-zinc-200'
                        }`}
                      />
                      <span
                        className={`text-xs leading-snug break-words ${
                          item.is_completed
                            ? 'line-through text-zinc-600'
                            : isSpeCritical
                            ? 'text-zinc-100 font-medium'
                            : 'text-zinc-200'
                        }`}
                      >
                        {item.task_name}
                      </span>
                    </div>

                    <div className="shrink-0 flex items-center space-x-1 pt-0.5">
                      {!item.is_completed && isSpeCritical && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border border-red-500/50 text-red-500 uppercase">
                          SPE
                        </span>
                      )}
                      {!item.is_completed && isEmergencyRx && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border border-amber-500/50 text-amber-500 uppercase">
                          RX
                        </span>
                      )}
                    </div>
                  </label>
                );
              })
            ) : (
              <div className="px-4 py-6 text-center font-mono text-xs text-zinc-500">
                NO CHECKLIST ITEMS LOADED FOR FLIGHT DAY
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
