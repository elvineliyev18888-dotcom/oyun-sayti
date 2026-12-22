"""
Azərbaycan (az/) və rus (ru/) səhifələrini əsas (ingilis) səhifələrdən yaradır.

İstifadə (yalnız index.html, game.html və ya i18n.js dəyişəndə):
    python dil_sehifeleri.py

Nə edir:
  index.html, game.html      – əsas səhifələr (ingilis): boş yerlərə i18n.js-dən ingilis mətnlərini yazır
  az/index.html, az/game.html – Azərbaycan dili, REKLAM KODU OLMADAN
                                (Google AdSense Azərbaycan dilini dəstəkləmir, qaydaya görə orada reklam olmamalıdır)
  ru/index.html, ru/game.html – rus dili

games.js və config.js dəyişəndə bunu işlətmək lazım deyil: səhifələr oyunları özü oxuyur.
"""
import html
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = "https://blacknightgames.com/"

HEAD = {
    "en": ("BLACKNIGHT GAMES — independent game studio",
           "BLACKNIGHT GAMES — independent game studio from Azerbaijan. Download our games for free.",
           "Independent game studio from Azerbaijan. Download our games for free.",
           "Game — BLACKNIGHT"),
    "az": ("BLACKNIGHT GAMES — müstəqil oyun studiyası",
           "BLACKNIGHT GAMES — Azərbaycanda yaradılan müstəqil oyunlar. Oyunlarımızı pulsuz yükləyin.",
           "Müstəqil oyun studiyası. Oyunlarımızı pulsuz yükləyin.",
           "Oyun — BLACKNIGHT"),
    "ru": ("BLACKNIGHT GAMES — независимая игровая студия",
           "BLACKNIGHT GAMES — независимая игровая студия из Азербайджана. Скачивайте наши игры бесплатно.",
           "Независимая игровая студия из Азербайджана. Скачивайте игры бесплатно.",
           "Игра — BLACKNIGHT"),
}
ARIA = {
    "az": {"Home": "Ana səhifə", "Menu": "Menyu", "Top": "Yuxarı", "Close": "Bağla",
           "Previous": "Əvvəlki", "Next": "Növbəti", "Games": "Oyunlar"},
    "ru": {"Home": "Главная", "Menu": "Меню", "Top": "Наверх", "Close": "Закрыть",
           "Previous": "Назад", "Next": "Вперёд", "Games": "Игры"},
}


def read(path):
    with open(os.path.join(HERE, path), encoding="utf-8") as f:
        return f.read()


def write(path, text):
    full = os.path.join(HERE, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def texts(lang):
    """i18n.js-dən bir dilin mətnlərini oxuyur."""
    src = read("assets/js/i18n.js")
    order = ["az", "en", "ru"]
    first = src[:src.index("\n};")]
    start = first.index(f"  {lang}: {{")
    after = order.index(lang) + 1
    end = first.index(f"  {order[after]}: {{") if after < len(order) else len(first)
    body = first[start:end]
    for block in re.findall(r"Object\.assign\(window\.I18N\.%s, \{(.*?)\n\}\);" % lang, src, re.S):
        body += "\n" + block

    def get(key):
        m = re.search(r'(?<![\w])%s: (".*?(?<!\\)")' % key, body)
        if m:
            return json.loads(m.group(1))
        m = re.search(r"(?<![\w])%s: (\[\n.*?\n  \])" % key, body, re.S)
        if m:
            return json.loads(m.group(1))
        raise SystemExit(f"i18n.js: '{key}' ({lang}) tapılmadı")
    return get


def about(lang):
    src = read("assets/js/config.js")
    block = src[src.index("about: {"):]
    return json.loads(re.search(r'%s: (".*?(?<!\\)")' % lang, block).group(1))


def fill(page, lang):
    """data-i18n olan yerləri və ana səhifənin mətn bölmələrini doldurur (skript işləməyəndə də mətn görünsün)."""
    t = texts(lang)
    e = lambda s: html.escape(s, quote=False)
    page = re.sub(r'(<(\w+)([^>]*) data-i18n="(\w+)"([^>]*)>)[^<]*(</\2>)',
                  lambda m: m.group(1) + e(t(m.group(4))) + m.group(6), page)

    def put(pattern, inner):
        nonlocal page
        page, n = re.subn(pattern, lambda m: m.group(1) + inner + m.group(2), page, flags=re.S)
        if n != 1:
            raise SystemExit("Yer tapılmadı: " + pattern)
    if 'data-page="home"' in page:
        pairs = lambda key: "".join(f"<p><b>{e(a)}</b> {e(b)}</p>" for a, b in t(key))
        put(r'(<div id="steps" class="steps">).*?(</div>)', pairs("steps"))
        put(r'(<div id="faq-list" class="faq">).*?(</div>)', pairs("faq"))
        put(r'(<p id="smartscreen" class="note rv">).*?(</p>)', e(t("smartscreen")))
        put(r'(<p id="about-text" class="about-text">).*?(</p>)', e(about(lang)))
    return page


def head(page, lang):
    title, desc, og, game = HEAD[lang]
    if 'data-page="home"' in page:
        page = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", page, count=1)
        page = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + desc, page)
        page = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + og, page)
        page = re.sub(r'(<meta property="og:url" content=")[^"]*',
                      lambda m: m.group(1) + SITE + ("" if lang == "en" else lang + "/"), page)
    else:
        page = re.sub(r"<title>.*?</title>", f"<title>{game}</title>", page, count=1)
    return page


def main():
    for name in ("index.html", "game.html"):
        base = head(fill(read(name), "en"), "en")
        write(name, base)
        for lang in ("az", "ru"):
            page = base.replace('<html lang="en" data-root="">', f'<html lang="{lang}" data-root="../">')
            page = re.sub(r"  <!-- DIL -->.*?<!-- /DIL -->\n", "", page, flags=re.S)
            if lang == "az":
                page = re.sub(r"  <!-- REKLAM.*?<!-- /REKLAM -->\n", "", page, flags=re.S)
                if "adsbygoogle" in page or "adsense-account" in page:
                    raise SystemExit("az/ səhifəsində reklam kodu qaldı!")
            page = re.sub(r'((?:href|src)=")assets/', r"\1../assets/", page)
            for a, b in ARIA[lang].items():
                page = page.replace(f'aria-label="{a}"', f'aria-label="{b}"')
            page = head(fill(page, lang), lang)
            page = page.replace("<head>\n", "<head>\n  <!-- Avtomatik yaradılıb (dil_sehifeleri.py): dəyişikliyi "
                                            f"əsas {name} faylında edin -->\n", 1)
            write(f"{lang}/{name}", page)
            print(f"{lang}/{name} hazırdır")


if __name__ == "__main__":
    main()
