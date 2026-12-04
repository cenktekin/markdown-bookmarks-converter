# NEXT_ACTIONS — markdown-bookmarks-converter

**Amaç:** Bu dosya denetim dönüş çapasıdır. Yeni oturumda "D:\projects\markdown-bookmarks-converter\NEXT_ACTIONS.md oku ve uygula" cümlesiyle kaldığın yerden devam et.

---

## Son Tur

- **Tarih:** 2026-12-04 · **Mod:** 2 haftalık kontrol (3. tur · K1–K5 icra)
- **Skor:** 85/100 (18.11 ölçümü) · bu turda yeniden ölçülmedi
- **Hüküm:** K1–K5 kapandı. `npm test` yeşil (parite kapısı dahil), Python CLI yeşil, canlı demo 200. 3 gerçek hata onarıldı, 2 bozuk örnek dosya yeniden üretildi — skor artışı talep edilmedi.
- **Repo:** `main @ 3c3e562` · `HEAD==origin/main` · bu turun değişiklikleri commit edilmedi

## Önceki Tur

- **Tarih:** 2026-11-18 · **Mod:** 2 haftalık kontrol (R1–R6 icra)
- **Skor:** 59/100 (17.10) → **85/100** (18.11, resmî ölçüm · Ledger APPEND)
- **Hüküm:** R1–R6'nın tamamı kapandı. Repo push edildi, CI regresyon kapısı yeşil, canlı demo gerçek tarayıcıda (CDP) uçtan uca doğrulandı.
- **Repo:** `main @ 9eac30a` · `HEAD==origin/main` · ağaç temiz

## Önceki Tur (2)

- **Tarih:** 2026-11-04 · **Mod:** onarım turu (tam orta)
- **Skor:** 59/100 (17.10.2026) · **Tahmini:** ~80/100
- **Hüküm:** T1–T8'in tamamı kapandı. `npm test` yeşil (exit 0), Python CLI yuvalamalı ve etiket-dengeli çıktı üretiyor.

## Referanslar

- **Ledger bölümü:** `MASTER_PROJECT_LEDGER.md` → `2026-11-18 — 2. tur · markdown-bookmarks-converter`
- **Joplin not:** Teknik Notlar, id `44292c71b48b45f58058e0ab6d5400b5`
- **Kardeş proje (sinaps):** `bookmark-parser` (ters yön: bookmark HTML → README; **kod/şema paylaşımı YOK**)

## Kapanan Kalemler (04.12.2026 · 3. tur)

| # | Sonuç | Kanıt |
|---|-------|-------|
| K1 | ✅ Python ↔ JS parite onarımı | `tools/convert_to_bookmarks.py`: `#{1,3}` → `#{1,6}` (h4–h6 yutulmuyor), kod bloğu fence'leri yoksayılıyor (`in_code_block`), `utf-8-sig` ile BOM temizleniyor. Probe: 16 başlıklı fixture'da PY 9 H3 (önce 5), kod bloklu fixture'da PY 2 H3 (önce 3), BOM'lu fixture'da PY 2 H3 (önce 1) |
| K2 | ✅ Parite regresyon kapısı | `tests/parity_test.js` — 3 fixture (deep-headings / code-fence / utf8-bom); PY ve JS çıktısını başlık, link sayısı ve `DL` dengesi üzerinden karşılaştırır. `npm test` zincirine eklendi; Python yoksa uyarıyla atlar (exit 0) |
| K3 | ✅ Validator kapısı sıkılaştırıldı | `tests/validate_output.js`: tautolojik etiket kontrolü (`openTags !== closeTags + selfClosingTags` kendisiyle karşılaştırılıyordu) yerine gerçek `DL` aç/kapa dengesi + `ADD_DATE` milisaniye denetimi; `converter.js` çıktısı da aynı kapıdan geçiyor (örnekler yalnız Python çıktısını kanıtlıyordu) |
| K4 | ✅ Bozuk örnekler onarıldı | `samples/bookmarks.html`: DL **65/3 dengesiz** + 61 `#anchor` linki → yeniden üretildi (63/63, 1602 link, 0 anchor). `samples/test_bookmarks_from_web.html`: DL **6/3 dengesiz** + milisaniye `ADD_DATE` → yeniden üretildi (5/5, 7 link, saniye). Tekrar üretim: `node tools/regenerate_samples.js` |
| K5 | ✅ Doküman kayması | README "1–3 seviye" → "1–6 seviye" + kod bloğu/BOM notu; dosya ağacı gerçeğe hizalandı (`bookmarks.html`, `test_report.md`, `parity_test.js`, `ci.yml`, `NEXT_ACTIONS.md` eklendi; var olmayan `logs/` çıkarıldı) |

## Kapanan Kalemler (18.11.2026)

| # | Sonuç | Kanıt |
|---|-------|-------|
| R1 | ✅ Push | `b6df245..9eac30a`; `rev-list --left-right --count origin/main...HEAD` → `0 0`; pre-commit secret hook temiz |
| R2 | ✅ Pages demo smoke | Edge headless + CDP: `./README.md` fetch 200 → `#log-messages` 4 canlı mesaj → `#result-section` block, konsol hatası yok; `og:image` 200 (214.204 B, yerel ile birebir) |
| R3 | ✅ CI test job | `.github/workflows/ci.yml`: `npm test` + Python CLI kapısı (DOCTYPE, DTD işareti, `DL` dengesi); ilk koşu **success** (run `44301037819`) |
| R4 | ✅ samples yeniden üretildi | Kök neden: Python üretici Netscape DTD yorum bloğunu basmıyordu (JS basıyordu). Üretici hizalandı → validator **uyarı 2 → 0** |
| R5 | ✅ Resmî skor | 59 → **85** (6 eksen, basit ortalama); Ledger'a APPEND |
| R6 | ✅ Emoji notları | "Playwright" → `node:assert`+`npm test` (framework yok); "8 test dosyası" → **11** (5 script + 6 fixture); ağaç `converter.js`/`ci.yml` ile hizalandı |

## Kapanan Kalemler (04.11.2026)

| # | Sonuç | Kanıt |
|---|-------|-------|
| T1 | ✅ HTML escape | `converter.js` `escapeHtml()`; title/kategori/link metni/URL kaçışlı; `showError` DOM API ile kuruluyor |
| T2 | ✅ Log paneli canlı | `script.js` `addLog()` → `className` + `textContent` + `appendChild` + otomatik kaydırma |
| T3 | ✅ `image.png` takipli | `.gitignore`'dan çıkarıldı, `git add image.png` (214.204 B) → README + og:image yolu artık geçerli |
| T4 | ✅ `#` orphan + nesting | Python ve JS ortak yığın algoritması: 1–3 seviye başlıklar iç içe `<DL>`, açılış/kapanış dengeli (probe: 5/5) |
| T5 | ✅ Demo README yolu | `fetch('./README.md')` — Pages alt-yolu ile uyumlu |
| T6 | ✅ `.gitattributes` | `* text=auto eol=lf` + `*.png binary`; `git add --renormalize .` ile 30 dosyadaki CRLF gürültüsü sıfırlandı |
| T7 | ✅ Ölü kod | `index.html` Node shim kaldırıldı; `script.js` erişilemeyen test dalları silindi; `fetch_readme.py` ölü `os/re/datetime` importları; `test_web_interface.js` kopya mantık yerine `converter.js` kullanıyor |
| T8 | ✅ `package.json` + `npm test` | 5 smoke script tek zincirde bağlı; bağımlılık yok; `npm test` → exit 0 |

## Doğrulama Komutları

```powershell
cd D:\projects\markdown-bookmarks-converter
npm test                                        # 5 örnek + JS gate + parite → exit 0
python tools/convert_to_bookmarks.py -i tests/test_readme.md -o bookmarks.html
node tools/regenerate_samples.js                # örnekleri kaynaktan yeniden üret
```

## AÇIK KALEMLER

Yok — 3. turda (04.12.2026) açık kalem kalmadı. Kalan maddeler yalnız ERTELENEN/REDDEDİLEN listesinde.

## ERTELENEN

- XML (Firefox) / YAML export — Efor M, net talep yok, Netscape HTML zaten Firefox uyumlu
- Batch işleme, kategori dahil/hariç filtreleme, dönüşüm öncesi önizleme — Efor M-L
- Gerçek test framework (vitest/jest) + assertion'lı birim testleri ve kapsam ölçümü — Efor M
- `samples/README.md` (297 KB vendored free-for-dev) — **artık üretim kaynağı** (`regenerate_samples.js` girdisi), arşive taşınmaz
- Standart doküman seti (PROJECT_TRACKER / TECHNICAL_NOTES / USER_GUIDE / project_state.json) — Efor M
- Ölçü limit aşımlarının bölünmesi — `create_bookmark_html` 53, `main` 57 (Python), `script.js` 367, `style.css` 563 satır (Efor S)
- `H1` etiketi Python'da sabit `Bookmarks`, JS'te `<TITLE>` ile aynı — kozmetik tutarsızlık (Efor S)

## REDDEDİLEN

- Pazarlama/kozmetik süs (PWA, tema switcher, istatistik paneli, import mevcut bookmarks) — gerçek fayda yok
- "Toplu sosyal paylaşım" vb. kapsam dışı özellikler

---

*Bu dosya `.gitignore`'a EKLENMEZ — takip edilen dönüş çapasıdır.*
