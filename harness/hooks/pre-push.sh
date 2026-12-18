#!/bin/bash
# harness/hooks/pre-push.sh
set -e
echo "🧪 Running tests before push..."
npm test
if [ $? -ne 0 ]; then
  echo "❌ Tests failed. Push blocked."
  exit 1
fi
echo "✅ Tests passed. Pushing..."
