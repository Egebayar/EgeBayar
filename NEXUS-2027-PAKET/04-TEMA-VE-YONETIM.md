# 04 · Tema geçmişi, görsel tasarım ve yönetim paneli

## A. Varsayılan tema: GRADIAN WINTER 27.4

**Dosya:** `web/nexus/gradian-2027.html`  
**Durum:** Aktif ana tema

Kullanıcının isteklerine göre, ilk NEXUS 3.3'teki iki sütunlu düzen esas alınarak hazırlanmıştır:

- **Sol bölüm:** Bordo, espresso ve sıcak kahverengi gradyan; NEXUS logosu ve `GRADIAN` etiketi; canlı saat; "Hoş geldin, Ege Bayar"; hareketli 2027 temalı kış manzarası; dönen amblem; Astra AI hızlı geçişi.
- **Sağ bölüm:** Önceki açık renkli/beyaz alanın yerine tamamıyla kahverengi sıcak kış paleti; çok hafif ikinci kar katmanı; şeffaf **EGE BAYAR** ve büyük **2027** filigranları.
- **16 kart:** Üstte altı 2027 uygulaması ve altında on eski proje. Tasarımda ayrı "Altı büyük uygulama" başlığı kaldırılmıştır. Yeni ve eski kartlar **orta boy**, uyumlu renkli, yuvarlak köşeli panellerde sunulur.
- **Kart hareketleri:** İlk açılışta hafif yukarı gelme, üzerine gelince yükselme, kapakta simge hareketi, fare hareketine göre hafif ışık.
- **Filtreler:** Tümü, Favoriler, Uygulamalar, Web, HTML; Ctrl+K proje arama odağı; kart favorilerini tarayıcıda saklama.
- **Açılış animasyonu:** N, E, X, U, S harfleri farklı yönlerden birleşir, ardından sayfa görünür.
- **Mobil uyum:** Dar ekranlarda iki bölüm alt alta, küçük ekranlarda iki kart yan yana veya çok dar ekranda tek kart; mobilde performans için kar tanesi sayısı azaltılır.
- **Hareket azaltma:** `prefers-reduced-motion` ayarında hareketler belirgin şekilde azaltılır.

Aktif görünümün CSS/JavaScript kodları **HTML dosyasının içinde** bulunur; dış CDN kullanımı olmadan kart arayüzü render edilir.

### Örnek renk paleti

| Bölüm | Tasarım kararı |
|---|---|
| Sol kış zemini | `#20171d`, `#402a2f`, `#4b332e` |
| Sağ kış zemini | `#422b30`, `#573c38`, `#39282b` |
| Kar / altın ışık | `#f8e8d0`, `#fbe5bf` |
| Kart arka planı | Şeffaf koyu kestane / kahverengi |
| Proje kapakları | Her proje için ayrı mavi, turkuaz, mor, pembe, yeşil vb. gradient |
| Filigran | Açık kakao tonlarında çok düşük opaklık |

## B. Hazır alternatif: GRADIAN MONO 2027

**Dosya:** `web/nexus/gradian-mono-2027.html`  
**Durum:** Hazır, ancak **aktif olmayan** önizleme

- Siyah / antrasit / gümüş / beyaz temelli, yüksek kontrastlı özel tasarım.
- Açık gri parlama, hareketli arka plan ışıması ve üzerine gelindiğinde hafif parlayan kartlar.
- Masaüstü fareyle uyumlu, hareketi izleyen **ışık halkası**.
- Kategoriler ve kartlar Winter sürümüyle aynı; **16 kart ve bağlantılar korunur**.
- Fare ışığı, küçük ekran veya `prefers-reduced-motion` desteklenen ayarlarda devre dışı kalabilir.
- Tema önizleme bağlantısı yönetim paneline eklenmiştir.
- Siyah-beyaz önizlemeyi açmak **Winter'ı varsayılandan çıkarmaz**.

## C. Klasik NEXUS ve önceki sürümler

**Dosya:** `web/nexus/index.html`

- İlk NEXUS 3.3 kart düzeni, Aurora / sonraki profillerin ilgili kodları.
- Yönetim paneli; genel bakış, proje yönetimi, yeni proje, hazır kartlar, görünüm, sayfa düzeni, parola kasası, yedekleme ve yayın işlevlerinin önceki sürümleri.
- Yönetim panelindeki **"Eski Sürümler"** bölümü, Winter ve Mono önizleme kartları yanında klasik NEXUS profillerini ve açılış animasyonu seçimini içerir.
- Eski demosu `index.html` içinde gömülü olan kartlar (ör. EBANK, İnsan Bataryası, GİRDAP Discord) bu sayfa üzerinden açılabilir.

`?classic=1` olmadan klasik `index.html` normalde Winter ana sayfasına yönlendirebilir.

## D. Yönetim paneline ulaşım

**Statik yayında:**

```text
https://nexus-2027-winter.onrender.com/index.html?classic=1
```

**Dinamik yayında:**

```text
https://nexus-2027-gradian.onrender.com/nexus/index.html?classic=1
```

**Yerel kullanımda:**

```text
http://127.0.0.1:8000/nexus/index.html?classic=1
```

Paneldeki **Eski Sürümler** altında:
- `2027 Gradian Winter` → Canlı aktif temayı aç.
- `2027 Gradian Mono` → Siyah-beyaz önizlemeyi aç.
- `NEXUS 4 Aurora`, `NEXUS 3.3 Klasik` → eski profilleri seç.
- `Birleşen NEXUS harfleri / Klasik logo` → önceki yönetim HTML sürümündeki animasyon tercihi.

**Not:** Bu paneldeki eski tema/yerleşim kaydetme mantığı ile Winter/Mono bağımsız HTML kaynaklarını karıştırma. Yeni temayı kalıcı varsayılan yapmak, ilgili yayın giriş dosyasının veya yönlendirme kodunun değiştirilmesini gerektirir.

## E. Tasarımın temel HTML elemanları

```text
<main class="shell">
  <aside class="hero">                  Sol NEXUS karşılama alanı
    <div class="snow">... kar taneleri
    <span class="yearlayer">2027</span>
    <div class="herohead">... logo, saat
    <h1>Hoş geldin, Ege Bayar</h1>
    <div class="orbits">... amblem
    <div class="herofooter">... Astra AI, kısayollar
  </aside>
  <section class="right">               Sağ projeler
    <div class="snow snow-right">... kar
    <header class="righttop">... Projelerim
    <nav class="tabs">... filtreler
    <section id="newapps">              6 kart
      <div id="appgrid">...</div>
    </section>
    <section id="legacy">               10 kart
      <div id="legacygrid">...</div>
    </section>
  </section>
</main>
```

Kartlar `data-kind`, `data-cat`, `data-name` özellikleriyle filtrelenir. Yeni filtre veya tema geliştirirken JavaScript ile bu işaretlemelerin tutarlı kalması önemlidir.

## F. Sonraki tasarım geliştirmeleri

Yalnızca istenirse:

- Yönetim panelinden gerçek "temayı etkinleştir" akışı ve sunucu tarafında kalıcı profil.
- Statik görseller/vektörel kış simgeleri için ayrı asset klasörü.
- Fare animasyonları için düşük güç / yüksek FPS modları.
- Tüm mobil ekranlarda erişilebilirlik ve performans testleri.
- 16 kartın proje bilgilerini HTML yerine merkezi JSON'dan dinamik render etmesi.

Bu dosyada listelenen geliştirmeler **mevcut özellik olarak sunulmuyor**, gelecekteki seçeneklerdir.
