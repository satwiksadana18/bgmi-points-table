import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTournament } from '../context/TournamentContext';
import {
  Trophy, ChevronUp, ChevronDown, Minus, Download, Crown, Target, Skull
} from 'lucide-react';
import html2canvas from 'html2canvas';

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <div className="rank-badge-1 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-heading relative">
        <Crown className="w-3.5 h-3.5 absolute -top-2 -right-1 text-gold drop-shadow-lg" />
        {rank}
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="rank-badge-2 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-heading">
        {rank}
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="rank-badge-3 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-heading">
        {rank}
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-lg bg-dark-lighter border border-dark-border flex items-center justify-center text-sm text-gray-400 font-heading font-bold">
      {rank}
    </div>
  );
}

function RankChangeIndicator({ change }) {
  if (!change || change.direction === 'same') {
    return <Minus className="w-3 h-3 text-gray-600" />;
  }
  if (change.direction === 'up') {
    return (
      <div className="flex items-center gap-0.5 text-rank-up">
        <ChevronUp className="w-3.5 h-3.5" />
        <span className="text-[10px] font-bold font-heading">{change.change}</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-0.5 text-rank-down">
      <ChevronDown className="w-3.5 h-3.5" />
      <span className="text-[10px] font-bold font-heading">{change.change}</span>
    </div>
  );
}

export default function Leaderboard() {
  const { standings, rankChanges, matches, teams } = useTournament();
  const tableRef = useRef(null);

  const handleExport = async () => {
    if (!tableRef.current) return;
    try {
      const canvas = await html2canvas(tableRef.current, {
        backgroundColor: '#0a0a0a',
        scale: 2,
      });
      const link = document.createElement('a');
      link.download = `bgmi-standings-match-${matches.length}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  if (teams.length === 0) {
    return (
      <div className="max-w-6xl mx-auto p-4 md:p-6">
        <div className="bg-dark-card border border-gold/15 rounded-xl p-8 text-center">
          <Trophy className="w-12 h-12 mx-auto mb-3 text-gold/30" />
          <p className="text-gray-400 font-heading">No teams in the tournament</p>
          <p className="text-sm text-gray-500 mt-1">Add teams and play matches to see standings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-4">
      {/* Header + Export */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-gold" />
          <h2 className="text-xl font-heading font-bold text-gold tracking-wider">OVERALL STANDINGS</h2>
        </div>
        {matches.length > 0 && (
          <motion.button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-400 border border-dark-border rounded-lg
                       hover:text-gold hover:border-gold/30 transition-all font-heading"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Download className="w-3.5 h-3.5" />
            EXPORT
          </motion.button>
        )}
      </motion.div>

      {/* Table */}
      <motion.div
        ref={tableRef}
        className="bg-dark-card border border-gold/15 rounded-xl overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* Decorative top bar */}
        <div className="h-1 bg-gradient-to-r from-gold via-red-accent to-gold" />

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-gold/15 bg-dark/50">
                <th className="w-12 px-3 py-3.5 text-center text-[10px] font-heading text-gold/50 tracking-[0.2em] uppercase"></th>
                <th className="w-10 px-2 py-3.5 text-center text-[10px] font-heading text-gold/50 tracking-[0.2em] uppercase">Rank</th>
                <th className="text-left px-4 py-3.5 text-[10px] font-heading text-gold/50 tracking-[0.2em] uppercase">Team</th>
                <th className="w-16 px-3 py-3.5 text-center text-[10px] font-heading text-gold/50 tracking-[0.2em] uppercase">
                  <span className="hidden sm:inline">Matches</span>
                  <span className="sm:hidden">M</span>
                </th>
                <th className="w-16 px-3 py-3.5 text-center text-[10px] font-heading text-gold/50 tracking-[0.2em] uppercase">
                  <span className="hidden sm:inline">Chicken</span>
                  <span className="sm:hidden">🍗</span>
                </th>
                <th className="w-20 px-3 py-3.5 text-center text-[10px] font-heading text-gold/50 tracking-[0.2em] uppercase">
                  <span className="hidden sm:inline">Place Pts</span>
                  <span className="sm:hidden">PP</span>
                </th>
                <th className="w-20 px-3 py-3.5 text-center text-[10px] font-heading text-gold/50 tracking-[0.2em] uppercase">
                  <span className="hidden sm:inline">Finishes</span>
                  <span className="sm:hidden">K</span>
                </th>
                <th className="w-24 px-3 py-3.5 text-center text-[10px] font-heading text-gold tracking-[0.2em] uppercase font-bold">Total</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {standings.map((team, index) => {
                  const change = rankChanges[team.id];
                  const isTop3 = team.rank <= 3;

                  return (
                    <motion.tr
                      key={team.id}
                      layout
                      className={`
                        leaderboard-row border-b border-dark-border/40
                        ${team.rank === 1 ? 'bg-gradient-rank-1' : ''}
                        ${team.rank === 2 ? 'bg-gradient-rank-2' : ''}
                        ${team.rank === 3 ? 'bg-gradient-rank-3' : ''}
                      `}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03, layout: { type: 'spring', stiffness: 300, damping: 30 } }}
                    >
                      {/* Rank Change */}
                      <td className="px-3 py-3 text-center">
                        <RankChangeIndicator change={change} />
                      </td>

                      {/* Rank Badge */}
                      <td className="px-2 py-3 text-center">
                        <RankBadge rank={team.rank} />
                      </td>

                      {/* Team */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`
                            w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold font-heading
                            ${isTop3
                              ? 'bg-gradient-to-br from-gold/25 to-gold/10 border border-gold/30 text-gold'
                              : 'bg-gradient-to-br from-white/10 to-white/5 border border-dark-border text-gray-400'
                            }
                          `}>
                            {team.name.charAt(0).toUpperCase()}
                          </div>
                          <span className={`font-semibold text-sm ${isTop3 ? 'text-white' : 'text-gray-300'}`}>
                            {team.name}
                          </span>
                        </div>
                      </td>

                      {/* Matches */}
                      <td className="px-3 py-3 text-center text-sm text-gray-400 font-heading">
                        {team.matchesPlayed}
                      </td>

                      {/* Chicken Dinners */}
                      <td className="px-3 py-3 text-center">
                        <span className={`text-sm font-heading font-bold ${team.chickenDinners > 0 ? 'text-gold' : 'text-gray-500'}`}>
                          {team.chickenDinners}
                        </span>
                      </td>

                      {/* Placement Points */}
                      <td className="px-3 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Target className="w-3 h-3 text-gold/40" />
                          <span className="text-sm text-gray-300 font-heading">{team.totalPlacementPoints}</span>
                        </div>
                      </td>

                      {/* Kill Points */}
                      <td className="px-3 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Skull className="w-3 h-3 text-red-accent/40" />
                          <span className="text-sm text-gray-300 font-heading">{team.totalKillPoints}</span>
                        </div>
                      </td>

                      {/* Total Points */}
                      <td className="px-3 py-3 text-center">
                        <span className={`
                          text-lg font-heading font-bold
                          ${isTop3 ? 'text-gold text-glow-gold' : 'text-white'}
                        `}>
                          {team.totalPoints}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {matches.length === 0 && (
          <div className="p-6 text-center border-t border-dark-border/30">
            <p className="text-sm text-gray-500 font-heading">No matches played yet — enter match data to see standings</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
