# NEXUS 2027 — DESKTOP 29.1

**Tarih:** 1 Ocak 2027  
**Dal:** `Egebayar/EgeBayar:nexus-web`  
**Statik yayın:** https://nexus-egebayar-qk2o.onrender.com/  
**Özgün görünüm:** NEXUS "Başla" girişi, 16 kart, 4 geniş kart ve mevcut animasyonlar korunur.

## Yeni özellikler

1. **NEXUS Dock:** Alt sabit görev çubuğu. OS, Earth, Studio, Music, Code, Connect, Spotlight ve Control Center simgeleri. Açık uygulamalar gösterilir; Dock Home aktif pencereyi küçültüp ana sayfaya döner.
2. **Çoklu pencere ve görev yönetimi:** Uygulamalar aynı URL altında ayrı iframe pencerelerinde açılır. Fareyle sürükleme, odaklama, küçültme, geri açma, büyütme ve kapatma; aynı pencere yeniden açıldığında içerik korunur. Mobilde açık pencereler Control Center’dan seçilir. Performansı korumak için masaüstünde en fazla beş, telefonda en fazla üç pencere açık kalır. Limit aşılırsa en eski pencere kapatılır ve kullanıcıya bildirilir.
3. **Spotlight:** Ctrl+K ile veya Dock’tan açılır; mevcut HTML proje kartlarını, web bağlantılarını ve yönetim panelini arar. Ok tuşları ve Enter kullanılabilir.
4. **Control Center:** İstanbul saati/tarihi, çevrimiçi durumu, açık pencere listesi, FPS tercihi, animasyon tercihi, yönetim bağlantıları ve PWA kurulumu.
5. **Performans:** Ana dünyada FPS tercihi, kartlara dokunmadan adaptif animasyon, görünmeyen pencerelerde 3B görüntünün duraklatılması, çevrimdışı kaynak önbelleği. Gerçek cihazda ayrı FPS ölçümü yapılmadan kesin artış yüzdesi söylenemez.
6. **PWA:** `manifest.webmanifest`, PNG ve SVG ikonlar (192/512 px), `service-worker.js`, çevrimdışı yedek sayfası. Chrome/Edge ve destekleyen diğer tarayıcılarda yükleme istemi; iPhone için tarayıcının "Ana Ekrana Ekle" adımı. Harita katmanları, müzik kataloğu ve AI API'leri internet gerektirir.
7. **Yönetim paneli:** Mevcut şifreli `nexus-admin-2027.html` ve klasik panel korunur. Yeni **Sistem ve Performans** sekmesi yerel açılış sayaçları, kaynak dosya sağlık kontrolü, PWA kaydı ve tarayıcı depolama tahminini gösterir. Kullanım raporu CSV indirilebilir. Bu sayaçlar yalnızca mevcut tarayıcıdaki işlemleri sayar, sunucu trafiğinin analitiği değildir.
8. **Earth 3B:** Orijinal Leaflet uydu/sokak/topografya katmanları korunur. 3B Küre düğmesi ile matematiksel küresel projeksiyon, gündüz/gece aydınlatması, sürükleyerek dönüş, tekerlekle yakınlaştırma ve önemli şehir/konum işaretleri eklenmiştir. **Fotogerçekçi 3D uydu şehir modeli değildir.** Uydu katmanı 2B haritada bulunur.

## Dosyalar

Yeni:
- `web/nexus/nexus-desktop-2027.js`, `nexus-desktop-2027.css`
- `web/nexus/gradian-earth-globe-3d.js`
- `web/nexus/manifest.webmanifest`, `service-worker.js`, `offline.html`
- `web/nexus/assets/nexus-2027-icon.svg`, `nexus-2027-192.png`, `nexus-2027-512.png`
- `tools/nexus-v29-selftest.mjs`, `tools/nexus-browser-smoke.mjs`
- `.github/workflows/nexus-validate.yml`

Güncellenen:
- `web/nexus/index.html`, `gradian-2027.html`, `nexus-original-2027.html`
- `web/nexus/nexus-original-globe-2027.js`, `gradian-earth.js`, `gradian-earth-pro.css`
- `web/nexus/nexus-admin-2027.html`, `nexus-admin-2027.js`
- `app/main.py`

## Testler

```bash
node tools/nexus-v29-selftest.mjs
```

Bu komut kaynak/HTML bağlantılarını, JavaScript sözdizimini, PWA manifestini, PNG ikonların zlib ile açılmasını, 16 kart ve dört geniş kartı denetler.

Gerçek tarayıcıyla (Chromium):

```bash
npm install --no-save playwright
npx playwright install chromium
node tools/nexus-browser-smoke.mjs
```

Bu test NEXUS girişini, Spotlight'ı, Earth 3D'yi, küçültme/geri açma, çoklu pencereyi, Control Center ayarını ve mobil sayfa taşmasını kontrol eder. Testler `nexus-web` dalına gönderimlerde GitHub Actions'ta otomatik çalışır.

## Açık teknik sınırlar

- Dock ve kartlar kullanıcıdan yeni giriş bilgisi istemez; yönetici erişiminin mevcut yerel parola sistemi **gerçek sunucu taraflı rol/yetki kontrolü değildir**.
- PWA'nın çevrimdışı modu yalnızca önbelleğe alınmış sayfa ve dosyalardadır; Google Gemini, PeerJS, harita katmanları veya çevrimiçi müzik API'leri çevrimdışı çalışmaz.
- Aynı anda çok fazla canlı iframe RAM kullanabilir; bu nedenle pencere sayısına sınır koyduk.
- Belirli telefon, tarayıcı ve ağ kombinasyonları için gerçek kullanım testi gerekir. GitHub Actions testleri cihaz çeşitliliğini tamamen temsil etmez.
