#!/bin/bash
# CraftX Media — Git & Husky Kurulum Sihirbazı
# Projeyi ilk kez GitHub'a bağlarken SADECE BİR KEZ çalıştırın
# Kullanım: ./Hooks/git-setup.sh

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT" || exit 1

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║   CraftX Media — Git Kurulum Sihirbazı         ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# ─── 1. Git repo başlat ───────────────────────────────
if [ -d ".git" ]; then
  echo "✅ Git repo zaten mevcut"
else
  git init
  git branch -M main
  echo "✅ Git repo oluşturuldu (main branch)"
fi

# ─── 2. .gitignore oluştur ────────────────────────────
if [ ! -f ".gitignore" ]; then
  cat > .gitignore << 'GITIGNORE'
# ─── Hassas İç Veriler (ASLA GitHub'a gitmez) ──────
_core/finansal-ozet.md
_core/crm.md
_core/sozlesmeler.md
_core/fiyatlar-gizli.md

# ─── Geçici & Sistem Dosyaları ──────────────────────
.DS_Store
Thumbs.db
*.tmp
*.log
*.bak

# ─── İçerik & Medya (büyük dosyalar) ────────────────
**/*.mp4
**/*.mov
**/*.avi
**/*.psd
**/*.ai
**/*.zip
**/*.dmg

# ─── Ortam Değişkenleri ─────────────────────────────
.env
.env.local
*.env

# ─── Node / NPM ─────────────────────────────────────
node_modules/
package-lock.json
GITIGNORE
  echo "✅ .gitignore oluşturuldu"
else
  echo "✅ .gitignore zaten mevcut"
fi

# ─── 3. Script izinleri ───────────────────────────────
chmod +x Hooks/pre-push-check.sh
chmod +x Hooks/project-health-check.sh
chmod +x Hooks/lint.sh
chmod +x Hooks/lint-staged-check.sh
chmod +x Hooks/git-setup.sh
chmod +x .husky/pre-commit
chmod +x .husky/commit-msg
echo "✅ Script izinleri ayarlandı"

# ─── 4. Native git hooks (Node.js olmadan da çalışır) ─
HOOK_DIR=".git/hooks"

# pre-push
cat > "$HOOK_DIR/pre-push" << 'HOOK'
#!/bin/bash
REPO_ROOT="$(git rev-parse --show-toplevel)"
"$REPO_ROOT/Hooks/pre-push-check.sh"
HOOK
chmod +x "$HOOK_DIR/pre-push"
echo "✅ pre-push git hook yüklendi"

# commit-msg (Husky yoksa direkt shell hook)
cat > "$HOOK_DIR/commit-msg" << 'HOOK'
#!/bin/sh
REPO_ROOT="$(git rev-parse --show-toplevel)"
sh "$REPO_ROOT/.husky/commit-msg" "$1"
HOOK
chmod +x "$HOOK_DIR/commit-msg"
echo "✅ commit-msg git hook yüklendi"

# pre-commit
cat > "$HOOK_DIR/pre-commit" << 'HOOK'
#!/bin/sh
REPO_ROOT="$(git rev-parse --show-toplevel)"
sh "$REPO_ROOT/.husky/pre-commit"
HOOK
chmod +x "$HOOK_DIR/pre-commit"
echo "✅ pre-commit git hook yüklendi"

# ─── 5. Node.js / Husky kurulumu (varsa) ─────────────
echo ""
if command -v node &>/dev/null && command -v npm &>/dev/null; then
  echo "🟢 Node.js $(node --version) bulundu — Husky kurulumu yapılıyor..."
  npm install
  echo "✅ Husky + lint-staged kuruldu"
else
  echo "ℹ️  Node.js bulunamadı — shell hook'ları aktif (Husky devre dışı)"
  echo "   Node.js kurmak için: https://nodejs.org"
  echo "   Kurduktan sonra bu klasörde 'npm install' çalıştırın"
fi

# ─── 6. Durum özeti ──────────────────────────────────
echo ""
echo "📋 Git durumu:"
git status --short

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║  ✅ Kurulum tamamlandı!                             ║"
echo "╠══════════════════════════════════════════════════════╣"
echo "║  Aktif hook'lar:                                    ║"
echo "║    pre-commit  → npm run lint (staged dosyalar)     ║"
echo "║    commit-msg  → Format: feat/fix/add/update/...    ║"
echo "║    pre-push    → Güvenlik & yapı kontrolü           ║"
echo "╠══════════════════════════════════════════════════════╣"
echo "║  Sonraki adımlar:                                   ║"
echo "║  1. GitHub'da PRIVATE repo oluşturun                ║"
echo "║  2. git remote add origin <URL>                     ║"
echo "║  3. git add .                                       ║"
echo "║  4. git commit -m 'chore: initial commit'           ║"
echo "║  5. git push -u origin main                         ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""
echo "  ⚠️  REPO'YU PRIVATE AÇIN — finansal veri var!"
echo ""
