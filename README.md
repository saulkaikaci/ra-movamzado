# რა მოვამზადო

აირჩიე, რა გაქვს სახლში, და ნახე, რა კერძი გამოგივა: რაოდენობებით, ნაბიჯებითა და YouTube ვიდეოთი.

- `www/`: აპლიკაცია (HTML, CSS, JavaScript, აწყობის გარეშე)
- `www/data.js`: 48 პროდუქტი და 39 რეცეპტი. ვიდეოს შესაცვლელად შეცვალე `v` (YouTube-ის ID)
- `www/photo`, `www/ing`: ნამდვილი ფოტოები (Pexels, Wikimedia Commons), ავტორები `www/credits.js`-ში
- `android/`: Android პროექტი (Capacitor)

გაშვება კომპიუტერზე: `npm start`, მერე http://localhost:8080
Android APK: `npm install && npm run android` (საჭიროა Android SDK)

შრიფტი: Noto Sans Georgian (OFL).

## საიტი და Google

საიტი: https://saulkaikaci.github.io/ra-movamzado/. `www/data.js`-ის ან `www/credits.js`-ის შეცვლის მერე გაუშვი `node tools/pages.js`: რეცეპტების გვერდებს (`www/kerdzi`) და `www/sitemap.xml`-ს თავიდან შექმნის.
