# NEXUS 2027 · FINAL STABLE 27.5

**Ege Bayar · Dijital Proje Merkezi**

Bu dal (`nexus-web`), kullanıcının `nexus-2027.html` tasarımından hareketle hazırlanmış **siyah, yıldızlı, gece/gündüz aydınlatmalı ve sürüklenebilir dünya animasyonuna sahip son kararlı NEXUS** sürümüdür.

### Canlı yayın

- **Final Stable (özel yeni Render servisi):** https://nexus-egebayar-qk2o.onrender.com/
- **Diğer aktif Render statik servisi:** https://nexus-2027-winter.onrender.com/
- **Python Web Service:** https://nexus-2027-gradian.onrender.com/

İstenen `nexus-egebayar.onrender.com` adı Render hesabında doğrudan tahsis edilemediğinden yeni servis `nexus-egebayar-qk2o.onrender.com` adresini aldı. Eski adın bir başka hesapta tahsisli olması mümkündür; bu repo tek başına o alan adının yönlendirmesini değiştiremez.

### Ana sayfa

- `web/nexus/index.html` **varsayılan Final Stable**
- `web/nexus/gradian-2027.html` aynı aktif tasarım
- `web/nexus/nexus-stable-2027.html` yedek stabil kopya
- `web/nexus/nexus-stable-2027.css` ve `nexus-stable-2027.js` görünüm, filtre, favori ve yönetim menüsü
- `web/nexus/nexus-globe-2027.js` optimize edilmiş etkileşimli dünya animasyonu
- `web/nexus/assets/nexus-os-cover.svg` ve `assets/nexus-connect-cover.svg` özgün uygulama görselleri

### Bütün projeler

**16 proje + yönetim paneli = 17 eşit kart.** Altı özel Gradian uygulaması: NEXUS OS, Earth, Studio, E-Music, Code, Connect. Diğerleri: Astra AI, ETUBE, VORTEX, GİRDAP, EBANK, Menüler, Robotikşeyler, GİRDAP Discord, İnsan Bataryası, Instagram.

### Arşivler

- `web/nexus/legacy-3.3.html?classic=1#admin` — **korunan klasik yönetim paneli**
- `web/nexus/gradian-winter-2027.html` — Winter 27.4
- `web/nexus/gradian-mono-2027.html` — Mono siyah-beyaz görünüm

### Yerel çalıştırma

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

Ardından: `http://127.0.0.1:8000/nexus/`

Python Web Service ile: `pip install -r requirements.txt` sonra `uvicorn app.main:app --host 0.0.0.0 --port 8000`.

### Belgeler

- [Final Stable 27.5 sürüm notları](NEXUS-2027-PAKET/RELEASE-27.5.md)
- [Tam proje arşivi](NEXUS-2027-PAKET/README.md)
- [Mimari](NEXUS-2027-PAKET/02-MIMARI-VE-DOSYALAR.md)
- [Uygulama detayları](NEXUS-2027-PAKET/03-16-PROJE-VE-OZELLIKLER.md)

**Güvenlik:** Klasik paneldeki istemci taraflı giriş kodu gerçek sunucu kimlik doğrulaması değildir. Kaynak ZIP kullanıcıların tarayıcı verilerini, API anahtarlarını veya harici projelerin tüm depolarını içermez.
