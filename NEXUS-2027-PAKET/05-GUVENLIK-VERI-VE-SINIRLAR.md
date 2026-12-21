# 05 · Güvenlik, veri saklama, gizlilik ve doğrulanmış sınırlar

Bu belge yazılımın **kaynak koduna göre teknik değerlendirmesidir**. Bağımsız profesyonel güvenlik denetimi (pentest), üçüncü taraf API erişimi veya bütün tarayıcılarda uçtan uca test yerine geçmez.

## 1. Klasik yönetim paneli

Klasik NEXUS `web/nexus/index.html` sayfası tarayıcı tarafından yüklenen bir **istemci tarafı** uygulamasıdır.

- Sayfaya gömülü giriş kimlikleri/kodları gerçek sunucu erişim kontrolü değildir.
- İstemci depolamasında tutulan yapılandırma ve içerikler kullanıcı tarafından görülebilir.
- Gizli parolaları/API anahtarlarını herkese açık bir GitHub deposuna veya statik HTML dosyasına yazma.
- Yönetim paneli GitHub'a yayınlama özelliğinde kullanılan token varsa, **yalnızca güvenli kullanıcı oturumunda, geçici olarak** girilmeli; hiçbir zaman sohbet, görsel, belge, GitHub commit'i veya ekran görüntüsüne eklenmemelidir.
- Gerçek üretim yönetim sistemi için kullanıcı oturumu, rol ve izin kontrolleri, sunucu tarafı doğrulama, olay kaydı ve token kasası gerekir.

## 2. Kullanıcıya ait veriler ZIP'e girmez

Kaynak ZIP'i şu alanları otomatik içermez:

- Browser `localStorage`: favoriler, NEXUS OS notları, Code proje metinleri, E-Music listeleri/favoriler ve diğer kullanıcı ayarları.
- Browser `IndexedDB`: NEXUS OS'un tarayıcı içinde sakladığı dosyalar.
- Kullanıcının bilgisayarından Studio'ya yüklediği medya dosyaları ve E-Music'e açtığı sesler.
- Canlı MongoDB/Render/PostgreSQL veri tabanı içerikleri, hizmet environment variable'ları ve erişim anahtarları.
- Uzak sohbet oturumları ve gerçek zamanlı aktarılmış dosyalar.
- Dış projelerin kendilerine ait kaynak depoları veya verileri.

Bunları ayrıca yedeklemek gerekiyorsa her uygulama için kullanıcı onaylı veri dışa aktarma aracı tasarlamak gerekir.

## 3. NEXUS Connect

**İlgili dosyalar:** `web/nexus/gradian-connect.js`, `NEXUS-Fare-Yardimcisi.ps1`.

- PeerJS, cihazlar arası eşleşme sinyalleşmesi için kullanılır.
- WebRTC ile tarayıcılar arası ekran paylaşımı/sohbet/dosya aktarımı amaçlanır.
- Ekran akışı göndermek için `getDisplayMedia` gibi tarayıcı izni gerekir.
- Bağlantıda cihaz kimliği, kısa oturum parolası ve karşı kullanıcının onayı bulunur. Bu **tek başına kurumsal uzaktan erişim güvenliği anlamına gelmez**.
- PeerJS sinyalleşmesi ve WebRTC ağ teknolojisinin kullanılabilirliği güvenlik duvarına/NAT/tarayıcıya göre değişir.
- Dosya aktarımında tarayıcı belleği ve dosya boyutu sınırları önemlidir; büyük veya bilinmeyen dosyalar dikkatle kabul edilmelidir.

### Windows fare yardımcısı

Fare kontrolü klasik ekran paylaşımından ayrı olarak eklenmiştir. Aşağıdaki koşullar beklenir:

1. Bilgisayar sahibi Windows'ta yardımcı PowerShell betiğini **bilerek** çalıştırır.
2. Betik `127.0.0.1:8765` üzerinde yalnızca yerel bağlantı alır; internete doğrudan bu portu açmaz.
3. Yerel onay kodu ile web sayfası yardımcıya eşleşir.
4. Connect oturumunda karşı telefon fare kontrolü **ayrıca ister**; bilgisayar kullanıcı onaylar.
5. Yardımcı betiği kapatılarak kontrol her an kesilebilir.

**Yapılmaması gerekenler:** Yönetici yetkilerini atlatmaya çalışmak, Windows güvenlik ilkelerini kaldırmak, bağlantıyı izinsiz başlatmak, yardımcı portunu internete yönlendirmek, bilinmeyen kişilerle onay kodu paylaşmak.

**Önemli sınırlama:** Dosyadaki kod "yerel yardımcı + WebSocket + WebRTC mesajı" yaklaşımıyla geliştirilmiştir. Bu paket **tam bir TeamViewer/AnyDesk klonu**, uzaktan Windows oturumu yönetimi, klavye enjeksiyonu veya hizmet olarak arka planda çalışma vaat etmez. Tarayıcıların özellikle HTTPS'den yerel WebSocket bağlantısı konusunda güvenlik kısıtları olabilir; her bilgisayar/telefon kombinasyonunda çalıştığı doğrulanmış değildir.

## 4. Üçüncü taraf hizmetler

| Hizmet | Neden kullanılıyor? | Dikkat |
|---|---|---|
| Esri / OpenStreetMap / CARTO / OpenTopoMap | Harita ve uydu katmanları | İnternet bağlantısı, kullanım şartları, kota |
| Nominatim | Adres araması | Kullanım politikası, hız sınırlaması |
| iTunes Search API | E-Music arama ve önizleme | Sadece sağlanan önizlemeler / telif ve lisans |
| unpkg / cdnjs | Leaflet, Ace, PeerJS, JSZip, QRCode | CDN erişimi ve tedarik zinciri güvenliği |
| Render | Site barındırma | Hesap, servis, plan, domain ve deploy durumu |
| GitHub | Kaynak depo ve isteğe bağlı yayın | Yetki ve token güvenliği |
| Dış proje alan adları | Eski proje kartları | Dış siteler ayrı sistemlerdir |

## 5. Kod editörü ve önizleme güvenliği

NEXUS Code, kullanıcının HTML/CSS/JS içeriğini `iframe sandbox` içinde önizler ve konsol mesajlarını ana sayfaya aktarır. Bu, genel olarak izolasyonu amaçlasa da güvenilmeyen kaynak kodu her zaman risk taşır. Kötü niyetli betikleri çalıştırma ve bilinmeyen ZIP dosyalarını açma konusunda dikkatli olunmalıdır.

## 6. Dosya bütünlüğü ve yedek doğrulaması

Depo dosyalarının Git blob SHA'ları `DOSYA-ENVANTERI.json` dosyasındadır. Bu değerler Git nesne kimlikleridir; tüm dosyaların kriptografik olarak ayrı imzalandığı anlamına gelmez. Güncel içeriği doğrulamak için arşiv ZIP'i açıp dosyaların varlığını kontrol et:

```text
web/nexus/gradian-2027.html
web/nexus/gradian-mono-2027.html
web/nexus/index.html
web/nexus/2027-app.html
web/nexus/gradian-apps.js
web/nexus/gradian-os.js
web/nexus/gradian-earth.js
web/nexus/gradian-studio.js
web/nexus/gradian-music.js
web/nexus/gradian-code.js
web/nexus/gradian-connect.js
web/nexus/NEXUS-Fare-Yardimcisi.ps1
app/main.py
requirements.txt
```

Python Web Service ile `GET /healthz` çağrısı `status=ok` döndürmelidir. Bu sadece kod/dosya varlığını ölçer; gerçek kullanıcı işlevi, bağlantı güvenliği, ses/video codec'i veya üçüncü taraf API sonucunu garanti etmez.

## 7. Üretime almadan önce önerilen testler

- Farklı telefonlar ve masaüstünde açılış, kaydırma ve kar animasyonu performansı.
- Klavyeyle gezinme, renk kontrastı, `prefers-reduced-motion`.
- Klasik yönetim paneli yetki ve erişim kontrolleri.
- 6 uygulamanın temel işlevleri ve hata durumları.
- LocalStorage/IndexedDB veri dışa aktarma ve depolama sınırları.
- Windows fare yardımcısı için onay/red/oturum kapatma testleri.
- Aynı anda birden fazla Connect oturumu ve uzun süreli aktarım senaryoları.
- İnternet yokken (offline) temel ekranların açıklayıcı hata göstermesi.
- CDN kütüphaneleri ve dış hizmetlerin lisans/şart/kota kontrolü.

## Son not

Bu arşivi yeni bilgisayara veya başka geliştiriciye aktarırken **kaynak kodunu iletmek**, canlı kullanıcı verisi veya gerçek kimlik bilgilerini aktarmak anlamına gelmez. Hassas veri ve üçüncü taraf lisanslarının ayrı yönetilmesi gerekir.
