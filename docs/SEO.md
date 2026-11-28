# SEO ve trafik bakımı

## Haftalık (30 dk)
1. `/casper` → trafik kaynak raporunu aç. Hangi kanal tıklama getiriyor, hangisi sıfır? Sıfır getiren kanalı bırak.
2. Search Console → Performans. Gösterim var ama tıklama yoksa başlığı düzelt. Hiç gösterim yoksa sayfa zayıf, metin ekle.
3. "Dizinlenmedi" listesini kontrol et. Sebep "keşfedildi, dizine eklenmedi" ise iç link ekle.

## Aylık
1. Sitemap'i yeniden gönder, `npm run indexnow` çalıştır.
2. En çok tıklanan 5 şehir sayfasını genişlet (yerel ayrıntı, 2 paragraf).
3. Yeni 4 yazı ekle: biri şehir, biri niyet, ikisi sorun çözme.
4. Eski yazıların iç linklerini kontrol et; 404 veren varsa düzelt.

## Kurallar
- Her yeni yazı en az 2 şehir sayfasına ve 1 niyet sayfasına bağlanır (`lib/blog-links.ts`).
- Her yazı en az 5 bölüm, 700+ kelime. Kısa yazı sıralamaz.
- Başlıkta şehir veya sorun olsun; "hakkında" ile başlamasın.
- Yayın tarihi geriye dönük değiştirilmez.
- Profil fotoğrafı olmayan profil sayfaları `noindex` kalır; fotoğraf yüklenince otomatik düzelir.
- Aynı metni iki şehir sayfasına kopyalama; en az 2 paragraf farklı olsun.

## Ölçüm hedefleri
- 1. ay: 60 indeksli URL, 300 organik gösterim
- 2. ay: 150 indeksli URL, 30 organik tıklama
- 3. ay: 40+ günlük ziyaretçi, WhatsApp tıklama oranı %8+
