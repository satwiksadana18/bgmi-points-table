import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTournament } from '../context/TournamentContext';
import { getPlacementPoints } from '../utils/pointsCalculator';
import { Crosshair, Check, RotateCcw, Target, AlertTriangle } from 'lucide-react';

export default function MatchEntry({ editMatchData, onEditComplete }) {
  const { teams, matches, addMatch, editMatch } = useTournament();
  const [matchResults, setMatchResults] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const isEditMode = !!editMatchData;

  // Initialize match results
  useEffect(() => {
    if (editMatchData) {
      // Pre-fill from edit data
      const results = teams.map((team) => {
        const existing = editMatchData.results.find((r) => r.teamId === team.id);
        return {
          teamId: team.id,
          teamName: team.name,
          placement: existing ? existing.placement : '',
          kills: existing ? existing.kills : 0,
        };
      });
      setMatchResults(results);
    } else {
      // Fresh entry
      const results = teams.map((team) => ({
        teamId: team.id,
        teamName: team.name,
        placement: '',
        kills: 0,
      }));
      setMatchResults(results);
    }
    setSubmitted(false);
    setError('');
  }, [teams, editMatchData]);

  const handlePlacementChange = (teamId, value) => {
    const val = value === '' ? '' : parseInt(value);
    setMatchResults((prev) =>
      prev.map((r) => (r.teamId === teamId ? { ...r, placement: val } : r))
    );
    setError('');
  };

  const handleKillsChange = (teamId, value) => {
    const val = value === '' ? 0 : Math.max(0, parseInt(value) || 0);
    setMatchResults((prev) =>
      prev.map((r) => (r.teamId === teamId ? { ...r, kills: val } : r))
    );
  };

  const validateResults = () => {
    // Check all teams have placements
    const missingPlacements = matchResults.filter((r) => r.placement === '' || r.placement === undefined);
    if (missingPlacements.length > 0) {
      setError(`${missingPlacements.length} team(s) missing placement. Fill all positions.`);
      return false;
    }

    // Check for duplicate placements
    const placements = matchResults.map((r) => r.placement);
    const duplicates = placements.filter((p, i) => placements.indexOf(p) !== i);
    if (duplicates.length > 0) {
      setError(`Duplicate placement(s): ${[...new Set(duplicates)].join(', ')}`);
      return false;
    }

    // Check placement range
    const outOfRange = matchResults.filter(
      (r) => r.placement < 1 || r.placement > teams.length
    );
    if (outOfRange.length > 0) {
      setError(`Placements must be between 1 and ${teams.length}`);
      return false;
    }

    return true;
  };

  const handleSubmit = () => {
    if (!validateResults()) return;

    const results = matchResults.map((r) => ({
      teamId: r.teamId,
      placement: r.placement,
      kills: r.kills,
    }));

    if (isEditMode) {
      editMatch(editMatchData.id, results);
      if (onEditComplete) onEditComplete();
    } else {
      addMatch(results);
      setSubmitted(true);
    }
  };

  const handleReset = () => {
    const results = teams.map((team) => ({
      teamId: team.id,
      teamName: team.name,
      placement: '',
      kills: 0,
    }));
    setMatchResults(results);
    setSubmitted(false);
    setError('');
  };

  if (teams.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="bg-dark-card border border-gold/15 rounded-xl p-8 text-center">
          <Target className="w-12 h-12 mx-auto mb-3 text-gold/30" />
          <p className="text-gray-400 font-heading">No teams in roster</p>
          <p className="text-sm text-gray-500 mt-1">Go to the team manager to add teams first</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto p-4 md:p-6">
        <motion.div
          className="bg-dark-card border border-gold/20 rounded-xl p-8 text-center glow-gold"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <motion.div
            className="w-16 h-16 mx-auto mb-4 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <Check className="w-8 h-8 text-gold" />
          </motion.div>
          <h3 className="text-2xl font-heading font-bold text-gold tracking-wider mb-2">MATCH {matches.length} RECORDED!</h3>
          <p className="text-gray-400 mb-6">Standings have been updated automatically.</p>
          <button
            onClick={handleReset}
            className="px-6 py-2.5 bg-gold/10 border border-gold/30 text-gold font-heading tracking-wider rounded-lg
                       hover:bg-gold/20 transition-all"
          >
            ENTER NEXT MATCH
          </button>
        </motion.div>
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
          <Crosshair className="w-5 h-5 text-gold" />
          <h2 className="text-xl font-heading font-bold text-gold tracking-wider">
            {isEditMode ? `EDIT MATCH ${editMatchData.number}` : `MATCH ${matches.length + 1} ENTRY`}
          </h2>
        </div>
        <button
          onClick={isEditMode ? onEditComplete : handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-400 border border-dark-border rounded-lg
                     hover:text-white hover:border-gray-500 transition-all font-heading"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {isEditMode ? 'CANCEL' : 'RESET'}
        </button>
      </motion.div>

      {/* Error */}
      {error && (
        <motion.div
          className="flex items-center gap-2 p-3 bg-red-accent/10 border border-red-accent/20 rounded-lg text-sm text-red-accent"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          {error}
        </motion.div>
      )}

      {/* Table */}
      <motion.div
        className="bg-dark-card border border-gold/15 rounded-xl overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold/10">
                <th className="text-left px-4 py-3 text-xs font-heading text-gold/60 tracking-widest uppercase">#</th>
                <th className="text-left px-4 py-3 text-xs font-heading text-gold/60 tracking-widest uppercase">Team</th>
                <th className="text-center px-4 py-3 text-xs font-heading text-gold/60 tracking-widest uppercase">Position</th>
                <th className="text-center px-4 py-3 text-xs font-heading text-gold/60 tracking-widest uppercase">Kills</th>
                <th className="text-center px-4 py-3 text-xs font-heading text-gold/60 tracking-widest uppercase">Pts Preview</th>
              </tr>
            </thead>
            <tbody>
              {matchResults.map((result, index) => {
                const placementPts = result.placement ? getPlacementPoints(result.placement) : 0;
                const totalPts = placementPts + (result.kills || 0);

                return (
                  <motion.tr
                    key={result.teamId}
                    className="border-b border-dark-border/50 hover:bg-white/[0.02] transition-colors"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    <td className="px-4 py-2.5 text-sm text-gray-500 font-heading">{index + 1}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-md bg-gradient-to-br from-gold/15 to-gold/5 border border-gold/15 flex items-center justify-center text-xs font-bold text-gold font-heading">
                          {result.teamName.charAt(0)}
                        </div>
                        <span className="text-sm text-white font-medium">{result.teamName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        min="1"
                        max={teams.length}
                        value={result.placement}
                        onChange={(e) => handlePlacementChange(result.teamId, e.target.value)}
                        className="w-16 mx-auto block bg-dark border border-dark-border rounded-md px-2 py-1.5 text-center text-white text-sm
                                   focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all
                                   [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        placeholder="#"
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        min="0"
                        value={result.kills}
                        onChange={(e) => handleKillsChange(result.teamId, e.target.value)}
                        className="w-16 mx-auto block bg-dark border border-dark-border rounded-md px-2 py-1.5 text-center text-white text-sm
                                   focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all
                                   [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`text-sm font-heading font-bold ${totalPts > 0 ? 'text-gold' : 'text-gray-500'}`}>
                        {totalPts > 0 ? totalPts : '—'}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Submit */}
        <div className="p-4 border-t border-gold/10 flex justify-end">
          <motion.button
            onClick={handleSubmit}
            className="px-8 py-2.5 bg-gradient-to-r from-gold to-gold-dim text-black font-heading font-bold tracking-widest rounded-lg
                       hover:shadow-[0_0_25px_rgba(255,215,0,0.3)] transition-all uppercase"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isEditMode ? 'UPDATE MATCH' : 'SUBMIT MATCH'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
