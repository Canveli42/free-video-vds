# Free Video işletim notları

## Yayın

Özel GitHub deposunda main dalının Saga release iş akışı derleme ile testleri çalıştırır. Sunucu yayıncısı başarılı sürümü ve çalışan siteyi denetler. Eski Deploy to Saga VDS iş akışını çalıştırmayın. Yönetici oturumu, işletim sistemi görevleri ve sources altındaki değişiklikler ayrıca sürüm karşılaştırması, yedek ve yetki denetimi gerektirir. Kayıtlı son sürümü elle ilerletmeyin. Panel ve ziyaretçi paketlerini aynı sürümde tutun.

Yeni kurulumda Node.js 24, Python 3 ve npm ci kullanılır. node scripts/prepare-blog-images.mjs, npm run build, npm test ve deploy altındaki iki Python testini çalıştırın. FV_REUSE_COUNTRIES=1 yalnız doğrulanan dist/messenger-ipv4.bin varsa çevrimdışı derleme yapar. İlk açılış için seed.json gerekmez. Liste boş başlar. Üretimde PUBLIC_ORIGIN, HOST, PORT ve DATA_DIR ortam değerlerini kök kullanıcıya ait korumalı dosyadan sağlayın. Yeni sunucuda yönetici girişi için ortak oturum hizmeti, ters vekil ve TLS ayrıca gereklidir.

## İzinli veri akışı

Yarım saatte bir free-video-sync.timer çalışır. Çalıştırıcı, freevideo hesabıyla sources/sync.mjs çalıştırır. Yalnız veri dizinine yazabilir. Ayarlar /etc/free-video-feed.env dosyasında root:root 0600 olarak tutulur. Gizli değerleri depoya koymayın.

- Sağlayıcının tam liste sunan HTTPS uç noktası için SOURCE_FEED_URL ve Bearer anahtarı için SOURCE_FEED_TOKEN tanımlayın. Yönlendirme, URL içine anahtar ve farklı port kabul edilmez.
- Alternatif olarak, ancak kaynak işletmecisi standart otomatik HTML okumasına izin verdiyse SOURCE_HTML_AUTHORIZED=1 kullanılabilir. Erişim engeli veya eksik veri durumunda diğer yönteme geçilmez.
- Hiçbiri tanımlı değilse dış istek yapılmaz. Mevcut liste ve son kaynak hata kodu korunur. Yeni ayarlar sonraki zamanlanmış çalışmada okunur.
- JSON yanıtında complete değeri true olmalı, count ile profiles uzunluğu aynı olmalı. Her kayıtta pozitif sayılardan oluşan escortId metni, sağlayıcıdaki benzersiz HTTPS detailUrl, name, ülke koduyla 8–15 haneli phone metni ve tam sayı age (18–100) gerekir. İsteğe bağlı thumbHash ve changed desteklenir.
- Boş, eksik, tekrarlı veya önceki boyutun %70 altındaki liste uygulanmaz. Engelde en az 24 saat beklenir. Retry-After daha uzunsa o geçerlidir. Zamanlayıcı çalışsa da paneldeki son tam yenileme ayrıca doğrulanmalıdır.
- Yeni veya iletişim bilgisi değişen profiller panelde yayın incelemesine düşer. Otomatik dengeleme ve yenileme yalnız onaylanmış havuz fotoğraflarını kullanır. Manuel kayıt gizlendiğinde yayın ve iletişim erişimi birlikte kapanır.

## Kurtarma

Günlük veritabanı kopyası 04.30, tam yedek 05.15 Türkiye saatinde alınır. Geri yükleme ve bütünlük doğrulama adımları deploy/RESTORE.md dosyasındadır. Geri dönüşte çalışan veritabanını eski bir kopyayla değiştirmeden önce son veriyi ayrıca yedekleyin. Geri alma sonrasında ana sayfayı, galeri sayısını, panel girişini ve son tam eşitlemeyi kontrol edin.
