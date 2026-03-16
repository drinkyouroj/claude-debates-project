#!/usr/bin/env node
/**
 * merge-scores.js
 * Reads three agent score files for a given round, computes composite scores,
 * applies elimination rules, and writes a merged output file.
 *
 * Usage:
 *   node scripts/merge-scores.js --round 1 --eliminate 0.60
 *   node scripts/merge-scores.js --round 2 --eliminate 0.50
 *   node scripts/merge-scores.js --round 3 --top 20
 */

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  return i !== -1 ? args[i + 1] : null;
};

const round = parseInt(getArg('--round'), 10);
const eliminatePct = parseFloat(getArg('--eliminate') || '0');
const topN = getArg('--top') ? parseInt(getArg('--top'), 10) : null;

if (!round) {
  console.error('Usage: node merge-scores.js --round <N> [--eliminate 0.XX | --top N]');
  process.exit(1);
}

const roundsDir = path.join(__dirname, '..', 'rounds');

// Load agent score files
function loadScores(filename) {
  const fp = path.join(roundsDir, filename);
  if (!fs.existsSync(fp)) {
    console.error(`Missing file: ${fp}`);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

const sysadminScores = loadScores(`round${round}-sysadmin.json`);
const creativeScores  = loadScores(`round${round}-creative.json`);
const hiringScores    = loadScores(`round${round}-hiring.json`);

// Index by id
const byId = {};

for (const item of sysadminScores) {
  byId[item.id] = byId[item.id] || { id: item.id, title: item.title };
  byId[item.id].sysadmin = {
    score: item.sysadmin_score,
    flavor_vote: item.flavor_vote,
    argument: item.argument,
  };
}

for (const item of creativeScores) {
  byId[item.id] = byId[item.id] || { id: item.id, title: item.title };
  byId[item.id].creative = {
    score: item.creative_score,
    flavor_vote: item.flavor_vote,
    argument: item.argument,
  };
}

for (const item of hiringScores) {
  byId[item.id] = byId[item.id] || { id: item.id, title: item.title };
  byId[item.id].hiring_mgr = {
    score: item.hiring_score,
    resume_impact: item.resume_impact,
    argument: item.argument,
  };
}

// Compute composite scores and apply rules
const results = Object.values(byId).map((idea) => {
  const s = idea.sysadmin?.score ?? 0;
  const c = idea.creative?.score ?? 0;
  const h = idea.hiring_mgr?.score ?? 0;

  const composite = parseFloat((s * 0.30 + c * 0.30 + h * 0.40).toFixed(2));

  // Flavor conflict auto-elimination rule
  const flavorConflict = (idea.sysadmin?.score < 4) && (idea.creative?.score < 4);

  return {
    ...idea,
    composite,
    flavor_conflict: flavorConflict,
    status: 'alive', // set below
  };
});

// Sort by composite descending
results.sort((a, b) => b.composite - a.composite);

// Apply elimination
let survivors;
if (topN) {
  // Final round: take top N
  survivors = results.slice(0, topN).map((r, i) => ({
    ...r,
    rank: i + 1,
    status: 'selected',
  }));
  const eliminated = results.slice(topN).map((r) => ({ ...r, status: 'eliminated' }));
  survivors = [...survivors, ...eliminated];
} else if (eliminatePct > 0) {
  const keepCount = Math.round(results.length * (1 - eliminatePct));
  survivors = results.map((r, i) => {
    const isEliminated = i >= keepCount || r.flavor_conflict;
    return { ...r, status: isEliminated ? 'eliminated' : 'alive' };
  });
} else {
  survivors = results.map((r) => ({ ...r, status: 'alive' }));
}

// Write merged output
const outFile = path.join(roundsDir, `round${round}-merged.json`);
fs.writeFileSync(outFile, JSON.stringify(survivors, null, 2));

const aliveCount = survivors.filter((r) => r.status === 'alive' || r.status === 'selected').length;
const flavorKilled = survivors.filter((r) => r.flavor_conflict && r.status === 'eliminated').length;

console.log(`Round ${round} merge complete.`);
console.log(`  Total ideas: ${results.length}`);
console.log(`  Survivors:   ${aliveCount}`);
console.log(`  Eliminated:  ${results.length - aliveCount}`);
console.log(`    → by flavor conflict: ${flavorKilled}`);
console.log(`  Output: ${outFile}`);
