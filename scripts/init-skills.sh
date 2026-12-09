#!/usr/bin/env bash
set -euo pipefail

# Initialize or update repo-level DSH plugin development skill into .agents/skills/dsh-plugin-dev.
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SKILL_REPO="${DSH_SKILL_REPO:-https://github.com/green-dalii/dsh-plugin-dev-skill.git}"
TARGET_DIR="${REPO_ROOT}/.agents/skills/dsh-plugin-dev"

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/dsh-plugin-dev-skill.XXXXXX")"
trap 'rm -rf "$TMP_DIR"' EXIT

echo "Fetching DSH plugin dev skill from ${SKILL_REPO}..."
git clone --depth 1 "$SKILL_REPO" "$TMP_DIR/repo"

mkdir -p "$TARGET_DIR"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete --exclude '.git' "$TMP_DIR/repo/" "$TARGET_DIR/"
else
  rm -rf "$TARGET_DIR"
  mkdir -p "$TARGET_DIR"
  cp -R "$TMP_DIR/repo/." "$TARGET_DIR/"
  rm -rf "${TARGET_DIR}/.git"
fi

echo "Installed DSH plugin dev skill to ${TARGET_DIR} (version $(cat "${TARGET_DIR}/VERSION" 2>/dev/null || echo 'unknown'))."
