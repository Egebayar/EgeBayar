# NEXUS 2027 · FINAL STABLE 27.5 — SÜRÜM NOTLARI

**Yayın tarihi:** 21 Aralık 2026  
**Tasarım referansı:** Kullanıcının sağladığı `nexus-2027.html`  
**Kaynak dal:** `Egebayar/EgeBayar`, `nexus-web`

## Yeni tasarım

- Koyu siyah zemin, küre/galaksi atmosferi ve sabit yıldız alanı.
- Türkiye üzerinde kırmızı vurgular, dünyanın yaklaşık gündüz/gece aydınlatması.
- Kullanıcının referans dosyasındaki dünya modelini temel alan ayrı `nexus-globe-2027.js` dosyası.
- Animasyon 30 FPS çevresinde sınırlandırıldı; gizli sekmelerde ve aşağı kaydırmada iş yükü hafifletildi.
- **“Başla” düğmesi kaldırıldı.** Sayfa başta kısa NEXUS açılışı gösterir, sonra otomatik açılır.
- Mobil uyumlu karanlık cam efekti, modern üst menü ve okunabilir kartlar.
- Filtre, arama, favoriler, klavye kısayolu Ctrl+K.

## Eşit proje kartları

**16 proje** ve **yönetim paneli** aynı boyutlu kartlarla gösterilir:

1. NEXUS Earth
2. Astra AI
3. NEXUS Code
4. E-Music
5. NEXUS Studio
6. NEXUS Connect
7. NEXUS OS
8. ETUBE
9. VORTEX
10. GİRDAP
11. EBANK
12. Menüler
13. Robotikşeyler
14. GİRDAP Discord
15. İnsan Bataryası
16. Instagram
17. Yönetim Paneli

**NEXUS Connect** ve **NEXUS OS** için iki özgün SVG kapak görseli:

- `web/nexus/assets/nexus-connect-cover.svg`
- `web/nexus/assets/nexus-os-cover.svg`

## Yönetim paneli

- Üst menüde `Yönetim` bağlantısı, tam ekran modal ile önceki sürüm/panel bağlantılarını gösterir.
- Kartların arasında bağımsız `Yönetim Paneli` kartı yer alır.
- **Özgün 3.3 yönetim paneli** `web/nexus/legacy-3.3.html?classic=1#admin` adresinde korunmuştur.
- Eski gömülü demolar `legacy-3.3.html?classic=1&launch=...` bağlantısından açılır.

## Korunan eski temalar

- Kış teması: `web/nexus/gradian-winter-2027.html`.
- Mono siyah-beyaz tema: `web/nexus/gradian-mono-2027.html`.
- Önceki Gradian tasarım dosyaları ayrıca depoda tutulur.

## Render yayını

- Yeni statik servis adı: **nexus-egebayar**.
- Render tarafından verilen gerçek erişim adresi: **https://nexus-egebayar-qk2o.onrender.com/**.
- Talep edilen `https://nexus-egebayar.onrender.com/` tam adını Render yeni servise atamadı; alt alan adı için otomatik ek kullanıldı.
- Mevcut `nexus-2027-winter.onrender.com` statik servisi de aynı `nexus-web` dalındaki yeni ana sayfayı yayınlar.
- Dinamik `nexus-2027-gradian.onrender.com` servisi `/healthz` ile 17 kart/dosya kontrolü yapar; Render depolama ve inşa süreçleri bu servisten bağımsızdır.

## Test kapsamı ve bilinen sınırlar

- GitHub kaynak dosyalarının varlığı ve JavaScript sözdizimi doğrulandı.
- Render statik servisinin `live` dağıtım durumu doğrulandı.
- Bağımsız tarayıcı üzerinden görsel ve tüm uygulama etkileşimlerinin uçtan uca çalıştığı ayrıca doğrulanmalıdır.
- Connect, tarayıcı güvenlik izinlerine ve (fare kontrolünde) onaylı Windows yardımcı programa bağlıdır.
- Astra AI, ETUBE, GİRDAP gibi bazı bağlantılar başka alan adlarındaki bağımsız çalışmalardır; kaynak ZIP onların veri tabanlarını içermez.
