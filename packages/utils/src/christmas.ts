/** One-time 2026 Christmas campaign, India Standard Time. */
export const CHRISTMAS_START = Date.parse('2026-12-12T00:00:00+05:30');
export const CHRISTMAS_END = Date.parse('2026-12-26T00:00:00+05:30');

export function isChristmasThemeActive(now = Date.now()): boolean {
  return now >= CHRISTMAS_START && now < CHRISTMAS_END;
}
