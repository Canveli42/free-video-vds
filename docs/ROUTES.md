# Rotalar

## Herkese açık
- `/` — ana sayfa, galeri + tanıtım bloğu
- `/p/:slug` — profil sayfası (tek URL, diller arası ortak)
- `/bolge/:slug/` ve `/:lang/bolge/:slug/` — şehir sayfası
- `/video-chat/:country/` ve `/:lang/video-chat/:country/` — ülke: pk, bd, in
- `/video-chat/:intent/` ve `/:lang/video-chat/:intent/` — niyet sayfaları
- `/blog/`, `/blog/en|tr|bn/`, `/blog/:slug` — mevcut yapı
- `/sitemap.xml`, `/robots.txt`

`lang` = ur | en | tr | bn. Önek yoksa dil çerezden / Accept-Language'den gelir.

## Panel
- `/casper` — giriş ve yönetim, `noindex`
- `/api/casper/*` — yönetim uçları, `noindex`

## Niyet sayfaları
`without-registration`, `ladies`, `night`, `free`, `no-app`, `whatsapp`

## Kurallar
- Profil sayfası tek URL; etiketler istemcide çevrilir
- Kart → `/p/:slug`, köşe ikonu → doğrudan bağlantı
- Fotosuz profiller `noindex, follow`
- Her içerik sayfasında canonical + hreflang (4 dil)
