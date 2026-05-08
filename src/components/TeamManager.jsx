import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTournament } from '../context/TournamentContext';
import Modal from './ui/Modal';
import {
  Trophy, Plus, Pencil, Trash2, Users, Shield, ChevronRight, Sparkles, AlertTriangle,
} from 'lucide-react';

export default function TeamManager() {
  const { tournament, teams, createTournament, addTeam, editTeam, deleteTeam, resetTournament } = useTournament();

  const [tournamentName, setTournamentName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [editingTeam, setEditingTeam] = useState(null);
  const [editName, setEditName] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleCreateTournament = (e) => {
    e.preventDefault();
    if (tournamentName.trim()) {
      createTournament(tournamentName.trim());
    }
  };

  const handleAddTeam = (e) => {
    e.preventDefault();
    if (teamName.trim() && teams.length < 25) {
      addTeam(teamName.trim());
      setTeamName('');
    }
  };

  const handleEditTeam = () => {
    if (editingTeam && editName.trim()) {
      editTeam(editingTeam.id, editName.trim());
      setEditingTeam(null);
      setEditName('');
    }
  };

  const handleDeleteTeam = (id) => {
    deleteTeam(id);
    setShowDeleteConfirm(null);
  };

  // Landing page: Create Tournament
  if (!tournament) {
    return (
      <div className="min-h-screen flex items-center justify-center hexagon-bg p-4">
        <motion.div
          className="w-full max-w-lg"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-gold/20 to-red-accent/10 border border-gold/30 mb-4"
              animate={{ boxShadow: ['0 0 20px rgba(255,215,0,0.2)', '0 0 40px rgba(255,215,0,0.4)', '0 0 20px rgba(255,215,0,0.2)'] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Trophy className="w-10 h-10 text-gold" />
            </motion.div>
            <h1 className="text-4xl font-heading font-bold text-white tracking-wider">
              BGMI <span className="text-gold text-glow-gold">TOURNAMENT</span>
            </h1>
            <p className="text-gray-400 mt-2 text-sm">Professional Points Table System</p>
          </div>

          {/* Create Form */}
          <form onSubmit={handleCreateTournament} className="space-y-4">
            <div className="bg-dark-card border border-gold/15 rounded-xl p-6 glow-gold">
              <label className="block text-sm font-heading text-gold/80 tracking-wider mb-2 uppercase">
                Tournament Name
              </label>
              <input
                type="text"
                value={tournamentName}
                onChange={(e) => setTournamentName(e.target.value)}
                placeholder="e.g. BGMI Pro Series Season 1"
                className="w-full bg-dark border border-dark-border rounded-lg px-4 py-3 text-white placeholder-gray-500 
                           focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                autoFocus
              />
            </div>

            <motion.button
              type="submit"
              disabled={!tournamentName.trim()}
              className="w-full py-3.5 bg-gradient-to-r from-gold to-gold-dim text-black font-heading font-bold text-lg 
                         tracking-widest rounded-xl uppercase disabled:opacity-40 disabled:cursor-not-allowed
                         hover:shadow-[0_0_30px_rgba(255,215,0,0.3)] transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5" />
                Create Tournament
              </div>
            </motion.button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Admin page: Manage Teams
  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
      {/* Add Team Section */}
      <motion.div
        className="bg-dark-card border border-gold/15 rounded-xl overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="p-4 border-b border-gold/10 flex items-center gap-2">
          <Shield className="w-5 h-5 text-gold" />
          <h2 className="text-lg font-heading font-bold text-gold tracking-wider">MANAGE TEAMS</h2>
          <span className="ml-auto text-sm text-gray-400 font-heading">{teams.length}/25</span>
        </div>

        <form onSubmit={handleAddTeam} className="p-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Enter team name..."
              disabled={teams.length >= 25}
              className="flex-1 bg-dark border border-dark-border rounded-lg px-4 py-2.5 text-white placeholder-gray-500 
                         focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all
                         disabled:opacity-40"
            />
            <motion.button
              type="submit"
              disabled={!teamName.trim() || teams.length >= 25}
              className="px-5 py-2.5 bg-gold/10 border border-gold/30 text-gold font-heading font-semibold rounded-lg
                         hover:bg-gold/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed
                         flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-4 h-4" />
              ADD
            </motion.button>
          </div>
          {teams.length >= 25 && (
            <p className="text-red-accent text-xs mt-2 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Maximum 25 teams reached
            </p>
          )}
        </form>
      </motion.div>

      {/* Team List */}
      <motion.div
        className="bg-dark-card border border-gold/15 rounded-xl overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="p-4 border-b border-gold/10 flex items-center gap-2">
          <Users className="w-5 h-5 text-gold" />
          <h2 className="text-lg font-heading font-bold text-gold tracking-wider">TEAM ROSTER</h2>
        </div>

        {teams.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-heading">No teams added yet</p>
            <p className="text-sm mt-1">Add teams above to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-dark-border">
            <AnimatePresence>
              {teams.map((team, index) => (
                <motion.div
                  key={team.id}
                  className="flex items-center gap-3 p-3 px-4 hover:bg-white/[0.02] transition-colors group"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  {/* Number */}
                  <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-dark text-sm text-gray-400 font-heading font-bold border border-dark-border">
                    {index + 1}
                  </span>

                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-gold font-heading">
                      {team.name.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  {/* Name */}
                  <span className="flex-1 text-white font-medium">{team.name}</span>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { setEditingTeam(team); setEditName(team.name); }}
                      className="p-2 rounded-lg text-gray-400 hover:text-gold hover:bg-gold/10 transition-all"
                      title="Edit team"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(team)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-accent hover:bg-red-accent/10 transition-all"
                      title="Delete team"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <ChevronRight className="w-4 h-4 text-dark-border" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* Reset Button */}
      {teams.length > 0 && (
        <motion.div className="flex justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <button
            onClick={() => setShowResetConfirm(true)}
            className="px-6 py-2.5 text-sm text-red-accent/70 border border-red-accent/20 rounded-lg font-heading tracking-wider
                       hover:bg-red-accent/10 hover:border-red-accent/40 hover:text-red-accent transition-all"
          >
            RESET TOURNAMENT
          </button>
        </motion.div>
      )}

      {/* Edit Modal */}
      <Modal isOpen={!!editingTeam} onClose={() => setEditingTeam(null)} title="EDIT TEAM">
        <div className="space-y-4">
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="w-full bg-dark border border-dark-border rounded-lg px-4 py-2.5 text-white 
                       focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
            autoFocus
          />
          <div className="flex gap-3">
            <button
              onClick={() => setEditingTeam(null)}
              className="flex-1 py-2.5 text-gray-400 border border-dark-border rounded-lg hover:bg-white/5 transition-all font-heading"
            >
              CANCEL
            </button>
            <button
              onClick={handleEditTeam}
              disabled={!editName.trim()}
              className="flex-1 py-2.5 bg-gold/10 border border-gold/30 text-gold rounded-lg hover:bg-gold/20 transition-all font-heading
                         disabled:opacity-30"
            >
              SAVE
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!showDeleteConfirm} onClose={() => setShowDeleteConfirm(null)} title="DELETE TEAM">
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you sure you want to delete <span className="text-gold font-semibold">{showDeleteConfirm?.name}</span>? 
            This will also remove them from all match data.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowDeleteConfirm(null)}
              className="flex-1 py-2.5 text-gray-400 border border-dark-border rounded-lg hover:bg-white/5 transition-all font-heading"
            >
              CANCEL
            </button>
            <button
              onClick={() => handleDeleteTeam(showDeleteConfirm.id)}
              className="flex-1 py-2.5 bg-red-accent/10 border border-red-accent/30 text-red-accent rounded-lg hover:bg-red-accent/20 transition-all font-heading"
            >
              DELETE
            </button>
          </div>
        </div>
      </Modal>

      {/* Reset Confirmation Modal */}
      <Modal isOpen={showResetConfirm} onClose={() => setShowResetConfirm(false)} title="RESET TOURNAMENT">
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-red-accent/5 border border-red-accent/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-accent flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-300">
              This will permanently delete the tournament, all teams, and all match data. This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowResetConfirm(false)}
              className="flex-1 py-2.5 text-gray-400 border border-dark-border rounded-lg hover:bg-white/5 transition-all font-heading"
            >
              CANCEL
            </button>
            <button
              onClick={() => { resetTournament(); setShowResetConfirm(false); }}
              className="flex-1 py-2.5 bg-red-accent/10 border border-red-accent/30 text-red-accent rounded-lg hover:bg-red-accent/20 transition-all font-heading"
            >
              RESET ALL
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
