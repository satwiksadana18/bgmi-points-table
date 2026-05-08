// Placement points mapping based on BGMI tournament rules
const PLACEMENT_POINTS = {
  1: 10,
  2: 6,
  3: 5,
  4: 4,
  5: 3,
  6: 2,
  7: 1,
  8: 1,
};

/**
 * Get placement points for a given position
 */
export function getPlacementPoints(position) {
  return PLACEMENT_POINTS[position] || 0;
}

/**
 * Calculate stats for a single team across all matches
 */
export function calculateTeamStats(teamId, matches) {
  let matchesPlayed = 0;
  let chickenDinners = 0;
  let totalPlacementPoints = 0;
  let totalKillPoints = 0;

  matches.forEach((match) => {
    const teamResult = match.results.find((r) => r.teamId === teamId);
    if (teamResult) {
      matchesPlayed++;
      if (teamResult.placement === 1) chickenDinners++;
      totalPlacementPoints += getPlacementPoints(teamResult.placement);
      totalKillPoints += teamResult.kills;
    }
  });

  return {
    matchesPlayed,
    chickenDinners,
    totalPlacementPoints,
    totalKillPoints,
    totalPoints: totalPlacementPoints + totalKillPoints,
  };
}

/**
 * Sort standings with tiebreaker logic:
 * 1. Total Points (desc)
 * 2. Chicken Dinners (desc)
 * 3. Placement Points (desc)
 * 4. Total Kills (desc)
 */
export function sortStandings(teams, matches) {
  const standings = teams.map((team) => {
    const stats = calculateTeamStats(team.id, matches);
    return {
      ...team,
      ...stats,
    };
  });

  standings.sort((a, b) => {
    // 1. Total Points
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    // 2. Chicken Dinners
    if (b.chickenDinners !== a.chickenDinners) return b.chickenDinners - a.chickenDinners;
    // 3. Placement Points
    if (b.totalPlacementPoints !== a.totalPlacementPoints) return b.totalPlacementPoints - a.totalPlacementPoints;
    // 4. Total Kills
    return b.totalKillPoints - a.totalKillPoints;
  });

  // Assign ranks
  return standings.map((team, index) => ({
    ...team,
    rank: index + 1,
  }));
}

/**
 * Detect rank changes between old and new standings
 * Returns a map of teamId -> { direction: 'up' | 'down' | 'same', change: number }
 */
export function detectRankChanges(oldStandings, newStandings) {
  const changes = {};

  if (!oldStandings || oldStandings.length === 0) {
    newStandings.forEach((team) => {
      changes[team.id] = { direction: 'same', change: 0 };
    });
    return changes;
  }

  const oldRankMap = {};
  oldStandings.forEach((team) => {
    oldRankMap[team.id] = team.rank;
  });

  newStandings.forEach((team) => {
    const oldRank = oldRankMap[team.id];
    if (oldRank === undefined) {
      changes[team.id] = { direction: 'same', change: 0 };
    } else {
      const diff = oldRank - team.rank;
      if (diff > 0) {
        changes[team.id] = { direction: 'up', change: diff };
      } else if (diff < 0) {
        changes[team.id] = { direction: 'down', change: Math.abs(diff) };
      } else {
        changes[team.id] = { direction: 'same', change: 0 };
      }
    }
  });

  return changes;
}
