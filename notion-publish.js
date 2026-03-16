#!/usr/bin/env node
/**
 * notion-publish.js
 * Reads rounds/round3-merged.json (top 20 selected ideas),
 * generates a structured Notion page, and publishes it to
 * Justin's Second Brain database via the Notion MCP.
 *
 * This script outputs the Notion page content as structured markdown
 * that the Lead agent can pass directly to Notion:notion-create-pages.
 *
 * Usage (run by Lead agent after Round 3 merge):
 *   node scripts/notion-publish.js
 */

const fs = require('fs');
const path = require('path');

const mergedFile = path.join(__dirname, '..', 'rounds', 'round3-merged.json');
const outputMd   = path.join(__dirname, '..', 'output', 'top-20.md');

if (!fs.existsSync(mergedFile)) {
  console.error('round3-merged.json not found. Run merge-scores.js --round 3 --top 20 first.');
  process.exit(1);
}

const ideas = JSON.parse(fs.readFileSync(mergedFile, 'utf8'));
const top20 = ideas.filter((i) => i.status === 'selected').sort((a, b) => a.rank - b.rank);

if (top20.length !== 20) {
  console.error(`Expected 20 selected ideas, found ${top20.length}.`);
  process.exit(1);
}

// Build markdown content
const date = new Date().toISOString().split('T')[0];

let md = `# Top 20 Claude Code Project Ideas\n\n`;
md += `> Generated: ${date}  \n`;
md += `> Method: 500-idea pool → 3-agent debate (Sysadmin × Creative × HiringMgr) → 3 elimination rounds  \n`;
md += `> Composite scoring: Sysadmin 30% · Creative 30% · HiringMgr 40%\n\n`;
md += `---\n\n`;

for (const idea of top20) {
  const resumeLabel = idea.hiring_mgr?.resume_impact
    ? `Resume Impact: **${idea.hiring_mgr.resume_impact.toUpperCase()}**`
    : '';

  md += `## #${idea.rank}. ${idea.title}\n\n`;
  md += `**Composite Score:** ${idea.composite}/10  ·  ${resumeLabel}\n\n`;

  if (idea.sysadmin?.argument) {
    md += `**🔧 Sysadmin** *(score: ${idea.sysadmin.score}/10)*: ${idea.sysadmin.argument}\n\n`;
  }
  if (idea.creative?.argument) {
    md += `**🎨 Creative** *(score: ${idea.creative.score}/10)*: ${idea.creative.argument}\n\n`;
  }
  if (idea.hiring_mgr?.argument) {
    md += `**💼 HiringMgr** *(score: ${idea.hiring_mgr.score}/10)*: ${idea.hiring_mgr.argument}\n\n`;
  }

  md += `---\n\n`;
}

// Write markdown output
fs.mkdirSync(path.dirname(outputMd), { recursive: true });
fs.writeFileSync(outputMd, md);
console.log(`✓ Markdown written to ${outputMd}`);

// Print Notion MCP call instructions for the Lead agent
console.log('\n--- NOTION PUBLISH INSTRUCTIONS FOR LEAD AGENT ---');
console.log('Call Notion:notion-create-pages with:');
console.log(JSON.stringify({
  parent: { database_id: 'b6ef1af3-2b70-4346-a107-e4b21a754b3e' },
  properties: {
    title: [{ text: { content: `Top 20 Claude Code Projects — ${date}` } }],
    Type:     { select: { name: 'Project List' } },
    Category: { select: { name: 'AI / Claude Code' } },
    Status:   { select: { name: 'Active' } },
  },
  children: '<<paste markdown blocks here>>',
}, null, 2));

console.log('\nMarkdown content for page body:');
console.log(md);
