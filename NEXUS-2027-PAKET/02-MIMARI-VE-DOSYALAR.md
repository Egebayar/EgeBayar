# 02 · Mimari, dosyalar, teknoloji ve çalışma akışı

## Genel mimari

```text
                             ┌─────────────────────────────┐
 Kullanıcı / Tarayıcı ──────> │ NEXUS 2027 Ana Sayfa        │
                             │ gradian-2027.html           │
                             │ 16 proje / arama / favoriler│
                             └──────────┬──────────────────┘
                                        │
                 ┌──────────────────────┴────────────────────────┐
                 │                                               │
           Tema galerisi                                  Uygulama kartları
                 │                                               │
    ┌────────────┴────────────┐                     ┌────────────┴────────────┐
    │ Mono önizleme           │                     │ Altı giriş HTML'i      │
    │ gradian-mono-2027.html  │                     │ nexus-os.html vb.      │
    └─────────────────────────┘                     └────────────┬────────────┘
                                                                │ yönlendirme
                                                  ┌─────────────▼────────────┐
                                                  │ 2027-app.html            │
                                                  │ ?app=os|earth|studio|... │
                                                  │ gradian-app-theme.css    │
                                                  │ gradian-apps.js          │
                                                  └─────────────┬────────────┘
                                                                │
                              ┌─────────────────────────────────┼───────────────────────────┐
                              ▼                                 ▼                           ▼
                          6 modül JS                    Harici CDN / API               Cihaz veri alanı
                          OS / Earth / Studio           Leaflet, iTunes, ...           localStorage,
                          Music / Code / Connect         (İnternet gerekli)             IndexedDB
                              │
                              └─ Connect: PeerJS/WebRTC, Windows'ta isteğe bağlı
                                           NEXUS-Fare-Yardimcisi.ps1
```

## Dosyaların görevleri

### Ana sayfalar

- `web/nexus/gradian-2027.html`: **aktif** Gradian Winter 27.4. CSS ve JavaScript büyük oranda doğrudan HTML içindedir. Kar yağışı, bordo-kahverengi tema, büyük 2027, Ege Bayar filigranı, 16 orta büyüklükte renkli kart, animasyonlar, favoriler, filtreler ve arama.
- `web/nexus/gradian-mono-2027.html`: siyah-beyaz alternatif profil. Gri tonlu kartlar, ışık halkası, fare izleme, özel geçişler. Yönetim panelinde önizleme kartı bulunur. **Varsayılan ana sayfa değil.**
- `web/nexus/index.html`: önceki **NEXUS 3.3 / Aurora** tasarımının kapsamlı tek HTML sürümü (HTML, stiller, eski yönetim işlevleri, demo kartları ve kaynak/ayar mantığı iç içe). `?classic=1` parametresiyle açılır. Önceki tasarım için özellikle korunmuştur.
- `web/nexus/gradian-2027-theme.css` / `gradian-2027-theme.js`: geliştirme sürecindeki başka bir Gradian arayüz iterasyonu. Mevcut Winter HTML bağımsız olduğundan bu ikisi Winter'ın zorunlu çalışma bağımlılığı değildir.

### Altı uygulamanın ortak iskeleti

- `web/nexus/2027-app.html`: üst menü, genel CSS, sayfa bölümleri, mobil yerleşim, 2027 açık/koyu tema düğmesi.
- `web/nexus/gradian-app-theme.css`: altı uygulamaya ortak Gradian tema sistemi, özel ekran yerleşimleri, duyarlı (responsive) CSS.
- `web/nexus/gradian-apps.js`: URL'nin `app` parametresini okur, altı modülden uygun olanı yükler, HTML kaçış/mesaj/yerel depolama/indirme gibi yardımcı fonksiyonları `window.NX27` nesnesine koyar.
- `web/nexus/nexus-os.html`, `nexus-earth.html`, `nexus-studio.html`, `e-music.html`, `nexus-code.html`, `nexus-connect.html`: bağımsız giriş noktaları, `2027-app.html?app=...` yönlendirmesi yapar.
- `web/nexus/gradian-os.js`, `gradian-earth.js`, `gradian-studio.js`, `gradian-music.js`, `gradian-code.js`, `gradian-connect.js`: işlevleri ve olay yönetimini uygular.

### Klasik/köprü sürümleri

- `web/nexus/apps.html`: eski uygulama yönlendirmesini yeni 2027 ortak kabuğuna bağlayan küçük HTML.
- `web/nexus/apps.js`: daha önce geliştirilmiş altı uygulama prototiplerinin ayrı JavaScript sürümü. Arşivde tarihçe amacıyla tutulur.
- `web/nexus/astra-ai/index.html` ve `web/astra-ai/index.html`: Astra AI'ın projede bulunan HTML sürümleri.

### Sunucu ve Windows

- `app/main.py`: FastAPI uygulaması. Ana yol (`/`) Gradian Winter'a yönlenir. `/healthz` kaynak dosyalarının varlığını ve 6+10 kart sayısını kontrol eder. `web/` dizinini statik dosya olarak sunar.
- `requirements.txt`: FastAPI, Uvicorn vb. Python bağımlılıkları.
- `web/nexus/NEXUS-Fare-Yardimcisi.ps1`: Windows üzerinde yerel `127.0.0.1:8765` dinleyici açar; yerel PIN ve izin üzerinden sınırlı fare mesajlarını işler. Web sürümüyle uyum ve Windows ayarlarına göre test edilmelidir.
- `tools/Baslat-NEXUS-Lokal.ps1`: arşiv içeriğini yerel Python HTTP sunucusuyla açma kolaylığı.

## İşlev bazlı veri akışı

**Kart arama ve filtreler:** Aktif Winter ana sayfada DOM üzerindeki 16 `.card` elemanı `data-kind`, `data-cat`, `data-name`, `data-id` alanlarına göre taranır. `Tümü`, `Favoriler`, `Uygulamalar`, `Web`, `HTML` filtreleri bulunur. Favoriler tarayıcı `localStorage` içinde `nx27-favorites` anahtarında tutulur.

**Tema seçimi:** Winter ve Mono ayrı HTML sayfalarıdır. Yönetim paneli altında "Eski Sürümler" / tema galerisi kullanıcıya bu iki görünümün bağlantısını sunar. Mono'yu önizlemek varsayılanı değiştirmez.

**Uygulama açma:** Örneğin `nexus-earth.html` → `2027-app.html?app=earth` → `gradian-apps.js` → `gradian-earth.js` sırası izlenir.

**OS verisi:** Notlar ve tema bilgileri `localStorage` içinde, dosyalar `IndexedDB` içinde tutulabilir. Kullanıcıya ait bu veriler sunucu kaynak ZIP'inde yoktur.

**Earth verisi:** Harita katmanları ve adres sorguları üçüncü taraf sunuculardan gelir. Kayıtlı konumlar tarayıcıda saklanır.

**Studio verisi:** Kullanıcının yüklediği medya `URL.createObjectURL` ile tarayıcı oturumunda tutulur. Tuval (Canvas) / WebM kaydı kullanılır; medya dosyaları otomatik sunucuya yüklenmez.

**Music verisi:** iTunes Search API şarkı arama önizlemeleri sunar. Ses oynatma `Audio` nesnesiyle yapılır. Çalma listeleri/favoriler `localStorage` içinde; kullanıcının kendi ses dosyaları geçici tarayıcı oturumunda tutulur.

**Code verisi:** Çoklu dosya düzenleme, canlı `iframe sandbox` önizleme ve konsol mesajları `postMessage` ile çalışır. Dosya metinleri tarayıcıda kalır. ZIP üretimi için dışarıdan JSZip çağrılır.

**Connect verisi:** PeerJS sinyalleşmesi, WebRTC ekran akışı, dosya parçaları ve sohbet mesajları. Kullanıcı ve karşı tarafın bağlantı/parola/onay kontrolü vardır; Windows fare özelliği ek yerel yardımcı gerektirir.

## Harici API / kütüphane listesi

| Bağımlılık | Kullanım | ZIP'e kütüphane ikilisi dahil mi? |
|---|---|---|
| Leaflet 1.9.4 (unpkg) | Earth haritası | Hayır, çevrimiçi yüklenir |
| OpenStreetMap tile | Harita | Hayır |
| Esri World Imagery | Uydu görünümü | Hayır |
| CARTO / OpenTopoMap | Harita temaları | Hayır |
| Nominatim | Adres/şehir araması | Hayır |
| iTunes Search API | E-Music katalog önizlemeleri | Hayır |
| PeerJS 1.5.4 (cdnjs) | Connect eşleşmesi | Hayır |
| QRCode.js 1.0.0 (cdnjs) | Connect QR kodu | Hayır |
| Ace Editor 1.36 (cdnjs) | NEXUS Code gelişmiş editör | Hayır |
| JSZip 3.10.1 (cdnjs) | NEXUS Code proje ZIP'i | Hayır |
| Web APIs | Canvas, IndexedDB, WebRTC, getDisplayMedia, MediaRecorder, Audio | Tarayıcı tarafından sağlanır |

Bu bileşenlerin lisansları ve kullanım şartları kendi sağlayıcılarına aittir.

## Paketleme ilkeleri

- **Üçüncü taraf sitelerin kodları:** ETUBE, VORTEX, GİRDAP, Menüler ve Robotikşeyler kartları dış URL'ler olabilir; bu depo her projenin kendi kaynak deposunu içerdiğini iddia etmez.
- **Hassas bilgi:** Şifre, API anahtarı, GitHub erişim tokenı ve gerçek kullanıcı bilgileri bu belgelere yazılmamalıdır.
- **Tarayıcı testleri:** Kaynak dosyası kontrolü, tüm gerçek tarayıcı etkileşimlerini doğrulamaya eşdeğer değildir.
- **Sürüm yönetimi:** Kod tabanı `nexus-web` dalında; ZIP indirdiğin andaki dosyaları içerir. Arşivdeki `DOSYA-ENVANTERI.json` bir referans anlık görüntüdür.
