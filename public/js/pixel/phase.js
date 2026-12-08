// The time of day as the scene draws it, with no DOM: the pixel page and the app's brain (app/brain.js) share it,
// so the Lock Screen picture the app picks with the screen off shows the same sky as the scene would.

export function phaseOf(hour) {
  if (hour >= 5 && hour < 7) return 'dawn';
  if (hour >= 7 && hour < 17.5) return 'day';
  if (hour >= 17.5 && hour < 20) return 'dusk';
  return 'night';
}
/** The hour a song's scene shows: the clock, unless its title asks for the night ("gece") or the sun ("güneş"). */
export function sceneHour(mood = {}, d = new Date()) {
  let hour = d.getHours() + d.getMinutes() / 60;
  if (mood.night && phaseOf(hour) !== 'night') hour = 23;
  else if (mood.sun && phaseOf(hour) === 'night') hour = 13;
  return hour;
}
