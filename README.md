# Project Debate

### A multi-agent Claude Code pipeline that debated 500 project ideas down to 20

Built by **drinkYourOJ** (Justin) using Claude Code Agent Teams (Opus 4.6).

---

## What Happened Here

Three AI agents with distinct personas — a burned-out sysadmin, a wannabe content creator, and a technical hiring manager — scored and debated 500 Claude Code project ideas across three elimination rounds. Each agent argued from their own perspective, directly rebutted each other's positions, and defended their picks. The Lead Orchestrator (a fourth agent) managed the pipeline, merged scores, enforced elimination rules, committed every step to git, and published the final Top 20 to Notion.

The whole thing ran in a single Claude Code session. 18 commits. No human intervention after the kickoff prompt.

**The twist:** The #1 ranked idea — "The Meta Project: Claude Code Building Claude Code Projects" — is this repo. The pipeline that debated the ideas is itself the top-rated idea. Composite score: 9.7/10. The only idea all three agents scored 9+.

---

## The Agents

| Persona | File | Lens | Weight |
|---------|------|------|--------|
| Sysadmin | `.claude/agents/sysadmin.md` | Pragmatic, anti-hype, automation-first. Scores based on operational utility and whether the project will survive past week three. | 30% |
| Creative | `.claude/agents/creative.md` | Audience-first, brand-building, content flywheel. Scores based on whether anyone outside the builder will ever know it exists. | 30% |
| HiringMgr | `.claude/agents/hiring-mgr.md` | Resume signal for Support Engineering / DevOps roles at 50-500 person founder-led tech companies. Cannot hard-veto. | 40% |

The HiringMgr carries the highest weight (0.40) because resume impact is the tiebreaker. But the **flavor conflict rule** gives the other two a safety valve: if both Sysadmin and Creative score an idea below 4, it's auto-eliminated regardless of the HiringMgr's score.

---

## The Pipeline

```
Phase 1: Lead generates 500 ideas across 10 categories
         → ideas/raw-500.json                              [1 commit]

Phase 2: Round 1 — First pass scoring
         Sysadmin scores 500                               [1 commit]
         Creative scores 500                               [1 commit]
         HiringMgr scores 500                              [1 commit]
         Lead merges, eliminates bottom 60% → 200 survive  [1 commit]

Phase 3: Round 2 — Debate
         Sysadmin re-scores 200, anticipates Creative      [1 commit]
         Creative re-scores 200, rebuts Sysadmin directly  [1 commit]
         HiringMgr re-scores 200, comments on the debate   [1 commit]
         Lead merges, eliminates bottom 50% → 100 survive  [1 commit]

Phase 4: Round 3 — Final deliberation
         Sysadmin final scores on 100                      [1 commit]
         Creative final scores on 100, names top 5 picks   [1 commit]
         HiringMgr final scores on 100, flags under-scored [1 commit]
         Lead selects top 20                               [1 commit]

Phase 5: Output & Publish
         Generate top-20.md                                [1 commit]
         Publish to Notion Second Brain                    [1 commit]
         Tag v1.0.0
```

Each round ran on its own git branch (`debate/round-1`, `debate/round-2`, `debate/round-3`, `output/top-20`), merged to `main` at round completion.

---

## The Final Top 20

| # | Project | Score | Resume Impact |
|---|---------|-------|---------------|
| 1 | The Meta Project: Claude Code Building Claude Code Projects | 9.7 | HIGH |
| 2 | Incident Timeline Reconstructor | 8.4 | HIGH |
| 3 | Discord Moderation Bot with AI Judgment | 8.3 | HIGH |
| 4 | Claude Code Project Template Library | 8.3 | HIGH |
| 5 | Runbook Generator from Incident Reports | 7.8 | HIGH |
| 6 | Post-Mortem Report Generator | 7.7 | HIGH |
| 7 | Ticket Triage Auto-Classifier | 7.5 | HIGH |
| 8 | Knowledge Base Gap Analyzer | 7.4 | HIGH |
| 9 | API Endpoint Security Scanner | 7.4 | HIGH |
| 10 | Infrastructure Cost Anomaly Detector | 7.4 | HIGH |
| 11 | Database Query Performance Explainer | 7.3 | MEDIUM |
| 12 | Ops Alert Noise Reducer | 7.1 | HIGH |
| 13 | FFmpeg Command Builder CLI | 7.1 | MEDIUM |
| 14 | GitHub Actions Workflow Debugger | 7.1 | HIGH |
| 15 | AI Codebase Q&A Bot | 7.0 | MEDIUM |
| 16 | AI Git Repository Analyzer | 7.0 | MEDIUM |
| 17 | Automated Disaster Recovery Test Runner | 6.8 | HIGH |
| 18 | Interactive Troubleshooting Chatbot Builder | 6.8 | HIGH |
| 19 | Terraform Module Generator from Infrastructure | 6.8 | HIGH |
| 20 | AI Technical Debt Scorer | 6.7 | MEDIUM |

Full arguments from all three agents on each idea: [`output/top-20.md`](output/top-20.md)

---

## Notable Moments from the Debate

**Most contentious idea:** FFmpeg Command Builder CLI (#13). Sysadmin gave it 9 ("FFmpeg's man page remains a war crime"), Creative gave it 8 (viral pain point), but HiringMgr anchored it at 5 ("great CLI tool, not a resume lead"). The flavor agents loved it. The hiring lens didn't.

**The HiringMgr save:** Automated Disaster Recovery Test Runner (#17). Creative scored it 3 across all three rounds ("nobody creates content about DR test automation — success means nothing happened"). HiringMgr's 8 and Sysadmin's 9 carried it in. HiringMgr flagged it as "hire-on-the-spot signal for any SRE manager."

**Rare alignment:** Discord Moderation Bot (#3). All three agents scored 8+ from Round 1 onward. Sysadmin called it "rare alignment." Creative said "'How I taught AI to moderate my 60K Discord' works on Substack, YouTube, Hacker News, and in a job interview." HiringMgr agreed: "real-time AI decision-making at scale with real consequences."

**The pattern:** 16 of the top 20 have HIGH resume impact. The HiringMgr's 0.40 weight shaped the outcome toward portfolio-grade projects, but the flavor agents kept it honest — pure ops tools that nobody would ever see (#17, #19) had to earn their place through overwhelming practitioner consensus.

---

## Scoring Model

```
composite = sysadmin_score * 0.30 + creative_score * 0.30 + hiring_score * 0.40
```

**Flavor conflict rule:** If both Sysadmin AND Creative score < 4, the idea is auto-eliminated regardless of composite score. This killed 6 ideas in Round 1.

**HiringMgr cannot hard-veto.** They score 0-10 and argue their case. The weighted math decides.

---

## Idea Categories (500 total, ~50 each)

1. Developer tooling & automation
2. Content creation & publishing pipelines
3. Support engineering & ops tools
4. Community & Discord tooling
5. AI-powered SaaS micro-products
6. Personal brand & drinkYourOJ ecosystem
7. Infrastructure & DevOps automation
8. Data, dashboards & reporting
9. Creative & multimedia
10. Wild cards

---

## Running It Yourself

### Requirements

- Claude Code (with Opus 4.6 model access)
- Node.js (any recent version)
- Notion MCP integration connected (for publishing)
- `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in your environment

### Steps

```bash
# Clone and set up
cd ~/projects
git clone <this-repo> project-debate
cd project-debate
chmod +x setup.sh && ./setup.sh

# Enable agent teams
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1

# Start Claude Code and paste the kickoff prompt
claude
# Then paste the contents of KICKOFF_PROMPT.md
```

The pipeline runs autonomously after the kickoff prompt. It takes a while — 500 ideas scored three times across three rounds is a lot of inference.

### Customizing

- **Change the personas:** Edit the agent files in `.claude/agents/`. The scoring lens, voice rules, and round behavior are all defined there.
- **Change the weights:** Edit `CLAUDE.md` (the composite formula) and `scripts/merge-scores.js` (the implementation).
- **Change the elimination rates:** The kickoff prompt passes `--eliminate 0.60` and `--eliminate 0.50` to `merge-scores.js`. Adjust those percentages.
- **Change the idea context:** The kickoff prompt's Phase 1 section describes who the ideas are for. Replace Justin's context with your own background, stack, and goals.

---

## File Map

```
project-debate/
├── CLAUDE.md                   ← Lead agent's operating manual
├── KICKOFF_PROMPT.md           ← Paste into Claude Code to start
├── README.md                   ← You are here
├── setup.sh                    ← One-time local setup
├── .claude/agents/
│   ├── sysadmin.md             ← Burned-out sysadmin persona
│   ├── creative.md             ← Creative wannabe persona
│   └── hiring-mgr.md          ← Hiring manager persona
├── ideas/
│   └── raw-500.json            ← 500 generated ideas
├── rounds/
│   ├── round1-sysadmin.json    ← Round 1 sysadmin scores
│   ├── round1-creative.json    ← Round 1 creative scores
│   ├── round1-hiring.json      ← Round 1 hiring-mgr scores
│   ├── round1-merged.json      ← 200 survivors after elimination
│   ├── round2-sysadmin.json    ← Round 2 sysadmin debate scores
│   ├── round2-creative.json    ← Round 2 creative rebuttals
│   ├── round2-hiring.json      ← Round 2 hiring-mgr with debate context
│   ├── round2-merged.json      ← 100 survivors after elimination
│   ├── round3-sysadmin.json    ← Round 3 final sysadmin scores
│   ├── round3-creative.json    ← Round 3 final creative scores (top 5 picks)
│   ├── round3-hiring.json      ← Round 3 final hiring-mgr (under-scored flags)
│   └── round3-merged.json      ← Final ranked 20 selected
├── output/
│   ├── top-20.md               ← Human-readable final output
│   └── publish-log.txt         ← Notion URL
└── scripts/
    ├── merge-scores.js         ← Composite score calculator + eliminator
    └── notion-publish.js       ← Markdown generator + Notion publish instructions
```

---

## Git History

```
18 commits across 5 phases, tagged v1.0.0
Branch-per-round strategy: debate/round-1, debate/round-2, debate/round-3, output/top-20
All merged to main via fast-forward
```

Run `git log --oneline` to see the full atomic commit history.

---

*drinkYourOJ -- no hype, just build*
