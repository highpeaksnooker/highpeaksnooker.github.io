export function teamPoints(home, away, complete = true) {
  return [
    home + (complete && home > away ? 2 : 0),
    away + (complete && away > home ? 3 : 0),
  ];
}
export function nextHandicap(handicap, wins, losses) {
  return Math.max(
    -28,
    Math.min(
      35,
      handicap + (wins - losses >= 2 ? -7 : wins - losses <= -2 ? 7 : 0),
    ),
  );
}
export function handicapAt(player, history, round) {
  return (
    history
      .filter((h) => h.player_id === player.id && h.effective_round <= round)
      .sort((a, b) => b.effective_round - a.effective_round)[0]?.handicap ??
    player.initial_hcp
  );
}
export function parseBreaks(value) {
  if (!value.trim()) return [];
  const values = value
    .split(/[,\s]+/)
    .filter(Boolean)
    .map(Number);
  if (values.some((n) => !Number.isInteger(n) || n < 1 || n > 147))
    throw new Error("Enter breaks from 1 to 147, separated by commas.");
  return values;
}
export function frameTotals(match) {
  const frames = match.frames.filter(f => f.accepted);
  const home = match.awarded_to ? (match.awarded_to === match.home_id ? 5 : 0) : frames.filter(f => f.winner === "home").length;
  const away = match.awarded_to ? (match.awarded_to === match.away_id ? 5 : 0) : frames.filter(f => f.winner === "away").length;
  const complete = frames.length === 5 || Boolean(match.awarded_to);
  const forfeit = Boolean(match.awarded_to) || (frames.length === 5 && frames.every(f => f.is_walkover) && (home === 5 || away === 5));
  return {home, away, points: forfeit ? [home === 5 ? 7 : 0, away === 5 ? 7 : 0] : teamPoints(home, away, complete), complete};
}
