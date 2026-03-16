# Project Debate: Claude Code Project Ideation Engine

## Mission
Generate 500 Claude Code project ideas, then run a structured multi-agent debate between three persona agents to eliminate and score them down to a final Top 20. Publish the Top 20 to Notion.

## Agent Team Configuration

This project uses Claude Code's experimental Agent Teams feature. Enable with:
```bash
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1
```

### Roles

| Agent | File | Persona | Function |
|-------|------|---------|----------|
| **Lead** | (this session) | Neutral Orchestrator | Generates ideas, manages rounds, commits, publishes |
| **Sysadmin** | `.claude/agents/sysadmin.md` | Burned-out sysadmin turned pragmatist | Argues for flavor: practical, automatable, low-ceremony |
| **Creative** | `.claude/agents/creative.md` | Wannabe content creator | Argues for flavor: audience-facing, brand-building, expressive |
| **HiringMgr** | `.claude/agents/hiring-mgr.md` | Technical support hiring manager | Weighted vote: resume impact score (1–10), cannot veto |

### Debate Architecture

```
Lead generates 500 ideas → ideas/raw-500.json
    ↓
Round 1: Sysadmin scores all 500 → rounds/round1-sysadmin.json   [git commit]
Round 1: Creative scores all 500 → rounds/round1-creative.json   [git commit]
Round 1: HiringMgr scores all 500 → rounds/round1-hiring.json    [git commit]
Lead merges Round 1 scores → eliminates bottom 60% → 200 ideas   [git commit]
    ↓
Round 2: All three agents debate surviving 200 (written arguments)
    Each agent scores 200 → rounds/round2-*.json                  [git commit each]
Lead merges Round 2 → eliminates bottom 50% → 100 ideas          [git commit]
    ↓
Round 3: Full deliberation on top 100 — agents can rebut each other
    Each agent final scores → rounds/round3-*.json                [git commit each]
Lead merges Round 3 → top 20 selected                            [git commit]
    ↓
output/top-20.md generated                                        [git commit]
Notion MCP publishes top-20 to Second Brain database             [git commit]
```

## Scoring Model

Each idea receives scores from all three agents per round:

```json
{
  "id": "idea-001",
  "title": "...",
  "scores": {
    "sysadmin": { "score": 0-10, "flavor_vote": "approve|reject|neutral", "argument": "..." },
    "creative":  { "score": 0-10, "flavor_vote": "approve|reject|neutral", "argument": "..." },
    "hiring_mgr":{ "score": 0-10, "resume_impact": "high|medium|low",      "argument": "..." }
  },
  "composite": "(sysadmin*0.30 + creative*0.30 + hiring_mgr*0.40)",
  "status": "alive|eliminated"
}
```

**HiringMgr weight is 0.40** — highest because resume impact is the tiebreaker, but cannot hard-veto.

**Flavor conflict rule**: If Sysadmin and Creative both score < 4, the idea is auto-eliminated regardless of composite score.

## Git Workflow (Atomic Semantic Commits)

Use Conventional Commits spec. The Lead commits after EVERY agent scoring pass.

### Commit Type Map

| Event | Commit type | Example message |
|-------|------------|-----------------|
| Initial 500 generated | `feat` | `feat(ideas): generate initial pool of 500 project ideas` |
| Agent scoring pass | `chore` | `chore(round1): sysadmin scores 500 ideas` |
| Elimination | `refactor` | `refactor(round1): eliminate bottom 60%, 500→200 ideas` |
| Debate argument added | `docs` | `docs(round2): creative argues for idea-042 content calendar tool` |
| Top 20 output | `feat` | `feat(output): produce top-20 final list` |
| Notion publish | `chore` | `chore(publish): push top-20 to Notion Second Brain database` |
| Bug/score fix | `fix` | `fix(round2): correct composite score calculation for idea-187` |

### Branch Strategy

```
main
└── debate/round-1          ← branch for round 1 agent passes
└── debate/round-2          ← branch for round 2
└── debate/round-3          ← branch for round 3
└── output/top-20           ← final output branch, merges to main
```

Lead creates branches, commits agent work to them, merges to main at round completion.

## File Structure

```
project-debate/
├── CLAUDE.md                      ← You are here
├── .claude/
│   └── agents/
│       ├── sysadmin.md            ← Sysadmin persona definition
│       ├── creative.md            ← Creative wannabe persona definition
│       └── hiring-mgr.md          ← Hiring manager persona definition
├── ideas/
│   └── raw-500.json               ← Lead-generated idea pool
├── rounds/
│   ├── round1-sysadmin.json
│   ├── round1-creative.json
│   ├── round1-hiring.json
│   ├── round1-merged.json         ← Post-elimination 200
│   ├── round2-sysadmin.json
│   ├── round2-creative.json
│   ├── round2-hiring.json
│   ├── round2-merged.json         ← Post-elimination 100
│   ├── round3-sysadmin.json
│   ├── round3-creative.json
│   ├── round3-hiring.json
│   └── round3-merged.json         ← Final ranked 20
├── output/
│   └── top-20.md                  ← Human-readable final output
└── scripts/
    ├── merge-scores.js            ← Composite score calculator
    ├── eliminate.js               ← Elimination logic
    └── notion-publish.js          ← Notion MCP publisher
```

## Persona Rules (Enforced by Lead)

- **Sysadmin** must use first-person voice referencing burnout/pragmatism. No corporate speak.
- **Creative** must frame everything through audience, brand, or narrative lens.
- **HiringMgr** must justify every score with a specific hiring context ("A mid-size SaaS would see this and think...").
- Agents may directly address each other's arguments in Rounds 2 and 3.
- Lead does NOT editorialize. Lead only orchestrates, merges, commits, and publishes.

## Notion Publishing Config

Target database: Justin's Second Brain (ID: `b6ef1af3-2b70-4346-a107-e4b21a754b3e`)
Page properties to set:
- Type: "Project List"
- Category: "AI / Claude Code"
- Status: "Active"
- Related Topics: "Claude Code, Agent Teams, Career, Content"

## DO NOT

- Let HiringMgr hard-veto any idea (score it, don't kill it)
- Commit multiple agent passes in one commit
- Skip the branch per round
- Publish to Notion before Round 3 is committed and merged to main
