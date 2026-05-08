import { useState } from 'react';
import { TournamentProvider, useTournament } from './context/TournamentContext';
import Header from './components/Header';
import TeamManager from './components/TeamManager';
import MatchEntry from './components/MatchEntry';
import Leaderboard from './components/Leaderboard';
import MatchHistory from './components/MatchHistory';
import { Settings } from 'lucide-react';

function TournamentDashboard() {
  const { tournament } = useTournament();
  const [activeTab, setActiveTab] = useState('leaderboard');
  const [editMatchData, setEditMatchData] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);

  // No tournament created yet — show landing/admin page
  if (!tournament) {
    return <TeamManager />;
  }

  // If editing a match, show match entry in edit mode
  if (editMatchData) {
    return (
      <div className="min-h-screen bg-dark hexagon-bg">
        <Header activeTab="match-entry" onTabChange={(tab) => { setEditMatchData(null); setActiveTab(tab); }} />
        <MatchEntry editMatchData={editMatchData} onEditComplete={() => { setEditMatchData(null); setActiveTab('leaderboard'); }} />
      </div>
    );
  }

  // Show admin panel overlay
  if (showAdmin) {
    return (
      <div className="min-h-screen bg-dark hexagon-bg">
        <Header activeTab={activeTab} onTabChange={(tab) => { setShowAdmin(false); setActiveTab(tab); }} />
        <div className="max-w-4xl mx-auto p-4">
          <button
            onClick={() => setShowAdmin(false)}
            className="mb-4 px-4 py-2 text-sm text-gray-400 border border-dark-border rounded-lg hover:text-white hover:border-gray-500 transition-all font-heading"
          >
            ← BACK TO DASHBOARD
          </button>
        </div>
        <TeamManager />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark hexagon-bg">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Admin toggle */}
      <div className="max-w-6xl mx-auto px-4 pt-3 flex justify-end">
        <button
          onClick={() => setShowAdmin(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-500 border border-dark-border rounded-lg
                     hover:text-gold hover:border-gold/30 transition-all font-heading"
        >
          <Settings className="w-3.5 h-3.5" />
          MANAGE TEAMS
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'leaderboard' && <Leaderboard />}
      {activeTab === 'match-entry' && <MatchEntry />}
      {activeTab === 'history' && (
        <MatchHistory
          onEditMatch={(match) => {
            setEditMatchData(match);
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <TournamentProvider>
      <TournamentDashboard />
    </TournamentProvider>
  );
}
