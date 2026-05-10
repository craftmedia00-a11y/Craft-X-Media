#!/bin/bash
# CraftX Media — Lint Script
# npm run lint ile çağrılır

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ERRORS=0

echo ""
echo "🔍 CraftX Media Lint Kontrolü..."
echo "================================="

# markdownlint varsa çalıştır
if command -v markdownlint &>/dev/null; then
  echo ""
  echo "📝 Markdown lint..."
  markdownlint "$PROJECT_ROOT/**/*.md" \
    --ignore "$PROJECT_ROOT/node_modules" \
    --ignore "$PROJECT_ROOT/.husky" \
    --config "$PROJECT_ROOT/.markdownlint.json" 2>&1
  [ $? -ne 0 ] && ERRORS=$((ERRORS + 1))
else
  echo "ℹ️  markdownlint bulunamadı — npm install ile kurun"
fi

# Token boyut kontrolü
echo ""
echo "📏 Dosya Boyut Kontrolü (token limitleri)..."

# Ajan CLAUDE.md — max 150 satır
for f in "$PROJECT_ROOT/agents"/*/CLAUDE.md; do
  [ -f "$f" ] || continue
  lines=$(wc -l < "$f" | tr -d ' ')
  agent=$(basename "$(dirname "$f")")
  if [ "$lines" -gt 150 ]; then
    echo "  ⚠️  agents/$agent/CLAUDE.md → $lines satır (limit: 150)"
    ERRORS=$((ERRORS + 1))
  fi
done

# Core dosyalar — max 200 satır
for f in "$PROJECT_ROOT/_core/craftxmedia-core.md" "$PROJECT_ROOT/_workflow/workflow.md"; do
  [ -f "$f" ] || continue
  lines=$(wc -l < "$f" | tr -d ' ')
  name=$(basename "$f")
  if [ "$lines" -gt 200 ]; then
    echo "  ⚠️  $name → $lines satır (limit: 200)"
    ERRORS=$((ERRORS + 1))
  fi
done

# Partner profilleri — max 100 satır
for f in "$PROJECT_ROOT/_partners"/*/profil.md; do
  [ -f "$f" ] || continue
  lines=$(wc -l < "$f" | tr -d ' ')
  partner=$(basename "$(dirname "$f")")
  if [ "$lines" -gt 100 ]; then
    echo "  ⚠️  $partner/profil.md → $lines satır (limit: 100)"
    ERRORS=$((ERRORS + 1))
  fi
done

# PRIVATE uyarısı kontrol
echo ""
echo "🔒 Güvenlik Kontrolü..."
if [ -f "$PROJECT_ROOT/.git/config" ]; then
  REMOTE=$(git -C "$PROJECT_ROOT" remote get-url origin 2>/dev/null || echo "")
  if [ -n "$REMOTE" ]; then
    echo "  ℹ️  Remote: $REMOTE"
    echo "  ⚠️  Repo'nun GitHub'da PRIVATE olduğundan emin olun!"
  fi
fi

# Sonuç
echo ""
echo "================================="
if [ "$ERRORS" -gt 0 ]; then
  echo "❌ Lint başarısız — $ERRORS sorun var"
  exit 1
else
  echo "✅ Lint geçti"
  exit 0
fi
