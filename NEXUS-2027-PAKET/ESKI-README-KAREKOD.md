# Önceki kök README (değiştirilmeden arşivlenmiştir)

Bu bölüm NEXUS projesi haline dönüştürülmeden önce depoda bulunan README metninin korunmuş kopyasıdır.

---

# Karekod Oluşturucu

FastAPI + MongoDB destekli, Türkçe neubrutalist web karekod uygulaması.

## Özellikler

- `POST/GET/PUT/DELETE /api/qrcodes`
- `GET /api/qrcodes/next-number`
- `GET /api/qrcodes/by-number/{n}`
- `GET /api/qrcodes?category=...`
- QR içeriği: `QR|<no>|<açıklama>`
- Otomatik artan numara, isterse elle numara girme
- Oluştur, Tara, Kodlarım, QR Detay ve Düzenle ekranları
- Kategori chip filtreleri, düzenleme, silme, paylaşma ve PNG indirme
- Sunucu verisi + cihaz cache + çevrimdışı işlem kuyruğu

## Çalıştırma

Hazır kurulu bağımlılıklarla:

```powershell
cd outputs\qr-kod-uygulamasi
.\run_app.ps1
```

PowerShell script çalıştırmayı engellerse:

```powershell
powershell -ExecutionPolicy Bypass -File .\run_app.ps1
```

Temiz kurulum yapmak istersen:

```powershell
cd outputs\qr-kod-uygulamasi
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
$env:MONGO_URL="mongodb://localhost:27017"
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

MongoDB yoksa uygulama geliştirme modunda `data/qrcodes.json` dosyasını kullanır.

Tarayıcıda:

```text
http://127.0.0.1:8000
```

## Test

```powershell
.\run_tests.ps1
```
