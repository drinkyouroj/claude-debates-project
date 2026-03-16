#!/usr/bin/env bash
# setup.sh — Run this once to initialize the project debate repo on your local machine

set -e

echo "🟠 Project Debate: drinkYourOJ Edition"
echo "======================================="

# Check for required tools
echo ""
echo "→ Checking dependencies..."

command -v node >/dev/null 2>&1 || { echo "❌ Node.js not found. Install via nvm: https://github.com/nvm-sh/nvm"; exit 1; }
echo "  ✓ Node.js $(node --version)"

command -v git >/dev/null 2>&1 || { echo "❌ git not found. Install git first."; exit 1; }
echo "  ✓ git $(git --version | head -1)"

command -v claude >/dev/null 2>&1 || { echo "❌ Claude Code not found. Install: npm install -g @anthropic-ai/claude-code"; exit 1; }
echo "  ✓ Claude Code $(claude --version)"

# Check Claude Code version is >=2.1.32 (required for agent teams)
CC_VERSION=$(claude --version | grep -oP '\d+\.\d+\.\d+' | head -1)
echo "  Claude Code version: $CC_VERSION"

# Initialize git repo
echo ""
echo "→ Initializing git repo..."
git init
git config user.name "Justin (drinkYourOJ)"
git config user.email "$(git config --global user.email 2>/dev/null || echo 'your@email.com')"

# Set up .gitignore
cat > .gitignore << 'EOF'
node_modules/
.env
*.log
.DS_Store
EOF

# Initial commit
git add -A
git commit -m "feat(init): initialize project debate scaffold"

echo ""
echo "→ Setting up environment..."

# Check / prompt for CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS
if [ -z "$CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS" ]; then
  echo ""
  echo "⚠️  CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS is not set."
  echo ""
  echo "Add this to your shell config (~/.bashrc, ~/.zshrc, etc.):"
  echo ""
  echo '  export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1'
  echo ""
  echo "Or set it just for this session:"
  echo ""
  echo '  export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 && claude'
  echo ""
else
  echo "  ✓ CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=$CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS"
fi

# Create empty placeholder files so git tree is complete
mkdir -p ideas rounds output

touch ideas/.gitkeep
touch rounds/.gitkeep
touch output/.gitkeep

git add -A
git commit -m "chore(structure): add placeholder directories for pipeline output"

echo ""
echo "======================================="
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo ""
echo "  1. Set the agent teams env var if you haven't:"
echo "     export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1"
echo ""
echo "  2. Open Claude Code in this directory:"
echo "     claude"
echo ""
echo "  3. Paste the contents of KICKOFF_PROMPT.md into Claude Code."
echo "     It will read CLAUDE.md and start orchestrating from there."
echo ""
echo "  4. Grab a coffee. This takes a while."
echo ""
echo "  git log --oneline to see your current commits."
