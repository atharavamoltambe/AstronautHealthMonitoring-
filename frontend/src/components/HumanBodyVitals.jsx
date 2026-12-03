import React, { useState } from 'react';
import LogVitalModal from './LogVitalModal';
import LogSymptomModal from './LogSymptomModal';

const NASA_BOUNDS = {
  heart_rate: { min: 50, max: 100, unit: 'bpm', name: 'Heart Rate', organ: 'heart', limitLabel: '50–100 BPM' },
  oxygen_saturation: { min: 95, max: 100, unit: '%', name: 'Blood Oxygen (SpO2)', organ: 'lungs', limitLabel: '≥95% SPO2' },
  body_temperature: { min: 36.1, max: 37.2, unit: '°C', name: 'Core Temperature', organ: 'core', limitLabel: '36.1–37.2°C' },
  sleep_duration: { min: 7.0, max: 9.0, unit: 'hrs', name: 'Sleep Rest Cycle', organ: 'brain', limitLabel: '≥7.0 HRS' },
  water_intake: { min: 2000, max: 3000, unit: 'mL', name: 'Hydration Level', organ: 'stomach', limitLabel: '≥2000 ML' },
  exercise_duration: { min: 60, max: 150, unit: 'min', name: 'Countermeasure Exercise', organ: 'legs', limitLabel: '≥60 MIN' },
};

const ORGAN_METRIC_MAP = {
  brain: 'sleep_duration',
  heart: 'heart_rate',
  lungs: 'oxygen_saturation',
  core: 'body_temperature',
  stomach: 'water_intake',
  legs: 'exercise_duration',
};

function InlineSparkline({ points, breach = false }) {
  return (
    <svg className="w-full h-11 overflow-visible" viewBox="0 0 180 44" preserveAspectRatio="none">
      <rect x="0" y="12" width="180" height="20" fill="rgba(161, 161, 170, 0.08)" />
      <line x1="0" y1="12" x2="180" y2="12" stroke="#27272a" strokeWidth="0.75" strokeDasharray="2 2" />
      <line x1="0" y1="32" x2="180" y2="32" stroke="#27272a" strokeWidth="0.75" strokeDasharray="2 2" />
      <polyline
        fill="none"
        stroke={breach ? '#f59e0b' : '#d4d4d8'}
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
        points={points}
      />
    </svg>
  );
}

export default function HumanBodyVitals({ missionDayId, vitalsSummary, healthRecords, onRefresh }) {
  const [selectedOrgan, setSelectedOrgan] = useState('heart');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSymptomModalOpen, setIsSymptomModalOpen] = useState(false);

  const getLatestValue = (type, fallback) => {
    const match = healthRecords?.find((r) => r.measurement_type === type);
    if (match && match.value !== undefined && match.value !== null) {
      return match.value;
    }
    if (vitalsSummary?.latest_metrics?.[type]?.value !== undefined) {
      return vitalsSummary.latest_metrics[type].value;
    }
    return fallback;
  };

  const hrValue = getLatestValue('heart_rate', 74);
  const spo2Value = getLatestValue('oxygen_saturation', 98.5);
  const tempValue = getLatestValue('body_temperature', 36.7);
  const sleepValue = getLatestValue('sleep_duration', 7.5);
  const waterValue = getLatestValue('water_intake', 2250);
  const exerciseValue = getLatestValue('exercise_duration', 65);

  const isBreached = (type, val) => {
    const bound = NASA_BOUNDS[type];
    if (!bound || val === undefined || val === null) return false;
    return val < bound.min || val > bound.max;
  };

  const organData = {
    brain: {
      code: 'NODE-01 // CRANIAL',
      name: 'Cephalic & Neurological System',
      description: 'Monitors microgravity cephalic fluid shift, intracranial pressure indicators, and REM sleep architecture.',
      metric: 'Rest Period Duration',
      value: sleepValue,
      unit: 'hrs',
      breach: isBreached('sleep_duration', sleepValue),
      standard: 'NASA-STD-3001 Vol 1 §4.7 (≥7.0 hrs rest)',
      recommendation: 'Circadian lighting synchronization active. Maintain sleep station airflow.',
    },
    heart: {
      code: 'NODE-02 // CARDIO',
      name: 'Cardiovascular System',
      description: 'Tracks resting pulse, stroke volume adaptation, and cardiovascular orthostatic deconditioning risks.',
      metric: 'Resting Heart Rate',
      value: hrValue,
      unit: 'bpm',
      breach: isBreached('heart_rate', hrValue),
      standard: 'NASA-STD-3001 Vol 1 §4.2 (50–100 bpm nominal)',
      recommendation: 'Cardiovascular tone nominal. Continue scheduled cycle ergometer sessions.',
    },
    lungs: {
      code: 'NODE-03 // PULMONARY',
      name: 'Pulmonary & Gas Exchange',
      description: 'Assesses peripheral oxygenation (SpO2) and cabin atmospheric gas equilibrium (ppO2 / ppCO2).',
      metric: 'Oxygen Saturation SpO2',
      value: spo2Value,
      unit: '%',
      breach: isBreached('oxygen_saturation', spo2Value),
      standard: 'NASA-STD-3001 Vol 2 §6.2 (≥95% SpO2)',
      recommendation: 'Cabin oxygen partial pressure optimal. Pulmonary exchange within nominal limits.',
    },
    core: {
      code: 'NODE-04 // THERMAL',
      name: 'Thermoregulatory Core',
      description: 'Monitors core body temperature in microgravity to detect heat-storage syndrome during EVA workloads.',
      metric: 'Core Body Temperature',
      value: tempValue,
      unit: '°C',
      breach: isBreached('body_temperature', tempValue),
      standard: 'NASA Spaceflight Thermoregulation (36.1°C–37.2°C)',
      recommendation: 'Suit liquid cooling ventilation garment (LCVG) nominal.',
    },
    stomach: {
      code: 'NODE-05 // FLUID',
      name: 'Gastrointestinal & Fluid Shift',
      description: 'Tracks Space Adaptation Syndrome (SAS/SAMS), vestibular nausea, and fluid consumption compliance.',
      metric: 'Hydration Intake',
      value: waterValue,
      unit: 'mL',
      breach: isBreached('water_intake', waterValue),
      standard: 'NASA-STD-3001 Vol 1 §4.5 (≥2000 mL/day)',
      recommendation: 'Electrolyte balance maintained. Pace oral fluid rehydration before workout.',
    },
    legs: {
      code: 'NODE-06 // MUSCULOSKELETAL',
      name: 'Musculoskeletal & Countermeasures',
      description: 'Monitors resistance and aerobic training volume to prevent microgravity bone mineral and muscle mass loss.',
      metric: 'Daily Countermeasure Exercise',
      value: exerciseValue,
      unit: 'min',
      breach: isBreached('exercise_duration', exerciseValue),
      standard: 'NASA Countermeasure Protocol (≥60 min aerobic/ARED)',
      recommendation: 'T2 Treadmill and ARED resistive sessions logged on flight plan.',
    },
  };

  const currentOrganInfo = organData[selectedOrgan];

  const hotspots = [
    { id: 'brain', label: 'CRANIAL', top: '9%', left: '50%' },
    { id: 'heart', label: 'CARDIO', top: '28%', left: '43%' },
    { id: 'lungs', label: 'PULM', top: '28%', left: '57%' },
    { id: 'core', label: 'CORE', top: '38%', left: '50%' },
    { id: 'stomach', label: 'FLUID', top: '46.5%', left: '50%' },
    { id: 'legs', label: 'ARED', top: '67%', left: '50%' },
  ];

  const vitalCards = [
    { organ: 'heart', type: 'heart_rate', label: 'RESTING HEART RATE', value: hrValue, unit: 'bpm', limit: '50–100 BPM', points: '0,24 30,22 60,25 90,19 120,21 150,18 180,20' },
    { organ: 'lungs', type: 'oxygen_saturation', label: 'BLOOD OXYGEN (SPO2)', value: spo2Value, unit: '%', limit: '≥95% SPO2', points: '0,18 30,19 60,17 90,18 120,16 150,17 180,15' },
    { organ: 'core', type: 'body_temperature', label: 'CORE BODY TEMP', value: tempValue, unit: '°C', limit: '36.1–37.2°C', points: '0,22 30,21 60,23 90,22 120,20 150,21 180,22' },
    { organ: 'brain', type: 'sleep_duration', label: 'REST DURATION', value: sleepValue, unit: 'hrs', limit: '≥7.0 HRS', points: '0,18 30,20 60,22 90,19 120,21 150,23 180,20' },
    { organ: 'stomach', type: 'water_intake', label: 'HYDRATION CONSUMED', value: waterValue, unit: 'mL', limit: '≥2000 ML', points: '0,30 30,27 60,25 90,22 120,19 150,17 180,15' },
    { organ: 'legs', type: 'exercise_duration', label: 'COUNTERMEASURES', value: exerciseValue, unit: 'min', limit: '≥60 MIN', points: '0,26 30,24 60,20 90,22 120,18 150,19 180,16' },
  ];

  return (
    <div className="bg-zinc-950">
      {/* Sub-header Bar */}
      <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider font-mono">
            Human Physiological & Vital Sign Scanner
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Anatomical node telemetry mapped against NASA-STD-3001 aerospace baselines
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsSymptomModalOpen(true)}
          className="px-3 py-1.5 rounded-[2px] border border-zinc-700 bg-zinc-950 hover:border-amber-500/60 hover:text-amber-500 text-xs font-mono text-zinc-200 uppercase tracking-wider transition-colors cursor-pointer"
        >
          + REPORT SYMPTOM / SAMS
        </button>
      </div>

      {/* SECTION 1: INTERACTIVE ANATOMICAL SCHEMATIC + NODE TELEMETRY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-zinc-800 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800">
        {/* Left: Wireframe Anatomical Schematic (7 cols) */}
        <div className="lg:col-span-7 bg-zinc-950 flex flex-col justify-between">
          <div className="px-4 py-2 border-b border-zinc-800 flex items-center justify-between text-[11px] font-mono">
            <span className="text-zinc-400 uppercase tracking-wider">
              BIOSENSOR MAP // FULL BODY TELEMETRY
            </span>
            <span className="text-zinc-500">ARRAY: VERIFIED</span>
          </div>

          <div className="relative flex justify-center items-center py-6 px-4">
            <div className="relative w-64 sm:w-72 h-[380px] select-none">
              <svg
                className="w-full h-full"
                viewBox="0 0 200 400"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M 100 14 C 113 14 120 24 120 37 C 120 50 112 58 100 58 C 88 58 80 50 80 37 C 80 24 87 14 100 14 Z"
                  fill="rgba(39, 39, 42, 0.25)"
                  stroke="#52525b"
                  strokeWidth="1.5"
                />
                <path
                  d="M 100 58 C 103.0 58.7, 106.0 59.3, 109 60 C 112.7 61.7, 116.3 63.3, 120 65 C 126.7 68.0, 133.3 71.0, 140 74 C 145.0 78.7, 150.0 83.3, 155 88 C 156.7 94.7, 158.3 101.3, 160 108 C 159.0 119.3, 158.0 130.7, 157 142 C 155.7 154.0, 154.3 166.0, 153 178 C 151.7 188.7, 150.3 199.3, 149 210 C 148.0 215.3, 147.0 220.7, 146 226 C 143.0 225.3, 140.0 224.7, 137 224 C 138.0 217.3, 139.0 210.7, 140 204 C 141.0 193.3, 142.0 182.7, 143 172 C 143.3 161.3, 143.7 150.7, 144 140 C 141.0 130.7, 138.0 121.3, 135 112 C 134.0 119.3, 133.0 126.7, 132 134 C 130.7 143.3, 129.3 152.7, 128 162 C 129.7 172.0, 131.3 182.0, 133 192 C 133.0 203.0, 133.0 214.0, 133 225 C 131.7 236.7, 130.3 248.3, 129 260 C 128.0 268.3, 127.0 276.7, 126 285 C 126.7 295.0, 127.3 305.0, 128 315 C 126.3 326.7, 124.7 338.3, 123 350 C 122.0 356.0, 121.0 362.0, 120 368 C 120.7 372.7, 121.3 377.3, 122 382 C 117.3 382.0, 112.7 382.0, 108 382 C 107.3 377.3, 106.7 372.7, 106 368 C 106.3 362.0, 106.7 356.0, 107 350 C 107.7 338.3, 108.3 326.7, 109 315 C 108.3 305.0, 107.7 295.0, 107 285 C 106.3 275.0, 105.7 265.0, 105 255 C 104.3 245.0, 103.7 235.0, 103 225 C 102.0 217.3, 101.0 209.7, 100 202 C 99.0 209.7, 98.0 217.3, 97 225 C 96.3 235.0, 95.7 245.0, 95 255 C 94.3 265.0, 93.7 275.0, 93 285 C 92.3 295.0, 91.7 305.0, 91 315 C 91.7 326.7, 92.3 338.3, 93 350 C 93.3 356.0, 93.7 362.0, 94 368 C 93.3 372.7, 92.7 377.3, 92 382 C 87.3 382.0, 82.7 382.0, 78 382 C 78.7 377.3, 79.3 372.7, 80 368 C 79.0 362.0, 78.0 356.0, 77 350 C 75.3 338.3, 73.7 326.7, 72 315 C 72.7 305.0, 73.3 295.0, 74 285 C 73.0 276.7, 72.0 268.3, 71 260 C 69.7 248.3, 68.3 236.7, 67 225 C 67.0 214.0, 67.0 203.0, 67 192 C 68.7 182.0, 70.3 172.0, 72 162 C 70.7 152.7, 69.3 143.3, 68 134 C 67.0 126.7, 66.0 119.3, 65 112 C 62.0 121.3, 59.0 130.7, 56 140 C 56.3 150.7, 56.7 161.3, 57 172 C 58.0 182.7, 59.0 193.3, 60 204 C 61.0 210.7, 62.0 217.3, 63 224 C 60.0 224.7, 57.0 225.3, 54 226 C 53.0 220.7, 52.0 215.3, 51 210 C 49.7 199.3, 48.3 188.7, 47 178 C 45.7 166.0, 44.3 154.0, 43 142 C 42.0 130.7, 41.0 119.3, 40 108 C 41.7 101.3, 43.3 94.7, 45 88 C 50.0 83.3, 55.0 78.7, 60 74 C 66.7 71.0, 73.3 68.0, 80 65 C 83.7 63.3, 87.3 61.7, 91 60 C 94.0 59.3, 97.0 58.7, 100 58 Z"
                  fill="rgba(39, 39, 42, 0.2)"
                  stroke="#52525b"
                  strokeWidth="1.5"
                />
                <line x1="100" y1="62" x2="100" y2="195" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="24" y1="195" x2="176" y2="195" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
              </svg>

              {hotspots.map((node) => {
                const isSelected = selectedOrgan === node.id;
                const nodeBreach = organData[node.id]?.breach;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedOrgan(node.id)}
                    style={{ top: node.top, left: node.left }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-[2px] border font-mono text-[9px] tracking-wider transition-colors cursor-pointer ${
                      isSelected
                        ? nodeBreach
                          ? 'bg-amber-500 text-zinc-950 border-amber-400 font-bold z-20'
                          : 'bg-zinc-100 text-zinc-950 border-zinc-100 font-bold z-20'
                        : nodeBreach
                        ? 'bg-zinc-950 text-amber-500 border-amber-500/60 hover:border-amber-500 z-10'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-700 hover:border-zinc-500 hover:text-zinc-200 z-10'
                    }`}
                  >
                    {node.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Organ Selector Bar */}
          <div className="grid grid-cols-3 sm:grid-cols-6 border-t border-zinc-800 divide-x divide-y sm:divide-y-0 divide-zinc-800">
            {['brain', 'heart', 'lungs', 'core', 'stomach', 'legs'].map((organ) => (
              <button
                key={organ}
                type="button"
                onClick={() => setSelectedOrgan(organ)}
                className={`py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  selectedOrgan === organ
                    ? 'bg-zinc-900 text-zinc-100 font-semibold'
                    : 'bg-zinc-950 text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {organ}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Focused Anatomical Node Telemetry (5 cols) */}
        <div className="lg:col-span-5 bg-zinc-950 flex flex-col justify-between">
          <div>
            <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900/70 flex items-center justify-between text-[11px] font-mono">
              <span className="text-zinc-400 uppercase tracking-wider">{currentOrganInfo.code}</span>
              {currentOrganInfo.breach ? (
                <span className="text-amber-500 font-semibold uppercase tracking-wider">
                  STATUS: CAUTION
                </span>
              ) : (
                <span className="flex items-center space-x-1.5 text-zinc-400 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 bg-emerald-500/70 inline-block"></span>
                  <span>STATUS: NOMINAL</span>
                </span>
              )}
            </div>

            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-100">{currentOrganInfo.name}</h2>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  {currentOrganInfo.description}
                </p>
              </div>

              <div className="p-4 border border-zinc-800 bg-zinc-900/40">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 block">
                  {currentOrganInfo.metric}
                </span>
                <div className="flex items-baseline space-x-2 mt-1.5">
                  <span
                    className={`text-3xl font-semibold font-mono tabular-nums ${
                      currentOrganInfo.breach ? 'text-amber-500' : 'text-zinc-100'
                    }`}
                  >
                    {currentOrganInfo.value}
                  </span>
                  <span className="text-xs font-mono text-zinc-400">{currentOrganInfo.unit}</span>
                </div>
              </div>

              <div className="divide-y divide-zinc-800 border border-zinc-800">
                <div className="p-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                    REFERENCE GUIDELINE
                  </span>
                  <span className="text-xs text-zinc-300 mt-0.5 block">{currentOrganInfo.standard}</span>
                </div>
                <div className="p-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                    SURGEON COUNTERMEASURE NOTE
                  </span>
                  <span className="text-xs text-zinc-300 mt-0.5 block">
                    {currentOrganInfo.recommendation}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="w-full py-2 px-3 rounded-[2px] border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-500 text-xs font-mono uppercase tracking-wider text-zinc-100 transition-colors cursor-pointer"
            >
              UPDATE {currentOrganInfo.name.toUpperCase()} READING
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 2: 6-CELL HAIRLINE VITAL SIGNS MATRIX */}
      <div>
        <div className="px-4 py-2.5 bg-zinc-900/70 border-b border-zinc-800 flex items-center justify-between text-[11px] font-mono">
          <span className="text-zinc-100 uppercase tracking-wider font-semibold">
            Vital Signs Telemetry Matrix
          </span>
          <span className="text-zinc-400">STREAM: ACTIVE</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-x divide-y divide-zinc-800 border-b border-zinc-800">
          {vitalCards.map((card) => {
            const breach = isBreached(card.type, card.value);
            const isSelected = selectedOrgan === card.organ;
            return (
              <div
                key={card.type}
                onClick={() => setSelectedOrgan(card.organ)}
                className={`p-4 cursor-pointer transition-colors space-y-3 ${
                  isSelected ? 'bg-zinc-900/50' : 'bg-zinc-950 hover:bg-zinc-900/30'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
                  <span className="text-zinc-400">{card.label}</span>
                  <span className={breach ? 'text-amber-500' : 'text-zinc-500'}>
                    {breach ? 'CAUTION' : card.limit}
                  </span>
                </div>

                <div className="flex items-baseline space-x-1.5">
                  <span
                    className={`text-2xl font-semibold font-mono tabular-nums ${
                      breach ? 'text-amber-500' : 'text-zinc-100'
                    }`}
                  >
                    {card.value}
                  </span>
                  <span className="text-xs font-mono text-zinc-500">{card.unit}</span>
                </div>

                <InlineSparkline points={card.points} breach={breach} />
              </div>
            );
          })}
        </div>
      </div>

      <LogVitalModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        missionDayId={missionDayId}
        initialMetricType={ORGAN_METRIC_MAP[selectedOrgan] || 'heart_rate'}
        onRecordCreated={onRefresh}
      />

      <LogSymptomModal
        isOpen={isSymptomModalOpen}
        onClose={() => setIsSymptomModalOpen(false)}
        missionDayId={missionDayId}
        onSymptomCreated={onRefresh}
      />
    </div>
  );
}
