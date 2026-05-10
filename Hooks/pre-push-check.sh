#!/bin/bash
# CraftX Media — GitHub Pre-Push Güvenlik & Kalite Kontrolü
# Kullanım: ./Hooks/pre-push-check.sh
# Git hook olarak: .git/hooks/pre-push dosyasından çağrılır

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ERRORS=0
WARNINGS=0

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║   CraftX Media — Pre-Push Kontrol Sistemi       ║"
echo "╚══════════════════════════════════════════════════╝"

# ─────────────────────────────────────────────────────
# 1. HASSAS DOSYA KONTROLÜ
# ─────────────────────────────────────────────────────
echo ""
echo "🔒 [1/7] Hassas Dosya Kontrolü..."

SENSITIVE_FILES=(
  "_core/finansal-ozet.md"
  "_core/crm.md"
  "_core/sozlesmeler.md"
)

for file in "${SENSITIVE_FILES[@]}"; do
  if [ -f "$PROJECT_ROOT/$file" ]; then
    if [ -f "$PROJECT_ROOT/.gitignore" ]; then
      if grep -qF "$file" "$PROJECT_ROOT/.gitignore" 2>/dev/null \
         || grep -qE "finansal|crm|sozlesme" "$PROJECT_ROOT/.gitignore" 2>/dev/null; then
        echo "  ✅ $file → .gitignore koruması var"
      else
        echo "  ❌ HATA: '$file' hassas veri içeriyor ama .gitignore'da tanımlı DEĞİL!"
        ERRORS=$((ERRORS + 1))
      fi
    else
      echo "  ❌ HATA: .gitignore bulunamadı — finansal veriler açıkta!"
      ERRORS=$((ERRORS + 1))
    fi
  fi
done

# ─────────────────────────────────────────────────────
# 2. API ANAHTARI / GİZLİ TOKEN KONTROLÜ
# ─────────────────────────────────────────────────────
echo ""
echo "🔑 [2/7] API Anahtarı / Gizli Token Taraması..."

LEAKED=0
while IFS= read -r -d '' file; do
  if grep -qiE "(api[_-]?key|secret|token|password)\s*[=:]\s*['\"]?[a-zA-Z0-9+/]{20,}" "$file" 2>/dev/null; then
    echo "  ❌ HATA: Potansiyel gizli veri: $(realpath --relative-to="$PROJECT_ROOT" "$file")"
    ERRORS=$((ERRORS + 1))
    LEAKED=1
  fi
done < <(find "$PROJECT_ROOT" -name "*.md" -o -name "*.json" -o -name "*.txt" -o -name "*.env" 2>/dev/null \
  | grep -v ".git" | grep -v "node_modules" | tr '\n' '\0')

[ $LEAKED -eq 0 ] && echo "  ✅ API anahtarı / token bulunamadı"

# ─────────────────────────────────────────────────────
# 3. PARTNERLERDEKİ FİNANSAL VERİ UYARISI
# ─────────────────────────────────────────────────────
echo ""
echo "💰 [3/7] Partner Profillerindeki Finansal Veri..."

FINANCE_COUNT=$(grep -rl "Aylık Tutar\|TL + KDV\|Sözleşme Bitiş" "$PROJECT_ROOT/_partners/" 2>/dev/null | wc -l | tr -d ' ')
if [ "$FINANCE_COUNT" -gt 0 ]; then
  echo "  ⚠️  UYARI: $FINANCE_COUNT partner profilinde finansal bilgi var (fiyat, sözleşme tarihi)"
  echo "     Public repo ise bu alanları temizleyin veya repo'yu private tutun"
  WARNINGS=$((WARNINGS + 1))
else
  echo "  ✅ Partner profillerinde hassas finansal alan bulunamadı"
fi

# ─────────────────────────────────────────────────────
# 4. PROJE YAPI BÜTÜNLÜĞÜ
# ─────────────────────────────────────────────────────
echo ""
echo "🏗️  [4/7] Proje Yapı Bütünlüğü..."

REQUIRED_DIRS=("_core" "_workflow" "_partners" "agents" "Hooks")
for dir in "${REQUIRED_DIRS[@]}"; do
  if [ -d "$PROJECT_ROOT/$dir" ]; then
    echo "  ✅ $dir/"
  else
    echo "  ❌ HATA: '$dir/' klasörü eksik!"
    ERRORS=$((ERRORS + 1))
  fi
done

REQUIRED_FILES=(
  "_core/craftxmedia-core.md"
  "_workflow/workflow.md"
  "README.md"
  ".gitignore"
)
for file in "${REQUIRED_FILES[@]}"; do
  if [ -f "$PROJECT_ROOT/$file" ]; then
    echo "  ✅ $file"
  else
    echo "  ❌ HATA: '$file' eksik!"
    ERRORS=$((ERRORS + 1))
  fi
done

# ─────────────────────────────────────────────────────
# 5. AJAN DOSYALARI KONTROLÜ
# ─────────────────────────────────────────────────────
echo ""
echo "🤖 [5/7] Ajan CLAUDE.md Dosyaları..."

REQUIRED_AGENTS=("creative-director" "social-media-manager" "content-creator" "graphic-designer" "videographer" "webmaster" "finance-manager" "jarvis")
for agent in "${REQUIRED_AGENTS[@]}"; do
  if [ -f "$PROJECT_ROOT/agents/$agent/CLAUDE.md" ]; then
    echo "  ✅ agents/$agent/CLAUDE.md"
  else
    echo "  ❌ HATA: agents/$agent/CLAUDE.md eksik!"
    ERRORS=$((ERRORS + 1))
  fi
done

# ─────────────────────────────────────────────────────
# 6. PARTNER PROFİL TAMAMLANMA KONTROLÜ
# ─────────────────────────────────────────────────────
echo ""
echo "👥 [6/7] Partner Profil Kalitesi..."

INCOMPLETE=0
for partner_dir in "$PROJECT_ROOT/_partners"/*/; do
  [ -d "$partner_dir" ] || continue
  partner_name=$(basename "$partner_dir")
  [[ "$partner_name" == *"SABLON"* ]] && continue
  [[ "$partner_name" == "{"* ]] && continue

  profil_file="$partner_dir/profil.md"
  if [ ! -f "$profil_file" ]; then
    echo "  ❌ HATA: $partner_name → profil.md yok!"
    ERRORS=$((ERRORS + 1))
    continue
  fi

  # Doldurulmamış placeholder
  if grep -qE "\[AD SOYAD\]|\[DOLDUR\]|\[YAZ\]" "$profil_file" 2>/dev/null; then
    echo "  ⚠️  $partner_name → Doldurulmamış placeholder var"
    WARNINGS=$((WARNINGS + 1))
    INCOMPLETE=$((INCOMPLETE + 1))
  fi

  # Sosyal medya boş mu?
  if grep -qE "Instagram: @$|TikTok: @$" "$profil_file" 2>/dev/null; then
    echo "  ⚠️  $partner_name → Sosyal medya hesapları eksik"
    WARNINGS=$((WARNINGS + 1))
  fi
done

[ $INCOMPLETE -eq 0 ] && echo "  ✅ Tüm partner profilleri eksiksiz"

# ─────────────────────────────────────────────────────
# 7. DOSYA İSİMLENDİRME KURALLARI
# ─────────────────────────────────────────────────────
echo ""
echo "📝 [7/7] Dosya İsimlendirme Kuralları..."

BAD_NAMES=$(find "$PROJECT_ROOT/_partners" -name "*.md" 2>/dev/null \
  | grep -v "PARTNER-SABLON.md" \
  | xargs -I{} basename {} \
  | grep -E "[A-Z]" \
  | head -5)

if [ -n "$BAD_NAMES" ]; then
  echo "  ⚠️  UYARI: Büyük harf içeren .md dosyaları:"
  echo "$BAD_NAMES" | while IFS= read -r f; do echo "       - $f"; done
  WARNINGS=$((WARNINGS + 1))
else
  echo "  ✅ Dosya isimlendirme kuralları uygun"
fi

# ─────────────────────────────────────────────────────
# SONUÇ
# ─────────────────────────────────────────────────────
echo ""
echo "╔══════════════════════════════════════════════════╗"
printf  "║  Sonuç: %-3s Hata  |  %-3s Uyarı              ║\n" "$ERRORS" "$WARNINGS"
echo "╚══════════════════════════════════════════════════╝"

if [ "$ERRORS" -gt 0 ]; then
  echo ""
  echo "❌ PUSH ENGELLENDİ — $ERRORS kritik hata giderilmeli!"
  echo "   Hataları düzeltin ve tekrar deneyin."
  exit 1
elif [ "$WARNINGS" -gt 0 ]; then
  echo ""
  echo "⚠️  $WARNINGS uyarı var. Devam etmek istiyor musunuz? [y/N]"
  read -r answer < /dev/tty
  if [[ "$answer" =~ ^[Yy]$ ]]; then
    echo "✅ Uyarılarla push devam ediyor..."
    exit 0
  else
    echo "Push iptal edildi."
    exit 1
  fi
else
  echo ""
  echo "✅ Tüm kontroller geçti — push güvenli!"
  exit 0
fi
