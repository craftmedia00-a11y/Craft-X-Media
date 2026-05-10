#!/bin/bash
# CraftX Media — Proje Sağlık Kontrolü
# Dosya düzenlemelerinden sonra otomatik çalışır (Claude Code PostToolUse hook)
# Manuel çalıştırma: ./Hooks/project-health-check.sh

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# stdin'den Claude Code hook verisi geliyorsa dosya yolunu al
CHANGED_FILE=""
if [ ! -t 0 ]; then
  CHANGED_FILE=$(cat - | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    print(d.get('tool_input', {}).get('file_path', '') or d.get('tool_response', {}).get('filePath', ''))
except:
    pass
" 2>/dev/null)
fi

ISSUES=0

echo ""
echo "┌─────────────────────────────────────────────────┐"
echo "│  CraftX Media — Proje Sağlık Kontrolü          │"
echo "└─────────────────────────────────────────────────┘"

# Hangi dosya değişti?
if [ -n "$CHANGED_FILE" ]; then
  echo "  Değişen dosya: $CHANGED_FILE"
fi

# ─────────────────────────────────────────────────────
# 1. PARTNER KLASÖR YAPISI
# ─────────────────────────────────────────────────────
echo ""
echo "📁 Partner Klasör Yapısı..."

MISSING_SUBDIRS=0
for partner_dir in "$PROJECT_ROOT/_partners"/*/; do
  [ -d "$partner_dir" ] || continue
  partner_name=$(basename "$partner_dir")
  [[ "$partner_name" == *"SABLON"* ]] && continue
  [[ "$partner_name" == "{"* ]] && continue

  for subdir in "icerikler" "raporlar"; do
    if [ ! -d "$partner_dir/$subdir" ]; then
      echo "  ⚠️  $partner_name → '$subdir/' klasörü oluşturulmalı"
      MISSING_SUBDIRS=$((MISSING_SUBDIRS + 1))
      ISSUES=$((ISSUES + 1))
    fi
  done
done

[ $MISSING_SUBDIRS -eq 0 ] && echo "  ✅ Tüm partner alt klasörleri mevcut"

# ─────────────────────────────────────────────────────
# 2. AJAN DOSYASI KALİTE KONTROLÜ
# ─────────────────────────────────────────────────────
echo ""
echo "🤖 Ajan Dosyası Kalitesi..."

SHORT_AGENTS=0
for claude_file in "$PROJECT_ROOT/agents"/*/CLAUDE.md; do
  [ -f "$claude_file" ] || continue
  agent_name=$(basename "$(dirname "$claude_file")")
  line_count=$(wc -l < "$claude_file")
  if [ "$line_count" -lt 30 ]; then
    echo "  ⚠️  agents/$agent_name/CLAUDE.md çok kısa ($line_count satır) — daha detaylı olmalı"
    SHORT_AGENTS=$((SHORT_AGENTS + 1))
    ISSUES=$((ISSUES + 1))
  fi
done

[ $SHORT_AGENTS -eq 0 ] && echo "  ✅ Tüm ajan dosyaları yeterli uzunlukta"

# ─────────────────────────────────────────────────────
# 3. PROFİL DOLULUĞU
# ─────────────────────────────────────────────────────
echo ""
echo "📋 Partner Profil Tamamlanma Durumu..."

TOTAL=0
COMPLETE=0
for profil in "$PROJECT_ROOT/_partners"/*/profil.md; do
  [ -f "$profil" ] || continue
  partner_name=$(basename "$(dirname "$profil")")
  [[ "$partner_name" == *"SABLON"* ]] && continue
  TOTAL=$((TOTAL + 1))

  line_count=$(wc -l < "$profil" | tr -d ' ')
  has_placeholder=0
  grep -qE "\[AD SOYAD\]|\[DOLDUR\]|\[YAZ\]" "$profil" 2>/dev/null && has_placeholder=1

  if [ "$line_count" -lt 20 ] || [ "$has_placeholder" -gt 0 ]; then
    echo "  ⚠️  $partner_name → Eksik alanlar var ($line_count satır, placeholder: $has_placeholder)"
    ISSUES=$((ISSUES + 1))
  else
    COMPLETE=$((COMPLETE + 1))
  fi
done

echo "  📊 $COMPLETE / $TOTAL profil tam dolu"

# ─────────────────────────────────────────────────────
# 4. GÜNCELLEME ESKILIĞI (30 gün kontrolü)
# ─────────────────────────────────────────────────────
echo ""
echo "🕐 Son Güncelleme Durumu (30+ gün göster)..."

STALE=0
NOW=$(date +%s)
for profil in "$PROJECT_ROOT/_partners"/*/profil.md; do
  [ -f "$profil" ] || continue
  partner_name=$(basename "$(dirname "$profil")")
  [[ "$partner_name" == *"SABLON"* ]] && continue

  LAST_MOD=$(stat -f "%m" "$profil" 2>/dev/null || stat -c "%Y" "$profil" 2>/dev/null)
  if [ -n "$LAST_MOD" ]; then
    DAYS=$(( (NOW - LAST_MOD) / 86400 ))
    if [ "$DAYS" -gt 30 ]; then
      echo "  ℹ️  $partner_name → $DAYS gün önce güncellendi"
      STALE=$((STALE + 1))
    fi
  fi
done

[ $STALE -eq 0 ] && echo "  ✅ Tüm profiller son 30 gün içinde güncellendi"

# ─────────────────────────────────────────────────────
# 5. CORE & WORKFLOW DOSYALARI
# ─────────────────────────────────────────────────────
echo ""
echo "📌 Core & Workflow Dosyaları..."

CORE_FILES=(
  "_core/craftxmedia-core.md"
  "_workflow/workflow.md"
)

for cf in "${CORE_FILES[@]}"; do
  if [ -f "$PROJECT_ROOT/$cf" ]; then
    lines=$(wc -l < "$PROJECT_ROOT/$cf")
    echo "  ✅ $cf ($lines satır)"
  else
    echo "  ❌ $cf — DOSYA YOK!"
    ISSUES=$((ISSUES + 1))
  fi
done

# ─────────────────────────────────────────────────────
# SONUÇ
# ─────────────────────────────────────────────────────
echo ""
echo "└─────────────────────────────────────────────────┘"
if [ "$ISSUES" -gt 0 ]; then
  echo "  ⚠️  $ISSUES konu tespit edildi — Hooks/RULES.md'e bakın"
else
  echo "  ✅ Proje sağlığı iyi — sorun yok"
fi
echo ""
