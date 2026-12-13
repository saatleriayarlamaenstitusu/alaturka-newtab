# alaturka-newtab

Chrome yeni sekme eklentisi: her yeni sekmede alaturka saat, namaz
vakitleri ve hicri takvim.

[![Chrome Web Store'dan indirin](https://developer.chrome.com/static/docs/webstore/branding/image/iNEddTyWiMfLSwFD6qGq.png)](https://chromewebstore.google.com/detail/hknlkhdhepllicappjmgcliepnlljdcf/)

[![Mağaza sürümü](https://img.shields.io/chrome-web-store/v/hknlkhdhepllicappjmgcliepnlljdcf?label=s%C3%BCr%C3%BCm)](https://chromewebstore.google.com/detail/hknlkhdhepllicappjmgcliepnlljdcf/)

## Kurulum (geliştirme)

```bash
npm install
npm run dev      # normal sekmede, hızlı geliştirme için
npm run build    # dist/ üretir
```

Chrome'a yüklemek: `chrome://extensions` → Geliştirici modu →
**Paketlenmemiş öğe yükle** → `dist/` klasörünü seç.

## Kararlar

- **Hesaplar `@alaturkavakitler/core`'dan.** Vakit tablosu, alaturka
  saat, hicri takvim ve dinî günler sitede ne ise burada da o. İkinci
  bir kopya kural tutulmuyor; sitede kuralların iki yerde yaşayıp
  ayrışması bir kez yaşandı.
- **Yeni sekme ağ beklemez.** Vakit tablosu `chrome.storage`dan okunup
  hemen gösteriliyor, tazeleme arka planda. Sekme her açılışta ağa
  çıksaydı bir an boş görünürdü.
- **Depo katmanı iki yerde çalışır** (`src/lib/storage.js`): eklentide
  `chrome.storage.local`, `npm run dev`de `localStorage`. Böylece
  eklentiyi her değişiklikte yeniden yüklemek gerekmiyor.
- **Ayarlar ayrı bir sayfa değil**, yeni sekmenin üstüne açılan bir
  panel: yapılan ayarın sonucu aynı ekranda görünmeli.
- **Tema sitenin kalıbı**: `data-theme` × `data-palette` × `data-vakit`
  özniteliklerine yazılır, arayüz vurguları `--primary` değil
  `--accent-ui` kullanır.
- **Etkin tema tek kaynakta** (`lib/theme.js` `isDark`): arka plan
  (karartma mı aydınlatma mı), ayarlar paneli (sürgünün adı) ve sistem
  göstergesi (hangi kırmızı) aynı soruyu soruyor. `auto` modda sistem
  tercihi CANLI izleniyor — önce yalnızca açılışta okunuyordu.
  Sayfanın altında güneş/ay düğmesi var: tema en sık yapılan ayar,
  her seferinde paneli açtırmıyor.
- Arama kutusuna adres benzeri bir metin girilirse (nokta var, boşluk
  yok) arama yerine doğrudan o adrese gidilir.

## Düzen

Omurga ORTADADIR: saat ve tarih tek blok (telefon widget'ları gibi),
altında arama, altında kişisel kısayollar ve isteğe bağlı widget'lar.
Yanlardaki iki kolon widget içindir ve hangi widget'ın nerede
duracağı ayardan gelir — her widget `sol`, `sağ`, `aramanın altı` ya
da `kapalı` olabilir (`settings.layout`). 900px altında tek kolona
iner.

Widget'ın üstüne gelince sağ üstünde bir **×** çıkar: kapatmak onu
`kapalı` yapar, ayarlara gitmeye gerek kalmaz. Sürekli görünen bir
düğme sayfayı düğme tarlasına çeviriyordu.

İlk açılışta bu düzen hazır gelir: solda analog saat, hicri takvim,
vakitler ve hava; sağda sistem, sosyal medya, yapay zekâ ve günün
ayeti; aramanın altında not. Şehir Düzce, saat nokta matris biçiminde
ve ana saat vasati. Kayıtlı ayarlar varsayılanların ÜSTÜNE oturur;
yani bu düzen yalnızca ilk kurulumda görünür, sonradan değiştirilen
ayarlar korunur.

Marka işareti üstte ortada, **Kişiselleştir** düğmesi (ikon + yazı)
altta ortada durur; ikisi de sabittir ve widget kolonlarına karışmaz.

## Widget'lar

- **Vakitler** — altı vakit YAN YANA, her sütunda ad üstte saat
  altta; üstte bir sonraki vakte sayaç. Alt alta liste denendi:
  okunuyordu ama widget'ı gereksiz uzatıyor, yanındaki takvimle
  birlikte sol kolon ekranı dolduruyordu. İçinde bulunulan vakit
  üstündeki aksan çizgisiyle, geçmişler soluklukla işaretlenir.
- **Takvim** — rakamlı ızgara; **miladi/hicri/birleşik** seçilebilir.
  Nokta ızgarası denendi ve bırakıldı: ay bir bakışta okunuyordu ama
  "bugün ayın kaçı", "cuma hangi gün" sorularına cevap vermiyordu —
  noktalar güzeldi, takvim değildi.
  Ay oklarla değiştirilir, gezinti hangi takvim büyük yazılıyorsa onun
  ayını sayar; "Bugüne dön" sıfırlar. Başlık alanı SABİT genişlikte
  (ok | başlık | ok ızgarası): ay adı uzayıp kısaldıkça oklar
  kaymasın. En uzun ad "Cemaziyelevvel 1448" (122.2px ölçüldü), punto
  ona göre 0.7rem; sığmazsa üç nokta. Geçmişlik gün NUMARASINDAN değil
  tarihten hesaplanır (gezintide başka ayın 3'i bugünün 23'ünden önce
  gelebiliyor).
  Günün altında NOKTA: yeşil dinî, kırmızı millî. Renkler sabit, aksan
  değil — aksan yatsıda #2e3b83 ve koyu zeminde nokta kayboluyor.
  Ayın günleri ızgaranın altında listelenir; bir güne dokununca o günün
  künyesi (miladi + hicri + hafta günü) ve etkinliği açılır.
  Dinî taraf çekirdekten (`holyDaysBetween`), millî taraf
  `data/holidays.js`ten (yedi sabit miladi gün). Millî liste çekirdekte
  DEĞİL: çekirdek vakit/hicri kuralını tutuyor, bu liste ikisi de değil;
  site de isterse o zaman çekirdeğe taşınmalı.
- **Sistem** — pil, işlemci, bellek; çentikli ölçekler. Halka
  denendi ve bırakıldı: yüzdeyi ortadaki rakamdan okumak gerekiyordu,
  yani halka süstü. `chrome.system.cpu` **anlık yüzde vermez**,
  biriken kene sayılarını verir; yüzde iki ölçümün farkından çıkar.
- **Günün ayeti** — elle seçilmiş 43 ayet (`src/data/ayahs.js`,
  `scripts/export-ayahs.js` ile quran.com'dan üretildi, meal Diyanet).
  Gösterilen ayet GÜNE göre belirlenir, rastgele değil. Metin NESİH
  hattıyla (Scheherazade New, eklentiye paketli): sistemin Arapça
  yazı tipi kûfi-grotesk karakterde ve ayet orada arayüz etiketine
  benziyor. İki bağlantı var — ayetin mushaftaki sayfası
  (`alaturkavakitler.com/kuran?a=sure:ayet`) ve Açık Kuran. Açık
  Kuran'ın kalıbı `/{sure}/{ayet}`; `/sure/2/152` 404 veriyor
  (ölçüldü).
- **Not** — tek metin kutusu, kaydet düğmesi yok (yazdığın an saklanır).
- **Analog saat** — ayrı widget; kadran alaturka da olabilir.
- **Dinî**, **Yapay zekâ**, **Sosyal medya**, **Google** — hepsi tek
  bileşenden (`LinkWidget`); fark veride ve `compact` kipinde.
- **Hazır listeler bilinçli kısa** (dörder): sosyal X/Instagram/
  YouTube/WhatsApp, Google Gmail/Docs/Drive/Maps, yapay zekâ
  Claude/ChatGPT/Gemini/Perplexity. İlk açılışta gelen şey katalog
  değil kullanılan bir sayfa olmalı; isteyin ekler. Google araması
  ortadaki kutuda, YouTube sosyal medyada — aynı bağlantı iki
  widget'ta durmuyor. Listeden çıkanların İKONU silinmedi
  (`ui/brands.js`), elle eklenince yine geliyor.
  Değişiklik yalnızca varsayılanı etkiler: kayıtlı ayarlar üstüne
  oturur, kurulu kullanıcının listesi değişmez ("Hazır listeye dön").
- **Hava durumu** — ölçüm değil BAĞLANTI: gerçek veri bir API anahtarı
  ve her açılışta bir istek demek, eklentinin kuralı ise "yeni sekme
  ağ beklemez".
- **Kişisel kısayollar** iki kaynaktan birleşir: kendi eklediklerin
  (başta, sürüklenerek sıralanır) ve `chrome.topSites`. **Sabitlemek**,
  tarayıcıdan geleni kendi listene taşımaktır.
- **Favicon yoksa küre**: servis favicon bulamadığında 404 dönüyor ama
  gövdesinde 16×16 yer tutucu gönderiyor ve tarayıcı onu BAŞARIYLA
  yüklüyor — `error` olayı hiç düşmüyor (ölçüldü). Ayırt eden ölçü boy:
  yer tutucu istenen boydan bağımsız hep 16, gerçek faviconlar 18–128.
  16 ve altı "yok" sayılıp vektör küre çiziliyor. Gerçek faviconu 16×16
  olan site de küreye düşer; CORS kapalı olduğu için piksel
  karşılaştırması yapılamıyor, host izni eklemek mağazada yeni izin
  uyarısı demek — ikisi de bu takasa değmez.

## Saat

Üç biçim: `sade` (ince grotesk), `mono` (daktilo), `nokta` (nokta
matris — rakamlar 5×7 ızgarada noktalarla çizilir, eklentiye font
paketlemeden). Büyük saat ve yanındaki ikincil saat ayrı ayrı seçilir
(alaturka/vasati), ikincisi kapatılabilir. Tarih satırları saatin
altında: hicri önce, miladi soluk, dinî gün varsa aksan rozetiyle.

## Arka plan

Hazır görseller kendi CDN'imizden (`src/data/backgrounds.js`; aynı
kütük sitede de var, biri değişirse öbürü de değişmeli). Üç biçim:
**fotoğraf**, **mesh gradyan** (görselin KENDİ renklerinden; renkler
kütükte önceden duruyor, çalışma anında tuvale çizip okumak eklenti
kökeni CDN'in CORS listesinde olmadığı için çalışmıyor) ve **yok**.
Üstünde karartma, bulanıklık, ızgara, gren. Sıra önemli: gren ve
ızgara karartmanın ÜSTÜNDE, yoksa karartma onları da söndürüyor.

Widget zemini ayrı bir ayar: buzlu cam / mat / yalnız çerçeve /
zeminsiz.

Fotoğraf açıkken renk belirteçleri sabitlenir: açık temada beyaz yazı
beyaz karta düşüyordu. Sabitlenen yön TEMAYA bağlı — koyu temada
fotoğraf karartılıp üstüne beyaz yazı, açık temada AYDINLATILIP üstüne
koyu yazı gelir. Örtü koyuda siyah, açıkta beyaz; sürgünün adı da
"Karartma"/"Aydınlatma" diye değişir. Taban puan yöne bağlı: koyuda
açık görsel, açıkta koyu görsel fazladan 12 ister. Izgara çizgisi de
temaya göre (açık zeminde beyaz çizgi görünmüyor).

## Arayüz kuralları

- **Yerel `select` ve `checkbox` kullanılmıyor** (`ui/Select.vue`,
  `ui/Switch.vue`). Yerelinin açılır listesi işletim sisteminin kendi
  penceresidir: koyu arayüzde beyaz yazı beyaz zemine düşüp
  okunmuyordu, bir de her platformda başka göründüğü için düzenin
  içinde yamalı duruyordu. Seçicide liste 12'yi geçince arama alanı
  kendiliğinden açılır (81 il bir listede taranmıyor).
- **Ayarlar gruplu ve ikonlu**, sağdan açılan bir sütun: ayar
  değiştikçe sayfanın kendisi görünür kalır. Gruplar katlanır.
- Mikro tipografi: 10–11px, büyük harf, geniş harf aralığı, yanında
  ince çizgi. İçerik büyük yazılır, etiket onunla yarışmaz.
- **Marka işareti uydurulmaz**: `LogoMark.vue` sitenin gerçek
  logosunun yollarını taşır (`ui/LogoMotion.vue` ile aynı), satır içi
  ve `currentColor` ile.
- Arama motoru kutunun İÇİNDE, sağ uçta.
- **Arama kutusunun katmanı kardeşlerinden yüksek** (`z-index: 3`):
  `backdrop-filter` kendi yığılma bağlamını kuruyor, seçicinin açılır
  listesindeki `z-index: 20` kutunun içinde hapsoluyordu ve kısayol
  ızgarasının konumlu çocukları (`z-index: 1`) listenin üstüne
  boyanıyordu (ölçüldü: `elementFromPoint` listenin ortasında favicon
  `<img>` döndürüyordu). Ayarlar paneli 50, marka/alt düğme 5.
- **Marka işaretinin hover'ında zemin yok**: arkasına düşen şerit
  işareti bir düğmeye çeviriyordu; yalnızca işaretin kendisi
  aydınlanıyor.

## Vakit hatırlatması

`public/background.js` (MV3 servis çalışanı) + `chrome.alarms`:
bildirim tarayıcı başka sayfadayken de gelir. Tek alarm kurulur ve her
çalışmada bir SONRAKİ hatırlatmaya göre yeniden kurulur — altı vakit
için altı alarm, ayar değişince hepsini temizlemek demekti. Veri
sayfanın önbelleğinden okunur (`chrome.storage.local`), servis
çalışanı ağa çıkmaz.

## Çekirdekteki iki ad tuzağı

`nowHijri('object')` günü **`date`** alanında, `toHijri()` ise
**`day`** alanında veriyor. `CITIES` bir dizi değil, plakaya göre
anahtarlanmış bir **nesne** (`Object.values(CITIES)`).

## Yapılacaklar

Ana depodaki `ROADMAP.md` içinde "Chrome yeni sekme eklentisi"
maddesine bakınız: arka plan görselleri (Pexels), palet seçimi,
mağazaya gönderim.

## Arka plan: kendi görselin

- Hazır dokuzun yanında kullanıcının kendi dosyası da seçilebiliyor
  (`bg.image = 'ozel'`, veri `bg.custom`). Dosya OLDUĞU GİBİ
  saklanmıyor: en çok 2560px enine küçültülüp JPEG'e çevriliyor
  (kalite 0.82) — `chrome.storage.local` kotası 10 MB ve bir telefon
  fotoğrafı tek başına onu doldurabiliyor.
- Mesh renkleri dosya seçilirken ÇIKARILIYOR (`bg.customMesh`): hazır
  görsellerde tuval CORS'a takıldığı için renkler kütüğe önceden
  yazılmıştı, ama yerel bir data URI tuvali kirletmiyor. Tuval 5×1'e
  indirgeniyor; ortalamayı tarayıcı alıyor, ayrıca kuantalama gerekmiyor.

## Izgara delikleri

- Izgara tuvale çiziliyor ve her kutunun dikdörtgeni `destination-out`
  ile siliniyor (CSS deseniyle delik açılamıyor).
- Delik açılanlar: widget'lar, arama kutusu, saat, mini blok ve
  **marka işareti** (`.lm`). İşaret zeminsiz duruyor — öbür kutuların
  yarı saydam zemini çizgiyi bastırıyor, işarette bastıran hiçbir şey
  yoktu ve çizgi doğrudan üstünden geçiyordu.
- Marka işaretinin dolgusu SİMETRİK (`10px 0`): önce sol 20px / sağ 0
  vardı, işaret sayfa merkezinden 10.5px sağda duruyordu ve delik de
  yana kayıyordu.
- **Her kutu AYRI izleniyor**, yalnızca `document.body` değil: not
  kutusu elle büyütüldüğünde gövdenin boyu değişmiyor (widget kolonun
  içinde) ve gözlemci hiç tetiklenmiyordu — ızgara notun arkasında
  asılı kalıyordu. Ayrıca bir `MutationObserver` yeni gelen kutuları
  izlemeye alıyor.
- "Izgara bazen hiç çizilmiyor"un sebebi: ızgara açıldığı anda tuval
  henüz DOM'da olmuyor ve çizim sessizce vazgeçiyordu. Artık bir
  sonraki kareye erteleniyor. `visibilitychange` ve `document.fonts.ready`
  de yeniden çizdiriyor — sekme arkadayken `requestAnimationFrame`
  çalışmıyor, yazı tipi geç gelince yerleşim kayıyor.

## Hava durumu

- Kaynak **Open-Meteo** (`lib/weather.js`): anahtar istemiyor ve CORS
  açık. Anahtar isteyen bir servis, anahtarı herkese açık eklenti
  paketinin içine koymak demekti.
- Konum cihazdan değil şehir kütüğünden (`CITIES`, plakayla anahtarlı):
  namaz vakitleri de şehir merkezine göre, ikisi aynı yeri göstermeli.
- **Yeni sekme ağ beklemez**: önbellekteki değer hemen gösterilir,
  tazeleme arka planda ve en çok 30 dakikada bir. Ağ yoksa eskimiş
  sıcaklık ekranda kalır — boş bir kutudan iyidir.
- `host_permissions`a `https://api.open-meteo.com/*` eklendi.

## Widget başlıkları ve not

- Vakit, takvim, analog ve hava widget'larının BAŞLIĞI YOK: ne
  oldukları içeriklerinden okunuyor. Kapatma düğmesi bu yüzden başlık
  şeridinden çıkarılıp kartın köşesine alındı — başlıksız kartta şerit
  hiç çizilmiyor ve düğme onunla birlikte kayboluyordu.
- Not kutusunun boyu ayarın parçası (`noteHeight`). Tarayıcı `resize`
  için olay vermiyor, kutu kendi `ResizeObserver`ıyla izleniyor. İki
  tuzak: ayarlar depodan EŞZAMANSIZ geldiği için ilk ölçüm varsayılan
  boydur ve kaydedilirse kullanıcının boyunu eziyor (`state.ready`
  beklenir); kayıtlı boyu UYGULAMAK da gözlemciyi tetikliyor, o tik
  sayılmaz (`selfSet`).
- Not markdown okur (`lib/markdown.js`, kütüphanesiz): başlık, kalın,
  italik, üstü çizili, kod, madde, numaralı liste, kutucuk. Yazarken düz
  metin, odak çıkınca işlenmiş hâli. Kutucuk düzenlemeye geçmeden
  işaretlenir, kaynaktaki satırı `data-line` ile bulur. Metin önce
  kaçışlanır, HTML çalışmaz. Kutu gizlenir ama DOM'da kalır, boy
  gözlemcisi ona bağlı. Sınama: `node scripts/test-markdown.js`.
- **Aramaya odak** isteğe bağlıdır (`focusSearch`, kapalı). Chrome yeni
  sekmede odağı adres çubuğuna veriyor, sayfa onu geri alamıyor;
  açılışta sekme `tabs.update` ile kendi adresine (`#ara`) yönlendirilir.
  Bedeli: adres çubuğunda eklenti adresi görünür ve açılış bir kez
  yeniden yüklenir.

## Kısayol grupları

- Hazır dört grup (dinî / yapay zekâ / sosyal / Google) ile kullanıcının
  kendi grupları AYNI yapıda: künye `settings.groupMeta` içinde
  (`{ key, title, icon }`), bağlantılar hazır gruplarla aynı yerde
  `settings[key]` altında. Böylece bağlantı ekleme/silme/listeleme kodu
  ikiye ayrılmıyor; tek fark hazır grubun SIFIRLANMASI, kullanıcı
  grubunun SİLİNMESİ.
- Widget kütüğü bu yüzden sabit bir dizi değil `computed`
  (`allWidgets`): grup eklemek yeni bir widget eklemek demek ve
  yerleşim düzenleyici onu kendiliğinden görüyor.
- Yeni grup doğduğu anda sağ kolona yerleşir; kapalı doğsaydı kullanıcı
  onu yerleşim düzenleyicide aramak zorunda kalırdı.

## Yedek

- `lib/backup.js` — ayarların tamamı JSON olarak indirilir, dosya
  tarayıcıda üretilir ve hiçbir yere gönderilmez. Vakit tablosu ve hava
  önbelleği GİRMEZ: ikisi de yeniden üretilebilir.
- İçe aktarma iki adımlı (önce "kaç ayar, hangi tarihli", sonra onay):
  yanlış dosyada geri dönüşü olmayan bir iş tek dokunuşla yapılmamalı.
- Yüklerken yalnızca TANINAN anahtarlar yazılır; yedek elle
  düzenlenebilir bir metin.

## Sistem göstergesi

- Yirmi adım, nokta değil DİK ÇUBUK. Noktalar (0.32rem, %13 opaklık)
  doğru ölçeği veriyordu ama karşıdan gri bir toz şeridi gibi
  duruyordu.
- Yanan çubuk BEYAZ, aksan rengi değil: aksan vakitle değişiyor ve bazı
  vakitlerde zeminden ayrılmıyordu — ölçüm okunurluğu temaya bağlı
  olmamalı.
- **Uyarı yönü satıra göre** (`isHot`): işlemci ve bellekte son %15
  kırmızı ("dolmak üzere"), **pilde %15'in ALTI** ("bitmek üzere").
  Pilde dolmak iyi bir şey; aynı kuralı üçüne de uygulayınca %100
  pilde son üç çubuk kırmızı yanıyor ve "pil dolu, tehlike" diyordu.
  %100 pilde ölçeğin tamamı beyaz.
  O kırmızı da SABİT (#ff6b6b / açıkta #d92d20), `--primary` değil:
  yatsıda aksan #2e3b83'tü ve %100 pilde son üç çubuk "renkli ama boş
  kutu" gibi okunuyordu (ölçüldü: kontrast 1.9:1, beyaz çubuk 16:1).
  Açık tema kırmızısı yalnızca fotoğraf kapalıyken geçerli — fotoğraf
  açıkken zemin koyuya sabitleniyor.

## Mağaza görselleri

- `npm run magaza` → `magaza/` klasörüne mağaza simgesi, beş ekran
  görüntüsü, tanıtım kutuları, Instagram kareleri ve (`--video` ile)
  YouTube filmi. Ayrıntı: `docs/magaza.md`.
