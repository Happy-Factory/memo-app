#!/bin/bash
# harness/hooks/pre-commit.sh
set -e
echo "🔍 Pre-commit checks running..."
# 1. フォーマッター
echo "  Formatting..."
npx prettier --check . --ignore-unknown
if [ $? -ne 0 ]; then
  echo "❌ Format error. Run: npx prettier --write ."
  exit 1
fi

# 2. リンター
echo "  Linting..."
npx eslint . --max-warnings 0
if [ $? -ne 0 ]; then
  echo "❌ Lint errors found."
  exit 1
fi
# 3. 型チェック
echo "  Type checking..."
npx tsc --noEmit
if [ $? -ne 0 ]; then
  echo "❌ Type errors found."
  exit 1
fi
echo "✅ All pre-commit checks passed."
