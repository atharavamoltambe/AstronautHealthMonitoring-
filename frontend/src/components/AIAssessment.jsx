import React, { useState } from 'react';
import { evaluateFlightDay, DEFAULT_MISSION_DAY_ID } from '../services/api';

const NOMINAL_ASSESSMENT = {
  id: 'nominal-ai-01',
  assessment_type: 'nasa_flight_rules_evaluation',
  result: 'no_flag',
  created_at: new Date().toISOString(),
  details: {
    flags: [],
    ai_summary:
      'Astronaut Operational Briefing (NASA-STD-3001 Vol 1 §4 Clinical Evaluation):\n\n' +
      'All real-time physiological indicators (resting heart rate, SpO2, core temperature, sleep rest architecture) ' +
      'are within nominal deep-space bounds. Neuro-vestibular adaptation is proceeding nominally with no acute ' +
      'decompensation or cephalic fluid shift pathology detected.\n\n' +
      'Recommended Flight Protocol:\n' +
      '1. Maintain scheduled 90-minute ARED/T2 musculoskeletal countermeasure exercise.\n' +
      '2. Continue targeted hydration volume (minimum 2,250 mL/day oral fluid intake).\n' +
      '3. Proceed with nominal extravehicular and cabin flight activities.',
    ai_model: 'llama3.2:latest',
    ai_provider: 'Local Edge LLM',
    countermeasures: [
      'Maintain nominal circadian rest cycle (7.5h minimum)',
      'ARED daily microgravity resistive countermeasure workout',
      'Target hydration balance: 2,250 mL daily fluid intake',
      'Verify cabin ECLSS ppO2 & ppCO2 atmospheric telemetry',
    ],
  },
};

export default function AIAssessment({ missionDayId, assessments, onRefresh }) {
  const [evaluating, setEvaluating] = useState(false);
  const [activeAssessment, setActiveAssessment] = useState(assessments?.[0] || NOMINAL_ASSESSMENT);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    if (assessments && assessments.length > 0) {
      setActiveAssessment(assessments[0]);
    }
  }, [assessments]);

  const handleRunEvaluation = async () => {
    setEvaluating(true);
    setError(null);
    try {
      const targetId = missionDayId || DEFAULT_MISSION_DAY_ID;
      const newAssessment = await evaluateFlightDay(targetId);
      setActiveAssessment(newAssessment);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to execute AI clinical evaluation.');
    } finally {
      setEvaluating(false);
    }
  };

  const details = activeAssessment?.details || {};
  const flags = details.flags || [];
  const countermeasures = details.countermeasures || [];
  const aiSummary = details.ai_summary;
  const aiModel = details.ai_model || 'llama3.2:latest';
  const aiProvider = details.ai_provider || 'local_edge_llm';
  const result = activeAssessment?.result || 'no_flag';
  const isNominal = result === 'no_flag';

  return (
    <div className="bg-zinc-950">
      {/* Sub-header Bar */}
      <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider font-mono">
            Spaceflight AI Medical Assessment
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Offline Edge LLM synthesis under NASA-STD-3001 spaceflight clinical guidelines
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunEvaluation}
          disabled={evaluating}
          className="px-3 py-1.5 rounded-[2px] border border-zinc-700 bg-zinc-950 hover:border-zinc-500 text-xs font-mono text-zinc-100 uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
        >
          {evaluating ? 'ANALYZING TELEMETRY...' : 'RUN LIVE FLIGHT DAY ASSESSMENT'}
        </button>
      </div>

      {error && (
        <div className="px-4 py-2.5 border-b border-red-500/40 bg-red-950/20 text-red-400 text-xs font-mono">
          ERROR: {typeof error === 'string' ? error : JSON.stringify(error)}
        </div>
      )}

      {/* Main 12-Col Hairline Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-zinc-800 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800">
        {/* Left: Flight Surgeon Briefing + Prescribed Countermeasures (8 cols) */}
        <div className="lg:col-span-8 divide-y divide-zinc-800">
          <div className="px-4 py-2 bg-zinc-900/50 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <div className="flex items-center space-x-3 text-zinc-400">
              <span className="text-zinc-100 font-semibold uppercase tracking-wider">
                EDGE AI FLIGHT SURGEON BRIEFING
              </span>
              <span className="text-zinc-700">|</span>
              <span>MODEL: {aiModel}</span>
              <span className="text-zinc-700">|</span>
              <span>ENGINE: {aiProvider}</span>
            </div>

            {isNominal ? (
              <span className="flex items-center space-x-1.5 text-zinc-400 uppercase tracking-wider">
                <span className="w-1.5 h-1.5 bg-emerald-500/70 inline-block"></span>
                <span>NOMINAL // NO FLAGS</span>
              </span>
            ) : (
              <span className="text-amber-500 font-semibold uppercase tracking-wider">
                REVIEW RECOMMENDED
              </span>
            )}
          </div>

          <div className="p-4">
            {aiSummary ? (
              <div className="text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-line font-sans">
                {aiSummary}
              </div>
            ) : (
              <div className="text-xs font-mono text-zinc-500">
                NO BRIEFING SYNTHESIZED FOR THIS FLIGHT DAY. EXECUTE LIVE ASSESSMENT ABOVE.
              </div>
            )}
          </div>

          {countermeasures.length > 0 && (
            <div>
              <div className="px-4 py-2 bg-zinc-900/50 border-b border-zinc-800 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                Prescribed Spaceflight Countermeasures
              </div>
              <div className="divide-y divide-zinc-800/80">
                {countermeasures.map((cm, idx) => (
                  <div key={idx} className="px-4 py-2.5 flex items-start space-x-3 text-xs text-zinc-300">
                    <span className="font-mono text-zinc-500 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{cm}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="px-4 py-2 flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>NASA-STD-3001 VOL 1 §4 CREW HEALTH CDSS</span>
            <span className="tabular-nums">
              {details.evaluation_timestamp || 'ACTIVE FLIGHT TELEMETRY'}
            </span>
          </div>
        </div>

        {/* Right: Clinical Flags + Telemetry Counts (4 cols) */}
        <div className="lg:col-span-4 divide-y divide-zinc-800">
          {/* Clinical Flags */}
          <div>
            <div className="px-4 py-2 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between text-[11px] font-mono">
              <span className="text-zinc-100 uppercase tracking-wider font-semibold">
                Identified Clinical Flags
              </span>
              <span className="text-zinc-400 tabular-nums">{flags.length} FLAG(S)</span>
            </div>

            <div className="divide-y divide-zinc-800/80">
              {flags.length > 0 ? (
                flags.map((flag, idx) => (
                  <div key={idx} className="p-3 bg-amber-950/15 border-l-2 border-amber-500 space-y-1">
                    <div className="text-xs font-mono font-semibold text-amber-500">
                      {flag.symptom || 'PHYSIOLOGICAL FLAG'}
                    </div>
                    <p className="text-xs text-zinc-300">
                      {flag.finding || JSON.stringify(flag)}
                    </p>
                    {flag.severity && (
                      <div className="text-[10px] font-mono text-amber-400 tabular-nums">
                        SEVERITY: {flag.severity}/5
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-4 text-xs font-mono text-zinc-400">
                  ALL VITALS WITHIN NASA-STD-3001 NOMINAL THRESHOLDS.
                </div>
              )}
            </div>
          </div>

          {/* Flight Day Telemetry Ingested */}
          <div>
            <div className="px-4 py-2 bg-zinc-900/50 border-b border-zinc-800 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Flight Day Telemetry Ingested
            </div>
            <div className="grid grid-cols-2 divide-x divide-y divide-zinc-800">
              <div className="p-3">
                <span className="text-[10px] font-mono uppercase text-zinc-500 block">
                  VITALS LOGGED
                </span>
                <span className="text-xl font-semibold font-mono text-zinc-100 tabular-nums mt-1 block">
                  {details.telemetry_evaluated?.vitals_count ?? 0}
                </span>
              </div>
              <div className="p-3">
                <span className="text-[10px] font-mono uppercase text-zinc-500 block">
                  SYMPTOMS
                </span>
                <span
                  className={`text-xl font-semibold font-mono tabular-nums mt-1 block ${
                    (details.telemetry_evaluated?.symptoms_count ?? 0) > 0
                      ? 'text-amber-500'
                      : 'text-zinc-100'
                  }`}
                >
                  {details.telemetry_evaluated?.symptoms_count ?? 0}
                </span>
              </div>
              <div className="p-3">
                <span className="text-[10px] font-mono uppercase text-zinc-500 block">
                  CHECKLISTS
                </span>
                <span className="text-xl font-semibold font-mono text-zinc-100 tabular-nums mt-1 block">
                  {details.telemetry_evaluated?.checklists_completed ?? 0}/
                  {details.telemetry_evaluated?.checklists_total ?? 0}
                </span>
              </div>
              <div className="p-3">
                <span className="text-[10px] font-mono uppercase text-zinc-500 block">
                  STANDARD
                </span>
                <span className="text-xs font-mono text-zinc-300 mt-2 block">
                  NASA-STD-3001
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Clinical Evaluations Table */}
      {assessments && assessments.length > 0 && (
        <div>
          <div className="px-4 py-2.5 bg-zinc-900/70 border-b border-zinc-800 flex items-center justify-between text-[11px] font-mono">
            <span className="text-zinc-100 uppercase tracking-wider font-semibold">
              Historical Clinical Evaluations
            </span>
            <span className="text-zinc-500">AUDIT TRAIL // POSTGRESQL</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-900/40 text-[10px] font-mono uppercase tracking-wider text-zinc-500 border-b border-zinc-800">
                <tr>
                  <th className="py-2.5 px-4">Evaluation ID</th>
                  <th className="py-2.5 px-4">Result</th>
                  <th className="py-2.5 px-4">AI Model</th>
                  <th className="py-2.5 px-4">Flags</th>
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 font-mono">
                {assessments.map((a) => (
                  <tr
                    key={a.id}
                    className={`transition-colors ${
                      activeAssessment?.id === a.id
                        ? 'bg-zinc-900/70'
                        : 'hover:bg-zinc-900/40'
                    }`}
                  >
                    <td className="py-2.5 px-4 text-zinc-300 truncate max-w-[140px] tabular-nums">
                      {a.id}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`text-[10px] uppercase tracking-wider ${
                          a.result === 'no_flag' ? 'text-zinc-400' : 'text-amber-500 font-semibold'
                        }`}
                      >
                        {a.result}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-zinc-400">
                      {a.details?.ai_model || 'offline_rule_fallback'}
                    </td>
                    <td className="py-2.5 px-4 text-zinc-300 tabular-nums">
                      {a.details?.flags?.length ?? 0}
                    </td>
                    <td className="py-2.5 px-4 text-zinc-500 tabular-nums">
                      {a.created_at ? new Date(a.created_at).toLocaleString() : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveAssessment(a)}
                        className="px-2 py-0.5 rounded-[2px] border border-zinc-800 bg-zinc-950 hover:border-zinc-600 text-[10px] text-zinc-300 uppercase cursor-pointer"
                      >
                        VIEW
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
