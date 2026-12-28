# Dragon Prophet oyun mekanikleri

Kapanmış MMORPG Dragon's Prophet'in mekanik analizi ve ondan esinlenen, özgün ejderhalı bir telefon oyunu için ilk 3B sahneler. Bu proje resmî oyunla bağlantılı değildir, onun modellerini, müziklerini ya da görsellerini kullanmaz.

İlk oynanabilir bölüm `oyun/` klasöründe: tek ada, uçuş, dövüş, denge oyunuyla ejderha yakalama, malzeme toplanan in, çiftleştirme, yavru büyütme ve kayıt. Açılıştaki "Hızlı demo" dört ejderhayı açık getirir.

## Ejderha türleri

| Tür | Görsel |
|---|---|
| Alaz | ![Alaz](gorseller/tur-1-kor-hukumdari.jpg) |
| Yosunboynuz | ![Yosunboynuz](gorseller/tur-2-kadim.jpg) |
| Gecepençe | ![Gecepençe](gorseller/tur-3-gecepence.jpg) |
| Fırtına Taçlı | ![Fırtına Taçlı](gorseller/tur-4-firtina-tacli.jpg) |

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

Oyun: `http://localhost:8123/oyun/`. Sunucu açıkken `node test-oyun.js` oyunu baştan sona oynar, `node test-kontrol.js` kaybetme, kayıt ve çizim yükünü, `node test-ciftlesme.js` çiftleştirmeyi ve demoyu dener.

Tanıtım sahneleri: `http://localhost:8123/index.html?s=1`. `s=2` ve `s=3` diğer sahneleri, `h=0` arayüzsüz görüntüyü verir.

Ekran görüntüsü için sunucu açıkken `node shot.js 1 2 gorseller/1-ucus.png` (sahne, çözünürlük katı, çıktı). Playwright ve Chromium gerekir.

## Dosyalar

- `oyun/oyun.js`: oyun döngüsü, kontroller, dövüş, yakalama, görevler, in
- `oyun/ejderha.js`: türler, model yükleme ve hareket
- `oyun/model/`: ejderha modelleri ve dokuları
- `yontma/`: modelleri ve tür görsellerini üreten Blender (Python) kodu. `pip install bpy scikit-image scipy pillow`, sonra `python3 yontma/oyunmodel.py alaz oyun/model` ya da `python3 yontma/sahneler.py 1 cikti.png 1920 24 && python3 yontma/bitir.py cikti.png`
- `oyun/dunya.js`: ada, deniz, yerleşimler
- `oyun/ses.js`: üretilen sesler
- `oyun/three/`: three.js 0.170 (MIT)
- `oyun/lib.js`: ejderha, binici, arazi, ağaç, bulut ve gökyüzü üretimi
- `main.js`: ışık, renk paletleri ve çizim
- `s1.js`, `s2.js`, `s3.js`: sahneler
- `hud.js`, `hud.css`: telefon arayüzü taslağı
- `belgeler/mekanik-analizi.md`: Dragon's Prophet analizi ve kaynaklar
