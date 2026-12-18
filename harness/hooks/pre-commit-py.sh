#!/bin/bash
# harness/hooks/pre-commit.sh (Python)
set -e
echo "🔍 Pre-commit checks..."
# Ruff（リンター + フォーマッター）
ruff check .
ruff format --check .
# 型チェック
mypy src/
echo "✅ Passed."
