import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopMissionBar from './components/TopMissionBar';
import BottomStatusBar from './components/BottomStatusBar';
import Dashboard from './components/Dashboard';
import HumanBodyVitals from './components/HumanBodyVitals';
import AIAssessment from './components/AIAssessment';
import EmergencyPlaybooks from './components/EmergencyPlaybooks';
import Login from './components/Login';
import {
  ensureAuthToken,
  fetchMissions,
  fetchMissionDays,
  fetchVitalsSummary,
  fetchHealthRecords,
  fetchChecklists,
  updateChecklist,
  fetchAssessments,
  createMission,
  createMissionDay,
  logoutAstronaut,
  getStoredAstronaut,
  DEFAULT_MISSION_DAY_ID,
} from './services/api';
import { Menu, X } from 'lucide-react';

const NOMINAL_MISSION = {
  id: 'd9b04886-0746-4cb4-9b2f-917ec7b1bf71',
  name: 'Artemis III - Lunar Base',
  description: 'Autonomous Astronaut Health Monitoring (NASA-STD-3001)',
  start_date: new Date().toISOString().split('T')[0],
};

const NOMINAL_DAY = {
  id: DEFAULT_MISSION_DAY_ID,
  mission_id: NOMINAL_MISSION.id,
  day_number: 1,
  mission_date: new Date().toISOString().split('T')[0],
};

const NOMINAL_CHECKLISTS = [
  {
    id: 'chk-spe-01',
    task_name: 'Passive Water-Wall Shielding Status Verification',
    category: 'environmental',
    is_completed: true,
  },
  {
    id: 'chk-01',
    task_name: 'Morning Metabolic Salivary Biomarker Swab',
    category: 'medical',
    is_completed: false,
  },
  {
    id: 'chk-02',
    task_name: 'ARED Microgravity Countermeasure Workout (90 min)',
    category: 'exercise',
    is_completed: false,
  },
  {
    id: 'chk-03',
    task_name: 'Continuous Cabin ppO2 & ppCO2 ECLSS Telemetry Review',
    category: 'environmental',
    is_completed: true,
  },
  {
    id: 'chk-04',
    task_name: 'Deep Sleep Rest Cycle Verification (7.5h nominal)',
    category: 'medical',
    is_completed: true,
  },
];

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Data States with Instant Zero-Latency Baseline
  const [loading, setLoading] = useState(false);
  const [missions, setMissions] = useState([NOMINAL_MISSION]);
  const [activeMission, setActiveMission] = useState(NOMINAL_MISSION);
  const [missionDays, setMissionDays] = useState([NOMINAL_DAY]);
  const [activeDay, setActiveDay] = useState(NOMINAL_DAY);
  const [vitalsSummary, setVitalsSummary] = useState(null);
  const [healthRecords, setHealthRecords] = useState([]);
  const [checklists, setChecklists] = useState(NOMINAL_CHECKLISTS);
  const [assessments, setAssessments] = useState([]);

  // Synchronized SPE Radiation State between TopMissionBar & RadiationDosimeter
  const [stormActive, setStormActive] = useState(false);
  const [lastSpeResult, setLastSpeResult] = useState(null);
  const [radiationRefreshKey, setRadiationRefreshKey] = useState(0);

  // Check existing session on mount
  useEffect(() => {
    const token = localStorage.getItem('novaguard_token');
    const storedUser = getStoredAstronaut();
    if (token) {
      setIsAuthenticated(true);
      setCurrentUser(
        storedUser || {
          name: 'Dr. Elena Rostova',
          callSign: 'SURG',
          role: 'Flight Surgeon',
          missionName: 'Artemis III - Lunar Base',
        }
      );
      loadData(false);
    } else {
      setLoading(false);
    }
  }, []);

  // Load telemetry data from backend
  const loadData = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      await ensureAuthToken();

      let mList = await fetchMissions();
      let currentMission = mList[0] || null;

      if (!currentMission) {
        const storedUser = getStoredAstronaut();
        const missionName = storedUser?.missionName || 'Artemis III - Lunar Base';
        currentMission = await createMission({
          name: missionName,
          description: `Spaceflight health monitoring for ${storedUser?.name || 'Astronaut'}`,
          start_date: new Date().toISOString().split('T')[0],
        });
        mList = [currentMission];
      }

      setMissions(mList);
      setActiveMission(currentMission);

      let days = await fetchMissionDays(currentMission.id);
      let currentDay = days[0] || null;

      if (!currentDay) {
        currentDay = await createMissionDay(currentMission.id, {
          mission_id: currentMission.id,
          day_number: 1,
          mission_date: new Date().toISOString().split('T')[0],
        });
        days = [currentDay];
      }

      setMissionDays(days);
      setActiveDay(currentDay);

      const dayId = currentDay ? currentDay.id : null;

      if (dayId) {
        const [summaryData, recordsData, checklistData, assessmentData] = await Promise.all([
          fetchVitalsSummary(dayId).catch(() => null),
          fetchHealthRecords(dayId).catch(() => []),
          fetchChecklists(dayId).catch(() => []),
          fetchAssessments(dayId).catch(() => []),
        ]);

        setVitalsSummary(summaryData);
        setHealthRecords(recordsData);
        if (checklistData && checklistData.length > 0) {
          setChecklists(checklistData);
        }
        setAssessments(assessmentData);
      }
    } catch (err) {
      console.error('Error loading mission telemetry:', err);
    } finally {
      if (showSpinner) setLoading(false);
    }
  };

  const handleRecordCreated = async (newRecord) => {
    if (newRecord) {
      setHealthRecords((prev) => [newRecord, ...prev.filter((r) => r.id !== newRecord.id)]);
    }
    await loadData(false);
  };

  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
    setLoading(false);
    loadData(false);
  };

  const handleLogout = () => {
    logoutAstronaut();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setActiveTab('dashboard');
    setActiveMission(NOMINAL_MISSION);
    setActiveDay(NOMINAL_DAY);
    setMissions([NOMINAL_MISSION]);
    setMissionDays([NOMINAL_DAY]);
    setVitalsSummary(null);
    setHealthRecords([]);
    setChecklists(NOMINAL_CHECKLISTS);
    setAssessments([]);
    setStormActive(false);
    setLastSpeResult(null);
  };

  const handleToggleChecklist = async (id, isCompleted) => {
    setChecklists((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_completed: isCompleted } : c))
    );

    try {
      await updateChecklist(id, isCompleted);
    } catch (err) {
      console.error('Failed to sync checklist update:', err);
      setChecklists((prev) =>
        prev.map((c) => (c.id === id ? { ...c, is_completed: !isCompleted } : c))
      );
    }
  };

  const handleRadiationUpdated = ({ stormActive: active, speResult }) => {
    setStormActive(Boolean(active));
    if (speResult !== undefined) {
      setLastSpeResult(speResult);
    }
    setRadiationRefreshKey((k) => k + 1);
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const activeMissionDayId = activeDay ? activeDay.id : DEFAULT_MISSION_DAY_ID;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden h-11 bg-zinc-950 border-b border-zinc-800 px-4 flex items-center justify-between sticky top-0 z-50">
        <span className="font-mono text-xs font-bold tracking-wider text-zinc-100 uppercase">
          NovaGuard // NASA-STD-3001
        </span>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1 rounded-[2px] bg-zinc-900 border border-zinc-800 text-zinc-300 cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Left Navigation Rail */}
      <div className={`${mobileMenuOpen ? 'block' : 'hidden'} md:block z-40`}>
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setMobileMenuOpen(false);
          }}
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      </div>

      {/* Right Shell: 44px Top Utility Bar + Scrollable Viewport + 28px Bottom Telemetry Footer */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <TopMissionBar
          activeMission={activeMission}
          activeDay={activeDay}
          stormActive={stormActive}
          onNavigate={(tab) => setActiveTab(tab)}
          onRadiationUpdated={handleRadiationUpdated}
          onRefresh={loadData}
        />

        <main className="flex-1 bg-zinc-950 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-[60vh] font-mono text-xs text-zinc-400 tracking-wider uppercase">
              SYNCING MISSION TELEMETRY...
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard
                  missions={missions}
                  activeMission={activeMission}
                  activeDay={activeDay}
                  vitalsSummary={vitalsSummary}
                  healthRecords={healthRecords}
                  checklists={checklists}
                  onToggleChecklist={handleToggleChecklist}
                  assessments={assessments}
                  onNavigate={(tab) => setActiveTab(tab)}
                  onRefresh={loadData}
                  radiationRefreshKey={radiationRefreshKey}
                  lastSpeResult={lastSpeResult}
                  onStormStateChange={(active) => setStormActive(Boolean(active))}
                />
              )}

              {activeTab === 'scanner' && (
                <HumanBodyVitals
                  missionDayId={activeMissionDayId}
                  vitalsSummary={vitalsSummary}
                  healthRecords={healthRecords}
                  onRefresh={handleRecordCreated}
                />
              )}

              {activeTab === 'ai' && (
                <AIAssessment
                  missionDayId={activeMissionDayId}
                  assessments={assessments}
                  onRefresh={loadData}
                />
              )}

              {activeTab === 'playbooks' && (
                <EmergencyPlaybooks
                  missionDayId={activeMissionDayId}
                  onNavigate={(tab) => setActiveTab(tab)}
                  onRefresh={loadData}
                />
              )}
            </>
          )}
        </main>

        <BottomStatusBar stormActive={stormActive} />
      </div>
    </div>
  );
}
