# 01 · Kurulum, çalıştırma ve yayın

## A. Projenin dosya yapısı

ZIP'i açınca şu klasörler korunmalıdır:

```text
EgeBayar-nexus-web/
├── app/
│   └── main.py
├── requirements.txt
├── web/
│   ├── astra-ai/index.html
│   └── nexus/
│       ├── gradian-2027.html          <-- varsayılan karlı ana sayfa
│       ├── gradian-mono-2027.html     <-- siyah-beyaz önizleme
│       ├── index.html                 <-- klasik NEXUS + yönetim paneli
│       ├── 2027-app.html              <-- 6 uygulamanın HTML kabuğu
│       ├── gradian-apps.js            <-- uygulama yönlendirici
│       ├── gradian-app-theme.css      <-- uygulama arayüzleri
│       └── diğer JavaScript ve HTML dosyaları
├── tools/
│   └── Baslat-NEXUS-Lokal.ps1
└── NEXUS-2027-PAKET/
    └── ...
```

Klasörleri birbirinden ayırmak, bağlantıların çalışmasını engeller.

## B. Windows'ta bir dakikada yerel açma

Python 3 kuruluysa (önerilen 3.11 veya üzeri), ZIP'i açtığın ana klasörde:

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

Ardından:

```text
http://127.0.0.1:8000/nexus/gradian-2027.html
```

Python komutu tanınmıyorsa Windows'ta `py -3 -m http.server 8000 --bind 127.0.0.1 --directory web` komutunu dene.

Arşivle verilen PowerShell başlatıcıyı da kullanabilirsin:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\Baslat-NEXUS-Lokal.ps1
```

**Sunucuyu durdurmak:** açık PowerShell/terminal penceresinde `Ctrl+C`.

**Önemli:** Bu sadece HTTP dosya sunucusudur; klasik yönetim panelindeki istemci taraflı fonksiyonları açabilir ancak Render üzerinde yayın veya sunucu taraflı güvenlik sağlamaz.

## C. FastAPI ile çalıştırma

Arşivin ana klasöründe:

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Tarayıcı:

```text
http://127.0.0.1:8000/
```

Bu yol `/nexus/gradian-2027.html` sayfasına yönlenir.

Sağlık kontrolü:

```text
http://127.0.0.1:8000/healthz
```

Sağlıklı durumda `status: ok`, `cards: 16`, `app_files: 6` değerleri döner. Bu kontrol dosyaların mevcut olduğunu doğrular; uygulamaların tüm kullanıcı etkileşimlerini ve internet API'lerini test etmez.

Kök `requirements.txt`, eski çalışmalar için ek paketler içerir (örneğin `motor`, `qrcode`, `pytest`). Statik sürüm için bunlara gerek yoktur.

## D. Render — statik web sitesi olarak yayınlamak

Yeni bir Render **Static Site** oluştururken:

| Ayar | Değer |
|---|---|
| Kaynak depo | `Egebayar/EgeBayar` |
| Dal | `nexus-web` |
| Root Directory | `web/nexus` |
| Build Command | `echo NEXUS-build-ready` |
| Publish Directory | `.` |
| Özel açılış dosyası | `gradian-2027.html` |
| Otomatik yayın | İsteğe bağlı; değişikliklerde yeniden yayınla |

`index.html` dosyası klasörde klasik NEXUS'u barındırır ve normal durumda Gradian'a yönlendirme amaçlıdır. Eskisine gitmek için `?classic=1` kullanılır.

Bu yöntem ana sayfa ve altı uygulamanın çoğu için yeterlidir. **Server-side API veya gizli anahtar yönetimi sunmaz.**

## E. Render — Python Web Service olarak yayınlamak

| Ayar | Değer |
|---|---|
| Runtime | Python |
| Branch | `nexus-web` |
| Root Directory | Depo kökü (boş bırak) |
| Build | `pip install -r requirements.txt` |
| Start | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Health Check Path | `/healthz` |
| PYTHON_VERSION | 3.11.x (kullanılan sürüme göre) |

Mevcut arşiv tarihi itibarıyla uygulamanın `app/main.py` dosyası FastAPI üzerinde statik dosya sunar, `/healthz` ile dosya bütünlüğünü kontrol eder.

## F. Uygulama URL'leri

Yerel statik HTTP için taban adres: `http://127.0.0.1:8000/nexus/`.

| Sayfa | Yol |
|---|---|
| Winter ana sayfa | `gradian-2027.html` |
| Mono önizleme | `gradian-mono-2027.html` |
| Klasik yönetim | `legacy-3.3.html?classic=1` |
| OS | `nexus-os.html` |
| Earth | `nexus-earth.html` |
| Studio | `nexus-studio.html` |
| E-Music | `e-music.html` |
| Code | `nexus-code.html` |
| Connect | `nexus-connect.html` |
| Ortak uygulama sayfası | `2027-app.html?app=os` ve `app=earth|studio|music|code|connect` |

## G. Çevrimdışı / online farkı

| Özellik | İnternetsiz yerel sunucuda? |
|---|---|
| Winter / Mono tasarımı ve kartlar | Evet; HTML içine gömülüdür |
| Altı uygulamanın temel HTML/CSS kabuğu | Evet |
| OS notları, hesap makinesi | Evet |
| Code temel metin editörü | Evet |
| Code Ace gelişmiş editör ve JSZip | **CDN için internet gerekli** |
| Earth harita ve adres arama | **İnternet gerekli** |
| E-Music çevrimiçi şarkı araması | **İnternet gerekli**; kendi ses dosyan yerel çalışabilir |
| Connect P2P | **Sinyalleşme ve uzak bağlantı için internet gerekli** |
| Connect Windows fare yardımcısı | Windows'ta ayrı kullanıcı onayı ve yerel süreç gerekir |

**Yerel dosya verileri:** LocalStorage/IndexedDB alanları tarayıcının ve sayfanın açıldığı alan adının/port'unun içinde tutulur. Başka bir bilgisayara ZIP taşındığında kişisel kayıtlar otomatik taşınmaz.

## H. Sık karşılaşılan sorunlar

**“OnRender açılmıyor”**: Servisin uyku durumunu, son deploy'un `LIVE` olup olmadığını, alan adını, ağ erişimini ve tarayıcı hatalarını kontrol et. Bu ZIP'i yerelde kullanmak Render erişiminden bağımsızdır.

**“Harita boş”**: Leaflet CDN, OpenStreetMap / Esri katmanları veya ağ izinleri engellenmiş olabilir.

**“Uygulama Not Found”**: `2027-app.html`, altı `gradian-*.js` dosyası ve altı başlatıcı HTML aynı `web/nexus` klasöründe kalmalıdır.

**“PowerShell çalışmıyor”**: Windows ilke kısıtlamaları olabilir. Sistem politikalarını aşmaya çalışmak yerine Python HTTP komutunu kullan. Kurum bilgisayarında yönetici izni gerektirebilir.

**“Ses/videonun çıktısı farklı”**: Studio WebM tarayıcı desteğine göre değişir. E-Music katalogdaki kayıtlar kısa müzik önizlemeleridir, tam lisanslı indirme hizmeti değildir.
