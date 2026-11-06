# Otomatik dağıtım kurulumu

Bu depo uygulama kaynak kodunu ve derleme dosyalarını içerir. Canlı veritabanı, yüklenmiş profil fotoğrafları ve `seed.json` depoya alınmaz; sunucuda mevcut halleriyle kalır.

## GitHub Actions davranışı

`main` dalına kod gönderildiğinde GitHub Actions kaynakları Node.js 24 ile derler. `VDS_DEPLOY_KEY` deposu sırrı eklenmemişse dağıtımı güvenli biçimde atlar. Sır eklendikten sonra **Actions → Deploy to Saga VDS → Run workflow** ile ilk dağıtımı başlatın. Sonraki `main` güncellemeleri otomatik dağıtılır.

## Gerekli bir defalık sunucu ayarı

- `freevideo-deploy` adlı SSH hesabı, `freevideo` grubunda ve yalnızca `free-video` servisini yeniden başlatma izninde olmalı.
- Hesabın SSH `authorized_keys` dosyasına yalnızca dağıtım için üretilen açık anahtar eklenmeli.
- GitHub deposunda **Settings → Secrets and variables → Actions** altında `VDS_DEPLOY_KEY` adlı secret oluşturup eşleşen özel anahtarı kaydedin.
- Sunucunun SSH anahtar parmak izi iş akışında sabitlenmiştir; anahtar değişirse dağıtım bilerek durur.

Dağıtım uygulama dosyalarını `/opt/free-video` içine eşitler; `public/images/`, `seed.json`, `node_modules/` ve `/var/lib/free-video` içindeki canlı veriler korunur.
