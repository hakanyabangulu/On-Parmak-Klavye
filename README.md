# ⌨️ On Parmak Klavye Antrenörü

Türkçe Q klavye için on parmak (körleme) yazma eğitimi ve hız ölçüm uygulaması.
**Vite + React + TypeScript + Tailwind CSS.** Sunucu/veritabanı yok; ilerleme tarayıcıda (`localStorage`) tutulur.

## Özellikler
- 8 seviyeli ders sistemi: ev sırası, üst sıra, alt sıra, rakamlar, büyük harf/noktalama, özel karakterler
- 1 ve 3 dakikalık zamana karşı testler (metin süre bitmeden tükenmez)
- Zayıf tuş çalışması: istatistikteki zorlandığın harflerle yeni bir alıştırma
- Sanal klavye: sıradaki karakter büyük gösterilir, parmak vurgulanır, doğru tuş yeşil, yanlış tuş kırmızı yanar
- Noktalı i ile noktasız ı ayrı anlatılır; Caps Lock ve yanlış klavye düzeni uyarısı
- Canlı WPM, CPM, isabet, hata, seri ve süre. Sonuçta akıcılık
- İsteğe bağlı tuş sesi, duraklatma, klavyeyi gizleyerek körleme
- Isı haritası, hız çizgisi ve koyu / açık tema

## Mac'te çalıştırma

### 1. Node.js kurulumu (bir kez)
Terminal'i aç ve kontrol et:
```bash
node -v    # v18 veya üzeri olmalı
```
Kurulu değilse [Homebrew](https://brew.sh) ile:
```bash
brew install node
```
(Ya da https://nodejs.org adresinden LTS sürümünü indir.)

### 2. Projeyi çalıştır
```bash
cd on-parmak-klavye
npm install      # bağımlılıkları kurar (ilk seferde)
npm run dev      # geliştirme sunucusunu başlatır
```
Tarayıcı otomatik açılır. Açılmazsa: http://localhost:5173

Durdurmak için terminalde `Ctrl + C`.

### 3. Üretim derlemesi (isteğe bağlı)
```bash
npm run build     # dist/ klasörüne derler (tip kontrolü dahil)
npm run preview   # derlenmiş sürümü yerelde dener
```

## Kullanım ipuçları
- Mac'te **Türkçe - Q** klavye düzeni seçili olmalı:
  Sistem Ayarları → Klavye → Giriş Kaynakları → *Türkçe - Q*
- **Caps Lock kapalı** olmalı.
- `Tab` veya `Esc`: ders/testi yeniden başlatır. Sonuç ekranında `Esc` tekrardır.
- `F2`: duraklat / devam.
- Yanlış tuşa basınca imleç ilerlemez; doğru tuşa basana kadar bekler. Backspace ile silinmez.
- İstatistikler sekmesinden zayıf tuşların için ayrı çalışma açabilirsin.
- Bir ders kilidi, önceki dersin hedef hız ve isabetine ulaşınca açılır. "Tüm dersleri aç" kutusuyla hepsini açabilirsin.
- Büyük harf ve özel karakterler (Ders 7-8) için Shift'i **karşı elin serçe parmağıyla** bas.
- Ders 8'deki bazı semboller Mac klavye düzenine göre farklı tuşlarda olabilir. Yazamadığın bir karakter varsa `Esc` ile yeni metin üretebilirsin.

## Proje yapısı
```
src/
├─ data/          keyboard.ts (tuş + parmak haritası), lessons.ts (müfredat), corpus.tr.ts (kelime/cümle)
├─ engine/        React'ten bağımsız saf TS: textGenerator, session, metrics, keyStats, coach, turkish, sound
├─ store/         progress.ts (localStorage kalıcılığı)
├─ hooks/         useTypingSession, useTheme, useSettings
├─ components/    VisualKeyboard, TextDisplay, StatsBar, ResultModal, LessonList, KeyAnalysis, Header
├─ pages/         PracticePage, StatsPage
└─ App.tsx
```

## Genişletme
- **Yeni ders:** `src/data/lessons.ts` içindeki `RAW` dizisine bir satır ekle.
- **Yeni kelime/cümle:** `src/data/corpus.tr.ts` dosyasına ekle.
- **Yeni mod:** `engine/textGenerator.ts` içine yeni bir metin üretici yaz; yazma motoru (`session.ts`) değişmez.
- **Başka klavye düzeni:** `src/data/keyboard.ts` içindeki `KEYS` dizisini düzenle.

## Hesaplama
- **WPM** (net) = (doğru karakter ÷ 5) ÷ dakika
- **CPM** = doğru karakter ÷ dakika
- **İsabet** = doğru vuruş ÷ toplam vuruş
- **Zayıf tuş skoru** = hata oranı (%) + ortalama gecikme (ms) ÷ 20

## Sorun giderme
- `npm: command not found` → Node.js kurulu değil, 1. adıma bak.
- Port doluysa Vite otomatik başka port seçer; terminaldeki adrese bak.
- İlerlemeyi sıfırlamak için İstatistikler sayfasındaki düğmeyi kullan.
