# Oyun saytı — təlimat

## Qovluq quruluşu
```
oyun-sayti/
  index.html            ana səhifə (giriş animasiyası, önə çıxan oyun, bütün oyunlar)
  game.html             hər oyunun öz səhifəsi (game.html?id=oyun-id)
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
Oyun qovluğu böyükdür (Son Növbə: 1.7 GB). Onu ZIP edib bunlardan birinə yükləyin, linki `downloadUrl`
və ya `buyUrl`-a yazın:
- **itch.io**: həm pulsuz, həm pullu oyunları saxlayır, ödənişi özü qəbul edir.
- **GitHub Releases**: hər fayl 2 GB-a qədər, pulsuz yükləmə üçün.
- **Google Drive / Dropbox**: pulsuz yükləmə üçün ən sadə yol.

## Ödəniş
Sayt özü kart məlumatı qəbul etmir (bu həm təhlükəlidir, həm də bank icazəsi tələb edir).
Pullu oyun üçün ödəniş platformasında məhsul yaradılır və onun linki `buyUrl`-a yazılır:
alıcı orada ödəyir və yükləmə linkini avtomatik alır.
Variantlar: itch.io, Gumroad, Lemon Squeezy, Paddle və ya Azərbaycan bankının internet-ödəniş xidməti.
Seçməzdən əvvəl platformanın Azərbaycana pul köçürə bildiyini yoxlayın.

## Saytı internetə çıxarmaq (pulsuz)
Bu qovluq sadə statik saytdır, server lazım deyil:
- **Netlify Drop** (app.netlify.com/drop): `oyun-sayti` qovluğunu brauzerə sürükləyin, sayt dərhal açılır.
- **Cloudflare Pages** və ya **GitHub Pages**: eyni şəkildə, pulsuz.
Öz domeninizi (məs. `studiyaadi.az`) sonradan bu xidmətlərə qoşmaq olar.

## Digər ayarlar (`assets/js/config.js`)
- `studioName`, `studioSub`: studiyanın adı (giriş animasiyasında və menyuda).
- `email`, `socials`: doldurulanda "Əlaqə" bölməsi və linklər avtomatik görünür.
- `intro`: `"always"` hər girişdə, `"session"` tabda bir dəfə, `"off"` göstərmə.

## Yoxlanmalı
- "Son Növbə" üçün sistem tələbləri təxminidir: zəif kompüterdə sınayıb `games.js`-də düzəldin.
- Şəkillər və videolar 15 dekabr treylerindəndir. Yeni treyler çəksəniz, `yeni_oyun.py` ilə yeniləyin.
