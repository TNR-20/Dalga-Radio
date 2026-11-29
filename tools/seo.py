"""Pages for search engines, added to the static build by build_static.py when it knows the
site's address (--site-url, set automatically on Cloudflare Pages).

Every page here is the real app (the pixel page) with a station or a country already chosen,
so someone arriving from a search lands in the player, one tap from listening. Each page gets
its own title, description, canonical address and language alternates, and a short visible
"about" section under the app with real facts and links, which is what search engines read.

    /                              home (English)            /tr/                       home (Turkish)
    /radio/                        every country             /tr/radyo/                 every country
    /radio/<country>/              a country's stations      /tr/radyo/<ülke>/          the same, in Turkish
    /radio/<country>/<station>/    one station               /tr/radyo/turkiye/<istasyon>/  Turkish stations, in Turkish

Station pages: every hand-picked station, plus each country's most listened directory
stations (TOP_STATIONS) that play in a browser (https). Also writes sitemap.xml, robots.txt,
404.html (the app, with a "not found" note, so unknown addresses answer 404 instead of the
home page) and _headers (keeps the *.pages.dev copies out of search results).

Turkish lines never attach a suffix to a {country} or {name}: the phrasing works around it.
"""
import html
import json
import os
import re
import sys
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import server  # noqa: E402

SITE_NAME = "Dalga Playful Radio"
TOP_STATIONS = 20        # directory stations per country that get a page of their own
FETCH_PER_COUNTRY = 60   # rows asked for, before dropping duplicates and non-https streams
MORE_LINKS = 12          # "more radio from ..." links on a station page
HOME_COUNTRIES = 24      # countries linked from the home page
OG_IMAGE = "og-image.png"
NAMES_FILE = os.path.join(ROOT, "data", "country_names.json")
EN_SLUG = {"TR": "turkey"}   # what English speakers search for

esc = lambda s: html.escape(str(s), quote=True)  # noqa: E731


# ------------------------------------------------------------------ words

GENRE = {   # hand-picked genre keys -> words
    "en": {"pop": "pop", "talk": "talk", "jazz": "jazz", "news": "news", "rock": "rock", "eclectic": "eclectic",
           "classical": "classical", "world": "world music", "electronic": "electronic", "folk": "folk",
           "chill": "chill", "hiphop": "hip-hop", "dance": "dance", "oldies": "oldies",
           "turkish-classical": "Turkish classical", "arabesk": "arabesk"},
    "tr": {"pop": "pop", "talk": "sohbet", "jazz": "caz", "news": "haber", "rock": "rock", "eclectic": "karışık",
           "classical": "klasik", "world": "dünya müziği", "electronic": "elektronik", "folk": "halk müziği",
           "chill": "sakin", "hiphop": "hip-hop", "dance": "dans", "oldies": "eskiler",
           "turkish-classical": "Türk sanat müziği", "arabesk": "arabesk"},
}

T = {
    "en": {
        "locale": "en_US",
        "home_title": f"{SITE_NAME} — Listen to Live Radio from Around the World",
        "home_desc": ("Free live radio from Türkiye and {n} countries in a playful pixel player: pick a station and "
                      "listen, with program guides and the song playing now on many stations. Nothing to install."),
        "home_h2": "Live radio from around the world",
        "home_p": ("Dalga Playful Radio plays radio stations from {n} countries, streamed straight from each station: "
                   "free, with no sign-up and nothing to install. A little pixel world above the player moves with "
                   "the music and changes with where the station is. Press play, or start with a country."),
        "popular_countries": "Popular countries",
        "all_countries": "All {n} countries",
        "handpicked": "Hand-picked stations",
        "index_title": f"Radio by Country — Live Stations from {{n}} Countries | {SITE_NAME}",
        "index_desc": "Live radio from {n} countries, from Türkiye to the United States. Pick a country to see its most listened stations and listen free in your browser.",
        "index_h2": "Radio by country",
        "index_p": "Live radio from {n} countries. Each country page starts with its most listened stations; the player above plays any of them.",
        "radio_by_country": "Radio by country",
        "country_title": f"Radio Stations in {{country}} — Listen Live Online | {SITE_NAME}",
        "country_desc": "Listen to {top} and more live radio from {country}, free in your browser. The most listened stations first, by genre and city.",
        "country_h2": "Radio in {country}",
        "country_p": "The most listened stations in {country} right now: {top}.",
        "country_genres": " Popular here: {genres}.",
        "country_p2": ("Pick a station in the list above to listen live. Radio Browser, the open station directory Dalga "
                       "uses, lists {count} stations from {country}; the player shows the ones a browser can play."),
        "country_list": "Stations from {country}",
        "more_countries": "More countries",
        "station_title": f"Listen to {{name}} Live — {{country}} | {SITE_NAME}",
        "station_desc": "Listen to {name} live from {place}{what}. Free in your browser, nothing to install{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", with the program guide",
        "station_extra_song": " and the song playing now",
        "station_h2": "About {name}",
        "station_p_tags": "{name} is a radio station from {place}. Listeners tag it: {tags}.",
        "station_p_plain": "{name} is a radio station from {place}.",
        "station_p_handpicked": "{name} is a {genres} station from {place}: {tagline}.",
        "station_p_play": ("Press play above to listen live. Dalga Playful Radio plays the station's own stream, "
                           "free and with nothing to install{extra}."),
        "station_play_guide": "; the program guide shows what's on now and next",
        "f_country": "Country", "f_city": "City", "f_genres": "Genres", "f_language": "Language",
        "f_stream": "Stream", "f_site": "Website", "official_site": "Official website",
        "more_from": "More radio from {country}",
        "home": "Home",
        "other_lang": "Türkçe",
        "nf_title": f"Page not found | {SITE_NAME}",
        "nf_h2": "This page isn't here",
        "nf_p": ("It may have moved, or the station has left the directory. The radio still works: pick a station "
                 "above, or browse by country."),
    },
    "tr": {
        "locale": "tr_TR",
        "home_title": f"{SITE_NAME} — Canlı Radyo Dinle, Türkiye ve Dünya Radyoları",
        "home_desc": ("Türkiye ve {n} ülkeden canlı radyo, eğlenceli bir piksel radyoda: istasyonu seç, dinle. "
                      "Birçok istasyonda yayın akışı ve çalan şarkı. Ücretsiz, kurulum yok."),
        "home_h2": "Dünyanın her yerinden canlı radyo",
        "home_p": ("Dalga Playful Radio, {n} ülkeden radyo istasyonlarını doğrudan istasyonun kendi yayınından çalar: "
                   "ücretsiz, üyelik ve kurulum yok. Çaların üstündeki küçük piksel dünya müzikle birlikte hareket "
                   "eder, istasyonun ülkesine göre değişir. Çal düğmesine bas ya da bir ülkeyle başla."),
        "popular_countries": "Popüler ülkeler",
        "all_countries": "{n} ülkenin hepsi",
        "handpicked": "Seçme istasyonlar",
        "index_title": f"Ülkelere Göre Radyolar — {{n}} Ülkeden Canlı Radyo | {SITE_NAME}",
        "index_desc": "Türkiye'den Amerika'ya {n} ülkeden canlı radyo. Bir ülke seç, en çok dinlenen istasyonlarını gör, tarayıcında ücretsiz dinle.",
        "index_h2": "Ülkelere göre radyolar",
        "index_p": "{n} ülkeden canlı radyo. Her ülke sayfası en çok dinlenen istasyonlarla başlar; yukarıdaki çalar hepsini çalar.",
        "radio_by_country": "Ülkelere göre radyolar",
        "country_title": f"{{country}} Radyoları — Canlı Radyo Dinle | {SITE_NAME}",
        "country_desc": "{top} ve diğer {country} radyoları canlı: tarayıcında ücretsiz dinle. En çok dinlenenler başta, türe ve şehre göre.",
        "country_h2": "{country} radyoları",
        "country_p": "Şu an en çok dinlenen {country} radyoları: {top}.",
        "country_genres": " Burada sevilenler: {genres}.",
        "country_p2": ("Canlı dinlemek için yukarıdaki listeden bir istasyon seç. Dalga'nın kullandığı açık istasyon "
                       "rehberi Radio Browser, ülke için {count} istasyon listeliyor; çalar, tarayıcının çalabildiklerini gösterir."),
        "country_list": "{country} istasyonları",
        "more_countries": "Diğer ülkeler",
        "station_title": f"{{name}} Canlı Dinle — Online Radyo | {SITE_NAME}",
        "station_desc": "{name} canlı yayını, {place}{what}. Tarayıcında ücretsiz dinle, kurulum yok{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": "; yayın akışı da burada",
        "station_extra_song": ", çalan şarkıyla birlikte",
        "station_h2": "{name} hakkında",
        "station_p_tags": "{name}, {place} merkezli bir radyo istasyonu. Dinleyicilerin etiketleri: {tags}.",
        "station_p_plain": "{name}, {place} merkezli bir radyo istasyonu.",
        "station_p_handpicked": "{name}, {place} merkezli bir {genres} istasyonu: {tagline}.",
        "station_p_play": ("Canlı dinlemek için yukarıdaki çal düğmesine bas. Dalga Playful Radio istasyonun kendi "
                           "yayınını çalar; ücretsiz, kurulum yok{extra}."),
        "station_play_guide": ". Yayın akışında şimdi ve sırada ne olduğu görünür",
        "f_country": "Ülke", "f_city": "Şehir", "f_genres": "Tür", "f_language": "Dil",
        "f_stream": "Yayın", "f_site": "Web sitesi", "official_site": "Resmî site",
        "more_from": "Diğer {country} radyoları",
        "home": "Ana sayfa",
        "other_lang": "English",
        "nf_title": f"Sayfa bulunamadı | {SITE_NAME}",
        "nf_h2": "Bu sayfa burada değil",
        "nf_p": "Taşınmış ya da istasyon rehberden çıkmış olabilir. Radyo çalışıyor: yukarıdan bir istasyon seç ya da ülkelere göz at.",
    },
}

PREFIX = {"en": "", "tr": "/tr"}
RADIO = {"en": "radio", "tr": "radyo"}


def slugify(text):
    text = str(text).replace("ı", "i").replace("İ", "I").replace("ß", "ss").replace("æ", "ae").replace("ø", "o")
    text = text.replace("ł", "l").replace("Ł", "L").replace("đ", "d").replace("&", " and ")
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:60].strip("-")


def norm_name(name):
    return re.sub(r"[\W_]+", "", str(name).lower())


def base_name(name):
    """'Deutschlandfunk | DLF' and 'Deutschlandfunk' are one station."""
    return norm_name(re.split(r"\s+[|•·–—-]\s+", str(name))[0])


def page_worthy(name):
    """Directory names are typed by anyone: no page for '# TOP 100 DJ CHARTS @ TikTok …'-style names."""
    name = str(name).strip()
    if not 2 <= len(name) <= 48 or not name[0].isalnum():
        return False
    if re.search(r"[@#]|https?:|www\.|\.(com|net|org)\b", name, re.I):
        return False
    letters = [ch for ch in name if ch.isalpha()]
    shouting = len(letters) >= 14 and sum(ch.isupper() for ch in letters) > 0.85 * len(letters) and name.count(" ") >= 3
    return not shouting


def clip(text, limit=160):
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit - 1].rsplit(" ", 1)[0].rstrip(",;:—-")
    return cut + "…"


def nice_tag(tag):
    tag = re.sub(r"\s+", " ", str(tag)).strip()
    return tag if len(tag) <= 24 else ""


def join_words(words, lang):
    words = [w for w in words if w]
    if len(words) <= 1:
        return "".join(words)
    last = " and " if lang == "en" else " ve "
    return ", ".join(words[:-1]) + last + words[-1]


# ------------------------------------------------------------------ data

def load_names():
    with open(NAMES_FILE, encoding="utf-8") as fh:
        return {code: tuple(pair) for code, pair in json.load(fh)["names"].items()}


def fetch_directory(codes, workers=8):
    """{country code: [Radio Browser rows]} for each country's most listened https stations."""
    def one(code):
        query = {"countrycode": code, "hidebroken": "true", "is_https": "true", "order": "clickcount",
                 "reverse": "true", "limit": FETCH_PER_COUNTRY}
        for attempt in range(3):
            try:
                return code, server.rb_get("/json/stations/search", query), None
            except Exception as exc:  # try again, then report
                err = exc
                time.sleep(2 * (attempt + 1))
        return code, None, err

    out, failed = {}, []
    with ThreadPoolExecutor(workers) as pool:
        for code, rows, err in pool.map(one, codes):
            if rows is None:
                failed.append(f"{code} ({err!r})"[:80])
            else:
                out[code] = rows
    if len(failed) > max(3, len(codes) // 10):
        raise RuntimeError(f"Radio Browser failed for {len(failed)} of {len(codes)} countries: {failed[:5]}")
    for line in failed:
        print("  seo: no stations for", line)
    return out


def build_model(handpicked, countries, rows_by_country, names, limit=None):
    """Countries (most stations first) with the stations that get a page."""
    picks_by_country = {}
    for st in handpicked:
        picks_by_country.setdefault(st.get("country", ""), []).append(st)
    model = []
    for c in countries:
        code = c["code"]
        if code not in names:
            continue
        rows = rows_by_country.get(code) or []
        info = {r["stationuuid"]: r for r in rows}
        directory = server.rb_stations(rows, "atlas")
        picks = picks_by_country.get(code, [])
        if not directory and not picks:
            continue
        en, tr = names[code]
        entry = {"code": code, "count": c["count"], "name": {"en": en, "tr": tr},
                 "slug": {"en": EN_SLUG.get(code) or slugify(en) or code.lower(), "tr": slugify(tr) or code.lower()},
                 "stations": [], "listed": []}
        used_slugs, taken = set(), {base_name(p["name"]) for p in picks}
        for p in picks:
            slug = slugify(p["id"])
            used_slugs.add(slug)
            entry["stations"].append({"slug": slug, "pick": True, "st": p, "row": {}})
        for st in directory:
            entry["listed"].append(st)
            if (len(entry["stations"]) - len(picks) >= TOP_STATIONS or base_name(st["name"]) in taken
                    or not page_worthy(st["name"])):
                continue
            slug = slugify(st["name"]) or f"station-{st['uuid'][:8]}"
            if slug in used_slugs:
                slug = f"{slug}-{st['uuid'][:6]}"
            used_slugs.add(slug)
            taken.add(base_name(st["name"]))
            entry["stations"].append({"slug": slug, "pick": False, "st": st, "row": info.get(st["uuid"], {})})
        model.append(entry)
        if limit and len(model) >= limit:
            break
    return model


# ------------------------------------------------------------------ addresses

def country_path(c, lang):
    return f"{PREFIX[lang]}/{RADIO[lang]}/{c['slug'][lang]}/"


def station_langs(c):
    return ("en", "tr") if c["code"] == "TR" else ("en",)


def station_path(c, s, lang):
    return f"{country_path(c, lang)}{s['slug']}/"


def index_path(lang):
    return f"{PREFIX[lang]}/{RADIO[lang]}/"


def home_path(lang):
    return f"{PREFIX[lang]}/" if PREFIX[lang] else "/"


# ------------------------------------------------------------------ page parts

def place_of(st, c, lang):
    city = (st.get("city") or "").strip()
    country = c["name"][lang]
    return f"{city}, {country}" if city and norm_name(city) != norm_name(country) else country


def tags_of(s, lang):
    st = s["st"]
    if s["pick"]:
        return [GENRE[lang].get(g, g) for g in st.get("genres", [])]
    return [t for t in (nice_tag(t) for t in st.get("tags", [])[:4]) if t]


def has_guide(st):
    return bool(st.get("schedule"))


STATIC_TRACKS = {"kexp", "somafm", "radiofrance", "dublab"}   # same as STATIC_TRACKS in public/js/backend.js


def has_song(st):
    """Does the online site show this station's song titles? (Only these feeds work without server.py.)"""
    return (st.get("track") or "icy").split(":")[0] in STATIC_TRACKS


def crumbs(items):
    parts = []
    for i, (label, href) in enumerate(items):
        if href and i < len(items) - 1:
            parts.append(f'<a href="{esc(href)}">{esc(label)}</a>')
        else:
            parts.append(f'<span aria-current="page">{esc(label)}</span>')
    return '<nav class="crumbs" aria-label="Breadcrumb">' + ' <span class="crumb-sep" aria-hidden="true">›</span> '.join(parts) + "</nav>"


def crumbs_ld(items, site):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": label, "item": site + href}
        for i, (label, href) in enumerate(items)]}


def link_list(links, cls="links"):
    items = "".join(f'<li><a href="{esc(h)}">{esc(t)}</a>{f" <small>{esc(m)}</small>" if m else ""}</li>'
                    for t, h, m in links)
    return f'<ul class="{cls}">{items}</ul>'


def lang_link(lang, href):
    other = "tr" if lang == "en" else "en"
    return f'<p class="about-lang"><a href="{esc(href)}" hreflang="{other}" lang="{other}">{esc(T[lang]["other_lang"])}</a></p>'


def about(inner):
    return f'<section class="about" aria-labelledby="aboutTitle">\n{inner}\n</section>\n'


# ------------------------------------------------------------------ the page itself

class Writer:
    def __init__(self, out, site, template):
        self.out, self.site, self.template = out, site.rstrip("/"), template
        self.urls = []

    def page(self, path, *, lang, title, desc, about_html, alternates=None, route=None, ld=(), h1=None,
             robots=None, file=None, sitemap=True):
        page = self.template
        page = page.replace('<html lang="en"', f'<html lang="{lang}"' + (f' data-page-lang="{lang}"' if lang != "en" else ""), 1)
        page = page.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="/">', 1)
        page = re.sub(r"<title>.*?</title>", f"<title>{esc(title)}</title>", page, count=1, flags=re.S)
        page = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(desc)}">', page, count=1)
        head = []
        if robots:
            head.append(f'<meta name="robots" content="{robots}">')
        if path:
            url = self.site + path
            head.append(f'<link rel="canonical" href="{esc(url)}">')
            for alt_lang, alt_path in sorted((alternates or {}).items()):
                head.append(f'<link rel="alternate" hreflang="{alt_lang}" href="{esc(self.site + alt_path)}">')
            if alternates and "en" in alternates:
                head.append(f'<link rel="alternate" hreflang="x-default" href="{esc(self.site + alternates["en"])}">')
            head += [
                '<meta property="og:type" content="website">',
                f'<meta property="og:site_name" content="{SITE_NAME}">',
                f'<meta property="og:title" content="{esc(title)}">',
                f'<meta property="og:description" content="{esc(desc)}">',
                f'<meta property="og:url" content="{esc(url)}">',
                f'<meta property="og:image" content="{self.site}/{OG_IMAGE}">',
                '<meta property="og:image:width" content="1200">',
                '<meta property="og:image:height" content="630">',
                f'<meta property="og:image:alt" content="{esc(SITE_NAME)}">',
                f'<meta property="og:locale" content="{T[lang]["locale"]}">',
                '<meta name="twitter:card" content="summary_large_image">',
            ]
        for item in ld:
            head.append('<script type="application/ld+json">' + json.dumps(item, ensure_ascii=False).replace("</", "<\\/") + "</script>")
        if route:
            head.append('<script type="application/json" id="dalga-route">' + json.dumps(route, ensure_ascii=False).replace("</", "<\\/") + "</script>")
        page = page.replace("</head>", "  " + "\n  ".join(head) + "\n</head>", 1)
        if h1:
            page = page.replace('<h1 class="station" id="stationName" dir="auto">Dalga</h1>',
                                f'<h1 class="station" id="stationName" dir="auto">{esc(h1)}</h1>', 1)
        assert '<footer class="foot">' in page
        page = page.replace('<footer class="foot">', about_html + '  <footer class="foot">', 1)
        target = file or os.path.join(self.out, *[p for p in path.split("/") if p], "index.html")
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(page)
        if path and sitemap and not robots:
            self.urls.append(self.site + path)


def write(out, site, handpicked, limit=None):
    """Write the search pages into the built site at `out` (its index.html is the pixel page)."""
    started = time.time()
    names = load_names()
    countries = server.countries()
    codes = [c["code"] for c in countries if c["code"] in names][: (limit or None)]
    rows = fetch_directory(codes)
    model = build_model(handpicked, [c for c in countries if c["code"] in codes], rows, names, limit)
    with open(os.path.join(out, "index.html"), encoding="utf-8") as fh:
        template = fh.read()
    w = Writer(out, site, template)
    n = len(model)
    by_alpha = {lang: sorted(model, key=lambda c: unicodedata.normalize("NFKD", c["name"][lang]).lower()) for lang in T}
    site_ld = lambda lang: {"@context": "https://schema.org", "@type": "WebSite", "name": SITE_NAME,  # noqa: E731
                            "alternateName": ["Dalga", "dalgaradio.com"], "url": w.site + "/", "inLanguage": lang}
    # hand-picked stations for the home page, taking turns between countries so it isn't all one country
    queues = [[(c, s) for s in c["stations"] if s["pick"]] for c in model]
    picks_pages = []
    while any(queues):
        for q in queues:
            if q:
                picks_pages.append(q.pop(0))
    pages = 0

    # ---- homes
    homes = {lang: home_path(lang) for lang in T}
    for lang, L in T.items():
        top = model[:HOME_COUNTRIES]
        picks = [(s["st"]["name"], station_path(c, s, "tr" if lang == "tr" and c["code"] == "TR" else "en"),
                  c["name"][lang]) for c, s in picks_pages][:24]
        inner = (f'<h2 id="aboutTitle">{esc(L["home_h2"])}</h2>\n<p>{esc(L["home_p"].format(n=n))}</p>\n'
                 f'<h3>{esc(L["popular_countries"])}</h3>\n'
                 + link_list([(c["name"][lang], country_path(c, lang), "") for c in top], "links links-cols")
                 + f'\n<p><a class="about-more" href="{index_path(lang)}">{esc(L["all_countries"].format(n=n))} ›</a></p>\n'
                 f'<h3>{esc(L["handpicked"])}</h3>\n' + link_list(picks, "links links-cols")
                 + "\n" + lang_link(lang, homes["tr" if lang == "en" else "en"]))
        w.page(homes[lang], lang=lang, title=L["home_title"], desc=clip(L["home_desc"].format(n=n), 170),
               about_html=about(inner), alternates=homes, ld=[site_ld(lang)],
               route={"lang": lang} if lang != "en" else None,
               file=os.path.join(out, "index.html") if lang == "en" else None)
        pages += 1

    # ---- every country
    indexes = {lang: index_path(lang) for lang in T}
    for lang, L in T.items():
        trail = [(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang])]
        inner = (crumbs(trail) + f'\n<h2 id="aboutTitle">{esc(L["index_h2"])}</h2>\n<p>{esc(L["index_p"].format(n=n))}</p>\n'
                 + link_list([(c["name"][lang], country_path(c, lang), f'{c["count"]:,}'.replace(",", "." if lang == "tr" else ","))
                              for c in by_alpha[lang]], "links links-cols")
                 + "\n" + lang_link(lang, indexes["tr" if lang == "en" else "en"]))
        w.page(indexes[lang], lang=lang, title=L["index_title"].format(n=n), desc=clip(L["index_desc"].format(n=n)),
               about_html=about(inner), alternates=indexes, ld=[crumbs_ld(trail, w.site)],
               route={"world": True, **({"lang": lang} if lang != "en" else {})})
        pages += 1

    # ---- each country, each station
    for ci, c in enumerate(model):
        others = [o for o in model[:HOME_COUNTRIES + 1] if o is not c][:12]
        alt_country = {lang: country_path(c, lang) for lang in T}
        for lang, L in T.items():
            country = c["name"][lang]
            st_lang = lambda s: lang if lang in station_langs(c) else "en"  # noqa: E731
            top = [s["st"]["name"] for s in c["stations"][:3]]
            top_links = [f'<a href="{esc(station_path(c, s, st_lang(s)))}">{esc(s["st"]["name"])}</a>' for s in c["stations"][:3]]
            genres = {}
            for st in c["listed"]:
                for g in st.get("tags", [])[:3]:
                    g = nice_tag(g).lower()
                    if g and norm_name(g) not in (norm_name(country), norm_name(c["code"])):
                        genres[g] = genres.get(g, 0) + 1
            top_genres = [g for g, k in sorted(genres.items(), key=lambda kv: -kv[1]) if k >= 2][:5]
            trail = [(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang]), (country, alt_country[lang])]
            p1 = esc(L["country_p"].format(country=country, top="\x00")).replace("\x00", join_words(top_links, lang))
            if top_genres and lang == "en":
                p1 += esc(L["country_genres"].format(genres=", ".join(top_genres)))
            count = f'{c["count"]:,}'.replace(",", "." if lang == "tr" else ",")
            inner = (crumbs(trail) + f'\n<h2 id="aboutTitle">{esc(L["country_h2"].format(country=country))}</h2>\n'
                     f'<p>{p1}</p>\n<p>{esc(L["country_p2"].format(count=count, country=country))}</p>\n'
                     f'<h3>{esc(L["country_list"].format(country=country))}</h3>\n'
                     + link_list([(s["st"]["name"], station_path(c, s, st_lang(s)),
                                   " · ".join(x for x in [s["st"].get("city", ""), ", ".join(tags_of(s, lang)[:2])] if x))
                                  for s in c["stations"]], "links links-cols")
                     + f'\n<h3>{esc(L["more_countries"])}</h3>\n'
                     + link_list([(o["name"][lang], country_path(o, lang), "") for o in others], "links links-cols")
                     + f'\n<p><a class="about-more" href="{indexes[lang]}">{esc(L["all_countries"].format(n=n))} ›</a></p>\n'
                     + lang_link(lang, alt_country["tr" if lang == "en" else "en"]))
            w.page(alt_country[lang], lang=lang, title=L["country_title"].format(country=country),
                   desc=clip(L["country_desc"].format(top=", ".join(top), country=country)),
                   about_html=about(inner), alternates=alt_country, ld=[crumbs_ld(trail, w.site)],
                   route={"country": c["code"], **({"lang": lang} if lang != "en" else {})})
            pages += 1

        for si, s in enumerate(c["stations"]):
            st, row = s["st"], s["row"]
            langs = station_langs(c)
            alts = {lang: station_path(c, s, lang) for lang in langs}
            ring = c["stations"][si + 1:] + c["stations"][:si]
            for lang in langs:
                L = T[lang]
                country, place, name = c["name"][lang], place_of(st, c, lang), st["name"]
                tags = tags_of(s, lang)
                tagline = (st.get("tagline_tr") if lang == "tr" else None) or st.get("tagline") or ""
                guide, song = has_guide(st), has_song(st)
                what = tagline or ", ".join(tags[:3])
                extra = (L["station_extra_guide"] if guide else "") + (L["station_extra_song"] if song else "")
                desc = L["station_desc"].format(name=name, place=place, what=L["station_what"].format(what=what) if what else "", extra=extra)
                if s["pick"] and tagline:
                    p = L["station_p_handpicked"].format(name=name, place=place, genres=join_words(tags[:2], lang) or "radio", tagline=tagline)
                elif tags:
                    p = L["station_p_tags"].format(name=name, place=place, tags=", ".join(tags))
                else:
                    p = L["station_p_plain"].format(name=name, place=place)
                facts = [(L["f_country"], f'<a href="{esc(country_path(c, lang))}">{esc(country)}</a>')]
                if st.get("city") and norm_name(st["city"]) != norm_name(country):
                    facts.append((L["f_city"], esc(st["city"])))
                if tags:
                    facts.append((L["f_genres"], esc(", ".join(tags))))
                language = (row.get("language") or "").strip()
                if language and lang == "en":
                    facts.append((L["f_language"], esc(", ".join(x.strip().title() for x in language.split(",")[:3] if x.strip()))))
                if st.get("codec"):
                    facts.append((L["f_stream"], esc(st["codec"].upper() + (f' · {st["bitrate"]} kbps' if st.get("bitrate") else ""))))
                if (st.get("homepage") or "").startswith(("http://", "https://")):
                    facts.append((L["f_site"], f'<a href="{esc(st["homepage"])}" target="_blank" rel="noopener nofollow">{esc(L["official_site"])}</a>'))
                more = [(o["st"]["name"], station_path(c, o, lang if lang in langs else "en"),
                         o["st"].get("city", "")) for o in ring[:MORE_LINKS]]
                trail = [(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang]),
                         (country, country_path(c, lang)), (name, alts[lang])]
                inner = (crumbs(trail) + f'\n<h2 id="aboutTitle">{esc(L["station_h2"].format(name=name))}</h2>\n<p>{esc(p)}</p>\n'
                         + '<dl class="facts">' + "".join(f"<div><dt>{esc(k)}</dt><dd>{v}</dd></div>" for k, v in facts) + "</dl>\n"
                         + f'<p>{esc(L["station_p_play"].format(extra=L["station_play_guide"] if guide else ""))}</p>\n'
                         + (f'<h3>{esc(L["more_from"].format(country=country))}</h3>\n' + link_list(more, "links links-cols") if more else "")
                         + (lang_link(lang, alts["tr" if lang == "en" else "en"]) if len(langs) > 1 else ""))
                route_st = {"id": st["id"]} if s["pick"] else st
                w.page(alts[lang], lang=lang, title=L["station_title"].format(name=name, country=country),
                       desc=clip(desc), about_html=about(inner), alternates=alts if len(langs) > 1 else None,
                       ld=[crumbs_ld(trail, w.site)], h1=name,
                       route={"station": route_st, **({"lang": lang} if lang != "en" else {})})
                pages += 1

    # ---- not found: the app with a note, for any address that isn't a page
    L = T["en"]
    inner = (f'<h2 id="aboutTitle">{esc(L["nf_h2"])}</h2>\n<p>{esc(L["nf_p"])}</p>\n'
             + link_list([(L["home"], "/", ""), (L["radio_by_country"], index_path("en"), ""),
                          ("Türkçe", "/tr/", "")], "links"))
    w.page(None, lang="en", title=L["nf_title"], desc=L["nf_p"], about_html=about(inner), robots="noindex",
           file=os.path.join(out, "404.html"))

    # ---- sitemap, robots, headers
    today = time.strftime("%Y-%m-%d", time.gmtime())
    with open(os.path.join(out, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for url in w.urls:
            fh.write(f"  <url><loc>{esc(url)}</loc><lastmod>{today}</lastmod></url>\n")
        fh.write("</urlset>\n")
    with open(os.path.join(out, "robots.txt"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(f"User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {w.site}/sitemap.xml\n")
    with open(os.path.join(out, "_headers"), "a", encoding="utf-8", newline="\n") as fh:
        fh.write("# keep the *.pages.dev copies out of search results (dalgaradio.com is the real address)\n"
                 "https://:project.pages.dev/*\n  X-Robots-Tag: noindex\n"
                 "https://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n")
    classic = os.path.join(out, "classic.html")
    if os.path.exists(classic):   # the same app in its other look: not a search result of its own
        with open(classic, encoding="utf-8") as fh:
            page = fh.read()
        page = page.replace("</head>", '  <meta name="robots" content="noindex, follow">\n</head>', 1)
        with open(classic, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(page)
    station_pages = sum(len(c["stations"]) for c in model)
    print(f"SEO: {pages} pages ({n} countries, {station_pages} stations), {len(w.urls)} in sitemap.xml, "
          f"{time.time() - started:.0f}s")
