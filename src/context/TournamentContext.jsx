import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { sortStandings, detectRankChanges } from '../utils/pointsCalculator';

const TournamentContext = createContext(null);

const STORAGE_KEY = 'bgmi-tournament-data';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

const initialState = {
  tournament: null, // { name, createdAt }
  teams: [],        // [{ id, name, logo }]
  matches: [],      // [{ id, number, date, results: [{ teamId, placement, kills }] }]
  previousStandings: [], // for rank change detection
};

function loadFromStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to load from localStorage:', e);
  }
  return initialState;
}

function saveToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

function tournamentReducer(state, action) {
  switch (action.type) {
    case 'CREATE_TOURNAMENT': {
      return {
        ...state,
        tournament: {
          name: action.payload.name,
          createdAt: new Date().toISOString(),
        },
        teams: [],
        matches: [],
        previousStandings: [],
      };
    }

    case 'ADD_TEAM': {
      if (state.teams.length >= 25) return state;
      const newTeam = {
        id: generateId(),
        name: action.payload.name,
        logo: action.payload.logo || null,
      };
      return { ...state, teams: [...state.teams, newTeam] };
    }

    case 'EDIT_TEAM': {
      const updatedTeams = state.teams.map((t) =>
        t.id === action.payload.id
          ? { ...t, name: action.payload.name, logo: action.payload.logo !== undefined ? action.payload.logo : t.logo }
          : t
      );
      return { ...state, teams: updatedTeams };
    }

    case 'DELETE_TEAM': {
      const filteredTeams = state.teams.filter((t) => t.id !== action.payload.id);
      // Also remove team from match results
      const updatedMatches = state.matches.map((m) => ({
        ...m,
        results: m.results.filter((r) => r.teamId !== action.payload.id),
      }));
      return { ...state, teams: filteredTeams, matches: updatedMatches };
    }

    case 'ADD_MATCH': {
      const currentStandings = sortStandings(state.teams, state.matches);
      const newMatch = {
        id: generateId(),
        number: state.matches.length + 1,
        date: new Date().toISOString(),
        results: action.payload.results,
      };
      return {
        ...state,
        matches: [...state.matches, newMatch],
        previousStandings: currentStandings,
      };
    }

    case 'EDIT_MATCH': {
      const currentStandings = sortStandings(state.teams, state.matches);
      const editedMatches = state.matches.map((m) =>
        m.id === action.payload.matchId
          ? { ...m, results: action.payload.results, date: new Date().toISOString() }
          : m
      );
      return {
        ...state,
        matches: editedMatches,
        previousStandings: currentStandings,
      };
    }

    case 'UNDO_LAST_MATCH': {
      if (state.matches.length === 0) return state;
      const withoutLast = state.matches.slice(0, -1);
      const prevStandings = sortStandings(state.teams, withoutLast);
      return {
        ...state,
        matches: withoutLast,
        previousStandings: prevStandings,
      };
    }

    case 'RESET_TOURNAMENT': {
      return { ...initialState };
    }

    default:
      return state;
  }
}

export function TournamentProvider({ children }) {
  const [state, dispatch] = useReducer(tournamentReducer, null, loadFromStorage);

  // Auto-save to localStorage on state change
  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  // Computed standings
  const standings = sortStandings(state.teams, state.matches);
  const rankChanges = detectRankChanges(state.previousStandings, standings);

  const actions = {
    createTournament: useCallback((name) => dispatch({ type: 'CREATE_TOURNAMENT', payload: { name } }), []),
    addTeam: useCallback((name, logo) => dispatch({ type: 'ADD_TEAM', payload: { name, logo } }), []),
    editTeam: useCallback((id, name, logo) => dispatch({ type: 'EDIT_TEAM', payload: { id, name, logo } }), []),
    deleteTeam: useCallback((id) => dispatch({ type: 'DELETE_TEAM', payload: { id } }), []),
    addMatch: useCallback((results) => dispatch({ type: 'ADD_MATCH', payload: { results } }), []),
    editMatch: useCallback((matchId, results) => dispatch({ type: 'EDIT_MATCH', payload: { matchId, results } }), []),
    undoLastMatch: useCallback(() => dispatch({ type: 'UNDO_LAST_MATCH' }), []),
    resetTournament: useCallback(() => dispatch({ type: 'RESET_TOURNAMENT' }), []),
  };

  return (
    <TournamentContext.Provider value={{ ...state, standings, rankChanges, ...actions }}>
      {children}
    </TournamentContext.Provider>
  );
}

export function useTournament() {
  const context = useContext(TournamentContext);
  if (!context) {
    throw new Error('useTournament must be used within a TournamentProvider');
  }
  return context;
}
