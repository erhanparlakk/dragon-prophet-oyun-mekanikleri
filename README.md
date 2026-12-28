# Dragon Prophet oyun mekanikleri

Kapanmış MMORPG Dragon's Prophet'in mekanik analizi ve ondan esinlenen, telefonda oynanan özgün bir ejderha oyunu: Kanat ve Kor. Bu proje resmî oyunla bağlantılı değildir, onun modellerini, müziklerini ya da görsellerini kullanmaz.

Oyun `oyun/` klasöründe. Dört bölümlük bir hikâyesi, üç bölgesi ve on beş görevi var: ana ada, Buz Dişi ve Kül Adası. On iki ejderha türü, altı tip ve her tipin özel gücü bulunur. Dokuz tür yakalanarak ya da hikâyeyle, üçü yalnız çiftleştirmeyle elde edilir. Açılıştaki "Hızlı demo" bütün türleri ve adaları açık getirir, asıl kayda dokunmaz.

## Ejderha türleri

Alaz, Yosunboynuz, Mercansırt, Fırtına Taçlı, Kumgezer, Gecepençe, Kırağı, Taşsırt ve Karakor adalarda; melezler çiftleştirmede. Beşinin film ölçeğinde çizimi:

| Tür | Görsel |
|---|---|
| Alaz | ![Alaz](gorseller/tur-1-kor-hukumdari.jpg) |
| Yosunboynuz | ![Yosunboynuz](gorseller/tur-2-kadim.jpg) |
| Gecepençe | ![Gecepençe](gorseller/tur-3-gecepence.jpg) |
| Fırtına Taçlı | ![Fırtına Taçlı](gorseller/tur-4-firtina-tacli.jpg) |
| Karakor | ![Karakor](gorseller/tur-5-karakor.jpg) |

## İlk tanıtım sahneleri

| Sahne | Görsel |
|---|---|
| Uçuş | ![Uçuş](gorseller/1-ucus.png) |
| Yakalama | ![Yakalama](gorseller/2-yakalama.png) |
| Ejderha ini | ![Ejderha ini](gorseller/3-in.png) |

## Çalıştırma

```
npm install
npm start
```

Oyun: `http://localhost:8123/oyun/`. Sunucu açıkken testler:

- `node test-oyun.js` hikâyeyi baştan sona oynar (`node test-oyun.js onizleme 1` ve `2` iki yarıyı ayrı çalıştırır)
- `node test-kontrol.js` dokunmatik çubuk, acemi oyuncuyla yakalama, yenilgi ve kayıt
- `node test-ciftlesme.js` çiftleştirme, melezler, yavru büyütme, demo kaydı
- `node test-guc.js` özel güçler, sandıklar, bölge sınırları, eski kaydın taşınması, çizim yükü

Tanıtım sahneleri: `http://localhost:8123/index.html?s=1`. `s=2` ve `s=3` diğer sahneleri, `h=0` arayüzsüz görüntüyü verir.

Ekran görüntüsü için sunucu açıkken `node shot.js 1 2 gorseller/1-ucus.png` (sahne, çözünürlük katı, çıktı). Playwright ve Chromium gerekir.

## Dosyalar

- `oyun/oyun.js`: oyun döngüsü, kontroller, dövüş, yakalama, görevler, in
- `oyun/hikaye.js`: bölümler, görevler ve konuşmalar
- `oyun/ejderha.js`: türler, tipler, model yükleme ve hareket
- `oyun/model/`: ejderha modelleri ve dokuları
- `yontma/`: modelleri ve tür görsellerini üreten Blender (Python) kodu. `pip install bpy scikit-image scipy pillow`, sonra `python3 yontma/oyunmodel.py alaz cikti && python3 yontma/tasi.py cikti oyun/model alaz` ya da `python3 yontma/sahneler.py 1 cikti.png 1920 24 && python3 yontma/bitir.py cikti.png`
- `oyun/dunya.js`: adalar, deniz, bitki örtüsü, bölge ışığı
- `oyun/doku/`: ağaç, çimen ve zemin dokuları, `python3 yontma/doga.py` üretir
- `oyun/ses.js`: üretilen sesler ve müzik
- `oyun/three/`: three.js 0.170 (MIT)
- `oyun/lib.js`: ejderha, binici, arazi, ağaç, bulut ve gökyüzü üretimi
- `main.js`: ışık, renk paletleri ve çizim
- `s1.js`, `s2.js`, `s3.js`: sahneler
- `hud.js`, `hud.css`: telefon arayüzü taslağı
- `belgeler/mekanik-analizi.md`: Dragon's Prophet analizi ve kaynaklar
