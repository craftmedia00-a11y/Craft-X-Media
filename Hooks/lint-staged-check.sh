#!/bin/bash
# lint-staged tarafından çağrılır — sadece staged dosyayı kontrol eder
# Kullanım: lint-staged her staged .md dosyasını bu script'e geçirir

FILE="$1"
[ -z "$FILE" ] && exit 0
[ ! -f "$FILE" ] && exit 0

ERRORS=0
filename=$(basename "$FILE")
dirname=$(dirname "$FILE")

# Dosya boyutu kontrolü (token limiti)
lines=$(wc -l < "$FILE" | tr -d ' ')

# Ajan dosyası mı?
if echo "$dirname" | grep -q "agents/"; then
  if [ "$lines" -gt 150 ]; then
    echo "❌ $filename → $lines satır, limit 150 (TOKEN-OPTIMIZASYON.md'e bak)"
    ERRORS=$((ERRORS + 1))
  fi
fi

# Partner profili mi?
if echo "$FILE" | grep -q "_partners/.*profil\.md"; then
  if [ "$lines" -gt 100 ]; then
    echo "⚠️  $filename → $lines satır, limit 100"
    ERRORS=$((ERRORS + 1))
  fi
fi

# Core dosya mı?
if echo "$FILE" | grep -qE "_core/craftxmedia-core\.md|_workflow/workflow\.md"; then
  if [ "$lines" -gt 200 ]; then
    echo "⚠️  $filename → $lines satır, limit 200"
    ERRORS=$((ERRORS + 1))
  fi
fi

exit $ERRORS
