/* =========================================================
   SAYTIN ÜMUMİ AYARLARI
   Studiya adını, əlaqə məlumatlarını və sosial şəbəkələri
   yalnız bu faylda dəyişin.
   ========================================================= */
window.SITE = {
  // Studiyanın adı (giriş animasiyasında və menyuda görünür)
  studioName: "BLACKNIGHT",
  // Ana səhifədəki böyük başlıq: ikinci hissə narıncı konturla yazılır
  heroLines: ["BLACK", "NIGHT"],
  studioSub: "GAMES",

  // Saytın qısa şüarı
  tagline: {
    az: "Azərbaycanda hazırlanan müstəqil oyunlar",
    en: "Independent games made in Azerbaijan",
    ru: "Независимые игры из Азербайджана"
  },

  // "Studiya haqqında" bölməsinin mətni
  about: {
    az: "Biz kiçik müstəqil oyun studiyasıyıq. Hər oyunu sıfırdan, öz hekayəmiz və atmosferimizlə qururuq. Bəzi oyunlarımız pulsuzdur, bəziləri isə simvolik qiymətə satılır: bu pul növbəti oyunların hazırlanmasına gedir.",
    en: "We are a small independent game studio. Every game is built from scratch with its own story and atmosphere. Some of our games are free, others cost a small price that funds the next ones.",
    ru: "Мы — небольшая независимая игровая студия. Каждую игру создаём с нуля, со своей историей и атмосферой. Часть игр бесплатна, другие стоят символических денег, которые идут на создание следующих."
  },

  // Əlaqə e-poçtu (boş qalarsa göstərilmir)
  email: "info@blacknightgames.com",

  // Sosial şəbəkələr: linki boş olanlar saytda görünmür
  socials: [
    { name: "YouTube",   url: "" },
    { name: "TikTok",    url: "" },
    { name: "Instagram", url: "" },
    { name: "Discord",   url: "" }
  ],

  // Dillər: hər dilin öz ünvanı var — / (ingilis), /az/, /ru/. Seçim index.html və game.html-in
  // əvvəlindəki "DIL" blokundadır; az/ və ru/ səhifələrini dil_sehifeleri.py yaradır.

  // Giriş animasiyası:
  //  "always"  – sayta hər girişdə göstərilir
  //  "session" – brauzer tabında bir dəfə göstərilir (geri qayıdanda təkrarlanmır)
  //  "off"     – göstərilmir
  intro: "session",

  // Pullu oyunun "Al" düyməsi (games.js-də buyUrl Gumroad linkidirsə):
  //  "overlay" – Gumroad ödəniş pəncərəsi saytın üstündə açılır (tövsiyə olunur)
  //  "new-tab" – Gumroad səhifəsi yeni tabda açılır
  checkout: "overlay"
};
