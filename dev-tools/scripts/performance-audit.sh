#!/bin/bash

# Performance Audit Script
# Checks bundle size and other performance metrics

echo "=== Performance Audit ==="

# Check bundle size
echo ""
echo "[BUNDLE SIZE]"
if [ -d "dist" ]; then
  total_size=$(du -sh dist | cut -f1)
  js_size=$(du -sh dist/assets/*.js 2>/dev/null | awk '{sum+=$1} END {print sum}')
  css_size=$(du -sh dist/assets/*.css 2>/dev/null | awk '{sum+=$1} END {print sum}')
  
  echo "Total dist size: $total_size"
  echo "JS size: $js_size"
  echo "CSS size: $css_size"
  
  # Check if bundle size is acceptable (< 500KB)
  js_size_kb=$(du -sk dist/assets/*.js 2>/dev/null | awk '{sum+=$1} END {print sum}')
  if [ "$js_size_kb" -lt 500 ]; then
    echo "[OK] Bundle size is acceptable (< 500KB)"
  else
    echo "[WARN] Bundle size is large (> 500KB)"
  fi
else
  echo "[WARN] dist directory not found. Run 'npm run build' first."
fi

# Check for large files
echo ""
echo "[LARGE FILES]"
find dist -type f -size +100k 2>/dev/null | while read file; do
  size=$(du -h "$file" | cut -f1)
  echo "$size - $file"
done

# Check for unused dependencies (basic check)
echo ""
echo "[DEPENDENCIES]"
if [ -f "package.json" ]; then
  dep_count=$(cat package.json | grep -c '"dependencies"')
  dev_dep_count=$(cat package.json | grep -c '"devDependencies"')
  echo "Dependencies: $dep_count"
  echo "Dev dependencies: $dev_dep_count"
fi

echo ""
echo "=== Performance Audit Complete ==="
