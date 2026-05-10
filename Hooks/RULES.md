# CraftX Media — Proje Kuralları & GitHub Politikası

> Bu dosya projenin tüm katılımcıları (ajan sistemi dahil) tarafından uyulması gereken kuralları tanımlar.

---

## ⚠️ KRİTİK GÜVENLİK UYARISI

```
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   ⚠️  ÖNEMLİ: Bu repo PRIVATE tutulmalıdır.               ║
║                                                              ║
║   Partner finansal verileri, sözleşme tarihleri ve          ║
║   fiyat bilgileri içermektedir. Public yapılması            ║
║   KESİNLİKLE YASAKTIR.                                      ║
║                                                              ║
║   GitHub → Settings → Danger Zone → Change visibility       ║
║   → PRIVATE seçili olduğunu her push öncesi doğrulayın.     ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
```

**İhlal durumunda:**
- Repo'yu hemen private'a al
- `git filter-branch` ile hassas commitleri temizle
- Etkilenen partnerlere bilgi ver
- Bkz: Bölüm 9 — Acil Durum Protokolü

---

## Token Verimliliği Kuralları (AI Ajan Sistemi)

Bu proje Claude Code ile çalışır. Gereksiz token tüketimi maliyeti artırır ve performansı düşürür.

**Zorunlu kurallar:**
- Ajan CLAUDE.md dosyaları **maksimum 150 satır** olmalı
- Her bilgi **yalnızca bir yerde** yazılmalı — kopyalama yasak
- Ajan dosyaları core bilgiyi tekrar etmemeli, referans vermeli
- Partner profilleri gereksiz boşluk ve tekrar içermemeli
- Bkz: `Hooks/TOKEN-OPTIMIZASYON.md` — detaylı rehber

---

## 1. GitHub Yükleme Kuralları

### ASLA Yüklenmeyecekler (Repo mutlaka PRIVATE olacak)

| Dosya / Klasör | Neden Yasak |
|---|---|
| `_core/finansal-ozet.md` | Tüm partnerlerin fiyat, sözleşme, memnuniyet verileri |
| `_core/crm.md` (varsa) | CRM notları, müşteri iletişim geçmişi |
| `_core/sozlesmeler.md` (varsa) | Sözleşme detayları |
| `**/*.env` | Ortam değişkenleri / API anahtarları |
| `**/*.mp4`, `**/*.mov` | Büyük video dosyaları (Git LFS gerektir) |
| `**/*.psd`, `**/*.ai` | Büyük tasarım dosyaları |

### Partner Profillerindeki Hassas Alanlar

Partner `profil.md` dosyaları repoda tutulabilir ancak şu alanlar **şifrelenmiş** olmalı
veya repo **kesinlikle private** kalmalıdır:

- `Finansal` bölümü (aylık tutar, sözleşme tarihleri)
- Kişisel telefon numaraları
- E-posta adresleri
- WhatsApp numaraları

---

## 2. Repo Güvenlik Kuralları

```
✅ Repo tipi: PRIVATE (kesinlikle public açılmaz)
✅ Branch koruması: main branch'e direkt push yasak, PR gerektirir
✅ Pre-push hook: Her push öncesi Hooks/pre-push-check.sh çalışır
✅ .gitignore: Finansal dosyalar her zaman ignore'da olacak
```

---

## 3. Partner Profil Standartları

Her `_partners/<partner-slug>/profil.md` dosyası şu alanları içermeli:

### Zorunlu Alanlar
- [ ] Ad / Unvan
- [ ] Sektör & Uzmanlık
- [ ] En az 1 sosyal medya hesabı
- [ ] Hedef kitle tanımı
- [ ] Marka tonu
- [ ] Craft X Media'dan aldığı hizmetler (checkbox listesi)

### İsteğe Bağlı ama Önerilen
- [ ] İçerik fikirleri (en az 3)
- [ ] Tasarım notları (renkler, fontlar)
- [ ] Önemli notlar / dikkat edilecekler

### Yasaklar
- Partner'ın onayı olmadan hasta/müşteri görüntüsü kullanılamaz
- Tıbbi içeriklerde "Hekiminize danışın" uyarısı zorunludur
- Akademik unvanlar her zaman doğru yazılmalı (Prof. Dr., Doç. Dr., Op. Dr. vb.)

---

## 4. Klasör & Dosya İsimlendirme Kuralları

### Partner Klasörleri
```
Format: <unvan>-<ad>-<soyad>
Örnekler:
  ✅ prof-dr-abdulmuttalip-simsek/
  ✅ dyt-gokce-kapcak/
  ✅ astronodus-basak-altin/
  ❌ Prof_Dr_Simsek/      (büyük harf ve alt çizgi yasak)
  ❌ abdulmuttalip/       (unvan eksik)
```

### Dosya İsimleri
```
✅ profil.md             (küçük harf, tire)
✅ kurumsal-kimlik.md
✅ icerikler/
✅ raporlar/
❌ ProfilDosyasi.md      (camelCase yasak)
❌ profil dosyasi.md     (boşluk yasak)
```

### Alt Klasör Yapısı (Her Partner)
```
_partners/<partner-slug>/
  ├── profil.md           ← Zorunlu
  ├── kurumsal-kimlik.md  ← Grafik Designer doldurur
  ├── teknik.md           ← Webmaster doldurur (web varsa)
  ├── icerikler/          ← Zorunlu klasör
  └── raporlar/           ← Zorunlu klasör
```

---

## 5. Ajan Dosyası Kuralları

`agents/<ajan-adi>/CLAUDE.md` dosyaları için:

- Minimum 30 satır olmalı (kısa CLAUDE.md kötü ajan davranışına yol açar)
- Her ajan dosyası şunları içermeli:
  - Rolün tanımı
  - Sorumluluklar
  - Kullandığı kaynaklar (`_core/`, `_workflow/`)
  - Diğer ajanlarla etkileşim kuralları
  - Yapılmayacaklar listesi

---

## 6. İçerik Onay Süreci

```
1. İçerik üretilir → Content Creator
2. İnceleme → Creative Director
3. Partner'a WhatsApp üzerinden gönderilir
4. Onay alındıktan sonra paylaşılır
5. ASLA onaysız içerik paylaşılmaz
```

---

## 7. Commit Mesajı Kuralları

```
Format: <tip>(<kapsam>): <açıklama>

Tipler:
  add      → Yeni partner, ajan veya dosya ekleme
  update   → Mevcut dosya güncelleme
  fix      → Hata düzeltme
  remove   → Dosya veya içerik silme
  refactor → Yeniden yapılandırma

Örnekler:
  ✅ add(partners): Dr Esma Sönmez profili eklendi
  ✅ update(agents): creative-director CLAUDE.md güncellendi
  ✅ fix(core): workflow.md adım sırası düzeltildi
  ❌ "dosya güncelleme"    (neyin güncellendiği belirsiz)
  ❌ "fix"                 (tek kelime yetersiz)
```

---

## 8. Otomatik Kontrol Sistemi

Projede iki ayrı otomatik kontrol çalışır:

### Pre-Push Kontrolü (`Hooks/pre-push-check.sh`)
Git push öncesi otomatik tetiklenir. Şunları kontrol eder:
- Hassas dosyaların .gitignore'da olup olmadığı
- API anahtarı / token sızıntısı
- Proje yapı bütünlüğü
- Partner profil tamamlanma durumu
- Ajan dosyalarının varlığı
- **Hata varsa push engellenir**

### Proje Sağlık Kontrolü (`Hooks/project-health-check.sh`)
Claude Code ile çalışırken her dosya değişikliğinden sonra otomatik tetiklenir. Şunları kontrol eder:
- Partner alt klasör yapısı
- Ajan dosyası kalitesi
- Profil doluluğu
- Son güncelleme tarih

---

## 9. Acil Durum Protokolü

Yanlış bir hassas dosya repoya push'landıysa:

```bash
# 1. Dosyayı tarihten sil
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch <dosya-yolu>' \
  --prune-empty --tag-name-filter cat -- --all

# 2. Remote'u zorla güncelle
git push origin --force --all

# 3. .gitignore'a ekle (bir daha olmaksin)
echo "<dosya-yolu>" >> .gitignore
git add .gitignore && git commit -m "fix: hassas dosya gitignore'a eklendi"
```

> **Uyarı:** Bu işlem git tarihini yeniden yazar. Ekipteki herkes `git pull --rebase` yapmalı.

---

*Son güncelleme: Mayıs 2026 — Ekrem Kaba*
