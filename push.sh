#!/usr/bin/env bash
# Push helper for ADATS — run from repository root
set -euo pipefail

REMOTE_SSH="git@github.com:nagendrats254-jpg/ai-driven-digital-inheritance-system-MERN.git"
BRANCH=${1:-main}

if ! command -v git >/dev/null 2>&1; then
  echo "git not found; install git and retry"
  exit 1
fi

if [ ! -d .git ]; then
  git init
  echo "Initialized empty git repository"
fi

git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE_SSH"

git add --all
if git rev-parse --verify --quiet HEAD >/dev/null; then
  git commit -m "chore: project snapshot" || echo "No changes to commit"
else
  git commit -m "chore: initial import" || true
fi

git branch -M "$BRANCH"
git push -u origin "$BRANCH"

echo "Pushed to $REMOTE_SSH (branch: $BRANCH)"
