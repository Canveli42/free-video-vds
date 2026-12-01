# Herkese açık dil rotaları

- `/` — tarayıcı dilini ve kullanıcı tercihini kontrol eder; Urduca için mevcut ana sayfayı sunar. İngilizce veya Türkçe için sorgu parametreleriyle birlikte 302 yönlendirmesi.
- `/ur/`, `/en/`, `/tr/` — doğrudan dil bağlantıları. `/ur/` canonical adresi `/` olarak kalır.
- `/:lang/bolge/:slug/` — şehir sayfaları.
- `/:lang/video-chat/:country/` ve `/:lang/video-chat/:intent/` — ülke ve konu sayfaları.
- `/blog/`, `/blog/en/`, `/blog/tr/`, `/blog/:slug/`, `/blog/:lang/:slug/` — diline göre blog ve yazılar. Liste sayfalaması `page/:page/`.
- `/p/:slug` — mevcut doğrudan iletişim yönlendirmesi.
- `/sitemap.xml`, `/robots.txt`.
- `/casper` — yönetim paneli, noindex; dil seçimi paneli etkilemez.

Desteklenen dil: Urduca, İngilizce, Türkçe. Tarayıcıda desteklenmeyen diller için İngilizce; Accept-Language başlığı yoksa Urduca. Açık dil adresleri tarayıcı tercihiyle değişmez. Kullanıcı dil menüsünden seçim yapınca tercih bir çerezle hatırlanır.
