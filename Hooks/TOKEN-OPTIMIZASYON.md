# CraftX Media — Token Verimliliği Rehberi

> Claude Code her session'da dosyaları okur. Dosyalar ne kadar verimli yazılırsa,
> o kadar az token harcanır, o kadar hızlı ve ucuz çalışır.

---

## Neden Önemli?

Her Claude session'ında şu dosyalar okunur:
- `CLAUDE.md` (ajan dosyası) → her seferinde tam okunur
- `_core/craftxmedia-core.md` → her seferinde tam okunur
- `_workflow/workflow.md` → her seferinde tam okunur
- İstenen partner profilleri → talep üzerine okunur

**Toplam baz yük:** ~600–800 token (mevcut durum, optimize edilmemiş: ~2.000+)

---

## Kural 1 — Tek Kaynak Prensibi

Bir bilgi **yalnızca bir dosyada** yazar. Diğerleri referans verir.

```
❌ YANLIŞ — kopyalama:
  craftxmedia-core.md → "Ajansın felsefesi: Müşteri değil partner"
  creative-director/CLAUDE.md → "Ajansın felsefesi: Müşteri değil partner"

✅ DOĞRU — referans:
  craftxmedia-core.md → "Ajansın felsefesi: Müşteri değil partner"
  creative-director/CLAUDE.md → "Felsefe için _core/craftxmedia-core.md'i oku"
```

---

## Kural 2 — CLAUDE.md Boyut Sınırı

| Dosya Tipi | Maksimum Satır | Optimum |
|---|---|---|
| `agents/*/CLAUDE.md` | 150 satır | 60–100 satır |
| `_core/craftxmedia-core.md` | 200 satır | 150–175 satır |
| `_workflow/workflow.md` | 150 satır | 100–130 satır |
| `_partners/*/profil.md` | 100 satır | 60–80 satır |

**Neden?** 150 satır ≈ 3.000 token. 8 ajan × 150 satır = 24.000 token — sadece ajan dosyaları için.

---

## Kural 3 — Gereksiz İçerik Yasak

CLAUDE.md ve profil dosyalarında şunlar **olmayacak:**

```
❌ Uzun giriş paragrafları
❌ "Bu dosya şunu yapar..." açıklamaları
❌ Boş satır dizileri (2'den fazla arka arkaya boş satır)
❌ Başka dosyada zaten olan bilginin tekrarı
❌ "Önemli not: Lütfen dikkat edin ki..." dolgu cümleleri
❌ Madde işaretli listelerde 1 kelimelik açıklamalar
```

```
✅ Doğrudan role ve sorumluluklar
✅ Bu ajana özgü bilgiler
✅ Diğer ajanlarla etkileşim kuralları
✅ Yapılmayacaklar (kısa liste)
```

---

## Kural 4 — Partner Profil Yapısı

Partner profilleri **sadece içerik üretimine yarayan bilgileri** içermeli.

```
✅ Dahil et:          ❌ Çıkar:
  Uzmanlık alanları    Detaylı CV / kariyer geçmişi
  Hedef kitle          Tüm sosyal medya linkleri (1-2 yeter)
  Marka tonu           Uzun eğitim listesi
  İçerik fikirleri     Paragraf halinde anlatımlar
  Önemli uyarılar      Zaten core'da olan bilgiler
```

---

## Kural 5 — Prompt Cache Kullanımı

Claude Code **cache** mekanizmasına sahiptir. Şu dosyalar cache'den okunur (5 dakika TTL):
- Sık okunan ve az değişen dosyalar cache'de kalır
- Bu yüzden `_core/` dosyaları **stabil** tutulmalı
- Sık değişen bilgiler `_partners/` altında olmalı (core'da değil)

```
Optimize cache düzeni:
  _core/craftxmedia-core.md   → Nadiren değişir → Cache'de kalır ✅
  _workflow/workflow.md       → Nadiren değişir → Cache'de kalır ✅
  agents/*/CLAUDE.md          → Nadiren değişir → Cache'de kalır ✅
  _partners/*/profil.md       → Sık güncellenir → Her seferinde okunur
```

---

## Kural 6 — Dosya Yapısı Temizliği

```
✅ Her bölüm başlığı altında maksimum 5–7 madde
✅ Tablo formatı > uzun paragraf formatı
✅ Checkbox listesi yerine kısa madde listesi (daha az karakter)
✅ Tarih/rakam içeren alanlar güncel tutulmalı (eski veri = gereksiz bağlam)
```

---

## Token Tasarruf Özeti

| Eylem | Tahmini Tasarruf |
|---|---|
| Ajan CLAUDE.md'leri 150→80 satıra indirmek | ~1.400 token/session |
| Tekrarlı bilgileri kaldırmak | ~600 token/session |
| Partner profillerini sadeleştirmek | ~200 token/profil |
| Core dosyaları optimize etmek | ~400 token/session |
| **Toplam (tahmin)** | **~2.600 token/session** |

Günde 10 session = ~26.000 token tasarruf → maliyetin yaklaşık %30–40'ı.

---

## Kontrol Listesi

Yeni dosya eklemeden önce:

- [ ] Bu bilgi başka bir dosyada var mı? → Varsa referans ver, kopyalama
- [ ] Bu ajan dosyasına özgü mü? → Değilse core'a taşı
- [ ] 150 satır limitini aştım mı? → Aştıysam kırp
- [ ] Boş satırları temizledim mi?
- [ ] Tekrarlı cümleler var mı?

---

*Bkz: `Hooks/RULES.md` — Proje kurallarının tamamı*
