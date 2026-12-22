/* =========================================================
   OYUNLARIN SİYAHISI
   Yeni oyun əlavə etmək üçün aşağıdakı bloku kopyalayın,
   "id" və məlumatları dəyişin. Ətraflı: TELIMAT.md

   QİYMƏT:
     price: 0          → oyun PULSUZDUR, "downloadUrl" linki ilə yüklənir
     price: 3          → oyun PULLUDUR, "buyUrl" (ödəniş səhifəsi) ilə alınır
                         buyUrl: Gumroad məhsulunun linki, məs.
                         "https://blacknightgames.gumroad.com/l/last-shift-2"
                         Pullu oyunda downloadUrl BOŞ qalır: faylı yalnız
                         Gumroad verir, ödənişdən sonra (TELIMAT.md)
   STATUS:
     "released"        → satışda / yükləmədə
     "coming-soon"     → tezliklə (düymə bağlı olur)
   Mətnlər 3 dildə yazıla bilər: { az: "...", en: "...", ru: "..." }
   Bir dildə yazsanız, o mətn bütün dillərdə göstərilir.
   ========================================================= */
window.GAMES = [
  {
    id: "last-shift",
    featured: true,                 // ana səhifənin böyük blokunda göstərilsin
    status: "released",

    title:    { az: "SON NÖVBƏ", en: "LAST SHIFT", ru: "ПОСЛЕДНЯЯ СМЕНА" },
    subtitle: { az: "Bölüm 1", en: "Chapter 1", ru: "Глава 1" },
    tagline: {
      az: "Bakı, 1994. Gecə növbəsində oyandın. Zavodda tək deyilsən.",
      en: "Baku, 1994. You wake up on the night shift. You are not alone in the factory.",
      ru: "Баку, 1994. Ты просыпаешься на ночной смене. На заводе ты не один."
    },
    short: {
      az: "Köhnə sovet zavodunda birinci şəxs görünüşlü qorxu və atıcı oyunu.",
      en: "A first-person survival horror shooter in an old Soviet factory.",
      ru: "Хоррор-шутер от первого лица на старом советском заводе."
    },
    description: {
      az: [
        "Bakı, 1994. Gecə gözətçisi köhnə sovet zavodunun yataq otağında oyanır. İşıqlar sönüb, əsas darvaza qaynaqlanıb, zavodu isə silahlı quldurlar tutub.",
        "Polis köməyə gəlir və quldurlarla döyüşə girir. Amma generator otağındakı nəhəng dəmir qapının arxasında daha böyük bir təhlükə oyanır: gördüyü hər kəsi qovan T-Rex.",
        "Açarları tap, silahlarını götür, liftə güvənmə və dam çıxışına çat. Sağ qalmaq üçün bəzən döyüşmək, bəzən isə iş masasının altında nəfəsini tutub gizlənmək lazımdır."
      ],
      en: [
        "Baku, 1994. A night watchman wakes up in the bedroom of an old Soviet factory. The lights are out, the main gate is welded shut, and armed bandits have taken over.",
        "The police arrive and fight the bandits. But behind the giant iron door of the generator room something far worse wakes up: a T-Rex that hunts anyone it sees.",
        "Find the keys, grab your weapons, never trust the elevator, and reach the roof exit. Sometimes you fight, sometimes you hold your breath under a workbench."
      ],
      ru: [
        "Баку, 1994. Ночной сторож просыпается в комнате старого советского завода. Свет погас, главные ворота заварены, а завод захватили вооружённые бандиты.",
        "Приезжает полиция и вступает в бой. Но за огромной железной дверью генераторной просыпается нечто страшнее — тираннозавр, который охотится на всех, кого видит.",
        "Найди ключи, возьми оружие, не доверяй лифту и доберись до выхода на крышу. Иногда нужно сражаться, а иногда — затаить дыхание под верстаком."
      ]
    },
    features: {
      az: [
        "1994-cü il Bakısında köhnə sovet zavodu",
        "Gördüyü hər kəsi qovan, əşyaları qıraraq keçən T-Rex",
        "40 quldur və 30 polis: bir-biri ilə də döyüşürlər",
        "KA-47, SMG-11, Makarov, GL-40, bıçaq və əl qumbaraları",
        "Sınıq dam pəncərələrindən içəri yağan yağış və ildırım",
        "Yataq otağında bütün kameraları göstərən televizor",
        "Azərbaycan, ingilis və rus dilləri",
        "Zəif kompüterlər üçün 4 qrafika səviyyəsi"
      ],
      en: [
        "An old Soviet factory in 1994 Baku",
        "A T-Rex that hunts anyone it sees and smashes through props",
        "40 bandits and 30 police officers who also fight each other",
        "AK, SMG, Makarov pistol, grenade launcher, knife and grenades",
        "Rain and lightning pouring through broken skylights",
        "A CCTV television in your room showing every camera",
        "Azerbaijani, English and Russian",
        "4 graphics presets for low-end PCs"
      ],
      ru: [
        "Старый советский завод в Баку 1994 года",
        "Тираннозавр, который преследует всех и сносит препятствия",
        "40 бандитов и 30 полицейских, сражающихся и друг с другом",
        "АК, пистолет-пулемёт, Макаров, гранатомёт, нож и гранаты",
        "Дождь и молнии сквозь разбитые окна крыши",
        "Телевизор видеонаблюдения в комнате со всеми камерами",
        "Азербайджанский, английский и русский языки",
        "4 уровня графики для слабых ПК"
      ]
    },
    genres: {
      az: ["Qorxu", "Atıcı", "Sağ qalma"],
      en: ["Horror", "Shooter", "Survival"],
      ru: ["Хоррор", "Шутер", "Выживание"]
    },
    platforms: ["windows"],
    languages: "AZ · EN · RU",
    engine: "Unreal Engine 5",
    release: "2026",
    version: "1.0",
    size: "1.7 GB",

    price: 0,                        // 0 = pulsuz
    currency: "USD",
    buyUrl: "",                      // ödəniş səhifəsinin linki (Gumroad, itch.io və s.)
    downloadUrl: "https://github.com/elvineliyev18888-dotcom/oyun-sayti/releases/download/last-shift-v1.0/LastShift_Windows_v1.0.zip", // pulsuz oyunlar üçün birbaşa yükləmə linki

    media: {
      cover:   "games/last-shift/cover.jpg",
      logo:    "games/last-shift/logo.png",
      preview: "games/last-shift/preview.mp4",   // səssiz qısa döngü (kartda və fonda)
      trailer: "games/last-shift/trailer.mp4",   // əsas treyler (16:9)
      youtube: "",                               // istəsəniz YouTube video ID-si (treylerin yerinə)
      short:   "games/last-shift/short.mp4",     // şaquli qısa video (9:16), istəyə görə
      screenshots: [
        "games/last-shift/shots/01.jpg",
        "games/last-shift/shots/02.jpg",
        "games/last-shift/shots/03.jpg",
        "games/last-shift/shots/04.jpg",
        "games/last-shift/shots/05.jpg",
        "games/last-shift/shots/06.jpg",
        "games/last-shift/shots/07.jpg",
        "games/last-shift/shots/08.jpg",
        "games/last-shift/shots/09.jpg"
      ]
    },

    controls: [
      ["W A S D", { az: "Hərəkət", en: "Move", ru: "Движение" }],
      [{ az: "Siçan", en: "Mouse", ru: "Мышь" }, { az: "Ətrafa baxmaq", en: "Look around", ru: "Обзор" }],
      ["LMB", { az: "Atəş", en: "Fire", ru: "Огонь" }],
      ["RMB", { az: "Nişan almaq", en: "Aim", ru: "Прицел" }],
      ["Shift", { az: "Qaçmaq", en: "Sprint", ru: "Бег" }],
      ["Ctrl", { az: "Əyilmək / gizlənmək", en: "Crouch / hide", ru: "Присесть / спрятаться" }],
      ["F", { az: "Qapı, şkaf, sandıq açmaq", en: "Open doors, lockers, chests", ru: "Открыть дверь, шкаф, сундук" }],
      ["E", { az: "İplə qalxmaq / düşmək", en: "Climb the rope", ru: "Подъём по канату" }],
      ["T", { az: "Silah menyusu", en: "Weapon menu", ru: "Меню оружия" }],
      ["R", { az: "Doldurmaq", en: "Reload", ru: "Перезарядка" }],
      ["G", { az: "Qumbaranı ələ almaq (LMB ilə at)", en: "Ready a grenade (LMB to throw)", ru: "Граната в руку (ЛКМ — бросок)" }],
      ["Q", { az: "180° geri dönmək", en: "Turn 180°", ru: "Разворот на 180°" }],
      ["Z", { az: "Fənəri yandırıb-söndürmək", en: "Toggle flashlight", ru: "Фонарик" }]
    ],

    requirements: {
      min: {
        os: "Windows 10 64-bit",
        cpu: "Intel Core i5-4460 / AMD FX-6300",
        ram: "8 GB",
        gpu: "GTX 1050 Ti / RX 570 (4 GB)",
        storage: "3 GB"
      },
      rec: {
        os: "Windows 10 / 11 64-bit",
        cpu: "Intel Core i5-9600K / Ryzen 5 3600",
        ram: "16 GB",
        gpu: "RTX 2060 / RX 5700",
        storage: "3 GB SSD"
      }
    },

    credits: [
      "Tyrannosaurus rex — Zillious (CC-BY 4.0)",
      "Elevator with Animation LOWPOLY — sixonetwo (CC-BY 4.0)",
      "Old USSR Elevator entrance — Neominigan (CC-BY 4.0)",
      "Industrial machine — maxpsr (CC-BY 4.0)",
      "Vintage Wooden Treasure Chest — dimension Dazzle (CC-BY 4.0)",
      "Old hospital bed — tris (CC-BY 4.0)",
      "Rogue Character Model — Wander Sols Assets (Fab Standard License)",
      "Quantum Modular Character Free Sample — Quantum Assets (Fab)",
      "FPS Weapon Bundle — Epic Games (Fab)",
      "Single Animateable Locker — VIS-Games (Fab)",
      "Ceiling window and frame — Sousinho Games (Fab)",
      "Regular Tumbler — Kimberly Fuller (Fab)",
      "Megascans — Quixel (Fab)",
      { az: "Poly Haven 3D modelləri (CC0)", en: "Poly Haven 3D models (CC0)", ru: "3D-модели Poly Haven (CC0)" },
      { az: "Səs effektləri — Pixabay (Pixabay License)", en: "Sound effects — Pixabay (Pixabay License)", ru: "Звуковые эффекты — Pixabay (Pixabay License)" }
    ]
  }

  /* ---- YENİ OYUN NÜMUNƏSİ (vergülü unutmayın) ----
  ,{
    id: "yeni-oyun",
    status: "coming-soon",
    title: { az: "YENİ OYUN", en: "NEW GAME" },
    short: { az: "Qısa təsvir", en: "Short description" },
    genres: { az: ["Macəra"], en: ["Adventure"] },
    platforms: ["windows"],
    price: 0,
    downloadUrl: "",
    media: { cover: "games/yeni-oyun/cover.jpg", preview: "", trailer: "", screenshots: [] }
  }
  */
];
