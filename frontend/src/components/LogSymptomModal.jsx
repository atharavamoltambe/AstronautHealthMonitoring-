import React, { useState } from 'react';
import { X } from 'lucide-react';
import { createSymptomLog } from '../services/api';

const SYMPTOM_OPTIONS = [
  'Space Adaptation Motion Sickness',
  'Microgravity Headache / Fluid Shift',
  'Visual Impairment / Intracranial Pressure (VIIP)',
  'Post-EVA Musculoskeletal Fatigue',
  'Insomnia / Circadian Disruption',
  'Nasal Congestion / Cabin Dust Irritation',
  'Orthostatic Intolerance / Dizziness',
  'Dehydration / Electrolyte Deficit',
];

export default function LogSymptomModal({ isOpen, onClose, missionDayId, onSymptomCreated }) {
  const [symptomType, setSymptomType] = useState(SYMPTOM_OPTIONS[0]);
  const [severity, setSeverity] = useState(3);
  const [symptomNotes, setSymptomNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmitSymptom = async (e) => {
    e.preventDefault();
    if (!missionDayId) {
      setError('No active flight day found. Refresh to initialize.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = {
        mission_day_id: missionDayId,
        symptom_type: symptomType,
        severity: parseInt(severity, 10),
        recorded_at: new Date().toISOString(),
        notes: symptomNotes.trim() || undefined,
      };
      await createSymptomLog(payload);
      if (onSymptomCreated) onSymptomCreated();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to report spaceflight symptom.');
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
              REPORT SPACEFLIGHT SYMPTOM // SAMS LOG
            </h3>
            <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
              NASA-STD-3001 PHYSIOLOGICAL REPORT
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

        <form onSubmit={handleSubmitSymptom} className="p-4 space-y-4">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
              Reported Spaceflight Symptom
            </label>
            <select
              value={symptomType}
              onChange={(e) => setSymptomType(e.target.value)}
              className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
            >
              {SYMPTOM_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Severity Assessment (1–5)
              </label>
              <span
                className={`text-xs font-mono font-semibold tabular-nums ${
                  Number(severity) >= 4 ? 'text-red-500' : 'text-amber-500'
                }`}
              >
                LEVEL {severity} / 5
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full accent-amber-500 h-1 bg-zinc-800 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-zinc-500 mt-1">
              <span>1 - MILD</span>
              <span>3 - MODERATE</span>
              <span>5 - SEVERE (EVA HOLD)</span>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
              Symptom Details / Observations
            </label>
            <textarea
              rows={3}
              placeholder="Describe trigger, duration, microgravity adaptation, or vestibular disorientation..."
              value={symptomNotes}
              onChange={(e) => setSymptomNotes(e.target.value)}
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
              className="px-4 py-2 rounded-[2px] border border-amber-500/60 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono font-semibold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              {loading ? 'REGISTERING...' : 'SUBMIT SYMPTOM LOG'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
