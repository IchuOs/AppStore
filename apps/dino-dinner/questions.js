// Which plate comes next, and when it gets harder. No drawing here, so it can be tested on its own.
const PLATES = [{ skill: 'Making 5', full: 5 }, { skill: 'Making 10', full: 10 }, { skill: 'Making 20', full: 20 }]

function plate(level, last, random = Math.random) {
  const { skill, full } = PLATES[level], low = full === 20 ? 10 : 1
  let have
  do have = low + Math.floor(random() * (full - low)); while (have === last)
  const right = full - have
  // Mistakes children make: one off when counting on, or saying the number already on the plate.
  const others = [right + 1, right - 1, have, right + 2, right - 2].filter((n, i, a) => n > 0 && n <= full && n !== right && a.indexOf(n) === i)
  return { skill, full, have, right, choices: [right, ...others.slice(0, 2)] }
}

/** Harder after 8 of the last 10 right first try, easier after three misses in a row. */
function next({ level = 0, run = [] }, ok) {
  run = [...run, ok ? 1 : 0].slice(-10)
  if (run.length === 10 && run.filter(Boolean).length >= 8 && level < PLATES.length - 1) return { level: level + 1, run: [] }
  if (run.length >= 3 && !run.slice(-3).some(Boolean) && level > 0) return { level: level - 1, run: [] }
  return { level, run }
}
if (typeof module !== 'undefined') module.exports = { PLATES, plate, next }
