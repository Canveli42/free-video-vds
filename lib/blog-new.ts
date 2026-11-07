import type { BlogPost } from './blog';

export const newBlogPosts: BlogPost[] = [
  {
    "language": "tr",
    "slug": "tr/evde-wifi-yavas-nasil-duzeltilir",
    "title": "Evde Wi-Fi yavaşsa ne yapmalı? Adım adım sorun bulma",
    "excerpt": "İnternet mi yavaş, Wi-Fi çekimi mi zayıf? Oda, cihaz ve saat karşılaştırmasıyla sorunun kaynağını bulun; gereksiz modem alışverişinden kaçının.",
    "image": "/blog-assets/wifi-guide-v1-1200.webp",
    "imageAlt": "Gün ışığı alan oturma odasında açık ahşap rafa yerleştirilmiş beyaz Wi-Fi yönlendirici",
    "relatedSlugs": [
      "tr/goruntulu-gorusme-mobil-veri",
      "tr/goruntulu-gorusme-kamera-mikrofon"
    ],
    "sections": [
      {
        "heading": "Önce yavaşlığın nerede olduğunu ayırın",
        "body": "Bir sayfanın geç açılması her zaman modeminizin bozulduğu anlamına gelmez. Sorun yalnızca bir uygulamada, evin belirli bir odasında veya günün belli saatlerinde görülebilir. İlk hedefiniz rastgele ayar değiştirmek yerine bu farkı bulmak olsun. Aynı telefonda iki farklı site açın, ardından başka bir cihazla aynı işlemi deneyin. Tek bir site takılıyor, diğerleri normal çalışıyorsa ev ağının tamamını değiştirmek için henüz gerekçe yoktur.\n\nKüçük bir not oluşturun: saat, bulunduğunuz oda, kullandığınız cihaz ve yaşadığınız belirti. “İnternet kötü” yerine “Akşam yatak odasında görüntü duruyor; salonda aynı video açılıyor” demek çözüm aramayı kolaylaştırır. Aşağıdaki sıra, evde uygulayabileceğiniz bir karşılaştırma planıdır; her ev için belirli bir hız artışı vaat etmez."
      },
      {
        "heading": "1. Modemin yanında ve uzak odada aynı testi yapın",
        "body": "Telefonu yönlendiricinin bulunduğu odaya götürün. Büyük indirmeleri durdurup aynı hız testini birkaç kez, kısa aralarla çalıştırın. Sonra sorun yaşadığınız yere dönüp yeniden ölçün. Her ölçümde aynı cihazı ve aynı test hizmetini kullanın. Bir defalık en yüksek sayıyı seçmek yerine sonuçların birbirine yakın olup olmadığına bakın.\n\nGoogle'ın ev ağı rehberi mesafe, duvarlar ve yönlendiricinin konumunun Wi-Fi performansını etkileyebildiğini belirtiyor. Yakında belirgin biçimde daha iyi sonuç alıyorsanız kapsama alanı üzerinde çalışın. İki yerde de benzer yavaşlık varsa bağlantı hattını, ortak kullanımı ve cihazı ayrıca incelemek gerekir. Hız testi veri tüketir; bu karşılaştırmayı sınırlı mobil paketiniz üzerinde tekrar tekrar yapmayın."
      },
      {
        "heading": "2. Yerleşimi düzeltin, tek değişkenle ilerleyin",
        "body": "Yönlendiriciyi kapalı bir dolabın, büyük metal eşyanın veya kalın duvarın arkasına saklamak yerine mümkün olduğunca açık bir konumda değerlendirin. Üreticinin havalandırma ve yerleşim talimatlarına uyun. Kabloyu gergin bırakmayın; cihazı düşebileceği bir kenara koymayın. Evde merkezi bir konum her zaman mümkün olmayabilir, bu yüzden önce küçük bir yer değişikliğini ölçerek deneyin.\n\nAynı anda modem konumunu, ağ adını ve bütün telefon ayarlarını değiştirmeyin. Aksi halde hangi işlemin etkili olduğunu anlayamazsınız. Örneğin yalnızca rafın yerini değiştirin, aynı odada aynı testi tekrarlayın ve sonucu kaydedin. İyileşme yoksa eski düzeni geri almak da kolay olur."
      },
      {
        "heading": "3. Tek cihaz mı, bütün ev mi etkileniyor?",
        "body": "Başka bir telefon veya bilgisayarda karşılaştırma yapın. Yalnızca bir cihaz yavaşsa o cihazdaki devam eden indirmeleri ve güncellemeleri kontrol edin. VPN kullanıyorsanız ve bağlantınızın amacı izin veriyorsa kısa bir karşılaştırma yapabilirsiniz; iş ağınızın zorunlu güvenlik ayarlarını değiştirmeyin. Bir uygulamayı kaldırmak veya telefonu sıfırlamak ilk adım değildir.\n\nBütün cihazlar aynı anda yavaşlıyorsa evdeki kullanım saatini düşünün. Büyük bir oyun güncellemesi veya buluta video yükleme sırasında yaptığınız ölçümle, ağ sakin olduğundaki ölçüm aynı koşulları göstermez. Aile üyelerinden birkaç dakikalık test aralığı istemek, sebebi anlamak için yeni cihaz satın almaktan daha iyi bir başlangıçtır."
      },
      {
        "heading": "4. Yeniden başlatma ile fabrika ayarını karıştırmayın",
        "body": "Cihazın normal yeniden başlatma işlemini üretici yönergesine göre uygulayabilirsiniz. İnternet bağlantısının tamamen geri gelmesini bekleyip aynı kontrolü tekrarlayın. Ancak küçük sıfırlama deliğine basmak farklı bir işlem olabilir; sağlayıcı ayarları ve kablosuz ağ bilgileri kaybolabilir. Kurulum bilgilerinizi bilmeden fabrika ayarlarına dönmeyin.\n\nİki ayrı cihaz ve farklı odalarda sorun sürüyorsa sağlayıcınıza ölçüm saatlerini iletin. Destek talebine “Yakında da uzakta da aynı; iki cihazda denedim” gibi somut bulgular ekleyin. Sağlayıcı hattı kontrol etmeden ve kapsama sorununu ayırmadan hız yükseltmek, yaşadığınız sorunu çözmeyebilir."
      },
      {
        "heading": "Sık sorulanlar: Yeni modem veya mesh gerekli mi?",
        "body": "Yeni modem hemen almalıyım mı? Önce sorunun kapsama alanı mı, cihaz mı, internet hattı mı olduğunu belirleyin. Daha pahalı bir cihazın her bağlantı sorununu çözeceğini varsaymayın.\n\n5 GHz her odada daha iyi olur mu? Google'ın rehberi bant ve cihaz desteğinin sonuçları etkilediğini açıklıyor. Kendi odanızda karşılaştırmadan yalnızca bant adına bakarak karar vermeyin.\n\nBaşarılı olduğunu nasıl anlarım? Ölçüm sayısı kadar gerçek kullanımınıza bakın: Aynı odada sayfa açılıyor mu, görüşme kesiliyor mu, video sürekli duruyor mu? Üç gün boyunca benzer saatlerde kısa not tutmak, geçici bir düzelmeyle kalıcı iyileşmeyi ayırmanıza yardımcı olur."
      }
    ],
    "sources": [
      {
        "label": "Google Home ve Nest: Wi-Fi performansını etkileyen etkenler",
        "url": "https://support.google.com/googlehome/answer/7578264?hl=tr"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "tr",
    "slug": "tr/telefonda-belge-tarama-pdf",
    "title": "Telefonda belgeyi PDF yapma: Net ve düzenli tarama rehberi",
    "excerpt": "Android telefonda Google Drive ile belge tarayın, sayfaları tek PDF'de toplayın; okunaklılık, dosya adı ve paylaşım kontrolünü tamamlayın.",
    "image": "/blog-assets/scan-guide-v1-1200.webp",
    "imageAlt": "Koyu mavi masadaki kağıt fişi telefon kamerasıyla tarayan eller",
    "relatedSlugs": [
      "tr/telefon-depolama-alani-dolu",
      "tr/whatsapp-gizlilik-hesap-guvenligi"
    ],
    "sections": [
      {
        "heading": "Fotoğraf çekmekle belge hazırlamak arasındaki fark",
        "body": "Bir faturayı fotoğraflayıp göndermek hızlıdır; ancak eğik sayfa, kesilmiş köşe veya belirsiz dosya adı karşı tarafta tekrar işlem yapılmasına yol açabilir. Belge taramada amaç yalnızca kameraya basmak değildir. Bütün sayfaların doğru sırayla bulunduğu, yakınlaştırıldığında okunabilen ve yeniden bulunabilecek biçimde kaydedilmiş bir dosya hazırlamaktır.\n\nBu rehber Android'deki Google Drive tarama özelliğini temel alır. Uygulamanızın sürümüne göre düğmelerin yeri değişebilir. Önce önemli olmayan tek sayfalık bir kağıtla deneme yapın. İşlem size uygun gelirse gerçek belgenize geçin. Alıcı kurum belirli bir dosya türü veya boyutu istiyorsa başlamadan önce bu şartları okuyun."
      },
      {
        "heading": "1. Kağıdı ve ışığı hazırlayın",
        "body": "Sayfayı düz bir yüzeye koyun. Beyaz kağıdın kenarlarını ayırt etmek için daha koyu, desensiz bir zemin seçebilirsiniz. Telefonu kağıdın üzerine mümkün olduğunca paralel tutun; çok yandan çekmek satırları daraltıp okuma işini zorlaştırır. Elinizin gölgesi metnin üstüne düşüyorsa yerinizi veya ışığın yönünü değiştirin.\n\nParlak kağıtta ışık yansımasını kontrol edin. Fotoğraf küçük önizlemede düzgün görünse bile bir tutar veya tarih parlama yüzünden kaybolabilir. Sayfanın dört köşesinin görünmesi ve en küçük yazının seçilebilmesi, çekimi bitirmeden kontrol edilecek iki basit ölçüttür. Önemli belgelerde içeriği değiştiren temizleme veya silme araçlarını kullanmayın."
      },
      {
        "heading": "2. Google Drive ile tarayıp PDF olarak kaydedin",
        "body": "Google Drive uygulamasını açın ve kamera/tarama seçeneğini kullanın. Kamerayı belgeye doğrultup çekimi yapın. Kırpma sınırlarını gözden geçirin; gerekiyorsa döndürme ve kırpma kontrolleriyle sayfayı düzeltin. Birden fazla sayfa varsa ekleme seçeneğiyle devam edin. İşiniz bittiğinde dosya biçimini PDF seçip adını ve kaydedileceği klasörü belirleyin.\n\nGoogle'ın resmi tarama yardımında bu işlem adımları yer alıyor. Bir düğmeyi bulamıyorsanız farklı bir uygulamadaki benzer simgeye basmak yerine Drive'ın güncel yardımını açın. Yanlışlıkla boş veya bulanık sayfa eklediyseniz dosyayı göndermeden önce ilgili sayfayı tekrar çekin."
      },
      {
        "heading": "3. Çok sayfalı belgede kontrol sırası oluşturun",
        "body": "Örneğin üç sayfalık bir evrak hazırladığınızı düşünün. Önce üç sayfanın da dosyada bulunduğunu sayın. Ardından ilk sayfanın gerçekten başlık sayfası, son sayfanın gerçekten son sayfa olduğunu kontrol edin. Belgenin arka yüzünde bilgi varsa onu atlamayın. “Üç fotoğraf çektim” ile “tam bir belge hazırladım” aynı kontrol değildir.\n\nYakınlaştırıp isim, tarih, sayfa numarası ve tutar gibi alanları tek tek okuyun. Bir satırı siz zor okuyorsanız karşı tarafın da zorlanabileceğini varsayın. Sorunu daha sonra filtrelerle düzeltmeye çalışmak yerine kötü sayfayı yeniden çekmek çoğu zaman daha anlaşılır bir iş akışıdır."
      },
      {
        "heading": "4. Dosya adını ve paylaşımı düşünerek seçin",
        "body": "“Tarama123” gibi bir ad yerine tarih ve belge türünü kullanın: “2026-11-07-internet-faturasi.pdf” gibi. Bu yalnızca örnektir; dosya adına kimlik numarası veya ihtiyaç olmayan kişisel bilgi koymayın. Aynı evrakın farklı sürümleri varsa sonuna kısa bir sürüm bilgisi eklemek yanlış dosyayı göndermeyi önler.\n\nPaylaşmadan önce alıcının adresini kontrol edin. Dosyayı ek olarak mı göndereceksiniz, sınırlı erişimli bağlantı mı paylaşacaksınız? Bir bağlantı kullanıyorsanız erişimin kimlere açık olduğuna bakın. Herkese açık bağlantı oluşturarak sorunu hızlı çözmeye çalışmak, özel evrak için uygun olmayabilir. Gönderimden önce dosyayı bir kez kendiniz açın."
      },
      {
        "heading": "Dosya büyükse veya yazılar okunmuyorsa",
        "body": "Dosya boyutu sınırını aşıyorsanız önce gereksiz boş sayfa bulunup bulunmadığına bakın. Sonra kullandığınız uygulamanın sunduğu kalite veya dışa aktarma seçeneklerini inceleyin. Küçültme yaptıktan sonra yalnızca dosya boyutuna değil, küçük yazıların hâlâ okunmasına da bakın. Orijinal taramayı ayrı saklayarak deneme yapmak geri dönüşü kolaylaştırır.\n\nPDF yapmak belgenin resmen onaylandığı anlamına gelir mi? Hayır; kabul koşullarını belgeyi isteyen kurum belirler. Taranmış kopya ile imzalı asıl belgenin aynı şekilde kabul edileceğini varsaymayın.\n\nKağıdı hemen atmalı mıyım? Dijital dosyayı doğrulamadan ve aslının gerekli olup olmadığını öğrenmeden atmayın. İyi bir taramanın son adımı gönder düğmesi değil, dosyanın eksiksiz olduğundan emin olmaktır."
      }
    ],
    "sources": [
      {
        "label": "Google Drive Yardım: Android'de belge tarama",
        "url": "https://support.google.com/drive/answer/3145835?hl=tr&co=GENIE.Platform%3DAndroid"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "tr",
    "slug": "tr/google-maps-cevrimdisi-harita",
    "title": "Google Maps çevrimdışı harita: Yola çıkmadan hazırlık",
    "excerpt": "İnternet olmadan harita kullanmak için bölgeyi indirin, yolun tamamını kapsayın ve çevrimdışı navigasyonun sınırlarını önceden kontrol edin.",
    "image": "/blog-assets/maps-guide-v1-1200.webp",
    "imageAlt": "Dağ manzarası önünde ahşap masadaki kağıt yol haritası, pusula ve harita gösteren telefon",
    "relatedSlugs": [
      "tr/telefon-depolama-alani-dolu",
      "tr/goruntulu-gorusme-mobil-veri"
    ],
    "sections": [
      {
        "heading": "İnternet kesilmeden önce hazırlayın",
        "body": "Yeni bir şehirde adres ararken mobil bağlantı kesilmesi can sıkabilir. Çevrimdışı harita, uygun bölgelerde önceden indirdiğiniz alanı bağlantınız olmadığında kullanmanıza yardımcı olur. Hazırlığı havaalanında bağlantı ararken veya yola çıktıktan sonra yapmak yerine evde tamamlayın. Böylece indirme, boş alan ve uygulama ayarlarını sakin biçimde kontrol edebilirsiniz.\n\nÖnce üç noktayı not edin: başlangıç yeriniz, kalacağınız adres ve gitmeyi planladığınız en uzak nokta. Harita kutusunu sadece otelin çevresine sıkıştırırsanız yolculuğun önemli bir kısmı dışarıda kalabilir. Aşağıdaki plan şehir gezisi hazırlığı içindir; dağ yürüyüşü veya acil durum navigasyonu için özel ekipman ve güvenlik planının yerine geçmez."
      },
      {
        "heading": "1. İndireceğiniz alanı seçin",
        "body": "Android'de Google Maps'i internet bağlantısı varken açın. Profil resminizden Çevrimdışı haritalar bölümüne girip kendi haritanızı seçme seçeneğini kullanın. Kutuyu ihtiyacınız olan alanı kapsayacak biçimde ayarlayın ve indirmeyi başlatın. Google bazı ülke ve bölgelerde çevrimdışı indirmenin bulunmayabileceğini belirtiyor; seçenek görünmüyorsa ilgili bölge için destek durumunu kontrol edin.\n\nBütün ülkeyi indirmeye çalışmak yerine yolculuğunuzun gerçek alanını seçin. Örneğin şehir merkeziyle havaalanı arasında seyahat edecekseniz ikisini ve aradaki yolu kapsayın. Olası bir sapma için de makul pay bırakın. Uygulamanın gösterdiği indirme boyutunu, telefonunuzdaki boş alanla karşılaştırın."
      },
      {
        "heading": "2. Nelerin çevrimdışı çalışmadığını bilin",
        "body": "Google'ın açıklamasına göre çevrimdışıyken toplu taşıma, bisiklet ve yaya yol tarifleri kullanılamaz; sürüşte trafik bilgileri ve alternatif rotalar da bulunmaz. Sürüş rotasının tamamının indirilen alan içinde olması gerekir. Bu nedenle çevrimdışı haritayı canlı trafik hizmetinin aynısı gibi düşünmeyin.\n\nBir şehirde otobüs kullanacaksanız durak adlarını ve planladığınız hattı ayrıca kaydedin, güncel sefer bilgisini bağlantınız varken resmi işletmeciden kontrol edin. Haritada görünen bir yerin açık olduğunu, yolda çalışma bulunmadığını veya bütün güzergahların hâlâ uygun olduğunu yalnızca eski indirmeye dayanarak varsaymayın."
      },
      {
        "heading": "3. Yola çıkmadan küçük bir deneme yapın",
        "body": "İndirme tamamlandıktan sonra harita listesini açıp kaydı bulun. Ardından güvenli bir yerde, henüz hareket etmeden bağlantıyı kapatıp hedef adresi bulmayı deneyin. Konum hizmetlerini açık tutun ve kendi cihazınızda nasıl davrandığını gözlemleyin. İşiniz bitince bağlantıyı yeniden açın. Denemeyi araç kullanırken yapmayın.\n\nSadece haritanın göründüğünü kontrol etmekle yetinmeyin. Kalacağınız adresi arayın, yakınındaki cadde adını okuyun ve başlangıç noktanızla birlikte ekranda görebildiğinize bakın. Beklediğiniz özellik çalışmıyorsa bunu seyahat sırasında öğrenmek yerine hazırlık aşamasında fark etmiş olursunuz."
      },
      {
        "heading": "4. Adresleri ayrı bir yerde de saklayın",
        "body": "Önemli adresleri telefonunuzdaki bir nota açık metin olarak yazın. Otel adı, sokak, kapı numarası ve gerekiyorsa yerel dilde yazılışı aynı notta dursun. Bir ekran görüntüsü de yararlı olabilir; ancak yalnızca küçük bir harita görüntüsüne güvenmeyin. Sokak adlarının okunabildiğini kontrol edin.\n\nÖrnek bir seyahat notu dört satırdan oluşabilir: konaklama adresi, rezervasyon iletişimi, varış noktası ve dönüş buluşma yeri. Notun çevrimdışıyken açılıp açılmadığını da deneyin. Bir başka kişiye adres göstermeniz gerektiğinde bu kısa kayıt, uygulama içinde farklı ekranlar arasında dolaşmaktan daha pratik olur."
      },
      {
        "heading": "Sık sorulanlar ve dönüşte yapılacaklar",
        "body": "Haritayı bir kez indirmek yeterli mi? Seyahatten önce Çevrimdışı haritalar bölümündeki güncelleme ve son kullanma bilgilerini inceleyin. İndirmenin güncel olduğundan emin olun. Eski bir gezi için tuttuğunuz alanı yeni yolculuğa uygun sanmayın.\n\nÇevrimdışı harita bütün internet masraflarını kaldırır mı? Hayır. Diğer uygulamalar, mesajlar ve çevrimiçi hizmetler veri kullanmaya devam edebilir. Yurt dışına çıkıyorsanız operatörünüzün dolaşım koşullarını ayrıca öğrenin.\n\nDöndükten sonra kullanılmayan indirmeleri gözden geçirin. Adres notlarından özel bilgileri gereksiz yere paylaşmadığınızdan emin olun. Bir sonraki yolculuk için aynı kontrol sırasını kullanabilirsiniz: alanı seç, indir, güncelliğini kontrol et, çevrimdışı dene ve önemli adresleri ayrı kaydet."
      }
    ],
    "sources": [
      {
        "label": "Google Maps Yardım: Çevrimdışı haritalar ve kullanım sınırları",
        "url": "https://support.google.com/maps/answer/6291838?hl=tr&co=GENIE.Platform%3DAndroid"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "en",
    "slug": "en/chrome-live-caption-guide",
    "title": "Chrome Live Caption: Read Video Audio and Fix Missing Captions",
    "excerpt": "Turn on Live Caption in desktop Chrome, choose the right language and troubleshoot an empty caption bubble. Understand captions versus translation.",
    "image": "/blog-assets/captions-guide-v1-1200.webp",
    "imageAlt": "A person watching a nature video with illustrative caption bars on a laptop in a warmly lit room",
    "relatedSlugs": [
      "en/practise-english-speaking-alone",
      "en/prepare-for-a-video-chat"
    ],
    "sections": [
      {
        "heading": "Start with the kind of help you need",
        "body": "You may want to follow a tutorial in a noisy room, catch an unfamiliar phrase, or read along with spoken audio. These needs sound similar, but they do not always require the same feature. Captions present speech as text. Translation changes text into another language. A transcript is a separate record you can return to. Do not assume that turning on one feature automatically provides all three.\n\nThis guide focuses on Live Caption in desktop Chrome. It is a practical setup and checking routine, not a promise of perfect transcription. Start with a short, clearly spoken clip you already understand. That makes it easier to tell whether the feature is working before you depend on it for unfamiliar material."
      },
      {
        "heading": "Enable Live Caption and select the spoken language",
        "body": "On Windows or Mac, open Chrome Settings, then Accessibility, and turn on Live Caption. Use the language controls to add a supported language and select your preferred caption language. Let any language download finish before testing. Menu placement may differ on other platforms; Google's linked guide includes separate instructions for Linux and Chromebook.\n\nPlay audio in Chrome and look for the caption bubble. The bubble can be moved so it does not cover an important part of the video. For autoplaying media, Google's instructions say to turn the video's volume on. Check the actual language being spoken rather than choosing your reading language and expecting automatic translation."
      },
      {
        "heading": "Run a controlled one-minute test",
        "body": "Choose a clip with one speaker, little background music and a familiar subject. Listen to a short sentence, pause, and compare it with the displayed text. Then test the material you originally wanted to watch. This separates a setup problem from a difficult recording. A quiet interview and a fast conversation with overlapping voices are not equally useful test cases.\n\nFor example, if captions appear on a simple tutorial but fail to make sense during a crowded discussion, do not immediately reinstall the browser. First compare the recording quality and spoken language. Write down which clip works and which does not. Those observations are more useful than repeatedly toggling every accessibility setting."
      },
      {
        "heading": "When the bubble stays empty",
        "body": "Check the basics in a consistent order: confirm that Live Caption is enabled, check the selected language, make sure the language download has completed, and play a second clip with audible speech. If the issue persists, review Chrome's official help and your browser version. Save work before restarting the browser so a troubleshooting step does not cost an unfinished form or document.\n\nAvoid installing a random caption extension simply because a search result promises a fix. An extension may introduce new permissions without addressing the original problem. If you ask for technical help, include your operating system, Chrome version, selected caption language and whether the problem affects one site or every test clip. Do not include private meeting recordings."
      },
      {
        "heading": "Use captions actively when learning",
        "body": "Try a three-pass exercise with material you are allowed to use. First listen to twenty seconds without reading. Next replay it while reading the captions. Finally explain the idea aloud in your own words. The goal is to understand the meaning, not to memorise every automatically generated word.\n\nKeep a small vocabulary note with the phrase, what you think it means and one sentence of your own. Verify unfamiliar words with a reliable dictionary or the speaker's published transcript where available. If a name, number or technical term looks odd, replay that part rather than copying the caption as a confirmed fact. This exercise is an editorial suggestion, not a measured learning guarantee."
      },
      {
        "heading": "Privacy, translation and common questions",
        "body": "Google distinguishes local Live Caption processing from Live Translate, which can send captions to Google for translation. Read the setting you are enabling, especially when working with private material. A live caption display should not be treated as an approved meeting record or as permission to capture somebody else's conversation.\n\nWill captions understand every speaker perfectly? Do not rely on that. Verify important details against the original audio or an authoritative written version. Can they replace a professionally prepared accessibility resource? Treat them as one available tool and consider the needs of the person using them.\n\nWhen you finish, test your preferred bubble position and text appearance with the content you actually watch. A readable setup that stays out of the way is more useful than a feature left on without checking its output."
      }
    ],
    "sources": [
      {
        "label": "Google Chrome Help: Manage captions and translations",
        "url": "https://support.google.com/chrome/answer/10538231?hl=en"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "en",
    "slug": "en/transfer-android-photos-to-windows-usb",
    "title": "Transfer Android Photos to Windows by USB Without Losing Files",
    "excerpt": "Copy photos from Android to a Windows PC, fix a charge-only connection and verify your backup before deleting anything from your phone.",
    "image": "/blog-assets/transfer-guide-v1-1200.webp",
    "imageAlt": "A smartphone connected to a silver laptop with a USB cable beside printed photographs",
    "relatedSlugs": [
      "en/online-chat-privacy-checklist",
      "en/protect-your-messaging-accounts"
    ],
    "sections": [
      {
        "heading": "Use a copy-first workflow",
        "body": "Moving a photo collection is less stressful when you separate copying from deleting. First create a second copy on the computer, then check that it works, and only afterwards decide what should remain on the phone. This avoids turning one interrupted transfer into a missing collection.\n\nThe steps below describe a USB transfer from Android to Windows. They do not assume that every picture shown in your gallery is stored locally on the phone. Before starting, pick three recent photos and one short video that you know are on the device. Use that small group as your trial batch. You can transfer the larger collection once the route is clear."
      },
      {
        "heading": "Prepare the destination before connecting",
        "body": "Create an easy-to-find folder on the PC, such as Pictures, Phone backup, then a dated subfolder. Check that the computer has enough free space for the collection you intend to copy. If you share the computer, choose an account and folder appropriate for private photographs. Avoid a public desktop folder that other people use casually.\n\nKeep the phone and laptop on a stable surface where the cable will not be pulled. If a long session is likely, plan around battery life and other work. Closing a transfer window because you need to rush out is an avoidable source of uncertainty. Decide whether you are copying one trip, one month or the entire local camera folder."
      },
      {
        "heading": "Connect and choose File Transfer",
        "body": "Unlock the Android phone and connect it to the computer with a USB cable that supports data. On the phone, open the USB charging notification and select File Transfer under the USB-use options. Open the device in Windows and locate the files you want. Camera photographs are often in a DCIM folder, but other apps may store images elsewhere.\n\nCopy the trial batch into your prepared destination. Google's official Android instructions describe the USB permission choice and recommend ejecting the device from Windows when finished. A charging indicator alone does not prove that file transfer has been enabled or that the cable can carry data."
      },
      {
        "heading": "If Windows cannot see the pictures",
        "body": "First unlock the phone again and check its USB mode. Then try another data-capable cable or USB port. Google notes that some USB cables cannot transfer files. Change one thing at a time so you can identify what made the device appear. If another computer is available and trusted, a comparison can help separate a phone connection problem from a PC problem.\n\nIf some photographs appear but others do not, check where the missing items are actually stored. A gallery can show media from different folders or online services. Do not delete unfamiliar folders to make the list simpler. Write down the missing date range or album name and investigate that specific group. Avoid unnecessary developer settings or factory resets for an ordinary file-copy task."
      },
      {
        "heading": "Verify the backup before cleaning up",
        "body": "Open several copied photos from the computer's destination folder, not from the phone window. View a portrait, a landscape and an older image at a larger size. Play the copied video and seek to a point near the end. Compare the number of selected files with the copied batch, and investigate any skipped-file or duplicate-name prompt.\n\nFor important memories, one extra location is sensible: another drive or a backup service you already understand. The key is that you can find and open the copy. A folder with the right name is not enough. Keep a brief note of the date range you transferred so you do not have to guess next time."
      },
      {
        "heading": "A repeatable monthly routine",
        "body": "Create a new dated folder, copy a manageable batch, check it and record what you completed. If Windows asks whether to replace a file with the same name, compare the files before choosing. Different images can have similar names, especially when several devices are involved. Keeping separate device folders reduces confusion.\n\nDoes copying by USB automatically remove the originals? A copy operation should leave the source in place; deliberately choose copy rather than cut or move. Will this save every image in a cloud gallery? Only files available through the selected local storage are part of this transfer.\n\nFinish by safely disconnecting the device. If you later remove phone copies, review the behaviour of your gallery and cloud backup service first so that a local cleanup does not unintentionally remove a synced copy elsewhere."
      }
    ],
    "sources": [
      {
        "label": "Google Android Help: Transfer files between a computer and Android",
        "url": "https://support.google.com/android/answer/9064445?hl=en"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "en",
    "slug": "en/stop-unwanted-chrome-notifications",
    "title": "Stop Unwanted Chrome Notifications Without Blocking Everything",
    "excerpt": "Find which website sends unwanted alerts, revoke its notification permission and distinguish browser notifications from pop-ups and app messages.",
    "image": "/blog-assets/notifications-guide-v1-1200.webp",
    "imageAlt": "A phone with illustrative notification cards beside a small desk bell on a lavender surface",
    "relatedSlugs": [
      "en/online-chat-privacy-checklist",
      "en/contact-a-profile-safely"
    ],
    "sections": [
      {
        "heading": "Identify the sender before changing settings",
        "body": "An unexpected alert can look as though it comes from your computer even when it was sent by a website. Before tapping it, look for the browser name and website address shown on the notification. Note those details without opening the alert's button. Your first task is to identify the source, not to follow the message's instructions.\n\nThis guide focuses on unwanted website notifications in desktop Chrome. A new browser tab, an advertisement inside a page and a message from a separate app are different things. They may need different controls. If you disable the wrong category, the unwanted message may continue while useful reminders disappear."
      },
      {
        "heading": "Review Chrome's notification permissions",
        "body": "Open Chrome Settings, then Privacy and security, Site Settings and Notifications. Review the sites allowed to send notifications. Locate the address you noted and change its permission to block notifications. Google's help also explains how to add an address to the blocked list and choose a default notification behaviour.\n\nRead the full address carefully. Similar-looking names can refer to different sites. If you use more than one Chrome profile, inspect the profile associated with the alert. There is no need to erase your entire browsing history just to revoke one website's notification permission."
      },
      {
        "heading": "Keep the alerts you actually use",
        "body": "Make a short decision list before changing every entry. You may want calendar reminders from one service and no alerts from a shopping page you visited once. Review unfamiliar entries first, then decide whether the remaining services genuinely need to interrupt you. A more selective list is easier to maintain than a list of permissions granted automatically.\n\nFor example, someone who uses a browser calendar for work might keep that permission and block a news site that sends frequent headlines. Someone else may prefer checking both services manually. The useful question is whether an alert helps you take action at the right time, not whether the site is familiar."
      },
      {
        "heading": "Distinguish notifications from pop-ups",
        "body": "If a message appears as a system-style card outside the page, investigate notification permissions. If a click opens a separate window or tab, inspect Chrome's pop-up controls instead. If the content stays inside the page you are viewing, it may be part of that site's design. Google's documentation treats notifications and pop-ups separately.\n\nA simple test is to note exactly where the message appears and which action preceded it. Do not keep clicking the same misleading button to reproduce it. If the notification names a completely different application, use that application's settings. Changing Chrome permissions will not necessarily affect alerts generated elsewhere."
      },
      {
        "heading": "Do not turn an alarming message into an installation",
        "body": "A notification claiming that a device needs urgent repair is not itself evidence of a diagnosed problem. Do not install a suggested program or provide a password just because an alert creates pressure. If you are concerned about an account, open the service through the official app or an address you normally use and check there.\n\nIf you already followed a link, separate what happened from what you fear happened. Did you only view a page, download a file, run an installer or enter credentials? These are different situations. Use the official security and recovery guidance for the affected service, and give a support person a factual description rather than forwarding sensitive account details."
      },
      {
        "heading": "Confirm the fix and make future prompts easier",
        "body": "After blocking the unwanted sender, continue using the browser and check whether that site's new alerts stop. An old alert may still be sitting in the operating system's notification history; clear it after noting the source. If new alerts continue, look for another address or browser profile instead of assuming the first change failed.\n\nChrome offers quieter permission prompts, and you can also choose a stricter default if you do not need website notifications. Read permission requests before accepting them. A page asking you to allow notifications is asking for a lasting capability, not simply asking whether you want to continue reading.\n\nWill blocking notifications delete my account? It changes a browser permission, not your membership of that website. Can I turn useful notifications back on later? Revisit the site's permission setting and allow it deliberately. The aim is control over interruptions, not losing access to the services you use."
      }
    ],
    "sources": [
      {
        "label": "Google Chrome Help: Website notification settings",
        "url": "https://support.google.com/chrome/answer/3220216?hl=en"
      },
      {
        "label": "Google Chrome Help: Pop-up controls",
        "url": "https://support.google.com/chrome/answer/95472?hl=en"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "ur",
    "slug": "gmail-storage-full-space-guide",
    "title": "Gmail کی جگہ بھر گئی؟ ضروری ای میل بچا کر جگہ خالی کریں",
    "excerpt": "Google اکاؤنٹ کی اسٹوریج، بڑی اٹیچمنٹ اور غیر ضروری فائلیں الگ پہچانیں۔ حذف کرنے سے پہلے نقل محفوظ کریں اور آخر میں ای میل کی آزمائش کریں۔",
    "image": "/blog-assets/mail-guide-v1-1200.webp",
    "imageAlt": "لکڑی کے تین خانوں میں ترتیب سے رکھے لفافے اور ایک خالی خانہ",
    "relatedSlugs": [
      "whatsapp-account-security-guide-pakistan",
      "android-battery-saving-guide"
    ],
    "sections": [
      {
        "heading": "فون کی جگہ اور Google اکاؤنٹ کی جگہ الگ ہیں",
        "body": "اگر Gmail جگہ ختم ہونے کا پیغام دکھائے تو فوراً فون کی تمام تصاویر نہ مٹائیں۔ پہلے دیکھیں کہ انتباہ کس اکاؤنٹ کا ہے اور کس قسم کی اسٹوریج بھری ہے۔ فون میں خالی جگہ ہونے کے باوجود Google اکاؤنٹ کی حد پوری ہو سکتی ہے۔ اسی طرح فون کی صفائی ضروری نہیں کہ آپ کی ای میل کے لیے جگہ پیدا کرے۔\n\nGoogle کی رہنمائی کے مطابق اکاؤنٹ کی جگہ Gmail، Drive، Photos اور متعلقہ بیک اپ کے درمیان استعمال ہوتی ہے۔ حد پوری ہونے پر ای میل بھیجنے اور وصول کرنے میں رکاوٹ آ سکتی ہے۔ اس لیے ابتدا اکاؤنٹ کی اسٹوریج تقسیم دیکھنے سے کریں۔ یہ جاننا کہ سب سے زیادہ جگہ کہاں استعمال ہو رہی ہے، بے مقصد حذف کرنے سے بہتر ہے۔"
      },
      {
        "heading": "پہلے اہم چیزوں کی فہرست بنائیں",
        "body": "اپنی ضروری ای میل کے چند نمونے سوچیں: ملازمت کی دستاویز، تعلیمی رسید، سفر کی بکنگ یا گھر کے کسی کام کا ریکارڈ۔ ان پیغامات کو شناخت کیے بغیر سارے پرانے پیغامات ایک ساتھ منتخب نہ کریں۔ پرانا ہونا، غیر ضروری ہونے کے برابر نہیں۔\n\nاگر کسی اٹیچمنٹ کی الگ نقل رکھنی ہے تو اسے اپنے قابل اعتماد کمپیوٹر یا مناسب جگہ محفوظ کریں، پھر وہاں سے کھول کر دیکھیں۔ صرف فائل کا نام نظر آنا کافی نہیں۔ فائل صحیح کھل رہی ہے اور مکمل ہے، یہ جانچنے کے بعد ہی اصل پیغام کے بارے میں فیصلہ کریں۔ یہ تیاری چند منٹ لیتی ہے مگر غلطی سے ضروری ریکارڈ حذف ہونے کا امکان کم کرتی ہے۔"
      },
      {
        "heading": "بڑی اٹیچمنٹ والے پیغامات تلاش کریں",
        "body": "Gmail کے تلاش خانے میں has:attachment larger:10M لکھ کر بڑی اٹیچمنٹ والے پیغامات کی چھان بین شروع کر سکتے ہیں۔ یہ Google کے تلاش آپریٹرز استعمال کرنے کی ایک مثال ہے؛ اس کا مطلب یہ نہیں کہ نتائج میں آنے والی ہر ای میل غیر ضروری ہے۔ پیغام، بھیجنے والے اور منسلک فائل کو دیکھ کر الگ فیصلہ کریں۔\n\nمثلاً پرانی تقریب کی ویڈیو کی کئی نقلیں آپ کے پاس پہلے سے محفوظ ہوں، لیکن اسی فہرست میں اہم معاہدہ بھی ہو سکتا ہے۔ پہلے صرف چند معلوم غیر ضروری پیغامات منتخب کریں۔ اگر جگہ کا بڑا حصہ Photos یا Drive استعمال کر رہا ہے تو صرف ای میل صاف کرتے رہنے سے مطلوبہ فائدہ نہیں ہوگا۔"
      },
      {
        "heading": "کوڑے دان خالی کرنے سے پہلے آخری جائزہ",
        "body": "Google کے مطابق Trash اور Spam میں موجود مواد بھی جگہ استعمال کر سکتا ہے۔ انہیں مستقل صاف کرنے سے پہلے دیکھیں کہ کوئی درست پیغام غلطی سے وہاں تو نہیں پہنچا۔ مستقل حذف کرنے کا مطلب سمجھیں؛ اسے محض فہرست سے چھپانے کا طریقہ نہ سمجھیں۔ بڑی تعداد میں فائلیں مٹانے کے بعد اسٹوریج کے اعداد فوراً بدلنا بھی ضروری نہیں۔\n\nاپنی صفائی کا ایک سادہ نوٹ رکھیں: کس تاریخ کو کون سی قسم کی فائل ہٹائی اور اہم نقل کہاں محفوظ کی۔ اگر بعد میں کوئی دستاویز چاہیے ہو تو اس نوٹ سے تلاش آسان ہوگی۔ ہر چند منٹ بعد مزید مواد حذف کرنے کے بجائے پہلے دیکھیں کہ پچھلے عمل کا نتیجہ ظاہر ہوا یا نہیں۔"
      },
      {
        "heading": "آخر میں وصولی اور بھیجنے کی آزمائش کریں",
        "body": "جگہ خالی ہونے کے بعد اپنے کسی دوسرے اکاؤنٹ یا قابل اعتماد شخص کی مدد سے ایک مختصر آزمائشی ای میل بھیجیں اور جواب وصول کریں۔ اس میں کوئی خفیہ معلومات شامل نہ کریں۔ اگر نئی ای میل آ رہی ہے تو بنیادی کام دوبارہ چلنے کا اشارہ ملتا ہے۔ پرانے ناکام پیغام کے خود بخود واپس آ جانے پر بھروسا نہ کریں؛ ضروری بھیجنے والے سے دوبارہ بھیجنے کو کہیں۔\n\nاگر مسئلہ برقرار رہے تو اسی اکاؤنٹ کی جگہ اور Gmail کا موجودہ پیغام دوبارہ دیکھیں۔ صرف فون کی ایپ بند کر کے کھولنے سے اکاؤنٹ کی حد نہیں بڑھتی۔ مدد لیتے وقت انتباہ کا متن بتائیں، اپنا پاس ورڈ یا تصدیقی کوڈ نہیں۔"
      },
      {
        "heading": "دوبارہ بھرنے سے بچنے کا چھوٹا معمول",
        "body": "ہر ماہ دس منٹ پرانی بڑی اٹیچمنٹ اور غیر ضروری ڈاؤن لوڈ کے جائزے کے لیے رکھیں۔ ہر خبرنامہ یا رسید فوراً حذف کرنا ضروری نہیں؛ اپنی ضرورت کے مطابق ترتیب بنائیں۔ کام کے ریکارڈ اور عارضی اشتہاری مواد کے لیے ایک ہی فیصلہ نہ کریں۔\n\nکیا مزید جگہ خریدنا لازمی ہے؟ نہیں، پہلے دیکھیں کہ واقعی ضروری مواد کتنا ہے۔ اگر سب کچھ رکھنا ضروری ہو تو اپنے استعمال اور بجٹ کے مطابق موجودہ سرکاری اختیارات دیکھ سکتے ہیں۔ کیا صرف Inbox صاف کرنا کافی ہے؟ ضروری نہیں، اصل سوال پورے اکاؤنٹ میں استعمال ہونے والی جگہ ہے۔ ایک اچھی صفائی وہ ہے جس کے بعد ای میل بھی کام کرے اور ضروری ریکارڈ بھی آپ کو مل سکے۔"
      }
    ],
    "sources": [
      {
        "label": "Google: Gmail، Drive اور Photos کی اسٹوریج",
        "url": "https://support.google.com/mail/answer/6374270?hl=en"
      },
      {
        "label": "Google: Gmail میں تلاش کے آپریٹرز",
        "url": "https://support.google.com/mail/answer/7190?hl=en"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "ur",
    "slug": "android-qr-code-scan-guide",
    "title": "Android پر QR کوڈ کیسے اسکین کریں؟ کیمرہ، لنک اور عام مسائل",
    "excerpt": "QR کوڈ پڑھنے کے لیے پہلے فون کا کیمرہ آزمائیں، واضح تصویر بنائیں اور کھلنے والے پتے کی تصدیق کریں۔ غیر ضروری اسکینر ایپ سے پہلے یہ مراحل دیکھیں۔",
    "image": "/blog-assets/qr-guide-v1-1200.webp",
    "imageAlt": "کیفے کی میز پر QR مینو کارڈ کی طرف کیا گیا فون، پس منظر میں پیسٹری",
    "relatedSlugs": [
      "online-scam-messages-pakistan",
      "profile-se-raabta-safety-guide"
    ],
    "sections": [
      {
        "heading": "کوڈ پڑھنا اور اس پر عمل کرنا الگ مرحلے ہیں",
        "body": "ریستوران کا مینو، کسی جگہ کی معلومات یا وائی فائی کی تفصیل ایک QR کوڈ کے ذریعے کھل سکتی ہے۔ مگر کوڈ پہچان لینا اس کے اندر موجود لنک کی درستگی کی ضمانت نہیں۔ پہلے فون سے اسے پڑھیں، پھر دیکھیں کہ وہ آپ کو کہاں لے جانا چاہتا ہے۔ اس چھوٹے وقفے سے غیر متوقع صفحہ کھولنے سے پہلے فیصلہ کرنے کا موقع ملتا ہے۔\n\nیہ رہنمائی Android صارفین کے لیے ہے۔ ہر کمپنی کے کیمرے اور مینو مختلف ہو سکتے ہیں۔ Google Pixel کی سرکاری ہدایات ایک واضح مثال دیتی ہیں، لیکن آپ کے فون پر بٹن کا نام یا جگہ الگ ہو سکتی ہے۔ پہلے موجود کیمرہ آزمائیں؛ فوراً نئی ایپ انسٹال کرنا ضروری نہ سمجھیں۔"
      },
      {
        "heading": "کیمرے سے پہلا تجربہ",
        "body": "کیمرہ کھولیں اور پورا مربع فریم کے اندر رکھیں۔ فون کو چند لمحے ساکن رکھیں تاکہ فوکس درست ہو۔ حمایت یافتہ کیمرے میں ایک لنک یا اطلاع ظاہر ہو سکتی ہے؛ عام طور پر تصویر کھینچنا ضروری نہیں ہوتا۔ Pixel میں Camera scan suggestions کی ترتیب بھی دیکھی جا سکتی ہے۔ بعض فون میں فوری ترتیبات میں QR اسکینر ملتا ہے۔\n\nتجربے کے لیے ایسا کوڈ منتخب کریں جس کا مقصد آپ پہلے سے جانتے ہوں، مثلاً سامنے موجود کیفے کا مینو۔ اگر لنک نہ آئے تو مسلسل شٹر دبانے کے بجائے روشنی اور فاصلے کو بہتر کریں۔ چھوٹا کوڈ فریم میں مکمل دکھائی دے؛ اسے اتنا قریب نہ لائیں کہ کیمرہ فوکس نہ کر سکے۔"
      },
      {
        "heading": "کوڈ واضح نہیں ہو رہا تو",
        "body": "چمکدار کارڈ پر روشنی کا عکس، مدھم پرنٹ یا فون کے لینز پر نشان مسئلہ پیدا کر سکتے ہیں۔ نرم کپڑے سے لینز صاف کریں اور روشنی کا زاویہ بدلیں۔ اگر کوڈ دوسرے فون کی اسکرین پر ہے تو دونوں اسکرینوں کے زاویے سے پیدا ہونے والی چمک کم کریں۔ ہر تبدیلی کے بعد ایک بار سکون سے کوشش کریں۔\n\nاگر صرف ایک کوڈ نہیں پڑھا جا رہا لیکن دوسرے پڑھ جاتے ہیں تو ممکن ہے وہ خاص پرنٹ خراب ہو۔ متعلقہ جگہ سے عام ویب پتہ یا نیا کارڈ مانگنا مناسب متبادل ہے۔ فون کو مکمل ری سیٹ کرنا یا بہت سی اسکینر ایپس آزمانا اس مرحلے پر غیر ضروری پیچیدگی پیدا کرتا ہے۔"
      },
      {
        "heading": "لنک کھولنے سے پہلے منزل دیکھیں",
        "body": "کوڈ کے بعد دکھائی دینے والا ویب پتہ پڑھیں۔ اگر آپ مینو دیکھنا چاہتے تھے مگر صفحہ پاس ورڈ، نامعلوم ایپ یا غیر متوقع ادائیگی مانگتا ہے تو رک جائیں۔ ضرورت ہو تو عملے سے خود تصدیق کریں۔ FTC نے بھی خبردار کیا ہے کہ اصل QR کے اوپر جعلی کوڈ چسپاں کر کے لوگوں کو نقلی ویب سائٹ پر بھیجا جا سکتا ہے۔\n\nایک عام مثال میں میز پر چسپاں کوڈ کاروبار کا حصہ لگتا ہے، لیکن اس کا پتہ غیر متعلقہ نکلتا ہے۔ صرف لوگو یا خوب صورت صفحہ دیکھ کر اعتماد نہ کریں۔ اپنی مانوس ایپ یا ادارے کی معلوم ویب سائٹ سے الگ تصدیق کرنا زیادہ واضح راستہ ہے۔"
      },
      {
        "heading": "اپنے فون میں موجود تصویر والا کوڈ",
        "body": "اگر کوڈ آپ کے فون پر تصویر کی صورت میں ہے تو کیمرے کو اسی فون کی اسکرین کی طرف نہیں کر سکتے۔ حمایت یافتہ فون پر Google Lens سے تصویر کھول کر دیکھ سکتے ہیں۔ نتیجہ ملنے پر وہی اصول لاگو کریں: پہلے مقصد اور پتہ دیکھیں، پھر فیصلہ کریں۔ ذاتی معلومات والی پوری اسکرین کسی غیر متعلقہ آن لائن اسکینر پر اپ لوڈ نہ کریں۔\n\nضرورت پڑے تو بھیجنے والے سے براہ راست ویب لنک مانگیں۔ ایک جائز معلوماتی صفحہ تک پہنچنے کے لیے ہمیشہ QR لازمی نہیں ہوتا۔ آپ کا مقصد معلومات حاصل کرنا ہے، کسی خاص طریقے کو ہر صورت چلانا نہیں۔"
      },
      {
        "heading": "عام سوالات اور آخری جانچ",
        "body": "کیا ہر QR کوڈ انٹرنیٹ مانگتا ہے؟ کوڈ میں مختلف قسم کی معلومات ہو سکتی ہیں؛ ویب صفحہ کھولنے کے لیے عموماً رابطہ درکار ہوگا۔ کیا ہر Android کا کیمرہ یکساں کام کرتا ہے؟ نہیں، اپنی کمپنی کی ہدایات دیکھیں۔\n\nاگر غلط لنک کھل گیا تو کیا فون لازماً خراب ہو گیا؟ صرف صفحہ کھلنے سے یہ نتیجہ نہیں نکلتا۔ دیکھیں آپ نے آگے کیا کیا: کیا کچھ ڈاؤن لوڈ یا انسٹال کیا، یا کوئی خفیہ معلومات درج کی؟ متعلقہ صورت میں سرکاری مدد استعمال کریں۔\n\nایک قابل اعتماد معمول یاد رکھیں: پورا کوڈ دکھائیں، واضح فوکس حاصل کریں، لنک کی منزل پڑھیں اور غیر متوقع درخواست پر رک جائیں۔ جلدی کے بجائے یہ چار چھوٹے مرحلے کام کو زیادہ قابل فہم بناتے ہیں۔"
      }
    ],
    "sources": [
      {
        "label": "Google Pixel Help: QR کوڈ اسکین کرنے کے طریقے",
        "url": "https://support.google.com/pixelphone/answer/16561572?hl=en"
      },
      {
        "label": "FTC: QR کوڈ میں چھپے مشکوک لنکس",
        "url": "https://consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "ur",
    "slug": "android-hotspot-laptop-internet-guide",
    "title": "فون سے لیپ ٹاپ کو انٹرنیٹ دیں: Android ہاٹ اسپاٹ کی رہنمائی",
    "excerpt": "ہاٹ اسپاٹ کا نام اور پاس ورڈ بنائیں، لیپ ٹاپ جوڑیں اور محدود موبائل پیکج میں بڑی ڈاؤن لوڈ روکیں۔ کنکشن کے مسائل کی ترتیب وار جانچ کریں۔",
    "image": "/blog-assets/hotspot-guide-v1-1200.webp",
    "imageAlt": "شہر کی چھتوں کے سامنے بالکونی میں فون اور لیپ ٹاپ استعمال کرتا نوجوان",
    "relatedSlugs": [
      "mobile-data-saving-android-pakistan",
      "android-battery-saving-guide"
    ],
    "sections": [
      {
        "heading": "پہلے فون پر انٹرنیٹ چیک کریں",
        "body": "گھر کا انٹرنیٹ بند ہو یا باہر تھوڑی دیر کام کرنا ہو تو فون کا موبائل ڈیٹا لیپ ٹاپ کے لیے عارضی رابطہ بن سکتا ہے۔ اسے ہاٹ اسپاٹ یا tethering کہتے ہیں۔ مگر لیپ ٹاپ جوڑنے سے پہلے فون پر کوئی عام صفحہ کھول کر دیکھیں۔ فون ہی انٹرنیٹ استعمال نہیں کر پا رہا تو صرف ہاٹ اسپاٹ کا نام بدلنے سے اصل مسئلہ حل نہیں ہوگا۔\n\nاپنے موبائل پیکج کی باقی مقدار اور شرائط بھی دیکھیں۔ Google کی رہنمائی کے مطابق بعض آپریٹر tethering محدود کرتے یا اضافی چارج لگاتے ہیں۔ پاکستان میں جس نیٹ ورک کا پیکج استعمال کرتے ہیں، اسی کے سرکاری ذریعے سے اپنی موجودہ شرط معلوم کریں؛ ہر پیکج کو ایک جیسا نہ سمجھیں۔"
      },
      {
        "heading": "نام اور پاس ورڈ مقرر کر کے جوڑیں",
        "body": "Android کی ترتیبات میں Hotspot یا Tethering تلاش کریں۔ وائی فائی ہاٹ اسپاٹ کا نام پہچاننے کے قابل رکھیں، مضبوط پاس ورڈ مقرر کریں اور پاس ورڈ والی حفاظت فعال رکھیں۔ پھر لیپ ٹاپ کی وائی فائی فہرست سے وہ نام منتخب کر کے پاس ورڈ درج کریں۔ مینو کے نام فون کے ماڈل کے مطابق بدل سکتے ہیں۔\n\nنام میں اپنا پورا نام، فون نمبر یا رہائش کی تفصیل ڈالنے کی ضرورت نہیں۔ مثال کے طور پر ایک غیر ذاتی مختصر نام کافی ہے۔ پاس ورڈ صرف اس شخص یا اپنے اس آلے کو دیں جسے واقعی رابطہ چاہیے۔ کھلا، بغیر پاس ورڈ ہاٹ اسپاٹ بنانے کے بجائے پہلے محفوظ ترتیب مکمل کریں۔"
      },
      {
        "heading": "چھوٹے کام سے آزمائش شروع کریں",
        "body": "لیپ ٹاپ جوڑنے کے بعد ایک ہلکا ویب صفحہ کھولیں۔ پھر اپنا اصل کام آزمائیں، مثلاً ضروری ای میل پڑھنا یا چھوٹی دستاویز بھیجنا۔ شروع میں بڑی ویڈیو یا مکمل سافٹ ویئر اپ ڈیٹ نہ چلائیں۔ اس طرح آپ کو رابطہ کام کرنے کا اندازہ ہو جائے گا، بغیر اس کے کہ پیکج کا بڑا حصہ غیر ضروری کام میں خرچ ہو۔\n\nمثال کے طور پر پندرہ منٹ میں ایک فارم جمع کرنا ہو تو پہلے وہ فائل تیار رکھیں جس کی ضرورت ہے۔ ایک ہی وقت میں کئی بیک اپ اور ڈاؤن لوڈ چلانے کے بجائے کام مکمل کریں، تصدیقی پیغام محفوظ کریں اور رابطہ بند کر دیں۔ یہ طریقہ پیکج اور وقت دونوں کو سمجھنے میں مدد دیتا ہے۔"
      },
      {
        "heading": "پس منظر کی ڈاؤن لوڈ پر نظر رکھیں",
        "body": "کمپیوٹر پر کلاؤڈ ہم وقت سازی، گیم اپ ڈیٹ یا دوسری ڈاؤن لوڈ کھلی ہو سکتی ہیں۔ عارضی کام کے دوران غیر ضروری بڑی سرگرمی کو اسی ایپ کے کنٹرول سے روکیں۔ ضروری سکیورٹی اپ ڈیٹس مستقل بند نہ کریں؛ مناسب رابطہ ملنے پر انہیں مکمل کریں۔ اپنے نظام میں metered connection کا اختیار ہو تو اس کی وضاحت پڑھ کر استعمال کریں۔\n\nکام شروع کرنے سے پہلے اور بعد میں آپریٹر کی ایپ سے ڈیٹا کا اندازہ دیکھیں۔ فون اور آپریٹر کے اعداد مختلف وقت پر تازہ ہو سکتے ہیں، اس لیے ایک چھوٹے فرق کو فوراً خرابی نہ سمجھیں۔ روزانہ ایسا کام کرتے ہیں تو چند سیشن کا ریکارڈ آپ کے اصل استعمال کا بہتر اندازہ دے گا۔"
      },
      {
        "heading": "نام نظر نہیں آتا یا انٹرنیٹ نہیں چلتا",
        "body": "اگر ہاٹ اسپاٹ فہرست میں نہیں آ رہا تو فون کے قریب جا کر دوبارہ دیکھیں کہ وہ فعال ہے۔ اپنے فون میں مطابقت یا بینڈ کا اختیار موجود ہو تو کمپنی کی وضاحت کے مطابق اسے چیک کریں۔ پاس ورڈ کی غلطی ہو تو درست نام منتخب کر کے دوبارہ درج کریں۔ ایک ساتھ تمام نیٹ ورک سیٹنگز ری سیٹ نہ کریں۔\n\nلیپ ٹاپ جڑ گیا مگر ویب نہیں کھل رہی تو فون پر براہ راست صفحہ آزمائیں۔ فون پر بھی ناکامی ہو تو موبائل رابطہ یا پیکج دیکھیں؛ فون پر کام ہو رہا ہو تو لیپ ٹاپ کے رابطے کی طرف توجہ دیں۔ Google کے مطابق بعض Android آلات USB tethering بھی دیتے ہیں، مگر نظام کی مطابقت اور ڈیٹا کیبل ضروری ہے؛ اسے ہر کمپیوٹر کے لیے یقینی متبادل نہ سمجھیں۔"
      },
      {
        "heading": "کام کے بعد بند کریں اور نتیجہ نوٹ کریں",
        "body": "استعمال مکمل ہونے پر ہاٹ اسپاٹ بند کریں۔ اگر فون میں کوئی آلہ نہ جڑنے پر خود بند ہونے کا اختیار ہے تو اس کی ترتیب دیکھ سکتے ہیں۔ فون غیر معمولی گرم ہو تو کام روک کر عام درجہ حرارت پر آنے دیں؛ دھوپ یا بند نرم سطح پر رکھ کر طویل استعمال نہ کریں۔\n\nکیا ہاٹ اسپاٹ ہمیشہ گھر کے انٹرنیٹ جیسا ہوگا؟ نتیجہ موبائل رابطے، جگہ، آلے اور استعمال پر منحصر ہوگا۔ کیا بہت سے آلات جوڑنا بہتر ہے؟ محدود پیکج میں پہلے صرف ضروری آلہ جوڑیں۔\n\nاگلی بار کے لیے لکھ لیں کہ کہاں رابطہ بہتر تھا، کون سا کام کیا اور اندازاً کتنا ڈیٹا استعمال ہوا۔ اس چھوٹے ریکارڈ سے آپ طے کر سکیں گے کہ یہ طریقہ عارضی کام کے لیے کافی ہے یا الگ مستقل رابطہ درکار ہے۔"
      }
    ],
    "sources": [
      {
        "label": "Google Android Help: ہاٹ اسپاٹ اور tethering",
        "url": "https://support.google.com/android/answer/9059108?hl=en"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "bn",
    "slug": "bn/android-bangla-keyboard-gboard",
    "title": "Android ফোনে বাংলা কিবোর্ড: Gboard সেটআপ ও লেখার অনুশীলন",
    "excerpt": "ফোনের ভাষা না বদলেই বাংলা কিবোর্ড যোগ করুন। Gboard-এ ভাষা বদলানো, লেআউট বেছে নেওয়া ও ভুল সংশোধনের সহজ পদ্ধতি দেখুন।",
    "image": "/blog-assets/keyboard-guide-v1-1200.webp",
    "imageAlt": "নীল কাপড়ের ওপর বইয়ের পাশে স্মার্টফোনের কিবোর্ডে লিখছে দুটি হাত",
    "relatedSlugs": [
      "bn/first-online-conversation",
      "bn/whatsapp-privacy-account-security"
    ],
    "sections": [
      {
        "heading": "পুরো ফোনের ভাষা বদলানো জরুরি নয়",
        "body": "ইংরেজি মেনু ব্যবহার করতে স্বচ্ছন্দ হলেও আপনি বাংলা বার্তা লিখতে পারেন। কিবোর্ডের ভাষা আর ফোনের মেনুর ভাষা আলাদা বিষয়। Google-এর Gboard নির্দেশনায়ও বলা হয়েছে, কিবোর্ডে ভাষা যোগ করলে Android-এর মূল ভাষা বদলে যায় না। তাই শুধু বাংলা লেখার জন্য পরিচিত সব মেনু নতুন করে শেখার দরকার নেই।\n\nএই নির্দেশিকা Android-এ Gboard ব্যবহারকারীদের জন্য। ফোনে অন্য কিবোর্ড থাকলে তার নিয়ন্ত্রণ আলাদা হতে পারে। আগে দেখুন কোন কিবোর্ড চালু আছে। তারপর একটি নোটের মধ্যে অনুশীলন করুন; সরাসরি গুরুত্বপূর্ণ আবেদন বা অপরিচিত কাউকে বার্তা পাঠানোর সময় পরীক্ষা শুরু করবেন না।"
      },
      {
        "heading": "বাংলা ভাষা যোগ করার ধাপ",
        "body": "লেখা যায় এমন একটি অ্যাপ খুলে টেক্সট ঘরে চাপুন। Gboard-এর Settings থেকে Languages, তারপর Add keyboard নির্বাচন করুন। তালিকায় বাংলা খুঁজে আপনার পছন্দের উপলব্ধ লেআউট বেছে নিয়ে Done চাপুন। ভাষা ও লেআউটের নাম সংস্করণভেদে কিছুটা আলাদা দেখা যেতে পারে। বিকল্পভাবে Android Settings-এর কিবোর্ড বিভাগ থেকেও Gboard-এর ভাষার তালিকায় যাওয়া যায়।\n\nপ্রথমে একটি লেআউট নিয়ে শুরু করুন। একসঙ্গে অনেক বিকল্প যোগ করলে কোনটিতে লিখছেন তা বুঝতে অসুবিধা হতে পারে। পরীক্ষার জন্য নিজের নাম, একটি সাধারণ প্রশ্ন এবং একটি ছোট বাক্য লিখুন। দরকারি অক্ষরগুলো কোথায় আছে তা খুঁজে দেখুন; দ্রুত লেখা এখনই প্রধান লক্ষ্য নয়।"
      },
      {
        "heading": "বাংলা ও ইংরেজির মধ্যে বদলান",
        "body": "Gboard-এ স্পেসবার চেপে ধরে ভাষা বদলানোর বিকল্প পাওয়া যায়। ভাষা বদলের বোতাম চাইলে Preferences-এ তার সেটিং দেখুন। Google-এর নির্দেশনায় language switch key-এর নিয়ন্ত্রণ ব্যাখ্যা করা আছে। আপনার কিবোর্ডে বোতামটি না থাকলে প্রথমে সেটিং পরীক্ষা করুন; বারবার নতুন কিবোর্ড ইনস্টল করবেন না।\n\nএকটি বাস্তব অনুশীলন করুন: বাংলায় একটি বাক্য লিখুন, তারপর ইংরেজি ঠিকানা বা পরিচিত কোনো নাম যোগ করুন, শেষে আবার বাংলায় ফিরুন। এতে বার্তা লেখার মাঝখানে ভাষা বদলানোর কাজটি পরিষ্কার হবে। পাসওয়ার্ড বা গোপন কোড দিয়ে অনুশীলন করার দরকার নেই।"
      },
      {
        "heading": "কোন লেআউট আপনার জন্য সুবিধাজনক?",
        "body": "বাংলা অক্ষর দেখে লেখা এবং উপলব্ধ থাকলে ইংরেজি অক্ষরে উচ্চারণ লিখে বাংলা সাজেশন নেওয়া ভিন্ন অভিজ্ঞতা। আপনার সংস্করণে যে বিকল্পগুলো আছে সেগুলো ছোট পরীক্ষায় তুলনা করুন। একটি পদ্ধতিকে সবার জন্য সেরা ধরে নেবেন না। কোনটিতে কম সংশোধন করতে হচ্ছে এবং নিজের লেখা বুঝতে সুবিধা হচ্ছে সেটাই দেখুন।\n\nউদাহরণ হিসেবে একই তিনটি বাক্য দুই পদ্ধতিতে লিখে রাখতে পারেন। সময় মাপা বাধ্যতামূলক নয়। বরং নাম, যুক্তাক্ষর এবং যতিচিহ্ন ঠিক আছে কি না দেখুন। বানানের সাজেশন সুবিধাজনক হলেও ব্যক্তির নাম বা স্থানীয় শব্দ নিজের চোখে মিলিয়ে নিন। ভুল সাজেশন মেনে নিলে দ্রুত লেখা হলেও বার্তার অর্থ বদলে যেতে পারে।"
      },
      {
        "heading": "সাত দিনের ছোট অনুশীলন পরিকল্পনা",
        "body": "প্রথম দিন নিজের পরিচয় নিয়ে তিনটি বাক্য লিখুন। দ্বিতীয় দিন কারও খোঁজ নেওয়ার ছোট বার্তা, তৃতীয় দিন বাজারের তালিকা এবং চতুর্থ দিন কোনো কাজের সময় লিখুন। পঞ্চম দিন বাংলা বাক্যের মধ্যে ইংরেজি নাম যোগ করার অনুশীলন করুন। ষষ্ঠ দিন পুরোনো ভুলগুলো ঠিক করুন, আর সপ্তম দিন একটি সম্পূর্ণ ছোট অনুচ্ছেদ লিখে আবার পড়ুন।\n\nএটি অভ্যাস তৈরির একটি প্রস্তাবিত পরিকল্পনা, নির্দিষ্ট সময়ে দক্ষ হওয়ার প্রতিশ্রুতি নয়। প্রতিদিন পাঁচ মিনিট যথেষ্ট মনে হলে সেখান থেকেই শুরু করুন। লেখার পর একবার উচ্চস্বরে পড়লে কোথায় শব্দ বাদ গেছে বা বাক্য অস্পষ্ট হয়েছে তা সহজে ধরতে পারেন।"
      },
      {
        "heading": "সাজেশন ভুল হলে বা কিবোর্ড না এলে",
        "body": "প্রথমে দেখুন সঠিক ভাষা নির্বাচিত আছে কি না এবং যে অ্যাপে লিখছেন সেখানে লেখার ঘর সক্রিয় কি না। অন্য একটি সাধারণ নোট অ্যাপে চেষ্টা করুন। শুধু একটি অ্যাপে সমস্যা হলে কিবোর্ডের সব সেটিং বদলানোর আগে সেই অ্যাপের আচরণ আলাদা করে দেখুন। সমস্যা জানাতে ফোনের মডেল, কিবোর্ডের নাম ও কী ঘটছে তা লিখে রাখুন।\n\nকথা বলে বাংলা লেখা যাবে? Gboard সব ভাষায় একই সুবিধা দেয় না; আপনার ভাষায় voice typing-এর সমর্থন পরীক্ষা করুন। বাংলা কিবোর্ড যোগ করলে ইংরেজি হারিয়ে যাবে? ভাষার তালিকায় ইংরেজি রাখলে প্রয়োজনে বদলে ব্যবহার করতে পারবেন।\n\nকোনো নতুন কিবোর্ড ব্যবহার করলে তার প্রকাশক ও অনুমতিগুলো পড়ুন। শেষে একটি সাধারণ বার্তা লিখে বানান, নাম এবং প্রাপক যাচাই করুন। ভালো কিবোর্ড সেটআপের ফল হলো নিজের কথা পরিষ্কারভাবে লেখা, শুধু বেশি দ্রুত বোতাম চাপা নয়।"
      }
    ],
    "sources": [
      {
        "label": "Google Gboard Help: কিবোর্ডে ভাষা যোগ ও পরিবর্তন",
        "url": "https://support.google.com/gboard/answer/7068494?hl=en"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "bn",
    "slug": "bn/google-lens-photo-text-copy",
    "title": "ছবি থেকে লেখা কপি করবেন কীভাবে? Google Lens-এর ব্যবহার",
    "excerpt": "Google Lens দিয়ে ছবির লেখা নির্বাচন ও কপি করুন। পরিষ্কার ছবি, বাংলা বানান, সংখ্যা এবং অনুচ্ছেদ যাচাই করে ব্যবহারযোগ্য নোট বানান।",
    "image": "/blog-assets/lens-guide-v1-1200.webp",
    "imageAlt": "রান্নাঘরের কাউন্টারে খোলা নোটবইয়ের লেখা ফোনের ক্যামেরায় ধরছে একটি হাত",
    "relatedSlugs": [
      "bn/low-light-mobile-photography",
      "bn/android-bangla-keyboard-gboard"
    ],
    "sections": [
      {
        "heading": "ছবিকে নোটে বদলানোর আগে লক্ষ্য ঠিক করুন",
        "body": "বোর্ডের নির্দেশনা, নিজের খাতার ছোট তালিকা বা কোনো বিজ্ঞপ্তির লেখা আবার টাইপ করতে সময় লাগে। ছবি থেকে লেখা নির্বাচন করার সুবিধা সেই কাজের শুরুটা সহজ করতে পারে। তবে পাওয়া লেখাকে যাচাই না করে চূড়ান্ত বলে ধরে নেওয়া ঠিক নয়। একটি ভুল সংখ্যা বা বাদ পড়া শব্দ পুরো নোটের অর্থ বদলে দিতে পারে।\n\nএই লেখায় Google Lens দিয়ে নিজের বা ব্যবহারের অনুমতি আছে এমন ছবি থেকে লেখা নেওয়ার একটি কাজের ধারা দেখানো হয়েছে। লক্ষ্য শুধু Copy বোতাম খুঁজে পাওয়া নয়; ছবির সঙ্গে মিলিয়ে একটি পরিষ্কার, পুনরায় খুঁজে পাওয়া যায় এমন নোট তৈরি করা। প্রথম পরীক্ষায় ছোট ও স্পষ্ট লেখা বেছে নিন।"
      },
      {
        "heading": "১. আগে ছবির মান ঠিক করুন",
        "body": "পাতা সমান জায়গায় রেখে যথেষ্ট আলোয় ছবি তুলুন। ছায়া, ঝাপসা অংশ এবং তির্যক কোণ আছে কি না দেখুন। লেখার বাইরে অপ্রয়োজনীয় অনেক জিনিস থাকলে দরকারি অংশ আলাদা করে ফ্রেম করুন। কাঁচের পেছনে লেখা হলে প্রতিফলন কমাতে নিজের অবস্থান সামান্য বদলান।\n\nউদাহরণ হিসেবে একটি বাজারের তালিকা ব্যবহার করুন। ছবিতে প্রতিটি শব্দ পড়তে পারছেন কি না নিজে দেখুন। আপনি পড়তে না পারলে স্বয়ংক্রিয় ফল নির্ভুল হবে বলে আশা করবেন না। ছোট লেখাকে অনেক দূর থেকে তোলার বদলে পরিষ্কার নতুন ছবি তোলা বেশি কার্যকর পরীক্ষা।"
      },
      {
        "heading": "২. Lens খুলে দরকারি শব্দ নির্বাচন করুন",
        "body": "Android-এর Google Photos-এ ছবিটি খুলে Google Lens খুঁজুন; কিছু সংস্করণে এটি More মেনুর মধ্যে থাকে। Google-এর নির্দেশনা অনুযায়ী ফল থেকে শব্দ নির্বাচন করে কপি করা যায়। দরকারি অংশ নির্বাচন করুন, Copy ব্যবহার করুন এবং নিজের নোট অ্যাপে পেস্ট করুন। ইন্টারফেসের অবস্থান ফোন ও অ্যাপের সংস্করণে বদলাতে পারে।\n\nএকটি ছবিতে একাধিক কলাম থাকলে সব লেখা একবারে নেওয়ার বদলে একটি অংশ দিয়ে পরীক্ষা করুন। প্রথম অংশের বাক্যের ক্রম ঠিক আছে কি না দেখে পরের অংশ নিন। এতে পেস্ট করার পর কোন বাক্য কোথা থেকে এসেছে তা মিলিয়ে দেখা সহজ হয়।"
      },
      {
        "heading": "৩. বাংলা বানান ও সংখ্যার আলাদা পরীক্ষা",
        "body": "পেস্ট করা লেখা এবং মূল ছবি পাশাপাশি দেখে ছোট অংশ ধরে পড়ুন। বিশেষ করে ব্যক্তির নাম, ঠিকানা, তারিখ, পরিমাণ এবং ফোন নম্বর মিলিয়ে নিন। শব্দের বানান ঠিক দেখালেও একটি সংখ্যা অন্য সংখ্যা হয়ে গেলে ব্যবহারিক ভুল হতে পারে। গুরুত্বপূর্ণ কিছু বুঝতে অসুবিধা হলে অনুমান করে ফাঁক পূরণ করবেন না।\n\nএকটি অনুষ্ঠানের বিজ্ঞপ্তি থেকে নোট বানাচ্ছেন ধরুন। শিরোনামের আগে তারিখ, সময় ও স্থানের নাম পরীক্ষা করুন। তারপর বাকিগুলো পড়ুন। সংশোধন করা তথ্য আবার মূল ছবির সঙ্গে মেলান। লেখা চেনার সফটওয়্যারকে সহকারী হিসেবে ব্যবহার করুন; চূড়ান্ত যাচাই আপনার নিজের কাজ।"
      },
      {
        "heading": "৪. পেস্ট করার পর নোট গুছিয়ে নিন",
        "body": "ছবি থেকে নেওয়া লেখায় অপ্রয়োজনীয় লাইন ভাঙা, ফাঁকা জায়গা বা বাক্যের ক্রমের সমস্যা থাকতে পারে। আগে অর্থ অক্ষুণ্ণ রেখে অনুচ্ছেদ সাজান। তারপর একটি স্পষ্ট শিরোনাম দিন। যেমন “শনিবারের ক্লাসের নির্দেশনা” নামটি “নতুন নোট ৭” থেকে পরে খুঁজে পাওয়া সহজ।\n\nনোটে মূল ছবির তারিখ বা একটি ছোট উল্লেখ রাখুন। পরে সংশয় হলে ফিরে গিয়ে মিলিয়ে দেখতে পারবেন। মূল ছবি মুছে ফেলার আগে ভাবুন যাচাইয়ের জন্য সেটি দরকার হবে কি না। কারও লেখা ব্যবহার করলে তার উৎস ও ব্যবহারের অনুমতি সম্মান করুন; কপি করা প্রযুক্তিগতভাবে সম্ভব বলেই প্রকাশের অধিকার তৈরি হয় না।"
      },
      {
        "heading": "ব্যক্তিগত তথ্য ও অনুবাদ নিয়ে সতর্ক থাকুন",
        "body": "Google Lens-এর সাহায্য পাতায় কার্যকলাপের ইতিহাস এবং Visual Search History নিয়ন্ত্রণের কথা আছে। ব্যক্তিগত নথি নিয়ে কাজ করার আগে নিজের অ্যাকাউন্টের সেটিং ও সেবাটির তথ্য ব্যবহারের নিয়ম পড়ুন। অনুশীলনের জন্য পরিচয়পত্র, ব্যাংকের নথি বা গোপন চিঠির বদলে সাধারণ লেখা ব্যবহার করুন।\n\nলেখা কপি করা আর অনুবাদ করা আলাদা কাজ। আগে মূল লেখা ঠিকভাবে এসেছে কি না যাচাই করুন, তারপর প্রয়োজন হলে অনুবাদ করুন। ভুল পাঠ থেকে অনুবাদ করলে ভুলটি আরেক ধাপে চলে যেতে পারে। গুরুত্বপূর্ণ নির্দেশনা অস্পষ্ট হলে মূল লেখক বা সংশ্লিষ্ট ব্যক্তিকে জিজ্ঞেস করুন।"
      },
      {
        "heading": "সাধারণ প্রশ্ন ও নিজের ফল যাচাই",
        "body": "হাতের লেখা কি সব সময় ঠিক পড়বে? এমন নিশ্চয়তা ধরে নেবেন না। অক্ষরের ধরন, আলো ও ছবির মান অনুযায়ী নিজের ফল পরীক্ষা করুন। ইন্টারনেট ছাড়া একইভাবে কাজ করবে? আপনার ফোনে আগে পরীক্ষা করুন; জরুরি কাজে সংযোগ ছাড়াই নিশ্চয় চলবে বলে নির্ভর করবেন না।\n\nঅনেক বড় পাতা হলে কী করবেন? ছোট অংশে কাজ করুন এবং প্রতিটি অংশের পর মিলিয়ে নিন। সব শেষে পুরো অনুচ্ছেদ একবার পড়ে দেখুন কোনো লাইন বাদ গেছে কি না।\n\nএকটি সফল পরীক্ষার মাপকাঠি সহজ: কপি করা লেখা পড়ে আপনি মূল ছবির তথ্যই পাচ্ছেন কি না। দ্রুত পেস্ট হওয়ার চেয়ে এই মিলটাই বেশি গুরুত্বপূর্ণ।"
      }
    ],
    "sources": [
      {
        "label": "Google Photos Help: Lens দিয়ে ছবির তথ্য ও লেখা ব্যবহার",
        "url": "https://support.google.com/photos/answer/7539151?hl=en&co=GENIE.Platform%3DAndroid"
      }
    ],
    "publishedAt": "2026-11-07"
  },
  {
    "language": "bn",
    "slug": "bn/google-calendar-study-routine",
    "title": "Google Calendar-এ পড়ার রুটিন: বাস্তবসম্মত সাপ্তাহিক পরিকল্পনা",
    "excerpt": "পড়ার সময়কে ছোট কাজে ভাগ করুন, পুনরাবৃত্ত ইভেন্ট তৈরি করুন এবং ব্যস্ত দিনে রুটিন বদলান। একটি নমুনা সপ্তাহ দিয়ে শুরু করুন।",
    "image": "/blog-assets/calendar-guide-v1-1200.webp",
    "imageAlt": "রঙিন সময়ের ঘরসহ কাগজের সাপ্তাহিক পরিকল্পনা, কলম এবং ছোট ঘড়ি",
    "relatedSlugs": [
      "bn/android-bangla-keyboard-gboard",
      "bn/google-lens-photo-text-copy"
    ],
    "sections": [
      {
        "heading": "ফাঁকা সময় নয়, সম্ভব সময় খুঁজুন",
        "body": "সুন্দর রুটিন বানানো সহজ, প্রতিদিন সেটি পালন করা তুলনায় কঠিন। শুরুতে দিনের সব খালি ঘর পড়া দিয়ে ভরবেন না। ক্লাস, কাজ, যাতায়াত এবং নিয়মিত দায়িত্ব লিখে দেখুন কোন সময়ে সত্যিই বসতে পারেন। খুব ক্লান্ত অবস্থায় দুই ঘণ্টার লক্ষ্য রাখার চেয়ে ছোট, স্পষ্ট কাজ বেছে নেওয়া বাস্তবে সহজ হতে পারে।\n\nএটি একটি প্রস্তাবিত পরিকল্পনার পদ্ধতি; নির্দিষ্ট ফল বা নম্বরের নিশ্চয়তা নয়। Google Calendar এখানে সময় দৃশ্যমান রাখার সরঞ্জাম। কী পড়বেন, কতটুকু পারবেন এবং কোথায় সাহায্য দরকার তা আপনাকেই বিচার করতে হবে। প্রথম সপ্তাহকে পরীক্ষামূলক ধরে এগোন।"
      },
      {
        "heading": "একটি ইভেন্টে একটি নির্দিষ্ট কাজ",
        "body": "“পড়াশোনা” লিখে এক ঘণ্টা রাখলে বসার পরও কী করবেন তা ভাবতে হতে পারে। তার বদলে “অধ্যায় ২-এর পাঁচটি প্রশ্ন” বা “দশটি ইংরেজি বাক্য বলার অনুশীলন” লিখুন। শিরোনাম দেখে কাজটি বোঝা গেলে শুরু করা সহজ হয়। প্রয়োজনীয় বই বা নোটের নাম বিবরণে লিখে রাখতে পারেন।\n\nসময় কম হলে কাজও ছোট করুন। এক সেশনে নতুন অধ্যায়, পুরোনো প্রশ্ন ও সম্পূর্ণ নোট গোছানো একসঙ্গে রাখবেন না। কোনো কাজ বারবার শেষ না হলে শুধু পরের দিন ঠেলে না দিয়ে দেখুন সেটি ছোট ভাগ করা যায় কি না।"
      },
      {
        "heading": "পুনরাবৃত্ত ইভেন্ট তৈরি করুন",
        "body": "Android-এর Google Calendar-এ Create থেকে Event নির্বাচন করুন। শিরোনাম, প্রথম তারিখ ও সময় দিন। সময়ের নিচের Does not repeat বিকল্পে চাপ দিয়ে কত ঘন ঘন পুনরাবৃত্তি হবে ঠিক করুন, তারপর Save করুন। Google-এর অফিসিয়াল নির্দেশনায় এই প্রক্রিয়া এবং পুরোনো ইভেন্টকে পুনরাবৃত্ত করার পদ্ধতি দেওয়া আছে।\n\nশুরুতে সপ্তাহে দু-তিনটি নির্দিষ্ট সময় রাখতে পারেন। প্রতিদিন একই সময় সম্ভব না হলে তা জোর করে চাপিয়ে দেবেন না। একটি ভুল তারিখে ধারাবাহিক ইভেন্ট তৈরি হলে পুরো ক্যালেন্ডার ভরে যেতে পারে, তাই প্রথম এবং পরের সপ্তাহের দু-একটি ইভেন্ট খুলে সময় মিলিয়ে দেখুন।"
      },
      {
        "heading": "একটি নমুনা সপ্তাহ নিজের মতো বদলান",
        "body": "উদাহরণ হিসেবে সোমবার সন্ধ্যায় ২৫ মিনিট নতুন বিষয় পড়া, বুধবার ২৫ মিনিট প্রশ্ন অনুশীলন এবং শনিবার ৩০ মিনিট ভুল পর্যালোচনা রাখতে পারেন। এই সময়গুলো কোনো বৈজ্ঞানিকভাবে নির্ধারিত আদর্শ সময় নয়; ছোট করে শুরু করার নমুনা। নিজের ক্লাস ও কাজের সময় অনুযায়ী দিন বদলান।\n\nপ্রতিটি সেশনের শেষে পরের কাজের একটি বাক্য লিখুন। যেমন “পরের বার তৃতীয় প্রশ্নের সমাধান আবার দেখব।” পরের সেশনে তখন শুরুটা পরিষ্কার থাকে। খাতা, কলম বা দরকারি ফাইল আগে প্রস্তুত রাখলে নির্ধারিত সময়ের বড় অংশ জিনিস খুঁজে কাটাতে হয় না।"
      },
      {
        "heading": "এক দিনের পরিবর্তন যেন পুরো রুটিন না বদলায়",
        "body": "কোনো দিন অন্য কাজ পড়লে সংশ্লিষ্ট ইভেন্ট সম্পাদনা করুন। পুনরাবৃত্ত ইভেন্টে পরিবর্তন সংরক্ষণের সময় Calendar কোনগুলো বদলাতে চাইছেন তা জিজ্ঞেস করতে পারে। শুধু ওই দিন, নাকি ধারাবাহিক ইভেন্টগুলো—বেছে নেওয়ার আগে পড়ুন। একটি দিনের সময় সরাতে গিয়ে অনিচ্ছায় সব সপ্তাহ বদলে ফেলবেন না।\n\nসেশন বাদ গেলে নিজেকে শাস্তি দিতে পরদিন দ্বিগুণ সময় ভরাট করার দরকার নেই। প্রথমে জরুরি কাজটি আলাদা করুন, তারপর পরের উপলব্ধ সময়ে ছোট সংস্করণ রাখুন। রুটিনের উদ্দেশ্য ফিরে আসার পথ রাখা; একটি ব্যস্ত দিনকে পুরো পরিকল্পনা বাতিলের কারণ বানানো নয়।"
      },
      {
        "heading": "সপ্তাহ শেষে তিনটি প্রশ্ন করুন",
        "body": "কোন সেশন সত্যিই করা হয়েছে? কোন কাজ বেশি বড় ছিল? কোন সময়ে বারবার বাধা এসেছে? উত্তর দেখে পরের সপ্তাহে একটি বা দুটি পরিবর্তন করুন। সবকিছু একসঙ্গে বদলালে কোন পরিবর্তন কাজে লাগছে তা বোঝা কঠিন হয়। ক্যালেন্ডারে সময় রাখা এবং কাজ সম্পন্ন হওয়া আলাদা বিষয়—নিজের নোটে এই পার্থক্য রাখুন।\n\nঅনেক নোটিফিকেশন কি ভালো? যতগুলো কাজে লাগে ততগুলোই রাখুন এবং ফোনে সেগুলো আসছে কি না পরীক্ষা করুন। অতিরিক্ত সতর্কতা পরে উপেক্ষা করার অভ্যাস তৈরি করতে পারে। ক্যালেন্ডার শেয়ার করতেই হবে? না; ব্যক্তিগত পরিকল্পনা নিজের কাছে রাখতে পারেন। শেয়ার করলে কে কী দেখতে পাচ্ছে তা বুঝে নিন।\n\nদুই সপ্তাহ পরে লক্ষ্য হবে এমন একটি রুটিন পাওয়া, যা আপনার বাস্তব দিনের সঙ্গে মেলে। রঙিন ঘরের সংখ্যা নয়, নিয়মিত শেষ করা ছোট কাজগুলোই পরিকল্পনার ব্যবহারিক মূল্য দেখায়।"
      }
    ],
    "sources": [
      {
        "label": "Google Calendar Help: পুনরাবৃত্ত ইভেন্ট তৈরি ও সম্পাদনা",
        "url": "https://support.google.com/calendar/answer/37115?hl=en&co=GENIE.Platform%3DAndroid"
      }
    ],
    "publishedAt": "2026-11-07"
  }
];
