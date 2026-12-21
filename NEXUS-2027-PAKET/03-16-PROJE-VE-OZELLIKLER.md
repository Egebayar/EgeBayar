# 03 · NEXUS 2027'deki 16 proje ve 6 uygulamanın detayları

## Altı büyük Gradian uygulaması

### 1. NEXUS OS

**Kaynak:** `web/nexus/gradian-os.js`  
**Açılış:** `web/nexus/nexus-os.html` → `2027-app.html?app=os`

- Masaüstü, uygulama simgeleri, açılır Başlat menüsü ve alt görev çubuğu.
- Çoklu pencere açma/kapama/küçültme/büyütme ve ekranda sürükleyerek yer değiştirme.
- **Notlar:** Yazılan metnin tarayıcı depolamasına otomatik kaydı ve TXT dışa aktarma.
- **Dosyalar:** IndexedDB ile tarayıcı içinde kişisel dosya saklama, indirme ve silme; uygulama kodunda dosya başına sınır vardır.
- **Hesap makinesi:** Dört işlem, parantez ve ondalıklı sayı.
- **Terminal:** Yalnızca yerel *simülasyon komutları* (`help`, `date`, `whoami`, `ls`, `echo`, `open`, `theme`); gerçek Windows komutlarını çalıştırmaz.
- **Ayarlar:** Renkli masaüstü duvar kağıtları; **Hızlı bağlantılar:** Diğer NEXUS uygulamalarına geçiş.

**Sınır:** Tarayıcı içinde çalışan bir işletim sistemi simülasyonudur; bilgisayarın gerçek dosya sistemini/Windows uygulamalarını yönetmez.

### 2. NEXUS Earth

**Kaynak:** `web/nexus/gradian-earth.js`  
**Açılış:** `nexus-earth.html` → `2027-app.html?app=earth`

- Leaflet tabanlı etkileşimli harita, sürükleme ve yakınlaştırma/uzaklaştırma.
- **Uydu katmanı (Esri)**, **sokak haritası (OpenStreetMap)**, **gece haritası (CARTO)**, **topografik katman (OpenTopoMap)**.
- Nominatim tabanlı şehir/adres araması, koordinat girerek konuma gitme.
- Tarayıcının izniyle **konumum**, harita merkez koordinatını kopyalama.
- **Kayıtlı konumlar**, arama geçmişi ve kuş uçuşu **mesafe ölçümü**.
- Tam ekran harita görünümü.

**Sınır:** Google Earth'ün birebir 3D motoru değildir; gerçek harita ve uydu karo katmanlarını kullanan 2D web haritasıdır. İnternet ve sağlayıcı erişimi gerekir.

### 3. NEXUS Studio

**Kaynak:** `web/nexus/gradian-studio.js`  
**Açılış:** `nexus-studio.html` → `2027-app.html?app=studio`

- Kullanıcının fotoğraf, video ve ses dosyalarını tarayıcıya alır.
- Medya kütüphanesi, klip ekleme, sıralama, seçme, çoğaltma ve silme.
- **Zaman çizelgesi**, oynatma başı (playhead), klibi belirli noktadan **bölme**, başlangıç ve süre ayarlama.
- **Metin katmanları:** başlık, yazı rengi, boyutu, dikey konumu, başlangıç ve bitiş zamanı.
- **Görüntü efektleri:** parlaklık, kontrast, doygunluk, renk tonu, bulanıklık, döndürme, ölçek, ses seviyesi, geçiş etkisi.
- **En-boy oranı:** 16:9, 9:16, 1:1, 4:3.
- Tuval görüntüsünü PNG olarak dışa aktarma; `MediaRecorder` + `captureStream` ile tarayıcı uyumuna göre **WebM video çıktısı**.
- Örnek sahne, geri alma geçmişi, oynat/duraklat ve zaman çubuğu.

**Sınır:** CapCut, Premiere veya profesyonel NLE araçlarının tüm işlevlerini içermez. Ses dahil etme, codec seçimi, önizleme senkronu ve çıktı kalitesi tarayıcı desteğine göre değişebilir. Projelerin medya dosyaları ZIP'e otomatik eklenmez.

### 4. E-Music

**Kaynak:** `web/nexus/gradian-music.js`  
**Açılış:** `e-music.html` → `2027-app.html?app=music`

- iTunes Search API üzerinden parça/sanatçı/album araması.
- Çevrimiçi **kısa önizleme** parçalarını oynatma, oynat/duraklat, önceki/sonraki, ses ve zaman çubuğu.
- Müzik türü hızlı aramaları, kapak resimleri, favori parçalar.
- Yeni çalma listesi oluşturma, listeye parça ekleme/silme.
- Oynatma kuyruğu, karıştırma, tekrarlama.
- Bilgisayarından seçtiğin **yerel ses dosyalarını** açma ve tam uzunlukta oynatma.
- ETUBE'nin ayrı dış platformuna geçiş bağlantısı.

**Sınır:** Çevrimiçi katalog şarkılarının tam hâlini indirip saklamaz. Arama sonuçları iTunes'un sağladığı izinli kısa önizleme URL'leriyle sınırlıdır. Korunan müzikleri izinsiz indirme özelliği yoktur.

### 5. NEXUS Code

**Kaynak:** `web/nexus/gradian-code.js`  
**Açılış:** `nexus-code.html` → `2027-app.html?app=code`

- **HTML / CSS / JavaScript** başlangıç projesi.
- Dosya oluşturma, dosya seçme, yeniden adlandırma yerine silip yeni oluşturma, metin dosyası içe aktarma.
- Açık dosya sekmeleri; kod editörü; Ace Editor CDN erişimi varsa sözdizimi renklendirme ve gelişmiş düzenleme.
- **Çalıştır / canlı önizleme**, bölünmüş görünüm, sadece kod veya sadece önizleme.
- `iframe` sandbox içinde kod çalıştırma, `postMessage` ile konsol kayıtlarını gösterme.
- Proje içeriğini tarayıcı yerel depolamasına kaydetme, **tek HTML** veya JSZip erişimi varsa **ZIP** olarak dışa aktarma.
- Ctrl+S kaydet, Ctrl+Enter çalıştır, Ctrl+P dosya seç.

**Sınır:** Yerel VS Code programı değildir; eklentiler/gerçek Git terminali ve sistem kabuğu yoktur. Önizlemede kullanıcı kodu çalıştırılır; güvenilmeyen dosyaları dikkatle aç.

### 6. NEXUS Connect

**Kaynak:** `web/nexus/gradian-connect.js`  
**Açılış:** `nexus-connect.html` → `2027-app.html?app=connect`

- PeerJS ve WebRTC ile **tarayıcılar arasında eşleşme**.
- Cihaz kimliği (9 haneli), oturum parolası (6 haneli), QR daveti.
- Gelen bağlantı isteğine **kullanıcı onayı/red**.
- Ekran paylaşımı için tarayıcının `getDisplayMedia` izni.
- Anlık yazılı sohbet; kullanıcı izniyle dosya gönderme/alma.
- Bağlantıyı kesme, yeni parola oluşturma, ekran paylaşımını durdurma.
- **İsteğe bağlı Windows fare yardımcısı:** Bilgisayarda yerel PowerShell yardımcı süreci başlatılır; telefon fare kontrolü isteği gönderir; bilgisayar kullanıcısı ayrıca izin verir. Dokunmatik alan, sol/sağ tık, çift tık ve kaydırma komutları bulunur.

**Güvenlik ve sınırlar:**

- Windows fare modülü **yerel bilgisayarda kullanıcı tarafından başlatılan** `127.0.0.1:8765` WebSocket yardımcısına bağlıdır.
- Bu modül gerçek TeamViewer/AnyDesk ürünleri gibi tam uzaktan yönetim hizmeti değildir; yalnızca izinli fare etkileşimi hedeflenmiştir.
- Uygulama uzaktan klavye, Windows UAC veya sistem yetkilerini aşma özelliği sunmaz.
- WebRTC, tarayıcı izinleri, ağ ve Windows ortamları değişebildiği için her kurulumda test gerekir.

## Diğer 10 proje kartı

Bu kartlar `gradian-2027.html` ve `gradian-mono-2027.html` içinde yer alır. Kaynak kodu bu GitHub deposunda olmayan harici sistemler **bağlantı olarak** gösterilir.

| Kart | Tanım | Kaynak/bağlantı |
|---|---|---|
| **ETUBE** | Video arama/oynatma projesi | https://ornate-liger-36d47e.netlify.app |
| **VORTEX** | Grup ve özel mesaj projesi | https://girdap.onrender.com |
| **GİRDAP** | Yeni sohbet uygulaması | https://girdaponrender-v3.onrender.com |
| **EBANK** | Kart cüzdanı demo | Klasik `index.html?classic=1&launch=3` |
| **Astra AI** | Yapay zekâ arayüzü | `web/astra-ai/index.html`, `web/nexus/astra-ai/index.html` |
| **Menüler** | Burger Mühendisi / Ararat Terrace | https://burgermuhendisi.netlify.app ve https://ararattrracerestaurant.netlify.app |
| **Robotikşeyler** | STEM ve eğitici setler | https://www.robotikseyler.com |
| **GİRDAP Discord** | Kanallar ve sunucu demo | Klasik `index.html?classic=1&launch=7` |
| **İnsan Bataryası** | Enerji asistanı demo | Klasik `index.html?classic=1&launch=8` |
| **Instagram** | @egebayarss | https://www.instagram.com/egebayarss/ |

### Hangi projelerin kodu ZIP'te gerçekten var?

1. **Tam NEXUS ana sayfaları, 6 Gradian uygulama kodu, ortak uygulama kabuğu, klasik NEXUS, eski prototipler, iki Astra AI HTML kopyası ve Windows fare yardımcısı** depoda olduğundan kaynak ZIP'tedir.
2. **ETUBE, VORTEX, GİRDAP, Burger Mühendisi, Ararat Terrace, Robotikşeyler, Instagram gibi ayrı sistemlerin** güncel web sitelerinin bütün kaynakları ve veri tabanları bu NEXUS deposunda olmayabilir. ZIP'te bu projelerin **kart bağlantıları ve burada mevcut olan kodları** bulunur; dış projelerin sahiplik/depo içeriği otomatik kopyalanmaz.

## Uygulamaları test etme kontrol listesi

- [ ] Altı kartın her biri açılıyor mu?
- [ ] OS notları sayfa yenilemesinden sonra duruyor mu?
- [ ] Earth katmanları/arama/mesafe çalışıyor mu?
- [ ] Studio yüklenen kısa videoyu oynatıp PNG/WebM çıkarıyor mu?
- [ ] E-Music kısa önizleme ve yerel müzik oynatıyor mu?
- [ ] Code editöründe HTML/CSS/JS önizlemesi ve konsol çalışıyor mu?
- [ ] Connect iki ayrı tarayıcı/cihazda eşleşebiliyor mu?
- [ ] Connect ekran paylaşımı, sohbet ve dosya aktarımı onaylarla çalışıyor mu?
- [ ] Windows yardımcısı yalnızca açık izinle fareyi hareket ettiriyor mu, reddedildiğinde duruyor mu?
- [ ] Winter kart araması, kategoriler, favoriler ve mobil kaydırma çalışıyor mu?
- [ ] Mono tema önizleme olarak açılıyor ve Winter varsayılan kalıyor mu?

Bu maddeler kullanıcı tarafından yapılması gereken uçtan uca testlerdir; arşive eklenmiş bir otomatik test sonucu olarak yorumlanmamalıdır.
