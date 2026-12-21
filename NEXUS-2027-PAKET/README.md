# NEXUS 2027 · GRADIAN — TAM PROJE ARŞİVİ

**Proje sahibi:** Ege Bayar  
**Arşiv tarihi:** 21 Aralık 2026  
**Ürün ailesi:** NEXUS (ilk 3.3 düzeni, Aurora, Gradian Winter 27.4 ve Gradian Mono 2027)  
**Kaynak depo:** `Egebayar/EgeBayar`  
**Kaynak dal:** `nexus-web`  

Bu klasör, NEXUS sitesinin **HTML, CSS, JavaScript, Python, PowerShell kaynaklarının**, kullanım ve geliştirme notlarının ve yayın yapılandırmasının açıklama dosyalarını içerir. Kaynak kodun kendisi bu ZIP'te `web/nexus/`, `web/astra-ai/`, `app/` ve kök dizinlerde bulunur.

## Arşivde ne var?

| Alan | Ana kaynak dosyaları | Durum |
|---|---|---|
| **NEXUS 2027 Gradian Winter** | `web/nexus/gradian-2027.html` | Varsayılan görünüm; kahverengi, 2027 yazısı, kar, Ege Bayar filigranı |
| **Gradian Mono 2027** | `web/nexus/gradian-mono-2027.html` | Yönetim panelinden açılabilen siyah-beyaz önizleme; varsayılan değil |
| **Klasik NEXUS ve yönetim paneli** | `web/nexus/index.html` | Eski profiller, yönetim, projeler ve gömülü demolar |
| **6 büyük uygulamanın ortak çerçevesi** | `web/nexus/2027-app.html`, `gradian-apps.js`, `gradian-app-theme.css` | Uygulama seçimi, üst bar, stiller |
| **6 uygulamanın işlevsel kodu** | `gradian-os.js`, `gradian-earth.js`, `gradian-studio.js`, `gradian-music.js`, `gradian-code.js`, `gradian-connect.js` | Her biri ayrı uygulama modülü |
| **6 uygulama açılış bağlantısı** | `nexus-os.html`, `nexus-earth.html`, `nexus-studio.html`, `e-music.html`, `nexus-code.html`, `nexus-connect.html` | Kullanıcıyı ilgili modüle yönlendirir |
| **Eski uygulama alternatifi** | `apps.html`, `apps.js` | Önceki uygulama çalışmalarını da korur |
| **Astra AI sayfası** | `web/astra-ai/index.html`, `web/nexus/astra-ai/index.html` | Projede bulunan tarayıcı arayüzü |
| **Windows fare yardımcısı** | `web/nexus/NEXUS-Fare-Yardimcisi.ps1` | İsteğe bağlı, yerel onaylı Windows fare aracı |
| **Python sunucusu** | `app/main.py`, `requirements.txt` | FastAPI, statik dosya yayını, sağlık kontrolü |
| **Ek Gradian prototipleri** | `gradian-2027-theme.css`, `gradian-2027-theme.js` | Önceki tasarım iterasyonlarının kodları |
| **Bu belgeler** | `NEXUS-2027-PAKET/*.md`, `*.json` | Kurulum, mimari, detaylı özellik, güvenlik, envanter |

## Yalnızca birkaç adımda aç

1. ZIP'i bilgisayarında klasöre çıkar.
2. **En pratik yöntem (Windows):** PowerShell'i arşivin kökünde aç, `powershell -ExecutionPolicy Bypass -File .\tools\Baslat-NEXUS-Lokal.ps1` komutunu çalıştır. Çalıştırma ilkesi değiştirilmez; yalnızca o süreç için baypas edilir.
3. Alternatif: Arşiv kökünde `python -m http.server 8000 --directory web` çalıştır.
4. Tarayıcı: **http://127.0.0.1:8000/nexus/gradian-2027.html**
5. Klasik yönetim: **http://127.0.0.1:8000/nexus/index.html?classic=1**.
6. Siyah-beyaz tema önizlemesi: **http://127.0.0.1:8000/nexus/gradian-mono-2027.html**.

HTML'yi dosya sisteminden `file://` ile açmak bazı uygulamaları bozabilir; yerel HTTP sunucusu önerilir. Çevrimiçi harita, müzik araması, dış CDN'ler ve iki cihaz arası eşleşme internet bağlantısı gerektirebilir.

## İnternet üzerindeki adresler (arşiv tarihindeki yapı)

- **Yayın 1 — statik:** https://nexus-2027-winter.onrender.com/gradian-2027.html
- **Yayın 2 — Python/FastAPI:** https://nexus-2027-gradian.onrender.com/nexus/gradian-2027.html
- **2027 Mono önizlemesi:** https://nexus-2027-winter.onrender.com/gradian-mono-2027.html
- **Klasik yönetim:** https://nexus-2027-winter.onrender.com/index.html?classic=1
- **Kaynak dalı:** https://github.com/Egebayar/EgeBayar/tree/nexus-web

Adresler geçmiş yapılandırmayı anlatır; ileride hizmet adı, özel alan adı veya erişim durumu değişebilir.

## Belgeler

- **`01-KURULUM-VE-YAYIN.md`** — Windows, Python, FastAPI, Render, çevrimdışı çalışma
- **`02-MIMARI-VE-DOSYALAR.md`** — Proje mimarisi, dosya/rota/bağımlılık haritası
- **`03-16-PROJE-VE-OZELLIKLER.md`** — Altı uygulama + on eski proje, işlev ve sınırlar
- **`04-TEMA-VE-YONETIM.md`** — Gradian Winter, Mono, klasik 3.3, panel ve animasyonlar
- **`05-GUVENLIK-VERI-VE-SINIRLAR.md`** — WebRTC, fare yardımcısı, istemci depolama, üçüncü taraflar
- **`DOSYA-ENVANTERI.json`** — GitHub kaynak ağacındaki dosya adları, boyutları ve blob SHA'ları

## Yedekleme hakkında önemli bilgi

Bu ZIP **GitHub'daki kaynak kodu** içerir. Ancak **Render hesap ayarları, alan adları, canlı veri tabanları, yerel tarayıcının LocalStorage / IndexedDB verileri, bilgisayarındaki resimler/müzikler, sohbet geçmişleri, kullanıcıların tokenları/şifreleri ve üçüncü taraf projelerin kaynak depoları** yalnızca bu GitHub deposunun içeriğinde varsa arşivlenebilir. Mevcut depoda olmayan bu veriler otomatik olarak ZIP'e eklenmez.

**Önemli güvenlik uyarısı:** Klasik panelin istemci tarafındaki giriş kodu gerçek sunucu erişim kontrolü değildir. Yayınlanmış HTML kaynaklarındaki sabit kodlar gizli kabul edilmemelidir. Gerçek kimlik doğrulama ve güvenli anahtar saklama için sunucu taraflı sistem gereklidir.

Bu arşiv, bağımsız bir "tam ürün" lisansı veya üçüncü taraf servislerin/kütüphanelerin mülkiyeti anlamına gelmez. Dış bağımlılıklar ve onların lisans koşulları geçerlidir.
