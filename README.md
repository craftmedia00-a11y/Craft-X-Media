# Craft X Media — AI Ajan Sistemi

⚠️ ÖNEMLİ: Bu repo PRIVATE tutulmalıdır.
Partner finansal verileri, sözleşme tarihleri ve
fiyat bilgileri içermektedir. Public yapılması
kesinlikle yasaktır

## Nasıl Çalışır?

Her ajan kendi klasöründe yaşar. Antigravity'de o klasörü açıp Claude Code'u başlatırsın. Ajan CLAUDE.md dosyasını okur ve o role girer.

---

## Klasör Yapısı

```
craftxmedia-v2/
│
├── _core/
│   └── craftxmedia-core.md        ← Ajansın kimliği (TÜM AJANLAR OKUR)
│
├── _workflow/
│   └── workflow.md                ← Çalışma akışı (TÜM AJANLAR OKUR)
│
├── _partners/
│   ├── PARTNER-SABLON.md          ← Yeni partner eklerken kullan
│   ├── prof-dr-abdulmuttalip-simsek/
│   │   ├── profil.md
│   │   ├── kurumsal-kimlik.md     ← Grafik Designer dolduracak
│   │   ├── teknik.md              ← Webmaster dolduracak
│   │   ├── icerikler/
│   │   └── raporlar/
│   ├── astronodus-basak-altin/
│   ├── dyt-gokce-kapcak/
│   └── diyetisyen-gulsen-altin/
│
└── agents/
    ├── creative-director/         ← BURADAN BAŞLA
    │   └── CLAUDE.md
    ├── social-media-manager/
    │   └── CLAUDE.md
    ├── content-creator/
    │   └── CLAUDE.md
    ├── graphic-designer/
    │   └── CLAUDE.md
    ├── videographer/
    │   └── CLAUDE.md
    ├── webmaster/
    │   └── CLAUDE.md
    ├── finance-manager/
    │   └── CLAUDE.md
    └── jarvis/
        └── CLAUDE.md              ← Fatih'in kişisel asistanı
```

---

## Başlangıç Adımları

### 1. Klasörü bilgisayarına koy

İstediğin bir yere — Desktop, Documents, fark etmez.

### 2. Antigravity'de aç

`agents/creative-director` klasörünü Antigravity'de aç.

### 3. Claude Code'u başlat

Spark ikonuna tıkla.

### 4. İlk komutu ver

```
Merhaba. Craft X Media Creative Director'ı olarak devreye gir.
craftxmedia-core.md ve workflow.md dosyalarını oku.
Hazır olduğunda bana özet sun.
```

### 5. Test et

```
Prof. Dr. Abdulmuttalip Şimşek için bu aylık içerik planını hazırla.
Social Media Manager ve Content Creator ajanlarını devreye al.
```

---

## MCP Araçları Kurulumu

Claude Code panelinde `/mcp` yaz → Manage MCPs

### Önerilen Araçlar

**1. Web Search (Brave Search)**
Sosyal medya analizi, rakip araştırması, trend takibi için

```
Brave Search API anahtarı gerekir → https://brave.com/search/api/
```

**2. File System**
Dosyaları okuma ve yazma için (genellikle otomatik gelir)

**3. Puppeteer / Browser**
Web sitelerini gezip analiz etmek için

---

## Ajan Kullanım Rehberi

| Ne yapmak istiyorsun?     | Hangi Ajan?                              |
| ------------------------- | ---------------------------------------- |
| Partner için içerik planı | Creative Director → Content Creator      |
| Sosyal medya raporu       | Creative Director → Social Media Manager |
| Çekim planı               | Creative Director → Videographer         |
| Tasarım brief             | Creative Director → Graphic Designer     |
| Web site analizi          | Creative Director → Webmaster            |
| Fiyat teklifi             | Creative Director → Finance Manager      |
| Kişisel görev             | Jarvis                                   |

---

## Yeni Partner Eklemek

1. `_partners/` klasörüne yeni klasör aç (örn: `dr-ahmet-yilmaz/`)
2. `PARTNER-SABLON.md` dosyasını kopyala → `profil.md` olarak kaydet
3. Doldur
4. `icerikler/` ve `raporlar/` alt klasörlerini oluştur
5. Creative Director'a bildir

---

## Önemli Notlar

- **Ajanlar hafızasızdır** — her session'da dosyaları okuyarak "hatırlarlar"
- **Ne kadar dolu dosya, o kadar iyi ajan** — partner profillerini detaylı tut
- **Core dosyaları değiştirme** — ajans bilgileri değişirse core'u güncelle, ajanlar otomatik öğrenir
- **Jarvis ajans işlerine karışmaz** — o sadece Fatih'in kişisel asistanı
