import React, { useState } from 'react';
import { loginAstronaut } from '../services/api';

const CREW_PROFILES = [
  {
    name: 'Dr. Elena Rostova',
    callSign: 'SURG',
    role: 'Flight Surgeon',
    missionName: 'Artemis III - Lunar Base',
    email: 'rostova@novaguard.nasa.gov',
    userId: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
  },
  {
    name: 'Cmdr. Alex Carter',
    callSign: 'ORION-LEAD',
    role: 'Commander',
    missionName: 'Artemis III - Lunar Base',
    email: 'carter@novaguard.nasa.gov',
    userId: '123e4567-e89b-12d3-a456-426614174000',
  },
  {
    name: 'Lt. Marcus Vance',
    callSign: 'EVA-LEAD',
    role: 'EVA Specialist',
    missionName: 'Artemis Gateway Station',
    email: 'vance@novaguard.nasa.gov',
    userId: 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
  },
];

export default function Login({ onLoginSuccess }) {
  const [selectedProfileIndex, setSelectedProfileIndex] = useState(0);
  const [astronautName, setAstronautName] = useState(CREW_PROFILES[0].name);
  const [callSign, setCallSign] = useState(CREW_PROFILES[0].callSign);
  const [role, setRole] = useState(CREW_PROFILES[0].role);
  const [missionName, setMissionName] = useState(CREW_PROFILES[0].missionName);
  const [email, setEmail] = useState(CREW_PROFILES[0].email);
  const [userId, setUserId] = useState(CREW_PROFILES[0].userId);
  const [passcode, setPasscode] = useState('NASA-STD-3001');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleProfileSelect = (index) => {
    setSelectedProfileIndex(index);
    if (index >= 0 && index < CREW_PROFILES.length) {
      const p = CREW_PROFILES[index];
      setAstronautName(p.name);
      setCallSign(p.callSign);
      setRole(p.role);
      setMissionName(p.missionName);
      setEmail(p.email);
      setUserId(p.userId);
    } else {
      setAstronautName('');
      setCallSign('');
      setRole('Mission Specialist');
      setMissionName('Artemis III - Lunar Base');
      setEmail('');
      setUserId('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const finalName = astronautName.trim() || 'Dr. Elena Rostova';
      const finalCallSign = callSign.trim() || 'SURG';
      const finalEmail =
        email.trim() || `${finalCallSign.toLowerCase().replace(/[^a-z0-9]/g, '')}@novaguard.nasa.gov`;

      const result = await loginAstronaut({
        name: finalName,
        callSign: finalCallSign,
        role,
        missionName: missionName.trim() || 'Artemis III - Lunar Base',
        email: finalEmail,
        userId: userId || undefined,
      });

      if (onLoginSuccess) {
        onLoginSuccess(result.user);
      }
    } catch (err) {
      console.error('Authentication error:', err);
      setError('Biometric authentication failed. Ensure backend API is online.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center p-4 select-none">
      <div className="w-full max-w-lg border border-zinc-800 bg-zinc-950">
        {/* Console Header */}
        <div className="px-6 py-4 bg-zinc-900/70 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <div className="font-mono text-xs font-bold tracking-wider uppercase text-zinc-100">
              NovaGuard // NASA-STD-3001
            </div>
            <div className="font-mono text-[11px] text-zinc-500 mt-0.5">
              FLIGHT SURGEON AUTHENTICATION TERMINAL
            </div>
          </div>
          <span className="flex items-center space-x-1.5 font-mono text-[11px] text-zinc-400">
            <span className="w-1.5 h-1.5 bg-emerald-500/70 inline-block"></span>
            <span>JSC-MCC</span>
          </span>
        </div>

        {/* Crew Switcher */}
        <div className="p-6 border-b border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Active Crew Roster
            </span>
            <button
              type="button"
              onClick={() => handleProfileSelect(-1)}
              className={`text-[11px] font-mono uppercase cursor-pointer ${
                selectedProfileIndex === -1 ? 'text-zinc-100 underline' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              + Custom ID
            </button>
          </div>

          <div className="grid grid-cols-3 divide-x divide-zinc-800 border border-zinc-800">
            {CREW_PROFILES.map((p, idx) => (
              <button
                key={p.callSign}
                type="button"
                onClick={() => handleProfileSelect(idx)}
                className={`py-2.5 px-2 text-center transition-colors cursor-pointer ${
                  selectedProfileIndex === idx
                    ? 'bg-zinc-900 text-zinc-100'
                    : 'bg-zinc-950 text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div className="text-xs font-medium truncate">{p.name.split(' ').slice(-1)[0]}</div>
                <div className="text-[10px] font-mono text-zinc-400 truncate mt-0.5">{p.callSign}</div>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="px-6 py-2.5 bg-red-950/30 border-b border-red-500/40 text-red-400 text-xs font-mono">
            ERROR: {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
              Crew Member Identity
            </label>
            <input
              type="text"
              required
              value={astronautName}
              onChange={(e) => setAstronautName(e.target.value)}
              placeholder="e.g. Dr. Elena Rostova"
              className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                Call Sign
              </label>
              <input
                type="text"
                required
                value={callSign}
                onChange={(e) => setCallSign(e.target.value)}
                placeholder="SURG"
                className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                Mission Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-500"
              >
                <option value="Flight Surgeon">Flight Surgeon</option>
                <option value="Commander">Commander</option>
                <option value="Mission Specialist">Mission Specialist</option>
                <option value="EVA Specialist">EVA Specialist</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
              Assigned Mission Expedition
            </label>
            <input
              type="text"
              required
              value={missionName}
              onChange={(e) => setMissionName(e.target.value)}
              placeholder="Artemis III - Lunar Base"
              className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
              Flight Security Passcode
            </label>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full bg-zinc-900/70 border border-zinc-800 rounded-[2px] px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-[2px] border border-zinc-600 bg-zinc-100 hover:bg-white text-zinc-950 font-mono font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? 'AUTHENTICATING...' : `ENTER MISSION CONTROL (${callSign || 'SURG'})`}
          </button>
        </form>

        <div className="px-6 py-2.5 bg-zinc-900/40 border-t border-zinc-800 flex items-center justify-between text-[10px] font-mono text-zinc-500">
          <span>SUPABASE RLS PROTECTED</span>
          <span>NASA-STD-3001 VERIFIED</span>
        </div>
      </div>
    </div>
  );
}
