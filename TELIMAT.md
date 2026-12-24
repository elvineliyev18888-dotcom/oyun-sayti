# Oyun saytı — təlimat

## Qovluq quruluşu
```
oyun-sayti/
  index.html            ana səhifə, ingiliscə (giriş animasiyası, önə çıxan oyun, bütün oyunlar)
  game.html             hər oyunun öz səhifəsi, ingiliscə (game.html?id=oyun-id)
  az/  ru/              eyni səhifələr Azərbaycan və rus dillərində (dil_sehifeleri.py yaradır, əl ilə dəyişməyin)
  dil_sehifeleri.py     index.html, game.html və ya i18n.js dəyişəndə az/ və ru/ səhifələrini yeniləyir
  assets/js/config.js   studiya adı, e-poçt, sosial şəbəkələr, giriş animasiyası
  assets/js/games.js    OYUNLARIN SİYAHISI (qiymət, linklər, mətnlər, videolar)
  assets/js/i18n.js     interfeys mətnləri (AZ / EN / RU)
  assets/css/style.css  dizayn (rənglər faylın əvvəlindədir)
  games/<oyun-id>/      hər oyunun şəkilləri və videoları
  yeni_oyun.py          yeni oyun üçün şəkil və videoları avtomatik hazırlayır
```

## Saytı kompüterdə açmaq
`index.html` faylını iki dəfə klikləyin. Və ya bu qovluqda:
```
python -m http.server 8123
```
sonra brauzerdə `http://localhost:8123` açın.

## Yeni oyun əlavə etmək (2 addım)
1. Treyleri hazırlayın və bu əmri işlədin (oyun-id yalnız kiçik ingilis hərfləri və `-`):
   ```
   python yeni_oyun.py yeni-oyun "C:\yol\treyler.mp4" "C:\yol\qisa_video_9x16.mp4"
   ```
   `games/yeni-oyun/` qovluğunda örtük şəkli, 9 ekran şəkli, önizləmə videosu və treyler yaranır.
   Əmr ekrana hazır bir blok çıxarır.
2. Həmin bloku `assets/js/games.js` faylında son oyunun `}` işarəsindən sonra, vergül qoyaraq əlavə edin
   və mətnləri (ad, təsvir, xüsusiyyətlər) dəyişin. Saytda oyun avtomatik görünür.

Şəkilləri əl ilə də dəyişə bilərsiniz: sadəcə `games/<oyun-id>/` içindəki faylları eyni adla əvəz edin.

## Dillər
- **blacknightgames.com** ingiliscə, **blacknightgames.com/az/** Azərbaycan dilində, **blacknightgames.com/ru/** ruscadır.
- Azərbaycandan (Bakı vaxtı) və ya azərbaycanca brauzerlə girən avtomatik `/az/`, rus brauzeri ilə girən `/ru/` görür.
  Menyudakı AZ / EN / RU seçimi yadda qalır və həmişə üstündür.
- Azərbaycanlı izləyiciyə link paylaşanda `blacknightgames.com/az/` yazmaq olar.
- Yeni oyunun mətnlərini `games.js`-də üç dildə yazın. Tərcümə yoxdursa, ingiliscə mətn göstərilir.

## Pulsuz və ya pullu
`games.js` faylında hər oyun üçün:
| Sahə | Mənası |
|---|---|
| `price: 0` | oyun pulsuzdur, düymə "Pulsuz yüklə" olur |
| `price: 3` | oyun 3 dollardır, düymə "Al — $3" olur |
| `downloadUrl` | pulsuz oyunun yükləmə linki |
| `buyUrl` | pullu oyunun ödəniş səhifəsinin linki |
| `status: "coming-soon"` | oyun hələ çıxmayıb, düymə "Tezliklə" olur |
| `featured: true` | oyun ana səhifənin böyük blokunda göstərilir |

Link boşdursa, düymə avtomatik "Tezliklə" vəziyyətində qalır: sayt heç vaxt boş linkə aparmır.

## Oyun faylını harada saxlamaq
Oyun qovluğu böyükdür (Son Növbə: 1.7 GB), ona görə ZIP kimi ayrıca saxlanılır:
- **Pulsuz oyun**: gizli GitHub anbarı `oyun-fayllari` + Cloudflare qapıçısı (aşağıda). Yalnız saytdakı düymədən yüklənir.
- **Pullu oyun**: Gumroad (aşağıda).

### Pulsuz yükləmə necə işləyir (yalnız saytdan)
1. ZIP faylı **gizli** `oyun-fayllari` anbarının Releases bölməsindədir (hər fayl 2 GB-a qədər). Kənar adam anbarı görmür.
2. Saytdakı "Pulsuz yüklə" düyməsi Cloudflare-dəki **yukle** adlı qapıçıya gedir
   (dash.cloudflare.com → Workers & Pages → yukle; pulsuz plan, gündə 100 000 sorğu, kart lazım deyil).
3. Qapıçı baxır: adam blacknightgames.com-dan gəlibsə, qısamüddətli yükləmə linki verir. Linki birbaşa açanı və ya
   başqa saytdan gələni oyunun səhifəsinə göndərir.
- Bu, link paylaşanları və GitHub-dan yükləyənləri saxlayır. Bilikli adam brauzerin göndərdiyi ünvanı saxtalaşdıra bilər,
  ona görə **pullu oyunu belə yox, Gumroad ilə satın**.
- Qapıçının açarı: Cloudflare → yukle → Settings → Variables and Secrets → `GITHUB_TOKEN`. GitHub-dakı adı
  `blacknight-qapici`, yalnız `oyun-fayllari` anbarını **oxuya** bilir. Açar silinsə və ya vaxtı bitsə, yükləmə dayanır:
  github.com/settings/personal-access-tokens səhifəsində təzəsini yaradıb Cloudflare-də əvəz edin. Açarı heç yerə yazmayın.
- Qapıçının kodu: `oyun-fayllari` anbarında `worker.js`.

Yeni pulsuz oyun və ya yeni versiya: ZIP-i `oyun-fayllari`-na yeni release kimi yükləyin, faylın nömrəsini (asset id)
qapıçının `FILES` siyahısına əlavə edib Deploy edin, sonra `downloadUrl`-a `https://yukle.<...>.workers.dev/<yol>.zip` yazın.
Linkin sonu `.zip` olmalıdır, yoxsa Google Analytics yükləməni saymır.

## Pullu oyun satmaq (Gumroad)
Sayt özü kart məlumatı qəbul etmir. Ödənişi **Gumroad** aparır: alıcı "Al" düyməsini basır, Gumroad-un
pəncərəsi saytın üstündə açılır, alıcı kartla / PayPal / Apple Pay / Google Pay ilə ödəyir və
**yalnız ödənişdən sonra** yükləmə düyməsini və e-poçtla linki alır. Oyun faylı Gumroad-da saxlanılır.

Niyə Gumroad (yoxlanıb, dekabr 2026):
- Azərbaycandakı bank hesabına birbaşa **manatla (AZN)** ödəyir (gumroad.com/help/article/13-getting-paid).
- Satıcı adından bütün dünyada satış vergisini (VAT) özü hesablayır və ödəyir.
- Haqqı: birbaşa satışda 10% + $0.50, üstəlik kart xərci 2.9% + $0.30. Aylıq haqq yoxdur.
- Pul çıxarmaq üçün balansda ən azı $100 olmalıdır; satışdan 7 gün sonra çıxarıla bilir.
- Pullu məhsulda bir fayl 20 GB-a qədər ola bilər.

Bir dəfəlik quraşdırma (bunu yalnız siz edə bilərsiniz):
1. gumroad.com → "Start selling": hesab açın (studiya e-poçtu ilə).
2. Settings → Payments: ölkə **Azerbaijan**, ad-soyad, ünvan, bank hesabı (IBAN, AZN).
   Gumroad sonradan şəxsiyyət vəsiqəsi və ünvan sənədi istəyə bilər.
3. "New product" → "Digital product": ad, qiymət, örtük şəkli (`games/<oyun-id>/cover.jpg`),
   təsvir. "Content" bölməsinə oyunun ZIP faylını yükləyin.
4. Məhsulu dərc edin (Publish) və linkini kopyalayın, məs. `https://blacknightgames.gumroad.com/l/last-shift-2`.

Sayta qoşmaq (`assets/js/games.js`):
```
price: 5,
currency: "USD",
buyUrl: "https://blacknightgames.gumroad.com/l/last-shift-2",
downloadUrl: "",          // PULLU OYUNDA BOŞ QALIR
```
Sayt Gumroad linkini özü tanıyır: düymə "Al — $5" olur, ödəniş pəncərəsi saytın üstündə açılır,
oyun səhifəsində "Necə almaq" addımları və "Suallar" bölməsində alış sualları avtomatik görünür.
Pəncərə əvəzinə Gumroad səhifəsini yeni tabda açmaq üçün `config.js`-də `checkout: "new-tab"` yazın.

**Vacib:** pullu oyunun ZIP faylını açıq GitHub anbarına və ya başqa açıq linkə qoymayın:
o zaman hər kəs onu pulsuz yükləyə bilər. Fayl yalnız Gumroad-da olmalıdır.

Ehtiyat variant: itch.io ("Collected by itch.io" rejimi, pul Payoneer ilə). Azərbaycanın yerli
ödəniş xidmətləri (Payriff, Epoint, bankların e-commerce xidməti) VÖEN, bankla müqavilə və
ödənişi yoxlayan server tələb edir: statik sayt üçün sonraya saxlayın.

## Sayt harada yerləşir (domen və host)
- Ünvan: **https://blacknightgames.com** (www ilə də açılır, http avtomatik https-ə keçir).
- Domen və host: **Porkbun** (Secure Static Hosting, Starter Yearly). İlk il $30 (domen daxil),
  sonra hər il host $30 + domen $11.81. Yeniləmə tarixi: 21 dekabr 2027 (avtomatik yeniləmə açıqdır).
- Porkbun hostu GitHub-dakı `oyun-sayti` layihəsinə qoşulub ("GitHub Connect", `main` budağı):
  GitHub-a hər yeni dəyişiklik göndəriləndə sayt **özü yenilənir**, bir-iki dəqiqə çəkir.
- Porkbun-a GitHub-da yalnız bu layihəni **oxumaq** icazəsi verilib.
- Host limiti: hər fayl ən çox 40 MB, cəmi 2 GB. Oyunların ZIP faylları hosta qoyulmur:
  pulsuz oyunlar gizli GitHub anbarından (qapıçı ilə), pullu oyunlar Gumroad-dan yüklənir.
- HTTPS sertifikatını Porkbun özü verir və yeniləyir.

## Statistika: neçə nəfər baxıb, neçə nəfər yükləyib
**Google Analytics** (pulsuz): analytics.google.com → yuxarıdan **BLACKNIGHT GAMES (blacknightgames.com)** mülkünü seçin.
- **Отчеты → Отчет в реальном времени**: indi saytda neçə nəfər var, hansı ölkədən.
- **Отчеты → Отчеты об играх → Взаимодействие → События** (Events):
  - `page_view` — baxışlar; "İstifadəçilər" sütunu — neçə nəfər baxıb;
  - `file_download` — oyun ZIP-ini yükləmək üçün klik; "İstifadəçilər" sütunu — **neçə nəfər** yükləyib.
- Rəqəmlər hesabatlarda 24–48 saata qədər gecikə bilər; "Real vaxt" dərhal göstərir.
- Teq: `GTM-NZKBKBLP`, ölçmə kodu `G-VTF6D9V9J9` (bütün dil səhifələrinin `<head>` hissəsində).
- **Öz girişləriniz sayılmasın:** hər telefonda və kompüterdə (hər brauzerdə ayrıca) bir dəfə
  **blacknightgames.com/?sayma=1** açın. Yaşıl qeyd çıxır: "Bu brauzerdən girişlər artıq sayılmır".
  Geri qaytarmaq: `blacknightgames.com/?sayma=0`. Brauzerin yaddaşı silinsə, linki yenidən açmaq lazımdır.
  Köhnə rəqəmlər dəyişmir; GitHub-un yükləmə sayına təsir etmir. Kompüterdəki sınaq (localhost) da sayılmır.
- AB, Böyük Britaniya və İsveçrədə statistika cookie-siz sayılır.
  Saytın aşağısında 3 dildə qısa qeyd var.

**GitHub** yalnız ümumi yükləmə sayını verir (eyni adam 2 dəfə yükləsə, 2 sayılır):
```
gh api repos/elvineliyev18888-dotcom/oyun-fayllari/releases --jq ".[].assets[] | {name, download_count}"
```
24.12.2026-dan fayl gizli `oyun-fayllari` anbarındadır. Həmin gün sınaq yükləmələrindən sonra sayğac hələ 0 göstərirdi, ona görə
əsas rəqəm Google Analytics-dəki `file_download`-dur. Köhnə açıq faylın sayı 19-da dayanıb (ən azı 2-si öz yoxlamamızdır).
**Gumroad** (pullu oyunlar): gumroad.com → Sales və Analytics.

## Reklam (Google AdSense)
- Hesab: `pub-9343431843248841` (adsense.google.com). Sayt: blacknightgames.com, 21.12.2026-da yoxlamaya göndərilib.
- Saytda: AdSense kodu (yalnız ingilis və rus səhifələrinin `<head>` hissəsi), `ads.txt` (saytın kökündə), `privacy.html` (məxfilik siyasəti, 3 dil).
- **22.12.2026: Google rədd etdi, səbəb "Неподдерживаемый язык" (dəstəklənməyən dil).** AdSense Azərbaycan dilini
  dəstəkləmir (support.google.com/adsense/answer/9727) və belə səhifələrdə reklam kodunu qadağan edir. Ona görə
  əsas səhifə ingiliscə oldu, `az/` səhifələrində isə reklam kodu yoxdur. **`az/`-a heç vaxt AdSense kodu qoymayın.**
- Yenidən yoxlatmaq: AdSense → Сайты → blacknightgames.com → təsdiq qutusu → "Запросить проверку".
- Google saytı bir neçə gündən 2–4 həftəyə qədər yoxlayır. Təsdiqdən sonra reklam yerləri seçilir (yükləmə düyməsinin yanına qoyulmur).
- Rədd edilsə ("az məzmun"), sayta yazılar (oyun xəbərləri, bələdçilər) əlavə edib yenidən göndərmək olar.
- Ödəniş: bank köçürməsi (Wire), dollar ilə; balans $100-a çatanda. Əvvəlcə Google poçtla PIN kod göndərir (2–3 həftə).
- AdSense-də **Платежи → Расскажите о себе** bölməsini (ad, ünvan, telefon) sahib özü doldurmalıdır.
- Avropa (AB/UK/CH) ziyarətçiləri üçün reklam və statistika razılıq verilənə qədər bağlıdır; tam reklam üçün AdSense-də
  "Конфиденциальность и сообщения → Европейские правила" mesajı yaradılmalıdır.

## Digər ayarlar (`assets/js/config.js`)
- `studioName`, `studioSub`: studiyanın adı (giriş animasiyasında və menyuda).
- `email`, `socials`: doldurulanda "Əlaqə" bölməsi və linklər avtomatik görünür.
- `intro`: `"always"` hər girişdə, `"session"` tabda bir dəfə, `"off"` göstərmə.

## Yoxlanmalı
- "Son Növbə" üçün sistem tələbləri təxminidir: zəif kompüterdə sınayıb `games.js`-də düzəldin.
- Şəkillər və videolar 15 dekabr treylerindəndir. Yeni treyler çəksəniz, `yeni_oyun.py` ilə yeniləyin.
