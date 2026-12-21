# NEXUS 2027 · GRADIAN

**Ege Bayar · NEXUS Dijital Çalışma Alanı**

Bu dal (`nexus-web`), NEXUS 2027 **Gradian Winter 27.4** web sitesini; **Gradian Mono** siyah-beyaz alternatifini; klasik NEXUS 3.3 yönetim panelini; altı büyük uygulamanın HTML, CSS ve JavaScript kodlarını ve Windows Connect fare yardımcısını içerir.

### Tam Türkçe proje arşivi ve kurulum belgeleri

**[NEXUS-2027-PAKET/README.md](NEXUS-2027-PAKET/README.md)** ile başla. Altında:

- `01-KURULUM-VE-YAYIN.md` — yerel kurulum ve Render
- `02-MIMARI-VE-DOSYALAR.md` — mimari ve dosyalar
- `03-16-PROJE-VE-OZELLIKLER.md` — 6 uygulama + 10 diğer proje
- `04-TEMA-VE-YONETIM.md` — Winter, Mono ve klasik panel
- `05-GUVENLIK-VERI-VE-SINIRLAR.md` — güvenlik ve teknik sınırlar
- `DOSYA-ENVANTERI.json` — kaynak ağacının envanteri

### Hızlı başlatma

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

Ardından **http://127.0.0.1:8000/nexus/gradian-2027.html** adresini aç.

Python/FastAPI kurulumu için bkz. [kurulum rehberi](NEXUS-2027-PAKET/01-KURULUM-VE-YAYIN.md).

### Güncel kaynak ana dosyalar

- `web/nexus/gradian-2027.html` — kahverengi kar yağışlı Winter
- `web/nexus/gradian-mono-2027.html` — siyah-beyaz Mono önizleme
- `web/nexus/index.html?classic=1` — klasik NEXUS / yönetim paneli
- `web/nexus/2027-app.html` — altı uygulamanın ortak çerçevesi
- `web/nexus/gradian-*.js` — uygulama mantığı
- `app/main.py` — FastAPI sunucusu
- `web/nexus/NEXUS-Fare-Yardimcisi.ps1` — onaylı Windows fare yardımcısı

### ZIP olarak tam kaynak kodu

```text
https://github.com/Egebayar/EgeBayar/archive/refs/heads/nexus-web.zip
```

**Not:** ZIP GitHub'daki bu dalda bulunan kaynak dosyaları ve belgeleri içerir. Render hesap ayarları, tokenlar, canlı veri tabanları, tarayıcının yerel kullanıcı verileri veya ayrı projelerin başka depolardaki kodları otomatik olarak dahil değildir.
