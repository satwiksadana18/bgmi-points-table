import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTournament } from '../context/TournamentContext';
import { getPlacementPoints } from '../utils/pointsCalculator';
import Modal from './ui/Modal';
import {
  History, ChevronDown, ChevronUp, Undo2, Pencil, Trophy, Skull, AlertTriangle, Clock,
} from 'lucide-react';

export default function MatchHistory({ onEditMatch }) {
  const { matches, teams, undoLastMatch } = useTournament();
  const [expandedMatch, setExpandedMatch] = useState(null);
  const [showUndoConfirm, setShowUndoConfirm] = useState(false);

  const toggleMatch = (matchId) => {
    setExpandedMatch((prev) => (prev === matchId ? null : matchId));
  };

  const handleUndo = () => {
    undoLastMatch();
    setShowUndoConfirm(false);
  };

  const getTeamName = (teamId) => {
    const team = teams.find((t) => t.id === teamId);
    return team ? team.name : 'Unknown';
  };

  if (matches.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="bg-dark-card border border-gold/15 rounded-xl p-8 text-center">
          <History className="w-12 h-12 mx-auto mb-3 text-gold/30" />
          <p className="text-gray-400 font-heading">No match history yet</p>
          <p className="text-sm text-gray-500 mt-1">Match data will appear here after you enter results</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-4">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-gold" />
          <h2 className="text-xl font-heading font-bold text-gold tracking-wider">MATCH HISTORY</h2>
          <span className="text-sm text-gray-400 font-heading">({matches.length})</span>
        </div>
        <button
          onClick={() => setShowUndoConfirm(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-accent/70 border border-red-accent/20 rounded-lg
                     hover:bg-red-accent/10 hover:border-red-accent/30 hover:text-red-accent transition-all font-heading"
        >
          <Undo2 className="w-3.5 h-3.5" />
          UNDO LAST
        </button>
      </motion.div>

      {/* Match Cards */}
      <div className="space-y-3">
        <AnimatePresence>
          {[...matches].reverse().map((match, i) => {
            const isExpanded = expandedMatch === match.id;
            const sortedResults = [...match.results].sort((a, b) => a.placement - b.placement);
            const winner = sortedResults[0];
            const totalKills = match.results.reduce((sum, r) => sum + r.kills, 0);

            return (
              <motion.div
                key={match.id}
                className="bg-dark-card border border-gold/10 rounded-xl overflow-hidden"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                {/* Match Header (click to expand) */}
                <button
                  onClick={() => toggleMatch(match.id)}
                  className="w-full flex items-center gap-3 p-4 hover:bg-white/[0.02] transition-colors text-left"
                >
                  {/* Match Number */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold/15 to-gold/5 border border-gold/20 flex flex-col items-center justify-center">
                    <span className="text-[10px] text-gold/60 font-heading leading-none">MATCH</span>
                    <span className="text-lg font-heading font-bold text-gold leading-tight">{match.number}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Trophy className="w-3.5 h-3.5 text-gold/50" />
                      <span className="text-sm text-white font-medium truncate">
                        {winner ? getTeamName(winner.teamId) : '—'}
                      </span>
                      <span className="text-xs text-gold/40 font-heading">WINNER</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(match.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Skull className="w-3 h-3" />
                        {totalKills} kills
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditMatch(match);
                    }}
                    className="p-2 rounded-lg text-gray-500 hover:text-gold hover:bg-gold/10 transition-all"
                    title="Edit match"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-dark-border/50">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-dark-border/30">
                              <th className="px-4 py-2 text-left text-[10px] font-heading text-gold/40 tracking-widest uppercase">Pos</th>
                              <th className="px-4 py-2 text-left text-[10px] font-heading text-gold/40 tracking-widest uppercase">Team</th>
                              <th className="px-4 py-2 text-center text-[10px] font-heading text-gold/40 tracking-widest uppercase">Kills</th>
                              <th className="px-4 py-2 text-center text-[10px] font-heading text-gold/40 tracking-widest uppercase">Place Pts</th>
                              <th className="px-4 py-2 text-center text-[10px] font-heading text-gold/40 tracking-widest uppercase">Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sortedResults.map((result) => {
                              const placePts = getPlacementPoints(result.placement);
                              const total = placePts + result.kills;
                              const isWinner = result.placement === 1;

                              return (
                                <tr
                                  key={result.teamId}
                                  className={`border-b border-dark-border/20 ${isWinner ? 'bg-gold/[0.03]' : ''}`}
                                >
                                  <td className="px-4 py-2">
                                    <span className={`text-sm font-heading font-bold ${isWinner ? 'text-gold' : 'text-gray-400'}`}>
                                      #{result.placement}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2 text-sm text-gray-300">{getTeamName(result.teamId)}</td>
                                  <td className="px-4 py-2 text-center text-sm text-gray-400 font-heading">{result.kills}</td>
                                  <td className="px-4 py-2 text-center text-sm text-gray-400 font-heading">{placePts}</td>
                                  <td className="px-4 py-2 text-center text-sm font-heading font-bold text-white">{total}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Undo Confirmation Modal */}
      <Modal isOpen={showUndoConfirm} onClose={() => setShowUndoConfirm(false)} title="UNDO LAST MATCH">
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-red-accent/5 border border-red-accent/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-accent flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-300">
              This will remove <span className="text-gold font-semibold">Match {matches.length}</span> and recalculate all standings. This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowUndoConfirm(false)}
              className="flex-1 py-2.5 text-gray-400 border border-dark-border rounded-lg hover:bg-white/5 transition-all font-heading"
            >
              CANCEL
            </button>
            <button
              onClick={handleUndo}
              className="flex-1 py-2.5 bg-red-accent/10 border border-red-accent/30 text-red-accent rounded-lg hover:bg-red-accent/20 transition-all font-heading"
            >
              UNDO MATCH
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
