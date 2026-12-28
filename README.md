# Dragon Prophet oyun mekanikleri

Kapanmış MMORPG Dragon's Prophet'in mekanik analizi ve ondan esinlenen, özgün ejderhalı bir telefon oyunu için ilk 3B sahneler. Bu proje resmî oyunla bağlantılı değildir, onun modellerini, müziklerini ya da görsellerini kullanmaz.

Sahneler şimdilik sabit görüntüdür, henüz oynanmaz.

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

Sonra `http://localhost:8123/index.html?s=1` adresini aç. `s=2` ve `s=3` diğer sahneleri, `h=0` arayüzsüz görüntüyü verir.

Ekran görüntüsü için sunucu açıkken `node shot.js 1 2 gorseller/1-ucus.png` (sahne, çözünürlük katı, çıktı). Playwright ve Chromium gerekir.

## Dosyalar

- `lib.js`: ejderha, binici, arazi, ağaç, bulut ve gökyüzü üretimi
- `main.js`: ışık, renk paletleri ve çizim
- `s1.js`, `s2.js`, `s3.js`: sahneler
- `hud.js`, `hud.css`: telefon arayüzü taslağı
- `belgeler/mekanik-analizi.md`: Dragon's Prophet analizi ve kaynaklar
