#!/bin/bash

echo "🔧 Fixing Zero-Score Matches"
echo "=============================="
echo ""
echo "This will re-match all candidates against all jobs"
echo "with proper job role filtering."
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]
then
    echo ""
    echo "Re-matching all candidates..."
    curl -X POST "http://localhost:8000/api/v1/agent3/match/all/all"
    echo ""
    echo ""
    echo "✅ Done! Check Job Ranking page to see updated scores."
fi
