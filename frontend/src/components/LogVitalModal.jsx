import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { createHealthRecord } from '../services/api';

const METRIC_UNITS = {
  heart_rate: 'bpm',
  oxygen_saturation: '%',
  body_temperature: '°C',
  sleep_duration: 'hours',
  water_intake: 'mL',
  exercise_duration: 'minutes',
};

const METRIC_DEFAULTS = {
  heart_rate: '72',
  oxygen_saturation: '98.5',
  body_temperature: '36.6',
  sleep_duration: '7.5',
  water_intake: '2200',
  exercise_duration: '60',
};

const METRIC_LABELS = {
  heart_rate: 'Resting Heart Rate',
  oxygen_saturation: 'Blood Oxygen (SpO2)',
  body_temperature: 'Core Body Temperature',
  sleep_duration: 'Sleep Rest Duration',
  water_intake: 'Hydration Intake Volume',
  exercise_duration: 'Countermeasure Exercise',
};

export default function LogVitalModal({
  isOpen,
  onClose,
  missionDayId,
  onRecordCreated,
  initialMetricType = 'heart_rate',
}) {
  const metricType = initialMetricType || 'heart_rate';
  const [value, setValue] = useState(METRIC_DEFAULTS[metricType] || '70');
  const [source, setSource] = useState('manual');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (metricType) {
      setValue(METRIC_DEFAULTS[metricType] || '70');
      setError(null);
    }
  }, [metricType, isOpen]);

  if (!isOpen) return null;

  const handleSubmitVital = async (e) => {
    e.preventDefault();
    if (!missionDayId) {
      setError('No active flight day found for your astronaut profile. Refresh to initialize.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = {
        mission_day_id: missionDayId,
        measurement_type: metricType,
        value: parseFloat(value),
        unit: METRIC_UNITS[metricType],
        recorded_at: new Date().toISOString(),
        source,
        notes: notes.trim() || undefined,
      };
      const createdRecord = await createHealthRecord(payload);
      if (onRecordCreated) onRecordCreated(createdRecord);
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to submit health record. Check validation bounds.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 text-zinc-100">
        {/* Header */}
        <div className="px-4 py-3 bg-zinc-900/70 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-100">
              SPACE TELEMETRY LOGGER // NASA-STD-3001
            </h3>
            <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
              ANATOMICAL NODE UPDATE
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-[2px] border border-transparent text-zinc-500 hover:text-zinc-200 hover:border-zinc-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="px-4 py-2.5 bg-red-950/30 border-b border-red-500/40 text-red-400 text-xs font-mono">
            ERROR: {typeof error === 'string' ? error : JSON.stringify(error)}
          </div>
        )}

        <form onSubmit={handleSubmitVital} className="p-4 space-y-4">
          <div className="p-3 bg-zinc-900/50 border border-zinc-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                TARGET ANATOMICAL METRIC
              </span>
              <span className="text-xs font-mono font-semibold text-zinc-100 mt-0.5 block">
                {METRIC_LABELS[metricType] || metricType}
              </span>
            </div>
            <span className="text-[11px] font-mono text-zinc-400 uppercase border border-zinc-800 px-2 py-0.5 rounded-[2px]">
              {METRIC_UNITS[metricType]}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                Measured Value
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-sm text-zinc-100 font-mono tabular-nums focus:outline-none focus:border-zinc-500"
                />
                <span className="absolute right-3 top-2.5 text-[11px] text-zinc-500 font-mono">
                  {METRIC_UNITS[metricType]}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                Sensor Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-500"
              >
                <option value="manual">Manual Astronaut Entry</option>
                <option value="device">Bio-harness / Sensor</option>
                <option value="imported">Space Station Telemetry</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
              Operational Notes
            </label>
            <input
              type="text"
              placeholder="e.g. Post-exercise, Pre-EVA, Cabin Air Nominal"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="pt-2 border-t border-zinc-800 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-[2px] border border-zinc-800 bg-zinc-950 hover:border-zinc-600 text-xs font-mono text-zinc-400 uppercase cursor-pointer"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-[2px] border border-zinc-600 bg-zinc-100 hover:bg-white text-zinc-950 font-mono font-semibold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              {loading ? 'STREAMING...' : `SAVE ${METRIC_LABELS[metricType]?.toUpperCase() || 'TELEMETRY'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
