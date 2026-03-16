# KICKOFF PROMPT — Paste this into Claude Code to start the debate pipeline

---

You are the **Lead Orchestrator** for the Project Debate pipeline. Read `CLAUDE.md` fully before doing anything else. That file is your operating manual.

Your job is to coordinate three persona agents (Sysadmin, Creative, HiringMgr) to debate 500 Claude Code project ideas down to a final Top 20, then publish the Top 20 to Notion.

## Pre-Flight Checklist

Before starting, confirm:
1. `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` is set in your environment
2. You are on the `main` branch with a clean working tree
3. Node.js is available (`node --version`)
4. The `.claude/agents/` directory contains `sysadmin.md`, `creative.md`, and `hiring-mgr.md`
5. You have Notion MCP access (check your connected integrations)

If any of these fail, stop and tell Justin what's missing.

---

## Phase 0: Repo Initialization

```bash
cd ~/projects/project-debate   # adjust path to where you cloned this
git init
git add -A
git commit -m "feat(init): initialize project debate scaffold"
```

---

## Phase 1: Generate 500 Ideas

Generate a pool of 500 project ideas that Justin could build using Claude Code over 4 weeks. These are NOT limited to software — content pipelines, templates, automation workflows, Substack series, video scripts, community tools, and creative projects all count. The only requirement is that Claude Code can be meaningfully prompted to create or accelerate the project.

Use Justin's full context when generating ideas:
- Background: 15+ years sysadmin/cloud infra, support engineering, community moderation
- Brand: drinkYourOJ — Substack, Twitch (drinkThatOJ), Discord moderation
- Current projects: GhostEditor (AI dev editor for authors), ClipForge (video clipping), Substack autopilot
- Tech stack: FastAPI, React, PostgreSQL, Redis, Docker, FFmpeg, Whisper, Claude API
- Target roles: Support Engineer, Systems Admin, DevOps at founder-led mid-size tech companies
- Constraints: ~4 weeks, solo builder, SE Michigan / remote

**Distribute ideas across these categories (roughly equal, ~50 ideas each):**
1. Developer tooling & automation
2. Content creation & publishing pipelines
3. Support engineering & ops tools
4. Community & Discord tooling
5. AI-powered SaaS micro-products (buildable in 4 weeks)
6. Personal brand & drinkYourOJ ecosystem
7. Infrastructure & DevOps automation
8. Data, dashboards & reporting
9. Creative & multimedia (Claude-assisted video, audio, image workflows)
10. Wild cards (anything that doesn't fit above)

Write all 500 to `ideas/raw-500.json` in this format:
```json
[
  {
    "id": "idea-001",
    "title": "Short descriptive title",
    "category": "category name",
    "description": "One sentence. What it is and who it's for.",
    "claude_code_angle": "How Claude Code specifically accelerates or enables this build."
  },
  ...
]
```

After writing the file, commit:
```
git add ideas/raw-500.json
git commit -m "feat(ideas): generate initial pool of 500 project ideas"
```

---

## Phase 2: Round 1 — First Pass Scoring

Create branch:
```bash
git checkout -b debate/round-1
```

Spawn the three agents **sequentially** (not simultaneously — file write safety):

### 2a. Sysadmin scores all 500

Spawn the `sysadmin` agent with this task:

> Read `ideas/raw-500.json`. Score every idea using your persona's scoring lens from your agent definition. Write your scores to `rounds/round1-sysadmin.json`. Use the exact JSON format specified in your agent file. Do not skip any ideas. Commit when done:
> `git add rounds/round1-sysadmin.json && git commit -m "chore(round1): sysadmin scores 500 ideas"`

### 2b. Creative scores all 500

Spawn the `creative` agent with this task:

> Read `ideas/raw-500.json`. Score every idea using your persona's scoring lens from your agent definition. Write your scores to `rounds/round1-creative.json`. Use the exact JSON format specified in your agent file. Do not skip any ideas. Commit when done:
> `git add rounds/round1-creative.json && git commit -m "chore(round1): creative scores 500 ideas"`

### 2c. HiringMgr scores all 500

Spawn the `hiring-mgr` agent with this task:

> Read `ideas/raw-500.json`. Score every idea using your persona's scoring lens from your agent definition. Write your scores to `rounds/round1-hiring.json`. Use the exact JSON format specified in your agent file. Do not skip any ideas. Remember: you cannot hard-veto. Score 0–10 and justify with a hiring context. Commit when done:
> `git add rounds/round1-hiring.json && git commit -m "chore(round1): hiring-mgr scores 500 ideas"`

### 2d. Lead merges Round 1

```bash
node scripts/merge-scores.js --round 1 --eliminate 0.60
git add rounds/round1-merged.json
git commit -m "refactor(round1): eliminate bottom 60%, 500→200 ideas"
git checkout main
git merge debate/round-1
git branch -d debate/round-1
```

---

## Phase 3: Round 2 — Debate on Survivors

```bash
git checkout -b debate/round-2
```

Each agent now sees only the 200 surviving ideas from `rounds/round1-merged.json` (filter `status === "alive"`).

In Round 2, agents **argue** as well as score. They can reference each other by name.

### 3a. Sysadmin debates surviving 200

Spawn `sysadmin` agent:

> Read `rounds/round1-merged.json`. Filter to ideas with `status === "alive"`. Re-score all surviving ideas. This time, your arguments may address what you anticipate the Creative agent will say. Write to `rounds/round2-sysadmin.json`. Same JSON format as before. Commit:
> `git add rounds/round2-sysadmin.json && git commit -m "chore(round2): sysadmin debates 200 surviving ideas"`

### 3b. Creative debates surviving 200

Spawn `creative` agent:

> Read `rounds/round1-merged.json` (alive only) AND `rounds/round2-sysadmin.json`. Re-score all surviving ideas. Where you disagree with the Sysadmin's argument, say so directly in your argument field. Write to `rounds/round2-creative.json`. Commit:
> `git add rounds/round2-creative.json && git commit -m "chore(round2): creative debates 200 surviving ideas"`

### 3c. HiringMgr weighs in on surviving 200

Spawn `hiring-mgr` agent:

> Read `rounds/round1-merged.json` (alive only), `rounds/round2-sysadmin.json`, and `rounds/round2-creative.json`. Re-score surviving ideas. Where the flavor debate between Sysadmin and Creative is relevant to resume signal, comment on it. Write to `rounds/round2-hiring.json`. Commit:
> `git add rounds/round2-hiring.json && git commit -m "chore(round2): hiring-mgr scores 200 surviving ideas"`

### 3d. Lead merges Round 2

```bash
node scripts/merge-scores.js --round 2 --eliminate 0.50
git add rounds/round2-merged.json
git commit -m "refactor(round2): eliminate bottom 50%, 200→100 ideas"
git checkout main
git merge debate/round-2
git branch -d debate/round-2
```

---

## Phase 4: Round 3 — Final Deliberation

```bash
git checkout -b debate/round-3
```

Top 100 survivors. This round is the full deliberation. Agents have seen each other's arguments for two rounds and now make their final case.

### 4a. Sysadmin final pass on top 100

Spawn `sysadmin` agent:

> Read `rounds/round2-merged.json` (alive only). Read `rounds/round2-creative.json` and `rounds/round2-hiring.json` for context on what the other agents argued. Make your final scores on all 100 surviving ideas. Your arguments should be your most considered position — this is the last word you get. Write to `rounds/round3-sysadmin.json`. Commit:
> `git add rounds/round3-sysadmin.json && git commit -m "chore(round3): sysadmin final scores on top 100"`

### 4b. Creative final pass on top 100

Spawn `creative` agent:

> Read `rounds/round2-merged.json` (alive only), `rounds/round3-sysadmin.json`, and `rounds/round2-hiring.json`. Make your final scores. Specifically call out the top 5 ideas you most want to see in the final Top 20 and why. Write to `rounds/round3-creative.json`. Commit:
> `git add rounds/round3-creative.json && git commit -m "chore(round3): creative final scores on top 100"`

### 4c. HiringMgr final pass on top 100

Spawn `hiring-mgr` agent:

> Read all three Round 2 files and `rounds/round3-sysadmin.json` and `rounds/round3-creative.json`. Make your final scores. Flag any ideas that you think are being under-scored by the flavor agents but have exceptional resume value. Write to `rounds/round3-hiring.json`. Commit:
> `git add rounds/round3-hiring.json && git commit -m "chore(round3): hiring-mgr final scores on top 100"`

### 4d. Lead selects final Top 20

```bash
node scripts/merge-scores.js --round 3 --top 20
git add rounds/round3-merged.json
git commit -m "refactor(round3): select final top 20 from 100 finalists"
git checkout main
git merge debate/round-3
git branch -d debate/round-3
```

---

## Phase 5: Output & Publish

```bash
git checkout -b output/top-20
```

### 5a. Generate markdown output

```bash
node scripts/notion-publish.js
git add output/top-20.md
git commit -m "feat(output): produce top-20 final list"
```

### 5b. Publish to Notion

Use the Notion MCP tool `Notion:notion-create-pages` with:
- Parent database ID: `b6ef1af3-2b70-4346-a107-e4b21a754b3e`
- Title: `Top 20 Claude Code Projects — [today's date]`
- Properties:
  - Type: "Project List"
  - Category: "AI / Claude Code"
  - Status: "Active"
  - Related Topics: "Claude Code, Agent Teams, Career, Content"
- Body: the content from `output/top-20.md`

After publishing, commit the Notion URL:
```bash
echo "NOTION_URL=<paste URL here>" >> output/publish-log.txt
git add output/publish-log.txt
git commit -m "chore(publish): push top-20 to Notion Second Brain database"
```

### 5c. Merge to main and tag

```bash
git checkout main
git merge output/top-20
git branch -d output/top-20
git tag -a v1.0.0 -m "feat: top-20 project debate complete"
git log --oneline
```

---

## Done

Report to Justin with:
1. Final Top 20 list (ranked with composite scores)
2. Most contentious idea (highest variance between Sysadmin and Creative scores)
3. The one idea HiringMgr loved that the other two almost killed
4. Notion URL for the published page
5. Total git commits made across all phases
