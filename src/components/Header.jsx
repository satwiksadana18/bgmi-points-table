import { useTournament } from '../context/TournamentContext';
import { Zap, Radio } from 'lucide-react';

const TABS = [
  { id: 'leaderboard', label: 'Standings' },
  { id: 'match-entry', label: 'Match Entry' },
  { id: 'history', label: 'History' },
];

export default function Header({ activeTab, onTabChange }) {
  const { tournament, matches } = useTournament();

  return (
    <header className="sticky top-0 z-40 bg-dark/95 backdrop-blur-md border-b border-gold/15">
      {/* Top accent line */}
      <div className="h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent" />

      <div className="max-w-7xl mx-auto px-4">
        {/* Main header row */}
        <div className="flex items-center justify-between h-16">
          {/* Logo + Tournament Name */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <Zap className="w-8 h-8 text-gold" strokeWidth={2.5} />
              <div className="absolute inset-0 w-8 h-8 bg-gold/20 blur-lg rounded-full" />
            </div>
            <div>
              <h1 className="text-xl font-heading font-bold text-white tracking-wider leading-tight">
                {tournament?.name || 'BGMI TOURNAMENT'}
              </h1>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>{matches.length} Match{matches.length !== 1 ? 'es' : ''} Played</span>
              </div>
            </div>
          </div>

          {/* LIVE Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-accent/10 border border-red-accent/30 rounded-full">
            <div className="live-dot" />
            <span className="text-xs font-bold text-red-accent tracking-widest font-heading">LIVE</span>
            <Radio className="w-3.5 h-3.5 text-red-accent" />
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex gap-1 -mb-px">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                relative px-5 py-3 text-sm font-heading font-semibold tracking-wider uppercase
                transition-all duration-300 border-b-2
                ${activeTab === tab.id
                  ? 'text-gold border-gold'
                  : 'text-gray-400 border-transparent hover:text-gold/70 hover:border-gold/30'
                }
              `}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-gold blur-sm" />
              )}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
