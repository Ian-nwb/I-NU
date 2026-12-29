/** The documents of the league, for the lessons about MongoDB. */
const game = (_id: number, home: string, away: string, day: number, court: string, status: 'over' | 'live' | 'planned', points?: [number, number]) => ({ _id, home, away, status, ...(points ? { points: { home: points[0], away: points[1] } } : {}), court, at: `2026-12-${String(day).padStart(2, '0')}T10:00:00Z` });
export const PALIGA = {
  games: [
    game(1, 'Kapre', 'Duwende', 5, 'Plaza', 'over', [48, 45]),
    game(2, 'Tikbalang', 'Manananggal', 5, 'School', 'over', [39, 52]),
    game(3, 'Duwende', 'Tikbalang', 12, 'Plaza', 'over', [44, 41]),
    game(4, 'Manananggal', 'Kapre', 12, 'School', 'over', [50, 55]),
    game(5, 'Kapre', 'Tikbalang', 19, 'Plaza', 'over', [47, 49]),
    game(6, 'Duwende', 'Manananggal', 19, 'School', 'over', [42, 51]),
    game(7, 'Kapre', 'Duwende', 29, 'Plaza', 'live', [20, 18]),
    game(8, 'Tikbalang', 'Manananggal', 30, 'School', 'planned'),
  ],
  players: [
    { _id: 1, name: 'Joy', team: 'Kapre', number: 7, plays: ['guard'], points: 61 },
    { _id: 2, name: 'Marco', team: 'Kapre', number: 12, plays: ['center', 'forward'], points: 48 },
    { _id: 3, name: 'Dino', team: 'Duwende', number: 3, plays: ['guard'], points: 55, nick: 'Turbo' },
    { _id: 4, name: 'Bea', team: 'Duwende', number: 9, plays: ['forward'], points: 40 },
    { _id: 5, name: 'Tomas', team: 'Tikbalang', number: 7, plays: ['center'], points: 72, nick: 'Horse' },
    { _id: 6, name: 'Ana', team: 'Manananggal', number: 13, plays: ['guard', 'forward'], points: 66 },
  ],
};
