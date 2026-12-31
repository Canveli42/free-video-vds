# Free Video yerel yedekleri

## Kurulum ve kapsam

İncelenmiş yardımcılar `/usr/local/sbin/free-video-backup.py` ve
`/usr/local/sbin/free-video-watchdog.py` altında `root:root` sahipliğiyle
ve `0750` izinleriyle tutulur. Zamanlayıcı ve cron doğrudan bu kopyaları
çalıştırır. Uygulama dizinindeki betikler veya Node.js kodu root olarak
çalıştırılmaz.

| Görev | Sunucu saati | Komut |
| --- | --- | --- |
| Veritabanı | 04.30 | `/usr/bin/python3 -I /usr/local/sbin/free-video-backup.py --database-only` |
| Tam site | 05.15 | `/usr/bin/python3 -I /usr/local/sbin/free-video-backup.py` |

`/var/backups/free-video` yalnızca root tarafından okunur. `site-<UTC>`
dizininde `site.sqlite`, `uploads/`, `app/`, `system/` ve `manifest.json`
bulunur. `db-<UTC>` yalnızca veritabanı ve doğrulama kaydını içerir.
Tam yedeğe derlenmiş site, görsel havuzu, bağımlılıklar, ortam dosyaları,
Nginx site tanımı, uygulamanın systemd birimleri, cron dosyaları ve
yardımcıları dahildir. `.git`, önbellekler, `node_modules/.bin`,
sunucu günlükleri, TLS anahtarları ve sunucunun genel ayarları kapsam
dışındadır. Veritabanı, iletişim kayıtları ve ortam dosyaları gizlidir.

Her türden en fazla beş yedek kalır. Beş günü aşan eski kopyalar aynı
türden yeni bir yedek doğrulandıktan sonra kaldırılır. Değişmeyen
dosyalar yedekler arasında sabit bağlantılarla paylaşılır. Bir yedeğin
içindeki dosyaları yerinde düzenleme veya izinlerini değiştirme.

Yardımcı dosya özetlerini ve SQLite bütünlüğünü kontrol ettikten sonra
son başarı zamanlarını `/var/lib/free-video-backup/status.json` dosyasına
yazar. Yedekler canlı verilerle aynı sunucudadır. Disk kaybından korunmak
için ayrıca erişimi kısıtlı, şifreli bir haricî kopya gerekir.

## Geri yükleme

1. Uygun tarihi seç. Dizinin tam yolunu kullanarak
   `/usr/bin/python3 -I /usr/local/sbin/free-video-backup.py --verify /var/backups/free-video/site-<UTC>`
   komutunu çalıştır. Tam yedek için `Verified site` sonucunu bekle.
   Hasarlı bir kopyada işlemi durdur. `Verified db` yalnızca SQLite
   kopyasının doğrulandığını gösterir.
2. Önce ayrı, dış bağlantısı kapalı bir ortamda dene. Aynı işletim sistemi,
   işlemci mimarisi ve Node.js sürümünü kullan. Kopyayı doğrudan
   çalıştırma. Uygulama ve veritabanı dosyalarını yeni dizinlere bağımsız
   olarak kopyala. Dosya izinlerini yalnızca bu yeni kopyada değiştir.
3. Canlı geri yüklemede önce mevcut servis ve zamanlayıcı durumlarını kaydet.
   İzleyiciyi `/etc/free-video-watchdog.disabled` ile duraklat. Otomatik
   veri çekme, bildirim, yedekleme ve uygulama servislerini durdur.
   Mevcut uygulama, ayarlar, yüklemeler ve SQLite dosyalarını
   `-wal` ve `-shm` dosyalarıyla birlikte ayrı bir geri dönüş kopyasında sakla.
4. `app/` içeriğini temiz bir `/opt/free-video` dizinine geri koy.
   Sahip `root`, grup `freevideo` olsun. Gruba dizinlerde okuma ve geçiş,
   dosyalarda okuma, çalıştırılabilir dosyalarda çalıştırma izni ver.
   `site.sqlite` ve `uploads/` için temiz bir `/var/lib/free-video`
   dizininde `freevideo:freevideo` sahipliği kullan. Eski WAL ve SHM
   dosyalarını yeni veritabanıyla karıştırma. Yalnızca veritabanı
   geri alınıyorsa gerekli görsellerin hâlâ mevcut olduğunu kontrol et.
5. `system/` altındaki dosyaları güncel ayarlarla karşılaştır. Geçerli
   kimlik bilgilerini ve yenilenmiş anahtarları koru. Ortam dosyaları
   `root:root 0600`, yardımcılar `root:root 0750` olmalı.
   Nginx site bağlantısını ve TLS sertifikalarını kontrol et.
6. `nginx -t` ve `systemctl daemon-reload` sonrasında uygulamayı başlat.
   Önce yerel ana sayfayı, paneli, görselleri ve yayın izinlerini
   kontrol et. Eski yedekten dönen silinmiş mesajları ve geri çekilmiş
   yayın izinlerini trafiği açmadan önce yeniden değerlendir.
   Önceki zamanlayıcı durumlarını geri getir. Yalnızca bu işlemde
   oluşturulan duraklatma dosyasını kaldır. Sorun çıkarsa servisleri
   yeniden durdurup geri dönüş kopyasını kullan.
