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

The app's other languages the same way under /<lang>/ (OTHER_LANGS: /es/radio/<país>/, /ja/radio/japan/), with
station pages for the stations of the countries that speak them (/es/radio/colombia/<emisora>/, /pt/radio/brasil/…,
/ar/radio/egypt/…, /de/radio/oesterreich/…). Each language: its line in T and GENRE, its name in LANG_NAME and
OTHER_LANGS, its country names (data/country_names.json), and COUNTRY_LANG for the countries whose stations get pages
in it. A station's address ends the same in every language.

Only some of these pages are for search results (index_set, since 2026-12-23): the rest say noindex.

Station pages: every hand-picked station, plus each country's most listened directory
stations (TOP_STATIONS) that play in a browser (https), plus the pages earlier builds made whose station is still
on air: an address, once made, stays, and one that goes redirects to its country (see "pages from one build to the
next" below). Also writes sitemap.xml, robots.txt,
404.html (the app, with a "not found" note, so unknown addresses answer 404 instead of the
home page), _headers (keeps the *.pages.dev copies out of search results),
.well-known/apple-app-site-association (which addresses open the iOS app: app_links) and
.well-known/assetlinks.json (the same for the Android app: android_links).

The station lists it downloads for these pages (each country's 200 most listened https stations) are also saved for
the app itself as data/directory/<CC>.json, world.json and countries.json (write_directory): the page reads those
instead of asking Radio Browser, while they're under two days old (js/backend.js).

Also the plain text pages every site with ads needs, in English and Turkish: /privacy/ (/tr/gizlilik/) and
/about/ (/tr/hakkinda/), linked from the footer.

Ads (Google AdSense, since 2026-11-30): the app pages and the privacy pages get the AdSense script in their <head>
(that is how AdSense recognises the site and shows its consent message in the EEA, UK and Switzerland; the privacy
pages' "Change your cookie choices" button reopens that message), every page the account tag. The app pages also get the
ad boxes and js/ads.js, which fills them: one tall ad in each empty margin beside the player on wide screens
(on a computer the right one follows the scroll), one in the "about" text on narrower ones, and on every screen an
ad shelf between the station shelves (after the 3rd and, on long lists, the 8th). The text pages and the 404 page
carry no ads. Local runs (server.py) never see any of it.

Visitor statistics (Cloudflare Web Analytics and Google Analytics 4, since 2026-11-30) are not added here: they are
in public/index.html's <head>, which every page here is built from, and they only switch on at dalgaradio.com. The
privacy pages below describe them: keep the two in step with what public/js/stats.js sends.

Turkish lines never attach a suffix to a {country} or {name}: the phrasing works around it.
"""
import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import server  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import about_pages  # noqa: E402
import translit  # noqa: E402

SITE_NAME = "Dalga Playful Radio"
BRAND = "Dalga"          # the name at the end of a page's title: the full SITE_NAME takes 21 of its ~60 characters
TITLE_MAX = 60           # what a search result shows of a title, about; titles pick the longest wording that fits
DESC_MAX = 155           # and of a description
TOP_STATIONS = 20        # directory stations per country that get a page of their own
SEO_ROWS = 60            # of those, the rows the pages are chosen from (before dropping duplicates and non-https)
LIST_LIMIT = 200         # rows asked for per country: the app's first page of a country (loadPlace in app.js)
LIST_DIR = ("data", "directory")   # where the saved lists go (read by js/backend.js, savedList)
MORE_LINKS = 12          # "more radio from ..." links on a station page
MAX_PAGES = 40           # directory station pages a country keeps at most: today's TOP_STATIONS, then earlier ones
                         # (those for search results stay beyond it: for_search in build_model)
FAIL_DAYS = 14           # how long a station for search results may fail Radio Browser's check and keep its page
STATE_PATH = ("data", "seo-pages.json")   # the pages a build made, read back from the live site by the next build
FACTS_FILE = os.path.join(ROOT, "data", "station_facts.json")   # frequencies from stations' own sites (load_facts)
LOST_FILE = os.path.join(ROOT, "data", "seo_lost.txt")   # pages lost before builds kept them (Search Console, 2026-12; read every build)
EARNED_FILE = os.path.join(ROOT, "data", "seo_earned.txt")   # pages people opened from Google: always in search results (index_set)
# The pages search engines may no longer show are listed in a sitemap of their own for a while, dated the day they got
# their noindex: Google only drops a page once it has read it again, and had read 445 of 11,300 five days on. The date
# stays the same, so a page read since isn't asked for again. After RECHECK_UNTIL builds leave the sitemap out; then
# this, Writer.hidden and the lines in write() can go.
RECHECK_SITEMAP, HIDDEN_SINCE, RECHECK_UNTIL = "sitemap-recheck.xml", "2026-12-23", "2027-06-30"
FILE_BUDGET = 18000      # files in the whole site at most: Cloudflare Pages takes 20,000 a deploy (free plan) and fails
                         # past that, so kept pages give way first (fit_budget); tools/build_static.py stops at 19,000
HUB_RESERVE = 3000       # of those, files kept free for the genre and city pages to come: kept station pages (the least
                         # listened, thinnest pages) stop growing at FILE_BUDGET - HUB_RESERVE. Lower it as hubs arrive.
LATER_FILES = 110        # files written after the budget is counted besides the station and country pages (404, the
                         # about and privacy pages, the sitemaps (two a language), robots, the saved state, the IndexNow
                         # key, js/regions/, data/assets.json)
INDEXNOW_KEY = "6f2d9c41b8e04a7d93c5e1f0a2b7d846"   # served as /<key>.txt: proves to Bing, Yandex, Naver… that the
                         # pages a build sends them (indexnow) are ours. Public by design.
INDEXNOW_MAX = 10000     # addresses a submission takes at most
GONE_DAYS = 400          # how long an address that is gone keeps its redirect
GONE_MAX = 1900          # and how many at most (Cloudflare Pages takes 2,000 lines in _redirects): when it's full, the
                         # ones that matter stay and the others go, oldest first (gone_pages)
HOME_COUNTRIES = 24      # countries linked from the home page
# the UN's world regions (M49 subregions, by continent): a country page's "more countries" are its neighbours first
REGIONS = {
    "Africa": {"north": "DZ EG LY MA SD TN EH", "east": "BI KM DJ ER ET KE MG MW MU YT MZ RE RW SC SO SS UG TZ ZM ZW IO TF",
               "middle": "AO CM CF TD CG CD GQ GA ST", "south": "BW SZ LS NA ZA",
               "west": "BJ BF CV CI GM GH GN GW LR ML MR NE NG SH SN SL TG"},
    "Americas": {"caribbean": "AI AG AW BS BB BQ VG KY CU CW DM DO GD GP HT JM MQ MS PR BL KN LC MF VC SX TT TC VI",
                 "central": "BZ CR SV GT HN MX NI PA", "south": "AR BO BV BR CL CO EC FK GF GY PY PE GS SR UY VE",
                 "north": "BM CA GL PM US"},
    "Asia": {"central": "KZ KG TJ TM UZ", "east": "CN HK MO KP JP MN KR TW", "southeast": "BN KH ID LA MY MM PH SG TH TL VN",
             "south": "AF BD BT IN IR MV NP PK LK", "west": "AM AZ BH CY GE IQ IL JO KW LB OM QA SA PS SY TR AE YE"},
    "Europe": {"east": "BY BG CZ HU PL MD RO RU SK UA", "north": "AX DK EE FO FI GG IS IE IM JE LV LT NO SJ SE GB",
               "south": "AL AD BA HR GI GR VA IT MT ME MK PT SM RS SI ES XK", "west": "AT BE FR DE LI LU MC NL CH"},
    "Oceania": {"anz": "AU CX CC HM NZ NF", "melanesia": "FJ NC PG SB VU", "micronesia": "GU KI MH FM NR MP PW UM",
                "polynesia": "AS CK PF NU PN WS TK TO TV WF"},
    "Antarctica": {"aq": "AQ"},
}
REGION_OF = {code: (cont, sub) for cont, subs in REGIONS.items() for sub, codes in subs.items() for code in codes.split()}
MORE_COUNTRIES = 12      # "more countries" links on a country page
SMALL_COUNTRY = 3        # a country with this many station pages or fewer has country pages only in English and its
                         # own languages (station_langs): a Hindi page for Anguilla's one station helps no one. Its
                         # other languages' addresses answer 404 by design (gone_pages leaves them out: a redirect
                         # each would take ~1,000 of the 2,000 lines _redirects allows)
OG_IMAGE = "og-image.png"   # the share picture of the pages without a card of their own (home, all countries, ...)
CARD_DIR = os.path.join(ROOT, "card")   # the share cards of country and station pages (card/draw.js), drawn by the build
                                        # (card/batch.js, publish_cards) and served from a site of their own:
CARDS_SITE = "https://cards.dalgaradio.com"   # the Cloudflare Pages project CARDS_PROJECT, which each build of main
CARDS_PROJECT = "dalga-cards"                 # uploads them to (drawing them on request took more CPU than the free
                                              # plan's 10 ms a request: 1,000+ cut off a day, 2026-12-20)
CARDS_MAX = 19000   # cards one upload takes (a Pages deploy takes 20,000 files)
CARD_FILE = re.compile(r"[a-z0-9-]+(/[a-z0-9-]+){0,5}\.png")   # a card's file on that site: radio/turkey/kral-fm.png
WRANGLERS = (((22, 19), "4"), ((22, 12), "4.172.1"), ((22, 0), "4.158.0"), ((20, 3), "4.86.0"), ((20, 0), "4.76.0"),
             ((18, 0), "4.48.0"))   # Cloudflare's tool that uploads them (npx fetches it): the newest the build's Node runs
CARD_LANGS = {"en", "tr", "es", "pt", "sv", "fr", "de", "it", "nl", "ru", "uk", "pl", "id", "vi", "az"}   # pages whose
# words the cards' pixel fonts can write (Latin and Cyrillic); the others show their English page's card
LOGO = ("apple-touch-icon.png", 180)   # the little radio: the Organization's logo in the home page's structured data
NAMES_FILE = os.path.join(ROOT, "data", "country_names.json")
EN_SLUG = {"TR": "turkey"}   # what English speakers search for
EN_TITLE = {"TR": "Turkey (Türkiye)"}   # and the name an English country page's title and heading use (the rest of
                         # the page says Türkiye): searchers type "turkey", the country's name is Türkiye
# Google AdSense publisher: the owner's AdSense account (the same one as Search Console). public/ads.txt names it
# too; the ad unit ids live in public/js/ads.js.
ADSENSE_CLIENT = "ca-pub-9236645995870114"
CONTACT = "tanerapps20@gmail.com"   # shown on the privacy and about pages (the owner's choice)
POLICY_DATE = {"en": "17 December 2026", "tr": "17 Aralık 2026"}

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
    "es": {"pop": "pop", "talk": "tertulias", "jazz": "jazz", "news": "noticias", "rock": "rock",
           "eclectic": "música variada", "classical": "música clásica", "world": "músicas del mundo",
           "electronic": "música electrónica", "folk": "música folclórica", "chill": "chill", "hiphop": "hip-hop",
           "dance": "dance", "oldies": "éxitos de siempre", "turkish-classical": "música clásica turca",
           "arabesk": "arabesk"},
    "pt": {"pop": "pop", "talk": "programas falados", "jazz": "jazz", "news": "notícias", "rock": "rock",
           "eclectic": "música variada", "classical": "música clássica", "world": "músicas do mundo",
           "electronic": "música eletrônica", "folk": "música tradicional", "chill": "chill", "hiphop": "hip-hop",
           "dance": "dance", "oldies": "sucessos antigos", "turkish-classical": "música clássica turca",
           "arabesk": "arabesk"},
    "sv": {"pop": "pop", "talk": "prat", "jazz": "jazz", "news": "nyheter", "rock": "rock",
           "eclectic": "blandad musik", "classical": "klassisk musik", "world": "världsmusik",
           "electronic": "elektronisk musik", "folk": "folkmusik", "chill": "lugn musik", "hiphop": "hiphop",
           "dance": "dansmusik", "oldies": "gamla hits", "turkish-classical": "turkisk konstmusik",
           "arabesk": "arabesk"},
    "ar": {"pop": "بوب", "talk": "حوارات", "jazz": "جاز", "news": "أخبار", "rock": "روك", "eclectic": "منوعات",
           "classical": "موسيقى كلاسيكية", "world": "موسيقى العالم", "electronic": "موسيقى إلكترونية",
           "folk": "موسيقى شعبية", "chill": "موسيقى هادئة", "hiphop": "هيب هوب", "dance": "موسيقى راقصة",
           "oldies": "أغانٍ قديمة", "turkish-classical": "موسيقى تركية كلاسيكية", "arabesk": "أرابيسك"},
    # French says "une radio jazz", "une radio info": genres follow "radio" directly (station_p_handpicked)
    "fr": {"pop": "pop", "talk": "parlée", "jazz": "jazz", "news": "info", "rock": "rock", "eclectic": "éclectique",
           "classical": "classique", "world": "musiques du monde", "electronic": "électro", "folk": "folk",
           "chill": "chill", "hiphop": "hip-hop", "dance": "dance", "oldies": "rétro",
           "turkish-classical": "classique turque", "arabesk": "arabesk"},
    # German: after "für" in station_p_handpicked, so feminine words in their plain form ("für elektronische Musik")
    "de": {"pop": "Pop", "talk": "Talk", "jazz": "Jazz", "news": "Nachrichten", "rock": "Rock",
           "eclectic": "Musik aller Art", "classical": "Klassik", "world": "Weltmusik", "electronic": "elektronische Musik",
           "folk": "Folk", "chill": "Chillout", "hiphop": "Hip-Hop", "dance": "Dance", "oldies": "Oldies",
           "turkish-classical": "türkische Kunstmusik", "arabesk": "Arabesk"},
    # Italian: after "con" in station_p_handpicked ("con musica classica e programmi parlati")
    "it": {"pop": "pop", "talk": "programmi parlati", "jazz": "jazz", "news": "notizie", "rock": "rock",
           "eclectic": "musica di ogni genere", "classical": "musica classica", "world": "world music",
           "electronic": "musica elettronica", "folk": "folk", "chill": "chill out", "hiphop": "hip hop",
           "dance": "dance", "oldies": "vecchi successi", "turkish-classical": "musica classica turca",
           "arabesk": "arabesk"},
    # Dutch: after "met" in station_p_handpicked ("met nieuws en praatprogramma's")
    "nl": {"pop": "pop", "talk": "praatprogramma’s", "jazz": "jazz", "news": "nieuws", "rock": "rock",
           "eclectic": "allerlei muziek", "classical": "klassieke muziek", "world": "wereldmuziek",
           "electronic": "elektronische muziek", "folk": "folk", "chill": "chill", "hiphop": "hiphop", "dance": "dance",
           "oldies": "oldies", "turkish-classical": "Turkse klassieke muziek", "arabesk": "arabesk"},
    "ja": {"pop": "ポップ", "talk": "トーク", "jazz": "ジャズ", "news": "ニュース", "rock": "ロック",
           "eclectic": "いろいろな音楽", "classical": "クラシック", "world": "ワールドミュージック",
           "electronic": "エレクトロニック", "folk": "フォーク", "chill": "チル", "hiphop": "ヒップホップ", "dance": "ダンス",
           "oldies": "オールディーズ", "turkish-classical": "トルコ古典音楽", "arabesk": "アラベスク"},
    "ko": {"pop": "팝", "talk": "토크", "jazz": "재즈", "news": "뉴스", "rock": "록", "eclectic": "다양한 음악",
           "classical": "클래식", "world": "월드 뮤직", "electronic": "일렉트로닉", "folk": "포크", "chill": "칠아웃",
           "hiphop": "힙합", "dance": "댄스", "oldies": "올디스", "turkish-classical": "터키 고전 음악", "arabesk": "아라베스크"},
    "zh": {"pop": "流行", "talk": "谈话", "jazz": "爵士", "news": "新闻", "rock": "摇滚", "eclectic": "多元音乐",
           "classical": "古典音乐", "world": "世界音乐", "electronic": "电子音乐", "folk": "民谣", "chill": "轻松音乐",
           "hiphop": "嘻哈", "dance": "舞曲", "oldies": "怀旧金曲", "turkish-classical": "土耳其古典音乐", "arabesk": "阿拉伯风"},
    "ru": {"pop": "поп", "talk": "разговорное радио", "jazz": "джаз", "news": "новости", "rock": "рок",
           "eclectic": "разная музыка", "classical": "классика", "world": "музыка мира", "electronic": "электроника",
           "folk": "фолк", "chill": "чилаут", "hiphop": "хип-хоп", "dance": "дэнс", "oldies": "ретро",
           "turkish-classical": "турецкая классическая музыка", "arabesk": "арабеск"},
    "uk": {"pop": "поп", "talk": "розмовне радіо", "jazz": "джаз", "news": "новини", "rock": "рок",
           "eclectic": "різна музика", "classical": "класика", "world": "музика світу", "electronic": "електроніка",
           "folk": "фолк", "chill": "чилаут", "hiphop": "хіп-хоп", "dance": "денс", "oldies": "ретро",
           "turkish-classical": "турецька класична музика", "arabesk": "арабеск"},
    "pl": {"pop": "pop", "talk": "audycje słowne", "jazz": "jazz", "news": "wiadomości", "rock": "rock",
           "eclectic": "różna muzyka", "classical": "muzyka klasyczna", "world": "muzyka świata",
           "electronic": "muzyka elektroniczna", "folk": "folk", "chill": "chillout", "hiphop": "hip-hop",
           "dance": "dance", "oldies": "przeboje z dawnych lat", "turkish-classical": "turecka muzyka klasyczna",
           "arabesk": "arabesk"},
    "el": {"pop": "ποπ", "talk": "εκπομπές λόγου", "jazz": "τζαζ", "news": "ειδήσεις", "rock": "ροκ",
           "eclectic": "μουσική κάθε είδους", "classical": "κλασική μουσική", "world": "μουσικές του κόσμου",
           "electronic": "ηλεκτρονική μουσική", "folk": "φολκ", "chill": "χαλαρή μουσική", "hiphop": "χιπ χοπ",
           "dance": "dance", "oldies": "παλιές επιτυχίες", "turkish-classical": "τουρκική κλασική μουσική",
           "arabesk": "αραμπέσκ"},
    "id": {"pop": "pop", "talk": "obrolan", "jazz": "jazz", "news": "berita", "rock": "rock", "eclectic": "campuran",
           "classical": "musik klasik", "world": "musik dunia", "electronic": "musik elektronik", "folk": "folk",
           "chill": "santai", "hiphop": "hip-hop", "dance": "dance", "oldies": "lagu lawas",
           "turkish-classical": "musik klasik Turki", "arabesk": "arabesk"},
    "vi": {"pop": "pop", "talk": "trò chuyện", "jazz": "jazz", "news": "tin tức", "rock": "rock", "eclectic": "đủ thể loại",
           "classical": "nhạc cổ điển", "world": "nhạc thế giới", "electronic": "nhạc điện tử", "folk": "dân ca",
           "chill": "thư giãn", "hiphop": "hip-hop", "dance": "dance", "oldies": "nhạc xưa",
           "turkish-classical": "nhạc cổ điển Thổ Nhĩ Kỳ", "arabesk": "arabesk"},
    "hi": {"pop": "पॉप", "talk": "टॉक", "jazz": "जैज़", "news": "समाचार", "rock": "रॉक", "eclectic": "मिला-जुला संगीत",
           "classical": "शास्त्रीय संगीत", "world": "विश्व संगीत", "electronic": "इलेक्ट्रॉनिक संगीत", "folk": "लोक संगीत",
           "chill": "चिल", "hiphop": "हिप-हॉप", "dance": "डांस", "oldies": "पुराने गाने",
           "turkish-classical": "तुर्की शास्त्रीय संगीत", "arabesk": "अरबेस्क"},
    "fa": {"pop": "پاپ", "talk": "گفتگو", "jazz": "جاز", "news": "خبر", "rock": "راک", "eclectic": "موسیقی متنوع",
           "classical": "موسیقی کلاسیک", "world": "موسیقی ملل", "electronic": "موسیقی الکترونیک", "folk": "موسیقی محلی",
           "chill": "موسیقی آرام", "hiphop": "هیپ‌هاپ", "dance": "دنس", "oldies": "آهنگ‌های قدیمی",
           "turkish-classical": "موسیقی کلاسیک ترکی", "arabesk": "عربسک"},
    "az": {"pop": "pop", "talk": "söhbət", "jazz": "caz", "news": "xəbərlər", "rock": "rok", "eclectic": "qarışıq musiqi",
           "classical": "klassik musiqi", "world": "dünya musiqisi", "electronic": "elektron musiqi", "folk": "xalq musiqisi",
           "chill": "sakit musiqi", "hiphop": "hip-hop", "dance": "dans", "oldies": "köhnə mahnılar",
           "turkish-classical": "türk klassik musiqisi", "arabesk": "ərəbəsk"},
}

T = {
    "en": {
        "locale": "en_US",
        "thousands": ",", "and": " and ",
        "home_title": f"{SITE_NAME} — Free Live Radio from Around the World",
        "home_desc": ("Free live radio from {n} countries in a playful pixel player. Pick a station and listen, "
                      "with program guides and the song playing now. Nothing to install."),
        "home_h2": "Live radio from around the world",
        "home_p": ("Dalga Playful Radio plays radio stations from {n} countries, streamed straight from each station: "
                   "free, with no sign-up and nothing to install. A little pixel world above the player moves with "
                   "the music and changes with where the station is. Press play, or start with a country."),
        "popular_countries": "Popular countries",
        "all_countries": "All {n} countries",
        "handpicked": "Hand-picked stations",
        "index_title": f"Radio by Country — Live Stations from {{n}} Countries | {BRAND}",
        "index_desc": "Live radio from {n} countries, from Brazil to Japan. Pick a country to see its most listened stations and listen free in your browser.",
        "index_h2": "Radio by country",
        "index_p": "Live radio from {n} countries. Each country page starts with its most listened stations; the player above plays any of them.",
        "radio_by_country": "Radio by country",
        # titles: the first that fits TITLE_MAX (fit); the station's name and "live" always come first
        "country_title": (f"Radio Stations in {{country}} — Listen Live Online | {BRAND}",
                          f"Radio Stations in {{country}} — Listen Live | {BRAND}",
                          f"Radio in {{country}} — Listen Live | {BRAND}", f"Radio in {{country}} | {BRAND}"),
        # descriptions: whole sentences, the longest that fits DESC_MAX (longest)
        "country_desc": "Listen to {top} and more live radio from {country}, free in your browser.",
        "country_desc2": " The most listened stations first, by genre and city.",
        "country_h2": "Radio in {country}",
        "country_p": "The most listened stations in {country} right now: {top}.",
        "country_genres": " Popular here: {genres}.",
        "country_p2": ("Pick a station in the list above to listen live. Radio Browser, the open station directory Dalga "
                       "uses, lists {count} stations from {country}; the player shows the ones a browser can play."),
        "country_list": "Stations from {country}",
        "more_countries": "More countries",
        "station_title": (f"{{name}}{{live}} — Listen Online, {{country}} | {BRAND}",
                          f"{{name}}{{live}} — {{country}} | {BRAND}",
                          f"{{name}}{{live}} — Listen Online | {BRAND}", f"{{name}}{{live}} | {BRAND}"),
        "live": " Live",
        "station_desc": "Listen to {name} live from {place}{what}. Free in your browser, nothing to install{extra}.",
        "station_desc_long": "Listen to {name} live from {place}{what}. Free in your browser, with no sign-up and no app: the station's own stream{extra}.",   # when it fits (Bing: descriptions too short)
        "station_desc_short": "Listen to {name} live from {place}{what}. Free, nothing to install{extra}.",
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
        "sched_h3": "On {name} today, {date}", "sched_note": "Times in {zone} (UTC{off}). Source: {by}.",
        "f_country": "Country", "f_city": "City", "f_genres": "Genres", "f_language": "Language",
        "f_stream": "Stream", "f_site": "Website", "official_site": "Official website",
        "more_from": "More radio from {country}",
        "f_rank": "Popularity in {country}", "f_votes": "Listener votes", "f_checked": "Stream checked", "similar": "Similar stations",
        "own_h3": 'Is this your station?', "own_p": 'Put this badge on your website. It links listeners to this page.',
        "radio_by_genre": 'Radio by genre', "genres_title": (f'Radio by Genre — Live Stations by Style | {BRAND}', f'Radio by Genre | {BRAND}'),
        "genres_desc": 'Live radio by genre, from jazz and rock to news and classical, from around the world. Free in your browser.',
        "genres_p": 'Pick a genre to see its most listened stations from around the world.',
        "genre_title": (f'{{Genre}} Radio — Live Stations from Around the World | {BRAND}', f'{{Genre}} Radio — Listen Live Online | {BRAND}', f'{{Genre}} Radio | {BRAND}'),
        "genre_desc": 'Listen to {top} and more {genre} radio live from around the world. Free in your browser, nothing to install.',
        "genre_h2": '{Genre} radio', "genre_p": 'Live {genre} radio from around the world, the most listened first. Pick a station to listen.',
        "cg_title": (f'{{Genre}} Radio in {{country}} — Listen Live Online | {BRAND}', f'{{Genre}} Radio in {{country}} — Listen Live | {BRAND}', f'{{Genre}} Radio in {{country}} | {BRAND}'),
        "cg_desc": 'Listen to {top} and more {genre} radio from {country} live. Free in your browser, nothing to install.',
        "cg_h2": '{Genre} radio in {country}', "cg_p": 'Live {genre} radio from {country}, the most listened first. Pick a station to listen.',
        "city_title": (f'Radio Stations in {{city}}, {{country}} — Listen Live | {BRAND}', f'Radio Stations in {{city}} — Listen Live | {BRAND}', f'Radio in {{city}} | {BRAND}'),
        "city_desc": 'Listen to {top} and more radio from {city}, {country} live. Free in your browser, nothing to install.',
        "city_h2": 'Radio in {city}', "city_p": 'Live radio from {city}, {country}, the most listened first. Pick a station to listen.', "radio_by_city": 'By city',
        "freq_title": (f'{{city}} Radio Frequencies, {{country}} — Listen Live | {BRAND}', f'{{city}} Radio Frequencies — Listen Live | {BRAND}', f'{{city}} Radio Frequencies | {BRAND}'),
        "freq_desc": 'Radio frequencies in {city}, {country}: {top} and more, each from its source. Listen live, free in your browser.',
        "freq_h2": 'Radio frequencies in {city}', "freq_p": 'Radio in {city}, {country}, up the dial ({n} stations). Pick a station to listen.',
        "freq_note": "Each frequency is from the station's own site or an official list, linked beside it.", "freq_crumb": 'Frequencies',
        "home": "Home",
        "nf_title": f"Page not found | {SITE_NAME}",
        "nf_h2": "This page isn't here",
        "nf_p": ("It may have moved, or the station has left the directory. The radio still works: pick a station "
                 "above, or browse by country."),
        "ad_label": "Advertisements",
        "doc_back": "Listen to the radio",
        "about_link": "About Dalga",
        "privacy_link": "Privacy policy",
    },
    "tr": {
        "locale": "tr_TR",
        "thousands": ".", "and": " ve ",
        "home_title": f"{SITE_NAME} — Canlı Radyo Dinle, Dünya Radyoları",
        "home_desc": ("{n} ülkeden canlı radyo, eğlenceli bir piksel radyoda: istasyonu seç, dinle. "
                      "Birçok istasyonda yayın akışı ve çalan şarkı. Ücretsiz, kurulum yok."),
        "home_h2": "Dünyanın her yerinden canlı radyo",
        "home_p": ("Dalga Playful Radio, {n} ülkeden radyo istasyonlarını doğrudan istasyonun kendi yayınından çalar: "
                   "ücretsiz, üyelik ve kurulum yok. Çaların üstündeki küçük piksel dünya müzikle birlikte hareket "
                   "eder, istasyonun ülkesine göre değişir. Çal düğmesine bas ya da bir ülkeyle başla."),
        "popular_countries": "Popüler ülkeler",
        "all_countries": "{n} ülkenin hepsi",
        "handpicked": "Seçme istasyonlar",
        "index_title": f"Ülkelere Göre Radyolar — {{n}} Ülkeden Canlı Radyo | {BRAND}",
        "index_desc": "Brezilya'dan Japonya'ya {n} ülkeden canlı radyo. Bir ülke seç, en çok dinlenen istasyonlarını gör, tarayıcında ücretsiz dinle.",
        "index_h2": "Ülkelere göre radyolar",
        "index_p": "{n} ülkeden canlı radyo. Her ülke sayfası en çok dinlenen istasyonlarla başlar; yukarıdaki çalar hepsini çalar.",
        "radio_by_country": "Ülkelere göre radyolar",
        "country_title": (f"{{country}} Radyoları — Canlı Radyo Dinle | {BRAND}", f"{{country}} Radyoları | {BRAND}"),
        "country_desc": "{top} ve diğer {country} radyoları canlı: tarayıcında ücretsiz dinle.",
        "country_desc2": " En çok dinlenenler başta, türe ve şehre göre.",
        "country_h2": "{country} radyoları",
        "country_p": "Şu an en çok dinlenen {country} radyoları: {top}.",
        "country_genres": " Burada sevilenler: {genres}.",
        "country_p2": ("Canlı dinlemek için yukarıdaki listeden bir istasyon seç. Dalga'nın kullandığı açık istasyon "
                       "rehberi Radio Browser, ülke için {count} istasyon listeliyor; çalar, tarayıcının çalabildiklerini gösterir."),
        "country_list": "{country} istasyonları",
        "more_countries": "Diğer ülkeler",
        "station_title": (f"{{name}}{{live}} Dinle — Online Radyo | {BRAND}", f"{{name}}{{live}} Dinle | {BRAND}"),
        "station_title_place": (f"{{name}}{{live}} Dinle — {{place}} | {BRAND}",),   # where the city is known
        "live": " Canlı",
        "station_desc": "{name} canlı yayını, {place}{what}. Tarayıcında ücretsiz dinle, kurulum yok{extra}.",
        "station_desc_long": '{name} canlı yayını, {place}{what}. Tarayıcında ücretsiz dinle; üyelik yok, uygulama yok, istasyonun kendi yayını{extra}.',   # when it fits (Bing: descriptions too short)
        "station_desc_short": "{name} canlı yayını, {place}{what}. Ücretsiz dinle, kurulum yok{extra}.",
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
        "sched_h3": "{name} yayın akışı, {date}", "sched_note": "Saatler {zone} (UTC{off}). Kaynak: {by}.",
        "f_country": "Ülke", "f_city": "Şehir", "f_genres": "Tür", "f_language": "Dil",
        "f_stream": "Yayın", "f_site": "Web sitesi", "official_site": "Resmî site",
        "more_from": "Diğer {country} radyoları",
        "f_rank": "{country} sıralaması", "f_votes": "Dinleyici oyu", "f_checked": "Yayın kontrolü", "similar": "Benzer radyolar",
        "own_h3": 'Bu radyo senin mi?', "own_p": 'Bu rozeti sitene ekle; dinleyicilerini bu sayfaya getirir.',
        "radio_by_genre": 'Türlere göre radyolar', "genres_title": (f'Türlere Göre Radyolar — Canlı Radyo Dinle | {BRAND}', f'Türlere Göre Radyolar | {BRAND}'),
        "genres_desc": 'Cazdan rocka, haberden klasiğe türlere göre canlı radyo, dünyanın her yerinden. Tarayıcında ücretsiz.',
        "genres_p": 'Bir tür seç, dünyanın her yerinden en çok dinlenen istasyonlarını gör.',
        "genre_title": (f'{{Genre}} Radyoları — Canlı Radyo Dinle | {BRAND}', f'{{Genre}} Radyoları | {BRAND}'),
        "genre_desc": '{top} ve dünyanın her yerinden diğer {genre} radyoları canlı. Tarayıcında ücretsiz dinle, kurulum yok.',
        "genre_h2": '{Genre} radyoları', "genre_p": 'Dünyanın her yerinden canlı {genre} radyoları, en çok dinlenenler başta. Dinlemek için bir istasyon seç.',
        "cg_title": (f'{{country}} {{Genre}} Radyoları — Canlı Radyo Dinle | {BRAND}', f'{{country}} {{Genre}} Radyoları | {BRAND}'),
        "cg_desc": '{top} ve diğer {country} {genre} radyoları canlı. Tarayıcında ücretsiz dinle, kurulum yok.',
        "cg_h2": '{country} {genre} radyoları', "cg_p": 'Canlı {country} {genre} radyoları, en çok dinlenenler başta. Dinlemek için bir istasyon seç.',
        "city_title": (f'{{city}} Radyoları — Canlı Radyo Dinle | {BRAND}', f'{{city}} Radyoları | {BRAND}'),
        "city_desc": '{top} ve diğer {city} radyoları canlı. Tarayıcında ücretsiz dinle, kurulum yok.',
        "city_h2": '{city} radyoları', "city_p": 'Canlı {city} radyoları, en çok dinlenenler başta. Dinlemek için bir istasyon seç.', "radio_by_city": 'Şehirlere göre',
        "freq_title": (f'{{city}} Radyo Frekansları — Canlı Radyo Dinle | {BRAND}', f'{{city}} Radyo Frekansları | {BRAND}'),
        "freq_desc": '{city} radyo frekansları: {top} ve diğerleri, her biri kaynağıyla. Tarayıcında ücretsiz canlı dinle.',
        "freq_h2": '{city} radyo frekansları', "freq_p": '{city} radyoları, frekansa göre ({n} istasyon). Dinlemek için bir istasyon seç.',
        "freq_note": 'Her frekans istasyonun kendi sitesinden ya da resmî bir listeden, kaynağı yanında.', "freq_crumb": 'Frekanslar',
        "home": "Ana sayfa",
        "nf_title": f"Sayfa bulunamadı | {SITE_NAME}",
        "nf_h2": "Bu sayfa burada değil",
        "nf_p": "Taşınmış ya da istasyon rehberden çıkmış olabilir. Radyo çalışıyor: yukarıdan bir istasyon seç ya da ülkelere göz at.",
        "ad_label": "Reklamlar",
        "doc_back": "Radyoyu dinle",
        "about_link": "Dalga hakkında",
        "privacy_link": "Gizlilik politikası",
    },
    # Spanish for every Spanish-speaking country: "tú" and "emisora", like the app (public/js/lang/es.js); Spain
    # says "en directo" where Latin America says "en vivo" (live_ES). {vivo} is that word, {live} the same with a
    # space in front, or nothing when the station's name already says it.
    "es": {
        "locale": "es_ES",
        "thousands": ".", "and": " y ",
        "tagline_lower": True,   # after a colon Spanish goes on in lower case
        "home_title": f"{SITE_NAME} — Radio en vivo gratis de todo el mundo",
        "home_desc": ("Radio en vivo de {n} países en un reproductor pixelado. Elige una emisora y escucha gratis, "
                      "con la programación y la canción que suena. Sin instalar nada."),
        "home_h2": "Radio en vivo de todo el mundo",
        "home_p": ("Dalga Playful Radio reproduce emisoras de {n} países directamente desde la señal de cada una: "
                   "gratis, sin registro y sin instalar nada. Un pequeño mundo de píxeles sobre el reproductor se "
                   "mueve con la música y cambia según el lugar de la emisora. Dale a play o empieza por un país."),
        "popular_countries": "Países populares",
        "all_countries": "Los {n} países",
        "handpicked": "Emisoras elegidas a mano",
        "index_title": f"Radio por país — Emisoras en vivo de {{n}} países | {BRAND}",
        "index_desc": ("Radio en vivo de {n} países, de Brasil a Japón. Elige un país para ver sus emisoras más "
                       "escuchadas y escúchalas gratis en tu navegador."),
        "index_h2": "Radio por país",
        "index_p": ("Radio en vivo de {n} países. Cada página de país empieza por sus emisoras más escuchadas; "
                    "el reproductor de arriba las reproduce todas."),
        "radio_by_country": "Radio por país",
        "country_title": (f"Radios de {{country}} {{vivo}} — Escuchar online | {BRAND}",
                          f"Radios de {{country}} {{vivo}} | {BRAND}", f"Radios de {{country}} | {BRAND}"),
        "country_desc": "Escucha {top} y más radios de {country} {vivo}, gratis en tu navegador.",
        "country_desc2": " Primero las más escuchadas, por género y ciudad.",
        "country_h2": "Radios de {country}",
        "country_p": "Las emisoras más escuchadas de {country} ahora mismo: {top}.",
        "country_genres": " Las más populares aquí: {genres}.",
        "country_p2": ("Elige una emisora de la lista de arriba para escucharla {vivo}. Radio Browser, el directorio "
                       "abierto de emisoras que usa Dalga, tiene {count} emisoras de {country}; el reproductor muestra "
                       "las que un navegador puede reproducir."),
        "country_list": "Emisoras de {country}",
        "more_countries": "Más países",
        "station_title": (f"{{name}}{{live}} — Escuchar online, {{country}} | {BRAND}",
                          f"{{name}}{{live}} — {{country}} | {BRAND}",
                          f"{{name}}{{live}} — Radio online | {BRAND}", f"{{name}}{{live}} | {BRAND}",
                          "{name}{live}"),   # a long name keeps "en vivo" rather than the brand
        "live": " en vivo",
        "live_ES": " en directo",
        "station_desc": "Escucha {name}{live} desde {place}{what}. Gratis en tu navegador, sin instalar nada{extra}.",
        "station_desc_long": 'Escucha {name}{live} desde {place}{what}. Gratis en tu navegador, sin registro ni app: la señal de la propia emisora{extra}.',   # when it fits (Bing: descriptions too short)
        "station_desc_short": "Escucha {name}{live} desde {place}{what}. Gratis, sin instalar nada{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", con su programación",
        "station_extra_song": " y la canción que suena",
        "station_extra_song_alone": ", con la canción que suena",   # without the guide before it
        "station_h2": "Sobre {name}",
        "station_p_tags": "{name} es una emisora de {place}. Etiquetas de los oyentes: {tags}.",
        "station_p_plain": "{name} es una emisora de {place}.",
        "station_p_handpicked": "{name} es una emisora de {genres} de {place}: {tagline}.",
        "station_p_play": ("Pulsa play arriba para escucharla {vivo}. Dalga Playful Radio reproduce la señal de la "
                           "propia emisora, gratis y sin instalar nada{extra}."),
        "station_play_guide": "; la programación muestra qué suena ahora y qué viene después",
        "f_country": "País", "f_city": "Ciudad", "f_genres": "Géneros", "f_language": "Idioma",
        "f_stream": "Formato", "f_site": "Sitio web", "official_site": "Sitio oficial",
        "more_from": "Más radios de {country}",
        "f_rank": "Popularidad en {country}", "f_votes": "Votos de oyentes", "f_checked": "Señal comprobada", "similar": "Emisoras similares",
        "own_h3": '¿Es tu emisora?', "own_p": 'Pon este botón en tu web: lleva a tus oyentes a esta página.',
        "radio_by_genre": 'Radio por género', "genres_title": (f'Radio por género — Emisoras en vivo por estilo | {BRAND}', f'Radio por género | {BRAND}'),
        "genres_desc": 'Radio en vivo por género, del jazz y el rock a las noticias y la música clásica, de todo el mundo. Gratis en tu navegador.',
        "genres_p": 'Elige un género para ver sus emisoras más escuchadas de todo el mundo.',
        "genre_title": (f'{{Genre}}: radios en vivo de todo el mundo | {BRAND}', f'{{Genre}}: radios en vivo | {BRAND}'),
        "genre_desc": 'Escucha {top} y más radios de {genre} en vivo de todo el mundo. Gratis en tu navegador, sin instalar nada.',
        "genre_h2": '{Genre}: radios en vivo', "genre_p": 'Radios de {genre} en vivo de todo el mundo, las más escuchadas primero. Elige una emisora para escuchar.',
        "cg_title": (f'Radios de {{genre}} en {{country}} {{vivo}} — Escuchar online | {BRAND}', f'Radios de {{genre}} en {{country}} | {BRAND}'),
        "cg_desc": 'Escucha {top} y más radios de {genre} de {country} {vivo}. Gratis en tu navegador, sin instalar nada.',
        "cg_h2": 'Radios de {genre} en {country}', "cg_p": 'Radios de {genre} de {country} {vivo}, las más escuchadas primero. Elige una emisora para escuchar.',
        "city_title": (f'Radios de {{city}} {{vivo}} — Escuchar online | {BRAND}', f'Radios de {{city}} | {BRAND}'),
        "city_desc": 'Escucha {top} y más radios de {city}, {country}, {vivo}. Gratis en tu navegador, sin instalar nada.',
        "city_h2": 'Radios de {city}', "city_p": 'Radios de {city}, {country}, {vivo}: las más escuchadas primero. Elige una emisora para escuchar.', "radio_by_city": 'Por ciudad',
        "freq_title": (f'Frecuencias de radio en {{city}}, {{country}} — Escuchar {{vivo}} | {BRAND}', f'Frecuencias de radio en {{city}} — Escuchar {{vivo}} | {BRAND}', f'Frecuencias de radio en {{city}} | {BRAND}'),
        "freq_desc": 'Frecuencias de radio en {city}, {country}: {top} y más, cada una con su fuente. Escucha {vivo}, gratis en tu navegador.',
        "freq_h2": 'Frecuencias de radio en {city}', "freq_p": 'Radios de {city}, {country}, por frecuencia ({n} emisoras). Elige una emisora para escuchar.',
        "freq_note": 'Cada frecuencia viene de la web de la propia emisora o de una lista oficial, enlazada al lado.', "freq_crumb": 'Frecuencias',
        "home": "Inicio",
        "ad_label": "Anuncios",
    },
    # Portuguese as the app speaks it (public/js/lang/pt.js: Brazilian, "você", "rádio"); Portugal says "em direto"
    # where Brazil says "ao vivo". No line puts a preposition or article before {country} or {place} (it depends on
    # the name: "do Brasil", "de Portugal", "da Alemanha"): the lines ending in _of use {of} for the countries in
    # "of" (country_lines), the others go without ("Rádios ao vivo: Gana", "(Rio de Janeiro, Brasil)").
    "pt": {
        "locale": "pt_BR",
        "thousands": ".", "and": " e ",
        "tagline_lower": True,
        "place_in_parens": True,
        "of": {**dict.fromkeys("BR CA CL CY EC EG GB IR JP MA MX PA PE PY UY".split(), "do"),
               **dict.fromkeys("AR AT AU BE BG BO CH CN CO CR CZ DE DK DO EE ES FI FR GR GT GW HR HU ID IE IN IS IT "
                               "KR LT LV NI NO NZ PL RO RS RU SA SE SI SK TH TR UA VE ZA".split(), "da"),
               **dict.fromkeys("AE NL US".split(), "dos"), "PH": "das",
               **dict.fromkeys("AO CU CV HN IL LU MC MT MZ PR PT ST SV TL".split(), "de")},
        "home_title": f"{SITE_NAME} — Rádio ao vivo grátis do mundo todo",
        "home_desc": ("Rádio ao vivo de {n} países num divertido player de pixels. Escolha uma rádio e ouça, com a "
                      "programação e a música que está tocando. Sem instalar nada."),
        "home_h2": "Rádio ao vivo do mundo todo",
        "home_p": ("O Dalga Playful Radio toca rádios de {n} países direto do sinal de cada uma: grátis, sem cadastro e "
                   "sem instalar nada. Um pequeno mundo de pixels acima do player se move com a música e muda conforme "
                   "o lugar da rádio. Aperte o play ou comece por um país."),
        "popular_countries": "Países populares",
        "all_countries": "Todos os {n} países",
        "handpicked": "Rádios escolhidas a dedo",
        "index_title": f"Rádio por país — Rádios ao vivo de {{n}} países | {BRAND}",
        "index_desc": ("Rádio ao vivo de {n} países, do Brasil ao Japão. Escolha um país para ver as rádios mais ouvidas "
                       "e ouça grátis no seu navegador."),
        "index_h2": "Rádio por país",
        "index_p": "Rádio ao vivo de {n} países. Cada página de país começa pelas rádios mais ouvidas; o player acima toca todas.",
        "radio_by_country": "Rádio por país",
        "country_title": (f"Rádios {{vivo}}: {{country}} — Ouvir online | {BRAND}", f"Rádios {{vivo}}: {{country}} | {BRAND}",
                          f"Rádios: {{country}} | {BRAND}"),
        "country_title_of": (f"Rádios {{of}} {{vivo}} — Ouvir online | {BRAND}", f"Rádios {{of}} {{vivo}} | {BRAND}",
                             f"Rádios {{of}} | {BRAND}"),
        "country_desc": "Ouça {top} e outras rádios {vivo} ({country}), grátis no seu navegador.",
        "country_desc_of": "Ouça {top} e mais rádios {of} {vivo}, grátis no seu navegador.",
        "country_desc2": " As mais ouvidas primeiro, por gênero e cidade.",
        "country_h2": "Rádios {vivo}: {country}",
        "country_h2_of": "Rádios {of}",
        "country_p": "As rádios mais ouvidas agora: {top}.",
        "country_p_of": "As rádios mais ouvidas {of} agora: {top}.",
        "country_genres": " Populares aqui: {genres}.",
        "country_p2": ("Escolha uma rádio na lista acima para ouvir {vivo}. O Radio Browser, o diretório aberto de rádios "
                       "que o Dalga usa, lista {count} rádios deste país; o player mostra as que um navegador consegue tocar."),
        "country_list": "Rádios deste país",
        "country_list_of": "Rádios {of}",
        "more_countries": "Mais países",
        "station_title": (f"{{name}}{{live}} — Ouvir online, {{country}} | {BRAND}",
                          f"{{name}}{{live}} — {{country}} | {BRAND}",
                          f"{{name}}{{live}} — Rádio online | {BRAND}", f"{{name}}{{live}} | {BRAND}", "{name}{live}"),
        "live": " ao vivo",
        "live_PT": " em direto",
        "station_desc": "Ouça {name}{live} ({place}){what}. Grátis no seu navegador, sem instalar nada{extra}.",
        "station_desc_long": 'Ouça {name}{live} ({place}){what}. Grátis no seu navegador, sem cadastro nem app: o sinal da própria rádio{extra}.',   # when it fits (Bing: descriptions too short)
        "station_desc_short": "Ouça {name}{live} ({place}){what}. Grátis, sem instalar nada{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", com a programação",
        "station_extra_song": " e a música que está tocando",
        "station_extra_song_alone": ", com a música que está tocando",
        "station_h2": "Sobre {name}",
        "station_p_tags": "{name} é uma rádio ({place}). Tags dos ouvintes: {tags}.",
        "station_p_plain": "{name} é uma rádio ({place}).",
        "station_p_handpicked": "{name} é uma rádio de {genres} ({place}): {tagline}.",
        "station_p_play": ("Aperte o play acima para ouvir {vivo}. O Dalga Playful Radio toca o sinal da própria rádio, "
                           "grátis e sem instalar nada{extra}."),
        "station_play_guide": "; a programação mostra o que está no ar agora e o que vem depois",
        "f_country": "País", "f_city": "Cidade", "f_genres": "Gêneros", "f_language": "Idioma",
        "f_stream": "Formato", "f_site": "Site", "official_site": "Site oficial",
        "more_from": "Mais rádios deste país",
        "f_rank": "Popularidade no país", "f_votes": "Votos dos ouvintes", "f_checked": "Transmissão verificada", "similar": "Rádios parecidas",
        "own_h3": 'Esta rádio é sua?', "own_p": 'Coloque este selo no seu site: ele leva os ouvintes para esta página.',
        "radio_by_genre": 'Rádio por gênero', "genres_title": (f'Rádio por gênero — Rádios ao vivo por estilo | {BRAND}', f'Rádio por gênero | {BRAND}'),
        "genres_desc": 'Rádio ao vivo por gênero, do jazz e do rock às notícias e à música clássica, do mundo todo. Grátis no navegador.',
        "genres_p": 'Escolha um gênero para ver as rádios mais ouvidas do mundo todo.',
        "genre_title": (f'{{Genre}}: rádios ao vivo do mundo todo | {BRAND}', f'{{Genre}}: rádios ao vivo | {BRAND}'),
        "genre_desc": 'Ouça {top} e mais rádios de {genre} ao vivo do mundo todo. Grátis no navegador, sem instalar nada.',
        "genre_h2": '{Genre}: rádios ao vivo', "genre_p": 'Rádios de {genre} ao vivo do mundo todo, as mais ouvidas primeiro. Escolha uma rádio para ouvir.',
        "cg_title": (f'{{Genre}}: rádios {{vivo}} — {{country}} | {BRAND}', f'{{Genre}}: rádios — {{country}} | {BRAND}'),
        "cg_desc": 'Ouça {top} e mais rádios de {genre} {vivo} — {country}. Grátis no navegador, sem instalar nada.',
        "cg_h2": '{Genre}: rádios {vivo} — {country}', "cg_p": 'Rádios de {genre} {vivo} — {country}: as mais ouvidas primeiro. Escolha uma rádio para ouvir.',
        "city_title": (f'Rádios de {{city}} {{vivo}} — Ouvir online | {BRAND}', f'Rádios de {{city}} | {BRAND}'),
        "city_desc": 'Ouça {top} e mais rádios de {city} {vivo} — {country}. Grátis no navegador, sem instalar nada.',
        "city_h2": 'Rádios de {city}', "city_p": 'Rádios de {city} {vivo} — {country}: as mais ouvidas primeiro. Escolha uma rádio para ouvir.', "radio_by_city": 'Por cidade',
        "freq_title": (f'Frequências de rádio em {{city}} — Ouvir {{vivo}} | {BRAND}', f'Frequências de rádio em {{city}} | {BRAND}'),
        "freq_desc": 'Frequências de rádio em {city} — {country}: {top} e mais, cada uma com a sua fonte. Ouça {vivo}, grátis no navegador.',
        "freq_h2": 'Frequências de rádio em {city}', "freq_p": 'Rádios de {city} — {country}, por frequência ({n} rádios). Escolha uma rádio para ouvir.',
        "freq_note": 'Cada frequência vem do site da própria rádio ou de uma lista oficial, com o link ao lado.', "freq_crumb": 'Frequências',
        "more_from_of": "Mais rádios {of}",
        "home": "Início",
        "ad_label": "Anúncios",
    },
    # Swedish as the app speaks it (public/js/lang/sv.js: "kanal" for a station); "tablå" is the program guide.
    "sv": {
        "locale": "sv_SE",
        "thousands": " ", "and": " och ",
        "tagline_lower": True,
        "home_title": f"{SITE_NAME} — Gratis radio live från hela världen",
        "home_desc": ("Radio live från {n} länder i en lekfull pixelspelare. Välj en kanal och lyssna, med tablå och "
                      "låten som spelas nu. Gratis, inget att installera."),
        "home_h2": "Radio live från hela världen",
        "home_p": ("Dalga Playful Radio spelar radiokanaler från {n} länder direkt från varje kanals egen sändning: "
                   "gratis, utan konto och utan att installera något. En liten pixelvärld ovanför spelaren rör sig med "
                   "musiken och ändras efter var kanalen sänder ifrån. Tryck på play eller börja med ett land."),
        "popular_countries": "Populära länder",
        "all_countries": "Alla {n} länder",
        "handpicked": "Handplockade kanaler",
        "index_title": f"Radio efter land — Kanaler live från {{n}} länder | {BRAND}",
        "index_desc": ("Radio live från {n} länder, från Brasilien till Japan. Välj ett land för att se de mest lyssnade "
                       "kanalerna och lyssna gratis i webbläsaren."),
        "index_h2": "Radio efter land",
        "index_p": "Radio live från {n} länder. Varje landsida börjar med de mest lyssnade kanalerna; spelaren ovan spelar alla.",
        "radio_by_country": "Radio efter land",
        "country_title": (f"Radio i {{country}} — Lyssna live online | {BRAND}", f"Radio i {{country}} — Lyssna live | {BRAND}",
                          f"Radio i {{country}} | {BRAND}"),
        "country_desc": "Lyssna på {top} och mer radio från {country} live, gratis i webbläsaren.",
        "country_desc2": " De mest lyssnade först, efter genre och stad.",
        "country_h2": "Radio i {country}",
        "country_p": "De mest lyssnade kanalerna i {country} just nu: {top}.",
        "country_genres": " Populärt här: {genres}.",
        "country_p2": ("Välj en kanal i listan ovan för att lyssna live. Radio Browser, den öppna kanalkatalog som Dalga "
                       "använder, listar {count} kanaler från {country}; spelaren visar dem som en webbläsare kan spela."),
        "country_list": "Kanaler från {country}",
        "more_countries": "Fler länder",
        "station_title": (f"{{name}}{{live}} — Lyssna online, {{country}} | {BRAND}",
                          f"{{name}}{{live}} — {{country}} | {BRAND}",
                          f"{{name}}{{live}} — Webbradio | {BRAND}", f"{{name}}{{live}} | {BRAND}", "{name}{live}"),
        "live": " live",
        "station_desc": "Lyssna på {name}{live} från {place}{what}. Gratis i webbläsaren, inget att installera{extra}.",
        "station_desc_short": "Lyssna på {name}{live} från {place}{what}. Gratis, inget att installera{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", med tablå",
        "station_extra_song": " och låten som spelas nu",
        "station_extra_song_alone": ", med låten som spelas nu",
        "station_h2": "Om {name}",
        "station_p_tags": "{name} är en radiokanal från {place}. Lyssnarnas taggar: {tags}.",
        "station_p_plain": "{name} är en radiokanal från {place}.",
        "station_p_handpicked": "{name} är en radiokanal från {place} med {genres}: {tagline}.",
        "station_p_play": ("Tryck på play ovan för att lyssna live. Dalga Playful Radio spelar kanalens egen sändning, "
                           "gratis och utan att installera något{extra}."),
        "station_play_guide": "; tablån visar vad som sänds nu och härnäst",
        "f_country": "Land", "f_city": "Stad", "f_genres": "Genrer", "f_language": "Språk",
        "f_stream": "Format", "f_site": "Webbplats", "official_site": "Officiell webbplats",
        "more_from": "Mer radio från {country}",
        "f_rank": "Popularitet i {country}", "f_votes": "Lyssnarröster", "f_checked": "Strömmen kontrollerad", "similar": "Liknande kanaler",
        "own_h3": 'Är det här din kanal?', "own_p": 'Sätt den här knappen på din webbplats: den leder lyssnare hit.',
        "radio_by_genre": 'Radio efter genre', "genres_title": (f'Radio efter genre — Livekanaler efter stil | {BRAND}', f'Radio efter genre | {BRAND}'),
        "genres_desc": 'Liveradio efter genre, från jazz och rock till nyheter och klassisk musik, från hela världen. Gratis i webbläsaren.',
        "genres_p": 'Välj en genre för att se de mest lyssnade kanalerna från hela världen.',
        "genre_title": (f'{{Genre}}: liveradio från hela världen | {BRAND}', f'{{Genre}}: liveradio | {BRAND}'),
        "genre_desc": 'Lyssna på {top} och mer {genre} live från hela världen. Gratis i webbläsaren, inget att installera.',
        "genre_h2": '{Genre}: liveradio', "genre_p": '{Genre} live från hela världen, de mest lyssnade först. Välj en kanal för att lyssna.',
        "cg_title": (f'{{Genre}} i {{country}} — Lyssna live online | {BRAND}', f'{{Genre}} i {{country}} | {BRAND}'),
        "cg_desc": 'Lyssna på {top} och mer {genre} från {country} live. Gratis i webbläsaren, inget att installera.',
        "cg_h2": '{Genre} i {country}', "cg_p": '{Genre} live från {country}, de mest lyssnade först. Välj en kanal för att lyssna.',
        "city_title": (f'Radio i {{city}} — Lyssna live online | {BRAND}', f'Radio i {{city}} | {BRAND}'),
        "city_desc": 'Lyssna på {top} och mer radio från {city}, {country}, live. Gratis i webbläsaren, inget att installera.',
        "city_h2": 'Radio i {city}', "city_p": 'Liveradio från {city}, {country}, de mest lyssnade först. Välj en kanal för att lyssna.', "radio_by_city": 'Efter stad',
        "freq_title": (f'Radiofrekvenser i {{city}}, {{country}} — Lyssna live | {BRAND}', f'Radiofrekvenser i {{city}} | {BRAND}'),
        "freq_desc": 'Radiofrekvenser i {city}, {country}: {top} med flera, var och en med sin källa. Lyssna live, gratis i webbläsaren.',
        "freq_h2": 'Radiofrekvenser i {city}', "freq_p": 'Radio i {city}, {country}, efter frekvens ({n} kanaler). Välj en kanal för att lyssna.',
        "freq_note": 'Varje frekvens kommer från kanalens egen webbplats eller en officiell lista, länkad bredvid.', "freq_crumb": 'Frekvenser',
        "home": "Start",
        "ad_label": "Annonser",
    },
    # Modern Standard Arabic, as the app (public/js/lang/ar.js); right to left (Writer.page sets dir), the Arabic
    # comma, "و" joined to the word after it. Country addresses in English (country_slugs). {count} comes after a
    # colon, so no line needs the number agreement Arabic has after 3 to 10.
    "ar": {
        "locale": "ar_AR",
        "rtl": True, "en_slugs": True,
        "thousands": ",", "and": " و", "comma": "، ",
        "home_title": f"{SITE_NAME} — راديو مباشر مجاني من كل العالم",
        "home_desc": ("راديو مباشر من {n} دولة في مشغّل بكسلات مرح. اختر محطة واستمع، مع جدول البرامج والأغنية التي "
                      "تُبث الآن. مجاناً ودون تثبيت أي شيء."),
        "home_h2": "راديو مباشر من كل أنحاء العالم",
        "home_p": ("يشغّل Dalga Playful Radio محطات إذاعية من {n} دولة مباشرة من بث كل محطة: مجاناً، دون تسجيل ودون "
                   "تثبيت أي شيء. عالم صغير من البكسلات فوق المشغّل يتحرك مع الموسيقى ويتغير حسب مكان المحطة. اضغط "
                   "تشغيل أو ابدأ بدولة."),
        "popular_countries": "دول شائعة",
        "all_countries": "كل الدول ({n})",
        "handpicked": "محطات مختارة",
        "index_title": f"الراديو حسب الدولة — بث مباشر من {{n}} دولة | {BRAND}",
        "index_desc": ("راديو مباشر من {n} دولة، من البرازيل إلى اليابان. اختر دولة لترى محطاتها الأكثر استماعاً "
                       "واستمع مجاناً في متصفحك."),
        "index_h2": "الراديو حسب الدولة",
        "index_p": "راديو مباشر من {n} دولة. تبدأ صفحة كل دولة بمحطاتها الأكثر استماعاً، والمشغّل في الأعلى يشغّلها كلها.",
        "radio_by_country": "الراديو حسب الدولة",
        "country_title": (f"راديو {{country}} بث مباشر — استمع أونلاين | {BRAND}", f"راديو {{country}} بث مباشر | {BRAND}",
                          f"راديو {{country}} | {BRAND}"),
        "country_desc": "استمع إلى {top} وغيرها من إذاعات {country} بث مباشر، مجاناً في متصفحك.",
        "country_desc2": " الأكثر استماعاً أولاً، حسب النوع والمدينة.",
        "country_h2": "راديو {country}",
        "country_p": "الإذاعات الأكثر استماعاً في {country} الآن: {top}.",
        "country_genres": " الأكثر شعبية هنا: {genres}.",
        "country_p2": ("اختر محطة من القائمة أعلاه للاستماع بث مباشر. يستخدم Dalga دليل المحطات المفتوح Radio Browser، "
                       "وعدد محطات {country} فيه: {count}؛ ويعرض المشغّل ما يستطيع المتصفح تشغيله منها."),
        "country_list": "محطات {country}",
        "more_countries": "دول أخرى",
        "station_title": (f"{{name}}{{live}} — استمع أونلاين، {{country}} | {BRAND}",
                          f"{{name}}{{live}} — {{country}} | {BRAND}",
                          f"{{name}}{{live}} — راديو أونلاين | {BRAND}", f"{{name}}{{live}} | {BRAND}", "{name}{live}"),
        "live": " بث مباشر",
        "station_desc": "استمع إلى {name}{live} من {place}{what}. مجاناً في متصفحك ودون تثبيت أي شيء{extra}.",
        "station_desc_short": "استمع إلى {name}{live} من {place}{what}. مجاناً ودون تثبيت{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": "، مع جدول البرامج",
        "station_extra_song": " والأغنية التي تُبث الآن",
        "station_extra_song_alone": "، مع الأغنية التي تُبث الآن",
        "station_h2": "عن {name}",
        "station_p_tags": "{name} محطة إذاعية من {place}. وسوم المستمعين: {tags}.",
        "station_p_plain": "{name} محطة إذاعية من {place}.",
        "station_p_handpicked": "{name} محطة {genres} من {place}: {tagline}.",
        "station_p_play": ("اضغط تشغيل في الأعلى للاستماع بث مباشر. يشغّل Dalga Playful Radio بث المحطة نفسها، مجاناً ودون "
                           "تثبيت أي شيء{extra}."),
        "station_play_guide": "؛ ويعرض جدول البرامج ما يُبث الآن وما يليه",
        "f_country": "الدولة", "f_city": "المدينة", "f_genres": "الأنواع", "f_language": "اللغة",
        "f_stream": "الصيغة", "f_site": "الموقع", "official_site": "الموقع الرسمي",
        "more_from": "المزيد من إذاعات {country}",
        "f_rank": "الشعبية في {country}", "f_votes": "أصوات المستمعين", "f_checked": "آخر فحص للبث", "similar": "إذاعات مشابهة",
        "own_h3": 'هل هذه إذاعتك؟', "own_p": 'ضع هذه الشارة على موقعك: تقود مستمعيك إلى هذه الصفحة.',
        "radio_by_genre": 'الراديو حسب النوع', "genres_title": (f'الراديو حسب النوع — إذاعات بث مباشر | {BRAND}', f'الراديو حسب النوع | {BRAND}'),
        "genres_desc": 'راديو بث مباشر حسب النوع، من الجاز والروك إلى الأخبار والموسيقى الكلاسيكية، من أنحاء العالم. مجاناً في متصفحك.',
        "genres_p": 'اختر نوعاً لترى أكثر إذاعاته استماعاً من أنحاء العالم.',
        "genre_title": (f'إذاعات {{genre}} بث مباشر من أنحاء العالم | {BRAND}', f'إذاعات {{genre}} بث مباشر | {BRAND}'),
        "genre_desc": 'استمع إلى {top} والمزيد من إذاعات {genre} بث مباشر من أنحاء العالم. مجاناً في متصفحك، دون تثبيت.',
        "genre_h2": 'إذاعات {genre}', "genre_p": 'إذاعات {genre} بث مباشر من أنحاء العالم، الأكثر استماعاً أولاً. اختر إذاعة للاستماع.',
        "cg_title": (f'إذاعات {{genre}} في {{country}} بث مباشر | {BRAND}', f'إذاعات {{genre}} في {{country}} | {BRAND}'),
        "cg_desc": 'استمع إلى {top} والمزيد من إذاعات {genre} في {country} بث مباشر. مجاناً في متصفحك، دون تثبيت.',
        "cg_h2": 'إذاعات {genre} في {country}', "cg_p": 'إذاعات {genre} في {country} بث مباشر، الأكثر استماعاً أولاً. اختر إذاعة للاستماع.',
        "city_title": (f'إذاعات {{city}} بث مباشر | {BRAND}', f'إذاعات {{city}} | {BRAND}'),
        "city_desc": 'استمع إلى {top} والمزيد من إذاعات {city}، {country}، بث مباشر. مجاناً في متصفحك، دون تثبيت.',
        "city_h2": 'إذاعات {city}', "city_p": 'إذاعات {city}، {country}، بث مباشر، الأكثر استماعاً أولاً. اختر إذاعة للاستماع.', "radio_by_city": 'حسب المدينة',
        "freq_title": (f'ترددات الراديو في {{city}}، {{country}} — بث مباشر | {BRAND}', f'ترددات الراديو في {{city}} | {BRAND}'),
        "freq_desc": 'ترددات الراديو في {city}، {country}: {top} وغيرها، كل تردد مع مصدره. استمع مباشرة ومجاناً في متصفحك.',
        "freq_h2": 'ترددات الراديو في {city}', "freq_p": 'إذاعات {city}، {country}، حسب التردد ({n} إذاعة). اختر إذاعة للاستماع.',
        "freq_note": 'كل تردد من موقع الإذاعة نفسها أو من قائمة رسمية، والرابط بجانبه.', "freq_crumb": 'الترددات',
        "home": "الرئيسية",
        "ad_label": "إعلانات",
    },
    # French as the app speaks it (public/js/lang/fr.js: "tu"), with a narrow no-break space before : and ;. Like
    # Portuguese, no line puts "de" before {country} or {place} ("de France", "du Canada", "d’Allemagne"): the _of
    # lines use {of} for the countries in "of" (country_lines), the others go without; places go in brackets.
    "fr": {
        "locale": "fr_FR",
        "thousands": " ", "and": " et ",
        "tagline_lower": True,
        "place_in_parens": True,
        "of": {**dict.fromkeys("BE BG BO CH CN CO CU DJ FI FR GN GP GR HR HU JO KR LY MC MG MQ MR NC NO PF PL PR PS "
                               "RO RS RU SE SI SK SY TH TN TR YT".split(), "de"),
               **dict.fromkeys("BF BH BI BJ BR CA CL CM CR DK GA GT JP KW LB LU MA ML MX NE PA PE PT PY QA RW SD SN TD "
                               "TG VE YE".split(), "du"),
               **dict.fromkeys("AE KM NL PH SC US".split(), "des"), "GB": "du",
               **dict.fromkeys("AR AT AU DE DZ EG ES HT ID IE IL IN IQ IR IT OM SA UA".split(), "d’"),
               **dict.fromkeys("CD CF CG DO".split(), "de la"), **dict.fromkeys("EC UY".split(), "de l’"),
               "CI": "de", "RE": "de", "GF": "de", "PM": "de", "WF": "de", "BL": "de", "MF": "de"},
        "home_title": f"{SITE_NAME} — Radios du monde entier en direct",
        "home_desc": ("La radio en direct de {n} pays dans un lecteur en pixels. Choisis une station et écoute, avec le "
                      "programme et le titre en cours. Rien à installer."),
        "home_h2": "La radio en direct du monde entier",
        "home_p": ("Dalga Playful Radio diffuse des stations de {n} pays, directement depuis le flux de chacune : "
                   "gratuit, sans inscription et sans rien installer. Un petit monde en pixels au-dessus du lecteur bouge "
                   "avec la musique et change selon le lieu de la station. Appuie sur lecture ou commence par un pays."),
        "popular_countries": "Pays populaires",
        "all_countries": "Les {n} pays",
        "handpicked": "Stations choisies à la main",
        "index_title": f"Radio par pays — Stations en direct de {{n}} pays | {BRAND}",
        "index_desc": ("La radio en direct de {n} pays, du Brésil au Japon. Choisis un pays pour voir ses stations les "
                       "plus écoutées et écoute gratuitement dans ton navigateur."),
        "index_h2": "Radio par pays",
        "index_p": ("La radio en direct de {n} pays. Chaque page pays commence par ses stations les plus écoutées ; "
                    "le lecteur ci-dessus les joue toutes."),
        "radio_by_country": "Radio par pays",
        "country_title": (f"Radios en direct : {{country}} — Écouter en ligne | {BRAND}",
                          f"Radios en direct : {{country}} | {BRAND}", f"Radios : {{country}} | {BRAND}"),
        "country_title_of": (f"Radios {{of}} en direct — Écouter en ligne | {BRAND}", f"Radios {{of}} en direct | {BRAND}",
                             f"Radios {{of}} | {BRAND}"),
        "country_desc": "Écoute {top} et d’autres radios en direct ({country}), gratuitement dans ton navigateur.",
        "country_desc_of": "Écoute {top} et d’autres radios {of} en direct, gratuitement dans ton navigateur.",
        "country_desc2": " Les plus écoutées d’abord, par genre et par ville.",
        "country_h2": "Radios en direct : {country}",
        "country_h2_of": "Radios {of}",
        "country_p": "Les stations les plus écoutées en ce moment : {top}.",
        "country_p_of": "Les stations {of} les plus écoutées en ce moment : {top}.",
        "country_genres": " Populaires ici : {genres}.",
        "country_p2": ("Choisis une station dans la liste ci-dessus pour l’écouter en direct. Radio Browser, l’annuaire "
                       "ouvert de stations qu’utilise Dalga, en recense {count} pour ce pays ; le lecteur affiche "
                       "celles qu’un navigateur peut lire."),
        "country_list": "Stations de ce pays",
        "country_list_of": "Stations {of}",
        "more_countries": "Autres pays",
        "station_title": (f"{{name}}{{live}} — Écouter en ligne, {{country}} | {BRAND}",
                          f"{{name}}{{live}} — {{country}} | {BRAND}",
                          f"{{name}}{{live}} — Radio en ligne | {BRAND}", f"{{name}}{{live}} | {BRAND}", "{name}{live}"),
        "live": " en direct",
        "station_desc": "Écoute {name}{live} ({place}){what}. Gratuit dans ton navigateur, rien à installer{extra}.",
        "station_desc_long": 'Écoute {name}{live} ({place}){what}. Gratuit dans ton navigateur, sans inscription ni appli : le flux de la station elle-même{extra}.',   # when it fits (Bing: descriptions too short)
        "station_desc_short": "Écoute {name}{live} ({place}){what}. Gratuit, rien à installer{extra}.",
        "station_what": " : {what}",
        "station_extra_guide": ", avec le programme",
        "station_extra_song": " et le titre en cours",
        "station_extra_song_alone": ", avec le titre en cours",
        "station_h2": "Tout sur {name}",
        "station_p_tags": "{name} est une radio ({place}). Tags des auditeurs : {tags}.",
        "station_p_plain": "{name} est une radio ({place}).",
        "station_p_handpicked": "{name} est une radio {genres} ({place}) : {tagline}.",
        "station_p_play": ("Appuie sur lecture ci-dessus pour l’écouter en direct. Dalga Playful Radio diffuse le flux de "
                           "la station elle-même, gratuitement et sans rien installer{extra}."),
        "station_play_guide": " ; le programme montre ce qui passe maintenant et ensuite",
        "f_country": "Pays", "f_city": "Ville", "f_genres": "Genres", "f_language": "Langue",
        "f_stream": "Format", "f_site": "Site web", "official_site": "Site officiel",
        "more_from": "Autres stations de ce pays",
        "f_rank": "Popularité dans le pays", "f_votes": "Votes des auditeurs", "f_checked": "Flux vérifié le", "similar": "Stations similaires",
        "own_h3": 'C’est votre station ?', "own_p": 'Ajoute ce badge à ton site : il mène tes auditeurs vers cette page.',
        "radio_by_genre": 'Radio par genre', "genres_title": (f'Radio par genre — Stations en direct par style | {BRAND}', f'Radio par genre | {BRAND}'),
        "genres_desc": 'La radio en direct par genre, du jazz et du rock à l’info et au classique, du monde entier. Gratuit dans ton navigateur.',
        "genres_p": 'Choisis un genre pour voir ses stations les plus écoutées dans le monde.',
        "genre_title": (f'{{Genre}} : radios en direct du monde entier | {BRAND}', f'{{Genre}} : radios en direct | {BRAND}'),
        "genre_desc": 'Écoute {top} et d’autres radios en direct, genre {genre}, du monde entier. Gratuit dans ton navigateur, rien à installer.',
        "genre_h2": '{Genre} : radios en direct', "genre_p": 'Radios en direct, genre {genre}, du monde entier : les plus écoutées d’abord. Choisis une station pour écouter.',
        "cg_title": (f'{{Genre}} : radios en direct — {{country}} | {BRAND}', f'{{Genre}} — {{country}} | {BRAND}'),
        "cg_desc": 'Écoute {top} et d’autres radios en direct ({genre}) — {country}. Gratuit dans ton navigateur, rien à installer.',
        "cg_h2": '{Genre} : radios en direct — {country}', "cg_p": 'Radios en direct ({genre}) — {country} : les plus écoutées d’abord. Choisis une station pour écouter.',
        "city_title": (f'Radios en direct : {{city}} — Écouter en ligne | {BRAND}', f'Radios : {{city}} | {BRAND}'),
        "city_desc": 'Écoute {top} et d’autres radios en direct — {city}, {country}. Gratuit dans ton navigateur, rien à installer.',
        "city_h2": 'Radios en direct : {city}', "city_p": 'Radios en direct — {city}, {country} : les plus écoutées d’abord. Choisis une station pour écouter.', "radio_by_city": 'Par ville',
        "freq_title": (f'Fréquences radio : {{city}}, {{country}} — Écouter en direct | {BRAND}', f'Fréquences radio : {{city}} | {BRAND}'),
        "freq_desc": 'Fréquences radio — {city}, {country} : {top} et d’autres, chacune avec sa source. Écoute en direct, gratuit dans ton navigateur.',
        "freq_h2": 'Fréquences radio : {city}', "freq_p": 'Radios — {city}, {country}, par fréquence ({n} stations). Choisis une station pour écouter.',
        "freq_note": 'Chaque fréquence vient du site de la station elle-même ou d’une liste officielle, en lien à côté.', "freq_crumb": 'Fréquences',
        "more_from_of": "Autres stations {of}",
        "home": "Accueil",
        "ad_label": "Publicités",
    },
    # German as the app speaks it (public/js/lang/de.js: "du", "Sender"). Most countries take no article ("aus
    # Deutschland"), so the plain lines say "aus {country}"; the ones that do ("aus der Schweiz", "aus den USA", "aus dem
    # Iran") are whole phrases in of_phrase, for the _of lines. Places go in brackets; titles say "Radio Österreich live",
    # as people search. Country addresses write umlauts out (/de/radio/oesterreich/).
    "de": {
        "locale": "de_DE",
        "thousands": ".", "and": " und ",
        "place_in_parens": True,
        "slug_letters": {"ä": "ae", "ö": "oe", "ü": "ue", "Ä": "Ae", "Ö": "Oe", "Ü": "Ue", "ß": "ss"},
        "of_phrase": {
            "CH": "aus der Schweiz", "TR": "aus der Türkei", "SK": "aus der Slowakei", "MN": "aus der Mongolei",
            "UA": "aus der Ukraine", "CI": "aus der Elfenbeinküste", "DO": "aus der Dominikanischen Republik",
            "CF": "aus der Zentralafrikanischen Republik", "CD": "aus der Demokratischen Republik Kongo",
            "CG": "aus der Republik Kongo", "MD": "aus der Republik Moldau", "EH": "aus der Westsahara",
            "AQ": "aus der Antarktis", "VA": "aus der Vatikanstadt",
            "IR": "aus dem Iran", "IQ": "aus dem Irak", "YE": "aus dem Jemen", "LB": "aus dem Libanon",
            "SD": "aus dem Sudan", "SS": "aus dem Südsudan", "TD": "aus dem Tschad", "NE": "aus dem Niger",
            "SN": "aus dem Senegal", "XK": "aus dem Kosovo", "OM": "aus dem Oman",
            "US": "aus den USA", "NL": "aus den Niederlanden", "PH": "aus den Philippinen",
            "AE": "aus den Vereinigten Arabischen Emiraten", "MV": "von den Malediven", "SC": "von den Seychellen",
            "KM": "von den Komoren", "BS": "von den Bahamas", "SB": "von den Salomonen", "FO": "von den Färöern",
            "AX": "von den Ålandinseln", "CC": "von den Kokosinseln", "CK": "von den Cookinseln",
            "FK": "von den Falklandinseln", "MH": "von den Marshallinseln", "PN": "von den Pitcairninseln",
            "TC": "von den Turks- und Caicosinseln", "KY": "von den Kaimaninseln",
            "VG": "von den Britischen Jungferninseln", "VI": "von den Amerikanischen Jungferninseln",
            "MP": "von den Nördlichen Marianen", "UM": "von den Amerikanischen Überseeinseln",
            "BQ": "aus den Karibischen Niederlanden", "TF": "aus den Französischen Süd- und Antarktisgebieten",
            "IO": "aus dem Britischen Territorium im Indischen Ozean", "VC": "aus St. Vincent und den Grenadinen",
            "CX": "von der Weihnachtsinsel", "NF": "von der Norfolkinsel", "IM": "von der Isle of Man"},
        "home_title": f"{SITE_NAME} — Kostenlos Radio live aus aller Welt",
        "home_desc": ("Radio live aus {n} Ländern in einem verspielten Pixel-Player. Wähle einen Sender und hör zu, mit "
                      "Programm und aktuellem Titel. Nichts zu installieren."),
        "home_h2": "Radio live aus aller Welt",
        "home_p": ("Dalga Playful Radio spielt Radiosender aus {n} Ländern, direkt vom Stream jedes Senders: kostenlos, "
                   "ohne Anmeldung und ohne Installation. Eine kleine Pixelwelt über dem Player bewegt sich mit der Musik "
                   "und ändert sich je nach Standort des Senders. Drück auf Play oder fang mit einem Land an."),
        "popular_countries": "Beliebte Länder",
        "all_countries": "Alle {n} Länder",
        "handpicked": "Handverlesene Sender",
        "index_title": f"Radio nach Land — Live-Sender aus {{n}} Ländern | {BRAND}",
        "index_desc": ("Radio live aus {n} Ländern, von Brasilien bis Japan. Wähle ein Land, um seine meistgehörten "
                       "Sender zu sehen, und hör kostenlos im Browser."),
        "index_h2": "Radio nach Land",
        "index_p": ("Radio live aus {n} Ländern. Jede Länderseite beginnt mit den meistgehörten Sendern; der Player oben "
                    "spielt sie alle."),
        "radio_by_country": "Radio nach Land",
        "country_title": (f"Radio {{country}} live — Sender online hören | {BRAND}", f"Radio {{country}} live | {BRAND}",
                          f"Radio {{country}} | {BRAND}"),
        "country_desc": "Höre {top} und weitere Sender aus {country} live, kostenlos im Browser.",
        "country_desc_of": "Höre {top} und weitere Sender {of} live, kostenlos im Browser.",
        "country_desc2": " Die meistgehörten zuerst, nach Genre und Stadt.",
        "country_h2": "Radiosender aus {country}",
        "country_h2_of": "Radiosender {of}",
        "country_p": "Die meistgehörten Sender aus {country} gerade: {top}.",
        "country_p_of": "Die meistgehörten Sender {of} gerade: {top}.",
        "country_genres": " Beliebt hier: {genres}.",
        "country_p2": ("Wähle oben einen Sender aus der Liste, um ihn live zu hören. Radio Browser, das offene "
                       "Senderverzeichnis, das Dalga nutzt, listet {count} Sender für dieses Land; der Player zeigt die, "
                       "die ein Browser abspielen kann."),
        "country_list": "Sender aus {country}",
        "country_list_of": "Sender {of}",
        "more_countries": "Weitere Länder",
        "station_title": (f"{{name}}{{live}} hören — Webradio, {{country}} | {BRAND}",
                          f"{{name}}{{live}} hören — {{country}} | {BRAND}", f"{{name}}{{live}} hören | {BRAND}",
                          f"{{name}}{{live}} | {BRAND}", "{name}{live}"),
        "live": " live",
        "station_desc": "Höre {name}{live} ({place}){what}. Kostenlos im Browser, ohne Installation{extra}.",
        "station_desc_long": 'Höre {name}{live} ({place}){what}. Kostenlos im Browser, ohne Anmeldung und ohne App: der eigene Stream des Senders{extra}.',   # when it fits (Bing: descriptions too short)
        "station_desc_short": "Höre {name}{live} ({place}){what}. Kostenlos, ohne Installation{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", mit Programm",
        "station_extra_song": " und aktuellem Titel",
        "station_extra_song_alone": ", mit aktuellem Titel",
        "station_h2": "Über {name}",
        "station_p_tags": "{name} ist ein Radiosender ({place}). Tags der Hörer: {tags}.",
        "station_p_plain": "{name} ist ein Radiosender ({place}).",
        "station_p_handpicked": "{name} ist ein Radiosender ({place}) für {genres}: {tagline}.",
        "station_p_play": ("Drück oben auf Play, um live zuzuhören. Dalga Playful Radio spielt den Stream des Senders "
                           "selbst, kostenlos und ohne Installation{extra}."),
        "station_play_guide": "; das Programm zeigt, was gerade läuft und was danach kommt",
        "f_country": "Land", "f_city": "Stadt", "f_genres": "Genres", "f_language": "Sprache",
        "f_stream": "Format", "f_site": "Website", "official_site": "Offizielle Website",
        "more_from": "Mehr Sender aus {country}",
        "f_rank": "Beliebtheit im Land", "f_votes": "Hörerstimmen", "f_checked": "Stream geprüft am", "similar": "Ähnliche Sender",
        "own_h3": 'Ist das dein Sender?', "own_p": 'Setz dieses Abzeichen auf deine Website: Es führt Hörer zu dieser Seite.',
        "radio_by_genre": 'Radio nach Genre', "genres_title": (f'Radio nach Genre — Sender live nach Stil | {BRAND}', f'Radio nach Genre | {BRAND}'),
        "genres_desc": 'Radio live nach Genre, von Jazz und Rock bis Nachrichten und Klassik, aus aller Welt. Kostenlos im Browser.',
        "genres_p": 'Wähle ein Genre und sieh seine meistgehörten Sender aus aller Welt.',
        "genre_title": (f'{{Genre}}: Radiosender live aus aller Welt | {BRAND}', f'{{Genre}}: Radio live hören | {BRAND}', f'{{Genre}}: Radio live | {BRAND}'),
        "genre_desc": 'Höre {top} und weitere Sender live, Genre {genre}, aus aller Welt. Kostenlos im Browser, ohne Installation.',
        "genre_h2": '{Genre}: Radiosender live', "genre_p": 'Sender live im Genre {genre}, aus aller Welt, die meistgehörten zuerst. Wähle einen Sender zum Hören.',
        "cg_title": (f'{{Genre}}: Radiosender live — {{country}} | {BRAND}', f'{{Genre}}: Radio live — {{country}} | {BRAND}'),
        "cg_desc": 'Höre {top} und weitere Sender live, Genre {genre} — {country}. Kostenlos im Browser, ohne Installation.',
        "cg_h2": '{Genre}: Radiosender live — {country}', "cg_p": 'Sender live im Genre {genre} — {country}, die meistgehörten zuerst. Wähle einen Sender zum Hören.',
        "city_title": (f'Radio {{city}} live — Sender online hören | {BRAND}', f'Radio {{city}} live | {BRAND}'),
        "city_desc": 'Höre {top} und weitere Sender aus {city} live. Kostenlos im Browser, ohne Installation.',
        "city_h2": 'Radiosender aus {city}', "city_p": 'Radiosender live aus {city}, die meistgehörten zuerst. Wähle einen Sender zum Hören.', "radio_by_city": 'Nach Stadt',
        "freq_title": (f'Radiofrequenzen in {{city}} — Sender live hören | {BRAND}', f'Radiofrequenzen in {{city}} | {BRAND}'),
        "freq_desc": 'Radiofrequenzen in {city}: {top} und weitere, jede mit ihrer Quelle. Live hören, kostenlos im Browser.',
        "freq_h2": 'Radiofrequenzen in {city}', "freq_p": 'Radiosender in {city}, nach Frequenz ({n} Sender). Wähle einen Sender zum Hören.',
        "freq_note": 'Jede Frequenz stammt von der Website des Senders selbst oder aus einer offiziellen Liste, daneben verlinkt.', "freq_crumb": 'Frequenzen',
        "more_from_of": "Mehr Sender {of}",
        "home": "Start",
        "ad_label": "Anzeigen",
    },
    # Italian as the app speaks it (public/js/lang/it.js: "tu", "radio"). Italian puts an article before nearly every
    # country ("dell’Italia", "della Svizzera", "degli Stati Uniti", but "di Malta"): "of" has the preposition for each,
    # the plain lines do without one. Titles say "Italia: radio in diretta", since "Radio Italia" is a station.
    "it": {
        "locale": "it_IT",
        "thousands": ".", "and": " e ",
        "tagline_lower": True,
        "place_in_parens": True,
        "of": {**dict.fromkeys("BA BG BY BO CD CF CG CH CI CN CO CR CZ DE DK DO ES FI FM FR GE GF GL GN GP GQ GR GW HR "
                               "JM JO KH KP KR LR LT LV LY MD MK MN MQ MR MY NA NC NG NO NZ PF PG PL PS RE RO RS RU SA "
                               "SE SI SK SL SO SY TH TN TR TZ".split(), "della"),
               **dict.fromkeys("AF AL AM AO AQ AR AT AU AZ DZ EC EE EG ER ET HU ID IE IN IQ IR IS IT OM UA UG UY UZ SZ "
                               "CX IM".split(), "dell’"),
               **dict.fromkeys("BD BE BF BH BI BJ BN BR BT BW BZ CA CL CM CV EH GA GB GH GM GT GY HN JP KE KG KW KZ LA "
                               "LB LI LS LU MA ME MG ML MM MW MX MZ NE NI NP PE PK PT PY QA RW SD SN SR SS TD TG TJ TM "
                               "VE VN XK ZA IO".split(), "del"),
               **dict.fromkeys("LK YE ZM ZW".split(), "dello"), **dict.fromkeys("US AE".split(), "degli"),
               **dict.fromkeys("NL BQ".split(), "dei"),
               **dict.fromkeys("PH MV SC KM BS FJ SB FO KY CK MH FK CC TC VG VI UM TF AS".split(), "delle"),
               **dict.fromkeys("AD AG AW BB BL BM CU CW CY DJ DM GD GG GI GU HK HT IL JE KI KN LC MC MF MO MS MT MU NR "
                               "PA PM PR PW SG SH SM ST SV SX TL TO TT TV TW VC VU WF WS YT".split(), "di"),
               "VA": "della"},
        "home_title": f"{SITE_NAME} — Radio gratis in diretta dal mondo",
        "home_desc": ("Radio in diretta da {n} paesi in un lettore in pixel. Scegli una radio e ascolta, con il palinsesto "
                      "e il brano in onda. Niente da installare."),
        "home_h2": "Radio in diretta da tutto il mondo",
        "home_p": ("Dalga Playful Radio trasmette radio di {n} paesi, direttamente dal flusso di ciascuna: gratis, senza "
                   "registrazione e senza installare nulla. Un piccolo mondo in pixel sopra il lettore si muove con la "
                   "musica e cambia in base al luogo della radio. Premi play o inizia da un paese."),
        "popular_countries": "Paesi popolari",
        "all_countries": "Tutti i {n} paesi",
        "handpicked": "Radio scelte a mano",
        "index_title": f"Radio per paese — In diretta da {{n}} paesi | {BRAND}",
        "index_desc": ("Radio in diretta da {n} paesi, dal Brasile al Giappone. Scegli un paese per vedere le sue radio "
                       "più ascoltate e ascolta gratis nel tuo browser."),
        "index_h2": "Radio per paese",
        "index_p": ("Radio in diretta da {n} paesi. Ogni pagina paese inizia con le radio più ascoltate; il lettore qui "
                    "sopra le riproduce tutte."),
        "radio_by_country": "Radio per paese",
        "country_title": (f"{{country}}: radio in diretta — Ascolta online | {BRAND}",
                          f"{{country}}: radio in diretta | {BRAND}", f"{{country}}: radio | {BRAND}"),
        "country_desc": "Ascolta {top} e altre radio in diretta ({country}), gratis nel tuo browser.",
        "country_desc_of": "Ascolta {top} e altre radio {of} in diretta, gratis nel tuo browser.",
        "country_desc2": " Le più ascoltate prima, per genere e città.",
        "country_h2": "Radio in diretta: {country}",
        "country_h2_of": "Radio {of}",
        "country_p": "Le radio più ascoltate in questo momento: {top}.",
        "country_p_of": "Le radio {of} più ascoltate in questo momento: {top}.",
        "country_genres": " I generi più popolari qui: {genres}.",
        "country_p2": ("Scegli una radio dall’elenco qui sopra per ascoltarla in diretta. Radio Browser, l’elenco aperto "
                       "di radio usato da Dalga, ne conta {count} per questo paese; il lettore mostra quelle che un "
                       "browser può riprodurre."),
        "country_list": "Radio di questo paese",
        "country_list_of": "Radio {of}",
        "more_countries": "Altri paesi",
        "station_title": (f"{{name}}{{live}} — Ascolta online, {{country}} | {BRAND}",
                          f"{{name}}{{live}} — {{country}} | {BRAND}",
                          f"{{name}}{{live}} — Radio online | {BRAND}", f"{{name}}{{live}} | {BRAND}", "{name}{live}"),
        "live": " in diretta",
        "station_desc": "Ascolta {name}{live} ({place}){what}. Gratis nel tuo browser, senza installare nulla{extra}.",
        "station_desc_short": "Ascolta {name}{live} ({place}){what}. Gratis, senza installare nulla{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", con il palinsesto",
        "station_extra_song": " e il brano in onda",
        "station_extra_song_alone": ", con il brano in onda",
        "station_h2": "Informazioni su {name}",
        "station_p_tags": "{name} è una radio ({place}). Tag degli ascoltatori: {tags}.",
        "station_p_plain": "{name} è una radio ({place}).",
        "station_p_handpicked": "{name} è una radio ({place}) con {genres}: {tagline}.",
        "station_p_play": ("Premi play qui sopra per ascoltarla in diretta. Dalga Playful Radio riproduce il flusso della "
                           "radio stessa, gratis e senza installare nulla{extra}."),
        "station_play_guide": "; il palinsesto mostra cosa va in onda ora e dopo",
        "f_country": "Paese", "f_city": "Città", "f_genres": "Generi", "f_language": "Lingua",
        "f_stream": "Formato", "f_site": "Sito web", "official_site": "Sito ufficiale",
        "more_from": "Altre radio di questo paese",
        "f_rank": "Popolarità nel paese", "f_votes": "Voti degli ascoltatori", "f_checked": "Stream verificato il", "similar": "Radio simili",
        "own_h3": 'È la tua radio?', "own_p": 'Metti questo badge sul tuo sito: porta i tuoi ascoltatori a questa pagina.',
        "radio_by_genre": 'Radio per genere', "genres_title": (f'Radio per genere — Stazioni in diretta per stile | {BRAND}', f'Radio per genere | {BRAND}'),
        "genres_desc": 'Radio in diretta per genere, dal jazz e dal rock alle notizie e alla classica, da tutto il mondo. Gratis nel browser.',
        "genres_p": 'Scegli un genere per vedere le sue stazioni più ascoltate da tutto il mondo.',
        "genre_title": (f'{{Genre}}: radio in diretta da tutto il mondo | {BRAND}', f'{{Genre}}: radio in diretta | {BRAND}'),
        "genre_desc": 'Ascolta {top} e altre radio in diretta, genere {genre}, da tutto il mondo. Gratis nel browser, senza installare nulla.',
        "genre_h2": '{Genre}: radio in diretta', "genre_p": 'Radio in diretta, genere {genre}, da tutto il mondo: le più ascoltate per prime. Scegli una stazione per ascoltarla.',
        "cg_title": (f'{{Genre}}: radio in diretta — {{country}} | {BRAND}', f'{{Genre}}: radio — {{country}} | {BRAND}'),
        "cg_desc": 'Ascolta {top} e altre radio in diretta, genere {genre} — {country}. Gratis nel browser, senza installare nulla.',
        "cg_h2": '{Genre}: radio in diretta — {country}', "cg_p": 'Radio in diretta, genere {genre} — {country}: le più ascoltate per prime. Scegli una stazione per ascoltarla.',
        "city_title": (f'Radio in diretta: {{city}} — Ascolta online | {BRAND}', f'Radio: {{city}} | {BRAND}'),
        "city_desc": 'Ascolta {top} e altre radio in diretta — {city}, {country}. Gratis nel browser, senza installare nulla.',
        "city_h2": 'Radio in diretta: {city}', "city_p": 'Radio in diretta — {city}, {country}: le più ascoltate per prime. Scegli una stazione per ascoltarla.', "radio_by_city": 'Per città',
        "freq_title": (f'Frequenze radio: {{city}}, {{country}} — Ascolta in diretta | {BRAND}', f'Frequenze radio: {{city}} | {BRAND}'),
        "freq_desc": 'Frequenze radio — {city}, {country}: {top} e altre, ognuna con la sua fonte. Ascolta in diretta, gratis nel browser.',
        "freq_h2": 'Frequenze radio: {city}', "freq_p": 'Radio — {city}, {country}, per frequenza ({n} stazioni). Scegli una stazione per ascoltarla.',
        "freq_note": 'Ogni frequenza viene dal sito della stazione stessa o da un elenco ufficiale, con il link accanto.', "freq_crumb": 'Frequenze',
        "more_from_of": "Altre radio {of}",
        "home": "Home",
        "ad_label": "Annunci",
    },
    # Dutch as the app speaks it (public/js/lang/nl.js: "je", "zender"). Like German: "uit {country}", and whole
    # phrases for the countries with an article ("uit de Verenigde Staten", "uit het Verenigd Koninkrijk").
    "nl": {
        "locale": "nl_NL",
        "thousands": ".", "and": " en ",
        "tagline_lower": True,
        "place_in_parens": True,
        "of_phrase": {
            "US": "uit de Verenigde Staten", "GB": "uit het Verenigd Koninkrijk",
            "AE": "uit de Verenigde Arabische Emiraten", "PH": "uit de Filipijnen", "DO": "uit de Dominicaanse Republiek",
            "CF": "uit de Centraal-Afrikaanse Republiek", "CD": "uit de Democratische Republiek Congo",
            "CG": "uit de Republiek Congo", "BS": "van de Bahama’s", "MV": "van de Maldiven", "SC": "van de Seychellen",
            "KM": "van de Comoren", "SB": "van de Salomonseilanden", "FO": "van de Faeröer", "KY": "van de Kaaimaneilanden",
            "CK": "van de Cookeilanden", "MH": "van de Marshalleilanden", "FK": "van de Falklandeilanden",
            "VG": "van de Britse Maagdeneilanden", "VI": "van de Amerikaanse Maagdeneilanden",
            "MP": "van de Noordelijke Marianen", "TC": "van de Turks- en Caicoseilanden", "CC": "van de Cocoseilanden",
            "PN": "van de Pitcairneilanden", "UM": "van de Kleine afgelegen eilanden van de Verenigde Staten",
            "TF": "uit de Franse Gebieden in de zuidelijke Indische Oceaan", "IO": "uit het Brits Indische Oceaanterritorium",
            "VC": "uit Saint Vincent en de Grenadines"},
        "home_title": f"{SITE_NAME} — Gratis live radio uit de hele wereld",
        "home_desc": ("Live radio uit {n} landen in een speelse pixelspeler. Kies een zender en luister, met programmagids "
                      "en het nummer dat nu speelt. Niets te installeren."),
        "home_h2": "Live radio uit de hele wereld",
        "home_p": ("Dalga Playful Radio speelt radiozenders uit {n} landen, rechtstreeks via de stream van elke zender: "
                   "gratis, zonder account en zonder iets te installeren. Een klein pixelwereldje boven de speler beweegt "
                   "mee met de muziek en verandert met de plek van de zender. Druk op afspelen of begin met een land."),
        "popular_countries": "Populaire landen",
        "all_countries": "Alle {n} landen",
        "handpicked": "Met de hand gekozen zenders",
        "index_title": f"Radio per land — Live zenders uit {{n}} landen | {BRAND}",
        "index_desc": ("Live radio uit {n} landen, van Brazilië tot Japan. Kies een land om de best beluisterde zenders te "
                       "zien en luister gratis in je browser."),
        "index_h2": "Radio per land",
        "index_p": ("Live radio uit {n} landen. Elke landenpagina begint met de best beluisterde zenders; de speler "
                    "hierboven speelt ze allemaal."),
        "radio_by_country": "Radio per land",
        "country_title": (f"Radio {{country}} live — Zenders online luisteren | {BRAND}", f"Radio {{country}} live | {BRAND}",
                          f"Radio {{country}} | {BRAND}", "Radio {country}"),
        "country_desc": "Luister naar {top} en andere zenders uit {country} live, gratis in je browser.",
        "country_desc_of": "Luister naar {top} en andere zenders {of} live, gratis in je browser.",
        "country_desc2": " De best beluisterde eerst, per genre en stad.",
        "country_h2": "Radiozenders uit {country}",
        "country_h2_of": "Radiozenders {of}",
        "country_p": "De best beluisterde zenders uit {country} op dit moment: {top}.",
        "country_p_of": "De best beluisterde zenders {of} op dit moment: {top}.",
        "country_genres": " Populair hier: {genres}.",
        "country_p2": ("Kies hierboven een zender uit de lijst om live te luisteren. Radio Browser, de open zendergids die "
                       "Dalga gebruikt, telt {count} zenders voor dit land; de speler toont de zenders die een browser "
                       "kan afspelen."),
        "country_list": "Zenders uit {country}",
        "country_list_of": "Zenders {of}",
        "more_countries": "Meer landen",
        "station_title": (f"{{name}}{{live}} — Online luisteren, {{country}} | {BRAND}",
                          f"{{name}}{{live}} — {{country}} | {BRAND}",
                          f"{{name}}{{live}} — Online radio | {BRAND}", f"{{name}}{{live}} | {BRAND}", "{name}{live}"),
        "live": " live",
        "station_desc": "Luister naar {name}{live} ({place}){what}. Gratis in je browser, niets te installeren{extra}.",
        "station_desc_short": "Luister naar {name}{live} ({place}){what}. Gratis, niets te installeren{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", met programmagids",
        "station_extra_song": " en het nummer dat nu speelt",
        "station_extra_song_alone": ", met het nummer dat nu speelt",
        "station_h2": "Over {name}",
        "station_p_tags": "{name} is een radiozender ({place}). Tags van luisteraars: {tags}.",
        "station_p_plain": "{name} is een radiozender ({place}).",
        "station_p_handpicked": "{name} is een radiozender ({place}) met {genres}: {tagline}.",
        "station_p_play": ("Druk hierboven op afspelen om live te luisteren. Dalga Playful Radio speelt de stream van de "
                           "zender zelf, gratis en zonder iets te installeren{extra}."),
        "station_play_guide": "; de programmagids toont wat er nu speelt en wat daarna komt",
        "f_country": "Land", "f_city": "Stad", "f_genres": "Genres", "f_language": "Taal",
        "f_stream": "Formaat", "f_site": "Website", "official_site": "Officiële website",
        "more_from": "Meer zenders uit {country}",
        "f_rank": "Populariteit in {country}", "f_votes": "Stemmen van luisteraars", "f_checked": "Stream gecontroleerd op", "similar": "Vergelijkbare zenders",
        "own_h3": 'Is dit jouw zender?', "own_p": 'Zet deze badge op je website: hij brengt luisteraars naar deze pagina.',
        "radio_by_genre": 'Radio per genre', "genres_title": (f'Radio per genre — Zenders live per stijl | {BRAND}', f'Radio per genre | {BRAND}'),
        "genres_desc": 'Live radio per genre, van jazz en rock tot nieuws en klassiek, van over de hele wereld. Gratis in je browser.',
        "genres_p": 'Kies een genre om de best beluisterde zenders van over de hele wereld te zien.',
        "genre_title": (f'{{Genre}}: live radio van over de hele wereld | {BRAND}', f'{{Genre}}: live radio | {BRAND}'),
        "genre_desc": 'Luister naar {top} en meer live radio, genre {genre}, van over de hele wereld. Gratis in je browser, niets te installeren.',
        "genre_h2": '{Genre}: live radio', "genre_p": 'Live radio, genre {genre}, van over de hele wereld, de best beluisterde eerst. Kies een zender om te luisteren.',
        "cg_title": (f'{{Genre}} in {{country}}: live radio | {BRAND}', f'{{Genre}} in {{country}} | {BRAND}'),
        "cg_desc": 'Luister naar {top} en meer live radio, genre {genre}, in {country}. Gratis in je browser, niets te installeren.',
        "cg_h2": '{Genre} in {country}: live radio', "cg_p": 'Live radio, genre {genre}, in {country}, de best beluisterde eerst. Kies een zender om te luisteren.',
        "city_title": (f'Radio {{city}} live — Zenders online luisteren | {BRAND}', f'Radio {{city}} live | {BRAND}'),
        "city_desc": 'Luister naar {top} en meer zenders uit {city} live. Gratis in je browser, niets te installeren.',
        "city_h2": 'Radiozenders uit {city}', "city_p": 'Live radio uit {city}, de best beluisterde eerst. Kies een zender om te luisteren.', "radio_by_city": 'Per stad',
        "freq_title": (f'Radiofrequenties in {{city}} — Zenders live luisteren | {BRAND}', f'Radiofrequenties in {{city}} | {BRAND}'),
        "freq_desc": 'Radiofrequenties in {city}: {top} en meer, elk met de bron erbij. Luister live, gratis in je browser.',
        "freq_h2": 'Radiofrequenties in {city}', "freq_p": 'Radiozenders in {city}, op frequentie ({n} zenders). Kies een zender om te luisteren.',
        "freq_note": 'Elke frequentie komt van de site van de zender zelf of uit een officiële lijst, ernaast gelinkt.', "freq_crumb": 'Frequenties',
        "more_from_of": "Meer zenders {of}",
        "home": "Home",
        "ad_label": "Advertenties",
    },
    # Japanese as the app speaks it (public/js/lang/ja.js: です/ます, 放送局). Titles and descriptions are measured
    # with Japanese characters counting twice (wide, width()); country addresses in English like Arabic
    # (/ja/radio/japan/); "の" needs no article, so every country takes the same lines. {live} stays unused: the
    # wording says ライブで itself.
    "ja": {
        "locale": "ja_JP",
        "wide": True, "en_slugs": True,
        "thousands": ",", "and": "、", "comma": "、",
        "place": "{country}・{city}",
        "place_in_parens": True,
        "home_title": f"{SITE_NAME} — 世界のラジオを無料でライブ再生",
        "home_desc": ("{n}か国のラジオを、ピクセルアートのプレーヤーでライブ再生。放送局を選ぶだけで、番組表と再生中の"
                      "曲名も表示します。インストール不要、無料です。"),
        "home_h2": "世界中のラジオをライブで",
        "home_p": ("Dalga Playful Radioは、{n}か国のラジオ局を各局のストリームから直接再生します。無料で、登録も"
                   "インストールも不要です。プレーヤーの上の小さなピクセルの世界は、音楽に合わせて動き、放送局の場所に"
                   "よって変わります。再生ボタンを押すか、国を選んで始めましょう。"),
        "popular_countries": "人気の国",
        "all_countries": "すべての国（{n}）",
        "handpicked": "おすすめの放送局",
        "index_title": f"国別ラジオ — {{n}}か国のライブ放送 | {BRAND}",
        "index_desc": "{n}か国のラジオをライブで。国を選ぶと人気の放送局が表示され、ブラウザで無料で聴けます。",
        "index_h2": "国別ラジオ",
        "index_p": "{n}か国のラジオをライブで。各国のページは人気の放送局から始まり、上のプレーヤーですべて再生できます。",
        "radio_by_country": "国別ラジオ",
        "country_title": (f"{{country}}のラジオをライブで聴く — ネットラジオ | {BRAND}",
                          f"{{country}}のラジオをライブで聴く | {BRAND}", f"{{country}}のラジオ | {BRAND}"),
        "country_desc": "{top}など、{country}のラジオをブラウザで無料で聴けます。",
        "country_desc2": "人気の高い順に、ジャンルと都市も表示。",
        "country_h2": "{country}のラジオ",
        "country_p": "{country}でいま人気の放送局：{top}。",
        "country_genres": "人気のジャンル：{genres}。",
        "country_p2": ("上のリストから放送局を選ぶと、ライブで聴けます。DalgaはオープンなラジオディレクトリRadio Browserを"
                       "使っていて、この国の放送局は{count}局あります。プレーヤーには、ブラウザで再生できる局が"
                       "表示されます。"),
        "country_list": "{country}の放送局",
        "more_countries": "ほかの国",
        "station_title": (f"{{name}}をライブで聴く — {{country}}のラジオ | {BRAND}",
                          f"{{name}}をライブで聴く | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "{name}（{place}）をライブで聴けます{what}。ブラウザで無料、インストール不要{extra}。",
        "station_desc_short": "{name}（{place}）をライブで聴けます{what}。無料・インストール不要{extra}。",
        "station_what": "。{what}",
        "station_extra_guide": "、番組表つき",
        "station_extra_song": "、再生中の曲名も表示",
        "station_extra_song_alone": "、再生中の曲名も表示",
        "station_h2": "{name}について",
        "station_p_tags": "{name}は{place}のラジオ局です。リスナーのタグ：{tags}。",
        "station_p_plain": "{name}は{place}のラジオ局です。",
        "station_p_handpicked": "{name}は{place}のラジオ局（{genres}）です。{tagline}。",
        "station_p_play": ("上の再生ボタンを押すと、ライブで聴けます。Dalga Playful Radioは放送局自身のストリームを、無料・"
                           "インストール不要で再生します{extra}。"),
        "station_play_guide": "。番組表で、いまの番組と次の番組がわかります",
        "f_country": "国", "f_city": "都市", "f_genres": "ジャンル", "f_language": "言語",
        "f_stream": "形式", "f_site": "ウェブサイト", "official_site": "公式サイト",
        "more_from": "{country}のほかの放送局",
        "f_rank": "{country}での人気順位", "f_votes": "リスナーの投票", "f_checked": "配信の確認日", "similar": "似ている放送局",
        "own_h3": 'あなたの放送局ですか？', "own_p": 'このバッジをサイトに貼ると、リスナーをこのページへ案内できます。',
        "radio_by_genre": 'ジャンル別ラジオ', "genres_title": (f'ジャンル別ラジオ — ライブで聴ける放送局 | {BRAND}', f'ジャンル別ラジオ | {BRAND}'),
        "genres_desc": 'ジャズやロックからニュース、クラシックまで、世界中のライブラジオをジャンル別に。ブラウザで無料で聴けます。',
        "genres_p": 'ジャンルを選ぶと、世界中で人気の放送局が表示されます。',
        "genre_title": (f'{{genre}}のラジオをライブで聴く — 世界の放送局 | {BRAND}', f'{{genre}}のラジオをライブで聴く | {BRAND}'),
        "genre_desc": '{top}など、世界中の{genre}のラジオをライブで。ブラウザで無料、インストール不要。',
        "genre_h2": '{genre}のラジオ', "genre_p": '世界中の{genre}のライブラジオ。人気の高い順に並んでいます。放送局を選んで聴いてください。',
        "cg_title": (f'{{country}}の{{genre}}ラジオをライブで聴く | {BRAND}', f'{{country}}の{{genre}}ラジオ | {BRAND}'),
        "cg_desc": '{top}など、{country}の{genre}のラジオをライブで。ブラウザで無料、インストール不要。',
        "cg_h2": '{country}の{genre}ラジオ', "cg_p": '{country}の{genre}のライブラジオ。人気の高い順に並んでいます。放送局を選んで聴いてください。',
        "city_title": (f'{{city}}のラジオをライブで聴く | {BRAND}', f'{{city}}のラジオ | {BRAND}'),
        "city_desc": '{top}など、{city}のラジオをライブで。ブラウザで無料、インストール不要。',
        "city_h2": '{city}のラジオ', "city_p": '{city}のライブラジオ。人気の高い順に並んでいます。放送局を選んで聴いてください。', "radio_by_city": '都市別',
        "freq_title": (f'{{city}}のラジオ周波数 — ライブで聴く | {BRAND}', f'{{city}}のラジオ周波数 | {BRAND}'),
        "freq_desc": '{city}のラジオ周波数：{top}など。どれも出典つき。ブラウザで無料、ライブで聴けます。',
        "freq_h2": '{city}のラジオ周波数', "freq_p": '{city}のラジオを周波数順に（{n}局）。放送局を選んで聴いてください。',
        "freq_note": 'どの周波数も、放送局自身のサイトか公式の一覧から。出典は横のリンクです。', "freq_crumb": '周波数',
        "home": "ホーム",
        "ad_label": "広告",
    },
    # Korean as the app speaks it (public/js/lang/ko.js: 해요체, 방송국). Measured like Japanese (wide), English country
    # addresses. No particle follows {name}, {country} or {place} where its form would depend on the last sound
    # (을/를, 이/가, 은/는): only 의 and 에서, which never change.
    "ko": {
        "locale": "ko_KR",
        "wide": True, "en_slugs": True,
        "thousands": ",", "and": ", ",
        "place_in_parens": True,
        "home_title": f"{SITE_NAME} — 전 세계 라디오 무료 실시간 듣기",
        "home_desc": ("{n}개국 라디오를 픽셀 아트 플레이어로 실시간 재생해요. 방송국을 고르면 편성표와 지금 나오는 곡도 "
                      "보여 줘요. 설치 없이 무료예요."),
        "home_h2": "전 세계 라디오를 실시간으로",
        "home_p": ("Dalga Playful Radio는 {n}개국 라디오 방송국을 각 방송국의 스트림에서 바로 재생해요. 무료이고, 가입이나 "
                   "설치가 필요 없어요. 플레이어 위의 작은 픽셀 세상은 음악에 맞춰 움직이고, 방송국이 있는 곳에 따라 "
                   "바뀌어요. 재생 버튼을 누르거나 나라를 골라 시작하세요."),
        "popular_countries": "인기 나라",
        "all_countries": "모든 나라 ({n})",
        "handpicked": "직접 고른 방송국",
        "index_title": f"나라별 라디오 — {{n}}개국 실시간 방송 | {BRAND}",
        "index_desc": "{n}개국 라디오를 실시간으로. 나라를 고르면 가장 많이 듣는 방송국이 나오고, 브라우저에서 무료로 들을 수 있어요.",
        "index_h2": "나라별 라디오",
        "index_p": "{n}개국 라디오를 실시간으로. 각 나라 페이지는 가장 많이 듣는 방송국부터 시작하고, 위의 플레이어로 모두 들을 수 있어요.",
        "radio_by_country": "나라별 라디오",
        "country_title": (f"{{country}} 라디오 실시간 듣기 — 인터넷 라디오 | {BRAND}", f"{{country}} 라디오 실시간 듣기 | {BRAND}",
                          f"{{country}} 라디오 | {BRAND}", "{country} 라디오"),
        "country_desc": "{top} 등 {country} 라디오를 브라우저에서 무료로 들어 보세요.",
        "country_desc2": " 많이 듣는 순서로, 장르와 도시도 함께 보여 줘요.",
        "country_h2": "{country} 라디오",
        "country_p": "지금 {country}에서 인기 있는 방송국: {top}.",
        "country_genres": " 인기 장르: {genres}.",
        "country_p2": ("위 목록에서 방송국을 고르면 실시간으로 들을 수 있어요. Dalga가 쓰는 공개 라디오 목록 Radio Browser에는 "
                       "이 나라 방송국이 {count}개 있고, 플레이어에는 브라우저에서 재생할 수 있는 방송국이 나와요."),
        "country_list": "{country} 방송국 목록",
        "more_countries": "다른 나라",
        "station_title": (f"{{name}} 실시간 듣기 — {{country}} 라디오 | {BRAND}", f"{{name}} 실시간 듣기 | {BRAND}",
                          f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "{name} ({place}) 실시간 듣기{what}. 브라우저에서 무료, 설치 필요 없음{extra}.",
        "station_desc_short": "{name} ({place}) 실시간 듣기{what}. 무료, 설치 필요 없음{extra}.",
        "station_what": ". {what}",
        "station_extra_guide": " · 편성표 제공",
        "station_extra_song": " · 지금 나오는 곡 표시",
        "station_extra_song_alone": " · 지금 나오는 곡 표시",
        "station_h2": "{name} 소개",
        "station_p_tags": "{name}: {place}의 라디오 방송국이에요. 청취자 태그: {tags}.",
        "station_p_plain": "{name}: {place}의 라디오 방송국이에요.",
        "station_p_handpicked": "{name}: {place}의 라디오 방송국({genres})이에요. {tagline}.",
        "station_p_play": ("위의 재생 버튼을 누르면 실시간으로 들을 수 있어요. Dalga Playful Radio는 방송국 자체 스트림을 "
                           "무료로, 설치 없이 재생해요{extra}."),
        "station_play_guide": ". 편성표에서 지금 방송과 다음 방송을 볼 수 있어요",
        "f_country": "나라", "f_city": "도시", "f_genres": "장르", "f_language": "언어",
        "f_stream": "형식", "f_site": "웹사이트", "official_site": "공식 웹사이트",
        "more_from": "{country}의 다른 방송국",
        "f_rank": "{country} 인기 순위", "f_votes": "청취자 투표", "f_checked": "스트림 확인일", "similar": "비슷한 방송국",
        "own_h3": '당신의 방송국인가요?', "own_p": '이 배지를 웹사이트에 넣으면 청취자를 이 페이지로 안내합니다.',
        "radio_by_genre": '장르별 라디오', "genres_title": (f'장르별 라디오 — 실시간 방송국 | {BRAND}', f'장르별 라디오 | {BRAND}'),
        "genres_desc": '재즈와 록부터 뉴스와 클래식까지, 전 세계 실시간 라디오를 장르별로. 브라우저에서 무료로 들어 보세요.',
        "genres_p": '장르를 고르면 전 세계에서 인기 있는 방송국을 볼 수 있습니다.',
        "genre_title": (f'{{genre}} 라디오 실시간 듣기 — 세계 방송국 | {BRAND}', f'{{genre}} 라디오 실시간 듣기 | {BRAND}'),
        "genre_desc": '{top} 등 전 세계 {genre} 라디오를 실시간으로. 브라우저에서 무료, 설치 필요 없음.',
        "genre_h2": '{genre} 라디오', "genre_p": '전 세계 {genre} 실시간 라디오, 인기순입니다. 방송국을 골라 들어 보세요.',
        "cg_title": (f'{{country}} {{genre}} 라디오 실시간 듣기 | {BRAND}', f'{{country}} {{genre}} 라디오 | {BRAND}'),
        "cg_desc": '{top} 등 {country}의 {genre} 라디오를 실시간으로. 브라우저에서 무료, 설치 필요 없음.',
        "cg_h2": '{country} {genre} 라디오', "cg_p": '{country}의 {genre} 실시간 라디오, 인기순입니다. 방송국을 골라 들어 보세요.',
        "city_title": (f'{{city}} 라디오 실시간 듣기 | {BRAND}', f'{{city}} 라디오 | {BRAND}'),
        "city_desc": '{top} 등 {city}의 라디오를 실시간으로. 브라우저에서 무료, 설치 필요 없음.',
        "city_h2": '{city} 라디오', "city_p": '{city}의 실시간 라디오, 인기순입니다. 방송국을 골라 들어 보세요.', "radio_by_city": '도시별',
        "freq_title": (f'{{city}} 라디오 주파수 — 실시간 듣기 | {BRAND}', f'{{city}} 라디오 주파수 | {BRAND}'),
        "freq_desc": '{city} 라디오 주파수: {top} 등, 모두 출처와 함께. 브라우저에서 무료로 실시간 청취.',
        "freq_h2": '{city} 라디오 주파수', "freq_p": '{city}의 라디오, 주파수순 ({n}개 방송국). 방송국을 골라 들어 보세요.',
        "freq_note": '모든 주파수는 방송국 자체 사이트나 공식 목록에서 가져왔고, 옆에 링크가 있습니다.', "freq_crumb": '주파수',
        "home": "홈",
        "ad_label": "광고",
    },
    # Simplified Chinese, as the app (public/js/lang/zh.js: 电台). Measured like Japanese (wide), English country
    # addresses, places read 中国·Beijing. "国家和地区" for the count, as the list has territories too. Taiwan, Hong Kong
    # and Macau get their station pages in it as well: the app has no Traditional Chinese.
    "zh": {
        "locale": "zh_CN",
        "wide": True, "en_slugs": True,
        "thousands": ",", "and": "、", "comma": "、",
        "place": "{country}·{city}",
        "place_in_parens": True,
        "home_title": f"{SITE_NAME} — 免费收听全球直播电台",
        "home_desc": ("收听{n}个国家和地区的直播电台，像素风播放器，选一个电台就能听，还能看到节目表和正在播放的歌曲。"
                      "免费，无需安装。"),
        "home_h2": "全球直播电台",
        "home_p": ("Dalga Playful Radio直接播放{n}个国家和地区电台的直播流：免费，无需注册，也无需安装。播放器上方的小小"
                   "像素世界会随音乐律动，并随电台所在地变化。点击播放，或从一个国家开始。"),
        "popular_countries": "热门国家和地区",
        "all_countries": "全部国家和地区（{n}）",
        "handpicked": "精选电台",
        "index_title": f"按国家和地区收听电台 — {{n}}个国家和地区的直播 | {BRAND}",
        "index_desc": "{n}个国家和地区的直播电台，从巴西到日本。选一个国家，查看最多人收听的电台，在浏览器中免费收听。",
        "index_h2": "按国家和地区",
        "index_p": "{n}个国家和地区的直播电台。每个国家页面从最多人收听的电台开始，上方的播放器可以播放全部电台。",
        "radio_by_country": "按国家和地区",
        "country_title": (f"{{country}}电台在线收听 — 网络直播电台 | {BRAND}", f"{{country}}电台在线收听 | {BRAND}",
                          f"{{country}}电台 | {BRAND}", "{country}电台"),
        "country_desc": "在浏览器中免费收听{top}等{country}直播电台。",
        "country_desc2": "按收听人数排序，并显示类型和城市。",
        "country_h2": "{country}电台",
        "country_p": "{country}目前最多人收听的电台：{top}。",
        "country_genres": "热门类型：{genres}。",
        "country_p2": ("从上方列表中选一个电台即可直播收听。Dalga使用开放电台目录Radio Browser，其中收录了这个国家或地区的"
                       "{count}个电台；播放器会显示浏览器能播放的电台。"),
        "country_list": "{country}的电台列表",
        "more_countries": "其他国家和地区",
        "station_title": (f"{{name}}在线收听 — {{country}}电台 | {BRAND}", f"{{name}}在线收听 | {BRAND}",
                          f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "在线收听{name}（{place}）直播{what}。在浏览器中免费收听，无需安装{extra}。",
        "station_desc_short": "在线收听{name}（{place}）直播{what}。免费，无需安装{extra}。",
        "station_what": "：{what}",
        "station_extra_guide": "，附节目表",
        "station_extra_song": "和正在播放的歌曲",
        "station_extra_song_alone": "，显示正在播放的歌曲",
        "station_h2": "关于{name}",
        "station_p_tags": "{name}是一家来自{place}的电台。听众标签：{tags}。",
        "station_p_plain": "{name}是一家来自{place}的电台。",
        "station_p_handpicked": "{name}是一家来自{place}的{genres}电台：{tagline}。",
        "station_p_play": ("点击上方的播放按钮即可直播收听。Dalga Playful Radio直接播放电台自己的直播流，免费且无需安装"
                           "{extra}。"),
        "station_play_guide": "；节目表会显示正在播出和接下来的节目",
        "f_country": "国家/地区", "f_city": "城市", "f_genres": "类型", "f_language": "语言",
        "f_stream": "格式", "f_site": "网站", "official_site": "官方网站",
        "more_from": "更多{country}电台",
        "f_rank": "{country}人气排名", "f_votes": "听众投票", "f_checked": "直播流检查日期", "similar": "相似电台",
        "own_h3": '这是你的电台吗？', "own_p": '把这个徽章放到你的网站上，它会把听众带到这个页面。',
        "radio_by_genre": '按类型收听', "genres_title": (f'按类型收听电台 — 在线直播电台 | {BRAND}', f'按类型收听电台 | {BRAND}'),
        "genres_desc": '按类型收听世界各地的直播电台，从爵士、摇滚到新闻和古典音乐，在浏览器中免费收听。',
        "genres_p": '选择一种类型，查看世界各地最受欢迎的电台。',
        "genre_title": (f'{{genre}}电台在线收听 — 世界各地的直播电台 | {BRAND}', f'{{genre}}电台在线收听 | {BRAND}'),
        "genre_desc": '在线收听{top}等世界各地的{genre}电台。在浏览器中免费收听，无需安装。',
        "genre_h2": '{genre}电台', "genre_p": '世界各地的{genre}直播电台，按收听人数排列。选择一个电台即可收听。',
        "cg_title": (f'{{country}}{{genre}}电台在线收听 | {BRAND}', f'{{country}}{{genre}}电台 | {BRAND}'),
        "cg_desc": '在线收听{top}等{country}的{genre}电台。在浏览器中免费收听，无需安装。',
        "cg_h2": '{country}{genre}电台', "cg_p": '{country}的{genre}直播电台，按收听人数排列。选择一个电台即可收听。',
        "city_title": (f'{{city}}电台在线收听 | {BRAND}', f'{{city}}电台 | {BRAND}'),
        "city_desc": '在线收听{top}等{city}的电台。在浏览器中免费收听，无需安装。',
        "city_h2": '{city}电台', "city_p": '{city}的直播电台，按收听人数排列。选择一个电台即可收听。', "radio_by_city": '按城市',
        "freq_title": (f'{{city}}电台频率 — 在线收听 | {BRAND}', f'{{city}}电台频率 | {BRAND}'),
        "freq_desc": '{city}电台频率：{top}等，每个都附来源。在浏览器中免费在线收听。',
        "freq_h2": '{city}电台频率', "freq_p": '{city}的电台，按频率排列（{n}个电台）。选择一个电台即可收听。',
        "freq_note": '每个频率都来自电台自己的网站或官方列表，来源链接在旁边。', "freq_crumb": '频率',
        "home": "首页",
        "ad_label": "广告",
    },
    # Russian as the app speaks it (public/js/lang/ru.js: "ты", "станция"). "из" takes the genitive, so of_phrase has
    # the whole "из Германии", "с Кубы", "с Фарерских островов" (drafted by rule, checked by hand); the plain lines do
    # without for the rest. No count needs agreeing ("станций: {count}"). Titles start with the country, in its plain form.
    "ru": {
        "locale": "ru_RU",
        "thousands": "\u00a0", "and": " и ",
        "tagline_lower": True,
        "place_in_parens": True,
        "of_phrase": {
            "AD": "из Андорры", "AE": "из ОАЭ", "AF": "из Афганистана", "AG": "из Антигуа и Барбуды",
            "AI": "из Ангильи", "AL": "из Албании", "AM": "из Армении", "AO": "из Анголы", "AQ": "из Антарктиды",
            "AR": "из Аргентины", "AS": "с Американского Самоа", "AT": "из Австрии", "AU": "из Австралии",
            "AW": "из Арубы", "AX": "с Аландских островов", "AZ": "из Азербайджана", "BA": "из Боснии и Герцеговины",
            "BB": "из Барбадоса", "BD": "из Бангладеша", "BE": "из Бельгии", "BF": "из Буркина-Фасо",
            "BG": "из Болгарии", "BH": "из Бахрейна", "BI": "из Бурунди", "BJ": "из Бенина", "BL": "с Сен-Бартелеми",
            "BM": "с Бермудских островов", "BN": "из Брунея", "BO": "из Боливии", "BQ": "из Карибских Нидерландов",
            "BR": "из Бразилии", "BS": "с Багамских островов", "BT": "из Бутана", "BW": "из Ботсваны",
            "BY": "из Беларуси", "BZ": "из Белиза", "CA": "из Канады", "CC": "с Кокосовых островов",
            "CD": "из Демократической Республики Конго", "CF": "из Центрально-Африканской Республики",
            "CG": "из Республики Конго", "CH": "из Швейцарии", "CI": "из Кот-д’Ивуара", "CK": "с островов Кука",
            "CL": "из Чили", "CM": "из Камеруна", "CN": "из Китая", "CO": "из Колумбии", "CR": "из Коста-Рики",
            "CU": "с Кубы", "CV": "из Кабо-Верде", "CW": "из Кюрасао", "CX": "с острова Рождества", "CY": "с Кипра",
            "CZ": "из Чехии", "DE": "из Германии", "DJ": "из Джибути", "DK": "из Дании", "DM": "из Доминики",
            "DO": "из Доминиканской Республики", "DZ": "из Алжира", "EC": "из Эквадора", "EE": "из Эстонии",
            "EG": "из Египета", "EH": "из Западной Сахары", "ER": "из Эритреи", "ES": "из Испании",
            "ET": "из Эфиопии", "FI": "из Финляндии", "FJ": "с Фиджи", "FK": "с Фолклендских островов",
            "FM": "из Микронезии", "FO": "с Фарерских островов", "FR": "из Франции", "GA": "из Габона",
            "GB": "из Великобритании", "GD": "из Гренады", "GE": "из Грузии", "GF": "из Французской Гвианы",
            "GG": "из Гернси", "GH": "из Ганы", "GI": "из Гибралтара", "GL": "из Гренландии", "GM": "из Гамбии",
            "GN": "из Гвинеи", "GP": "из Гваделупы", "GQ": "из Экваториальной Гвинеи", "GR": "из Греции",
            "GT": "из Гватемалы", "GU": "из Гуама", "GW": "из Гвинеи-Бисау", "GY": "из Гайаны", "HK": "из Гонконга",
            "HN": "из Гондураса", "HR": "из Хорватии", "HT": "из Гаити", "HU": "из Венгрии", "ID": "из Индонезии",
            "IE": "из Ирландии", "IL": "из Израиля", "IM": "с острова Мэн", "IN": "из Индии", "IQ": "из Ирака",
            "IR": "из Ирана", "IS": "из Исландии", "IT": "из Италии", "JE": "из Джерси", "JM": "с Ямайки",
            "JO": "из Иордании", "JP": "из Японии", "KE": "из Кении", "KG": "из Киргизии", "KH": "из Камбоджи",
            "KI": "из Кирибати", "KM": "из Комор", "KN": "из Сент-Китса и Невиса", "KP": "из Северной Кореи",
            "KR": "из Южной Кореи", "KW": "из Кувейта", "KY": "с Каймановых островов", "KZ": "из Казахстана",
            "LA": "из Лаоса", "LB": "из Ливана", "LC": "из Сент-Люсии", "LI": "из Лихтенштейна",
            "LK": "из Шри-Ланки", "LR": "из Либерии", "LS": "из Лесото", "LT": "из Литвы", "LU": "из Люксембурга",
            "LV": "из Латвии", "LY": "из Ливии", "MA": "из Марокко", "MC": "из Монако", "MD": "из Молдовы",
            "ME": "из Черногории", "MF": "с Сен-Мартена", "MG": "с Мадагаскара", "MH": "с Маршалловых островов",
            "MK": "из Северной Македонии", "ML": "из Мали", "MM": "из Мьянмы", "MN": "из Монголии", "MO": "из Макао",
            "MP": "с Северных Марианских островов", "MQ": "из Мартиники", "MR": "из Мавритании",
            "MS": "из Монтсеррата", "MT": "с Мальты", "MU": "с Маврикия", "MV": "с Мальдив", "MW": "из Малави",
            "MX": "из Мексики", "MY": "из Малайзии", "MZ": "из Мозамбика", "NA": "из Намибии",
            "NC": "из Новой Каледонии", "NE": "из Нигера", "NF": "с острова Норфолк", "NG": "из Нигерии",
            "NI": "из Никарагуа", "NL": "из Нидерландов", "NO": "из Норвегии", "NP": "из Непала", "NR": "из Науру",
            "NU": "из Ниуэ", "NZ": "из Новой Зеландии", "OM": "из Омана", "PA": "из Панамы", "PE": "из Перу",
            "PF": "из Французской Полинезии", "PG": "из Папуа — Новой Гвинеи", "PH": "с Филиппин",
            "PK": "из Пакистана", "PL": "из Польши", "PM": "с островов Сен-Пьер и Микелон",
            "PN": "с островов Питкэрн", "PR": "из Пуэрто-Рико", "PS": "из Палестины", "PT": "из Португалии",
            "PW": "из Палау", "PY": "из Парагвая", "QA": "из Катара", "RE": "с Реюньона", "RO": "из Румынии",
            "RS": "из Сербии", "RU": "из России", "RW": "из Руанды", "SA": "из Саудовской Аравии",
            "SB": "с Соломоновых островов", "SC": "с Сейшельских островов", "SD": "из Судана", "SE": "из Швеции",
            "SG": "из Сингапура", "SH": "с острова Святой Елены", "SI": "из Словении", "SK": "из Словакии",
            "SL": "из Сьерра-Леоне", "SM": "из Сан-Марино", "SN": "из Сенегала", "SO": "из Сомали",
            "SR": "из Суринама", "SS": "из Южного Судана", "ST": "из Сан-Томе и Принсипи", "SV": "из Сальвадора",
            "SX": "из Синт-Мартена", "SY": "из Сирии", "SZ": "из Эсватини", "TC": "с островов Тёркс и Кайкос",
            "TD": "из Чада", "TF": "из Французских Южных территорий", "TG": "из Того", "TH": "из Таиланда",
            "TJ": "из Таджикистана", "TK": "из Токелау", "TL": "из Восточного Тимора", "TM": "из Туркменистана",
            "TN": "из Туниса", "TO": "из Тонги", "TR": "из Турции", "TT": "из Тринидада и Тобаго", "TV": "из Тувалу",
            "TW": "с Тайваня", "TZ": "из Танзании", "UA": "из Украины", "UG": "из Уганды",
            "UM": "с Внешних малых островов США", "US": "из США", "UY": "из Уругвая", "UZ": "из Узбекистана",
            "VA": "из Ватикана", "VC": "из Сент-Винсента и Гренадин", "VE": "из Венесуэлы",
            "VG": "с Британских Виргинских островов", "VI": "с Виргинских островов США", "VN": "из Вьетнама",
            "VU": "из Вануату", "WF": "из Уоллиса и Футуны", "WS": "из Самоа", "XK": "из Косово", "YE": "из Йемена",
            "YT": "из Майотты", "ZA": "из ЮАР", "ZM": "из Замбии", "ZW": "из Зимбабве"},
        "home_title": f"{SITE_NAME} — Бесплатное радио онлайн со всего мира",
        "home_desc": ("Радио онлайн из {n} стран в игривом пиксельном плеере. Выбери станцию и слушай, с программой "
                      "передач и текущей песней. Ничего не нужно устанавливать."),
        "home_h2": "Радио онлайн со всего мира",
        "home_p": ("Dalga Playful Radio играет радиостанции из {n} стран прямо из потока каждой станции: бесплатно, без "
                   "регистрации и без установки. Маленький пиксельный мир над плеером двигается в такт музыке и меняется "
                   "в зависимости от того, откуда станция. Нажми «Слушать» или начни со страны."),
        "popular_countries": "Популярные страны",
        "all_countries": "Все страны ({n})",
        "handpicked": "Станции, выбранные вручную",
        "index_title": f"Радио по странам — станции онлайн из {{n}} стран | {BRAND}",
        "index_desc": ("Радио онлайн из {n} стран, от Бразилии до Японии. Выбери страну, чтобы увидеть самые популярные "
                       "станции, и слушай бесплатно в браузере."),
        "index_h2": "Радио по странам",
        "index_p": ("Радио онлайн из {n} стран. Страница каждой страны начинается с самых популярных станций; плеер "
                    "наверху играет их все."),
        "radio_by_country": "Радио по странам",
        "country_title": (f"{{country}}: радио онлайн — слушать бесплатно | {BRAND}", f"{{country}}: радио онлайн | {BRAND}",
                          f"{{country}}: радио | {BRAND}", "{country}: радио"),
        "country_desc": "Слушай {top} и другие радиостанции онлайн ({country}), бесплатно в браузере.",
        "country_desc_of": "Слушай {top} и другие радиостанции {of} онлайн, бесплатно в браузере.",
        "country_desc2": " Самые популярные — первыми, по жанрам и городам.",
        "country_h2": "Радио онлайн: {country}",
        "country_h2_of": "Радиостанции {of}",
        "country_p": "Самые популярные станции сейчас: {top}.",
        "country_p_of": "Самые популярные станции {of} сейчас: {top}.",
        "country_genres": " Популярные жанры: {genres}.",
        "country_p2": ("Выбери станцию в списке выше, чтобы слушать её онлайн. Radio Browser, открытый каталог станций, "
                       "которым пользуется Dalga, насчитывает для этой страны станций: {count}; плеер показывает те, что "
                       "может играть браузер."),
        "country_list": "Станции этой страны",
        "country_list_of": "Станции {of}",
        "more_countries": "Другие страны",
        "station_title": (f"{{name}} — слушать онлайн, {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — радио онлайн | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "Слушай {name} онлайн ({place}){what}. Бесплатно в браузере, без установки{extra}.",
        "station_desc_short": "Слушай {name} онлайн ({place}){what}. Бесплатно, без установки{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", с программой передач",
        "station_extra_song": " и текущей песней",
        "station_extra_song_alone": ", с текущей песней",
        "station_h2": "О станции {name}",
        "station_p_tags": "{name} — радиостанция ({place}). Теги слушателей: {tags}.",
        "station_p_plain": "{name} — радиостанция ({place}).",
        "station_p_handpicked": "{name} — радиостанция ({place}): {tagline}. Жанры: {genres}.",
        "station_p_play": ("Нажми «Слушать» наверху, чтобы слушать онлайн. Dalga Playful Radio играет поток самой станции, "
                           "бесплатно и без установки{extra}."),
        "station_play_guide": "; программа передач показывает, что идёт сейчас и что будет дальше",
        "f_country": "Страна", "f_city": "Город", "f_genres": "Жанры", "f_language": "Язык",
        "f_stream": "Формат", "f_site": "Сайт", "official_site": "Официальный сайт",
        "more_from": "Другие станции этой страны",
        "f_rank": "Популярность в стране", "f_votes": "Голоса слушателей", "f_checked": "Поток проверен", "similar": "Похожие станции",
        "own_h3": 'Это ваша станция?', "own_p": 'Размести этот значок на своём сайте: он приведёт слушателей на эту страницу.',
        "radio_by_genre": 'Радио по жанрам', "genres_title": (f'Радио по жанрам — слушать онлайн | {BRAND}', f'Радио по жанрам | {BRAND}'),
        "genres_desc": 'Радио онлайн по жанрам — от джаза и рока до новостей и классики, со всего мира. Бесплатно в браузере.',
        "genres_p": 'Выбери жанр, чтобы увидеть самые популярные станции со всего мира.',
        "genre_title": (f'{{Genre}}: радио онлайн со всего мира | {BRAND}', f'{{Genre}}: радио онлайн | {BRAND}'),
        "genre_desc": 'Слушай {top} и другие станции онлайн, жанр «{genre}», со всего мира. Бесплатно в браузере, без установки.',
        "genre_h2": '{Genre}: радио онлайн', "genre_p": 'Радио онлайн в жанре «{genre}» со всего мира, самые популярные — первыми. Выбери станцию, чтобы слушать.',
        "cg_title": (f'{{Genre}}: радио онлайн — {{country}} | {BRAND}', f'{{Genre}} — {{country}} | {BRAND}'),
        "cg_desc": 'Слушай {top} и другие станции онлайн, жанр «{genre}» — {country}. Бесплатно в браузере, без установки.',
        "cg_h2": '{Genre}: радио онлайн — {country}', "cg_p": 'Радио онлайн в жанре «{genre}» — {country}, самые популярные — первыми. Выбери станцию, чтобы слушать.',
        "city_title": (f'{{city}}: радио онлайн — слушать бесплатно | {BRAND}', f'{{city}}: радио онлайн | {BRAND}'),
        "city_desc": 'Слушай {top} и другие станции онлайн — {city}, {country}. Бесплатно в браузере, без установки.',
        "city_h2": '{city}: радио онлайн', "city_p": 'Радио онлайн — {city}, {country}, самые популярные — первыми. Выбери станцию, чтобы слушать.', "radio_by_city": 'По городам',
        "freq_title": (f'{{city}}: частоты радиостанций — слушать онлайн | {BRAND}', f'{{city}}: частоты радиостанций | {BRAND}'),
        "freq_desc": 'Частоты радиостанций — {city}, {country}: {top} и другие, у каждой указан источник. Слушай онлайн, бесплатно в браузере.',
        "freq_h2": '{city}: частоты радиостанций', "freq_p": 'Радио — {city}, {country}, по частоте (станций: {n}). Выбери станцию, чтобы слушать.',
        "freq_note": 'Каждая частота — с сайта самой станции или из официального списка, ссылка рядом.', "freq_crumb": 'Частоты',
        "more_from_of": "Другие станции {of}",
        "home": "Главная",
        "ad_label": "Реклама",
    },
    # Ukrainian as the app speaks it (public/js/lang/uk.js: "ти", "станція"), the same way as Russian: "з України",
    # "зі Швеції", "з Фарерських островів".
    "uk": {
        "locale": "uk_UA",
        "thousands": "\u00a0", "and": " і ",
        "tagline_lower": True,
        "place_in_parens": True,
        "of_phrase": {
            "AD": "з Андорри", "AE": "з ОАЕ", "AF": "з Афганістану", "AG": "з Антигуа і Барбуди", "AI": "з Ангільї",
            "AL": "з Албанії", "AM": "з Вірменії", "AO": "з Анголи", "AQ": "з Антарктики", "AR": "з Аргентини",
            "AS": "з Американського Самоа", "AT": "з Австрії", "AU": "з Австралії", "AW": "з Аруби",
            "AX": "з Аландських островів", "AZ": "з Азербайджану", "BA": "з Боснії і Герцеговини",
            "BB": "з Барбадосу", "BD": "з Бангладешу", "BE": "з Бельгії", "BF": "з Буркіна-Фасо", "BG": "з Болгарії",
            "BH": "з Бахрейну", "BI": "з Бурунді", "BJ": "з Беніну", "BL": "із Сен-Бартелемі",
            "BM": "з Бермудських островів", "BN": "з Брунею", "BO": "з Болівії", "BQ": "з Карибських Нідерландів",
            "BR": "з Бразилії", "BS": "з Багамських островів", "BT": "з Бутану", "BW": "з Ботсвани",
            "BY": "з Білорусі", "BZ": "з Белізу", "CA": "з Канади", "CC": "з Кокосових островів",
            "CD": "з Демократичної Республіки Конго", "CF": "з Центральноафриканської Республіки",
            "CG": "з Республіки Конго", "CH": "зі Швейцарії", "CI": "з Кот-дʼІвуару", "CK": "з островів Кука",
            "CL": "з Чилі", "CM": "з Камеруну", "CN": "з Китаю", "CO": "з Колумбії", "CR": "з Коста-Рики",
            "CU": "з Куби", "CV": "з Кабо-Верде", "CW": "з Кюрасао", "CX": "з острова Різдва", "CY": "з Кіпру",
            "CZ": "з Чехії", "DE": "з Німеччини", "DJ": "з Джибуті", "DK": "з Данії", "DM": "з Домініки",
            "DO": "з Домініканської Республіки", "DZ": "з Алжиру", "EC": "з Еквадору", "EE": "з Естонії",
            "EG": "з Єгипету", "EH": "з Західної Сахари", "ER": "з Еритреї", "ES": "з Іспанії", "ET": "з Ефіопії",
            "FI": "з Фінляндії", "FJ": "з Фіджі", "FK": "з Фолклендських островів", "FM": "з Мікронезії",
            "FO": "з Фарерських островів", "FR": "з Франції", "GA": "з Габону", "GB": "з Великої Британії",
            "GD": "з Гренади", "GE": "з Грузії", "GF": "з Французької Гвіани", "GG": "з Гернсі", "GH": "з Гани",
            "GI": "з Гібралтару", "GL": "з Гренландії", "GM": "з Гамбії", "GN": "з Гвінеї", "GP": "з Гваделупи",
            "GQ": "з Екваторіальної Гвінеї", "GR": "з Греції", "GT": "з Гватемали", "GU": "з Гуаму",
            "GW": "з Гвінеї-Бісау", "GY": "з Гаяни", "HK": "з Гонконгу", "HN": "з Гондурасу", "HR": "з Хорватії",
            "HT": "з Гаїті", "HU": "з Угорщини", "ID": "з Індонезії", "IE": "з Ірландії", "IL": "з Ізраїлю",
            "IM": "з острова Мен", "IN": "з Індії", "IQ": "з Іраку", "IR": "з Ірану", "IS": "з Ісландії",
            "IT": "з Італії", "JE": "з Джерсі", "JM": "з Ямайки", "JO": "з Йорданії", "JP": "з Японії",
            "KE": "з Кенії", "KG": "з Киргизстану", "KH": "з Камбоджі", "KI": "з Кірибаті", "KM": "з Комор",
            "KN": "із Сент-Кітсу і Невісу", "KP": "з Північної Кореї", "KR": "з Південної Кореї", "KW": "з Кувейту",
            "KY": "з Кайманових островів", "KZ": "з Казахстану", "LA": "з Лаосу", "LB": "з Лівану",
            "LC": "із Сент-Люсії", "LI": "з Ліхтенштейну", "LK": "зі Шрі-Ланки", "LR": "з Ліберії", "LS": "з Лесото",
            "LT": "з Литви", "LU": "з Люксембургу", "LV": "з Латвії", "LY": "з Лівії", "MA": "з Марокко",
            "MC": "з Монако", "MD": "з Молдови", "ME": "з Чорногорії", "MF": "із Сен-Мартену", "MG": "з Мадагаскару",
            "MH": "з Маршаллових островів", "MK": "з Північної Македонії", "ML": "з Малі", "MM": "з Мʼянми",
            "MN": "з Монголії", "MO": "з Макао", "MP": "з Північних Маріанських островів", "MQ": "з Мартиніки",
            "MR": "з Мавританії", "MS": "з Монтсеррату", "MT": "з Мальти", "MU": "з Маврикію", "MV": "з Мальдів",
            "MW": "з Малаві", "MX": "з Мексики", "MY": "з Малайзії", "MZ": "з Мозамбіку", "NA": "з Намібії",
            "NC": "з Нової Каледонії", "NE": "з Нігеру", "NF": "з острова Норфолк", "NG": "з Нігерії",
            "NI": "з Нікарагуа", "NL": "з Нідерландів", "NO": "з Норвегії", "NP": "з Непалу", "NR": "з Науру",
            "NU": "з Ніуе", "NZ": "з Нової Зеландії", "OM": "з Оману", "PA": "з Панами", "PE": "з Перу",
            "PF": "з Французької Полінезії", "PG": "з Папуа — Нової Гвінеї", "PH": "з Філіппін", "PK": "з Пакистану",
            "PL": "з Польщі", "PM": "із Сен-Пʼєру і Мікелону", "PN": "з островів Піткерн", "PR": "з Пуерто-Рико",
            "PS": "з Палестини", "PT": "з Португалії", "PW": "з Палау", "PY": "з Парагваю", "QA": "з Катару",
            "RE": "з Реюньйону", "RO": "з Румунії", "RS": "з Сербії", "RU": "з Росії", "RW": "з Руанди",
            "SA": "з Саудівської Аравії", "SB": "із Соломонових островів", "SC": "із Сейшельських островів",
            "SD": "з Судану", "SE": "зі Швеції", "SG": "з Сінгапуру", "SH": "з острова Святої Єлени",
            "SI": "зі Словенії", "SK": "зі Словаччини", "SL": "зі Сьєрра-Леоне", "SM": "із Сан-Марино",
            "SN": "з Сенегалу", "SO": "з Сомалі", "SR": "з Суринаму", "SS": "з Південного Судану",
            "ST": "із Сан-Томе і Принсіпі", "SV": "із Сальвадору", "SX": "із Сінт-Мартену", "SY": "з Сирії",
            "SZ": "з Есватіні", "TC": "з островів Теркс і Кайкос", "TD": "з Чаду",
            "TF": "з Французьких Південних Територій", "TG": "з Того", "TH": "з Таїланду", "TJ": "з Таджикистану",
            "TK": "з Токелау", "TL": "з Тимор-Лешті", "TM": "з Туркменістану", "TN": "з Тунісу", "TO": "з Тонги",
            "TR": "з Туреччини", "TT": "з Тринідаду і Тобаго", "TV": "з Тувалу", "TW": "з Тайваню",
            "TZ": "з Танзанії", "UA": "з України", "UG": "з Уганди", "UM": "з Віддалених островів США",
            "US": "зі США", "UY": "з Уругваю", "UZ": "з Узбекистану", "VA": "з Ватикану",
            "VC": "із Сент-Вінсенту і Гренадин", "VE": "з Венесуели", "VG": "з Британських Віргінських островів",
            "VI": "з Віргінських островів США", "VN": "з Вʼєтнаму", "VU": "з Вануату", "WF": "з Уоллісу і Футуни",
            "WS": "із Самоа", "XK": "з Косово", "YE": "з Ємену", "YT": "з Майотти", "ZA": "з ПАР", "ZM": "з Замбії",
            "ZW": "з Зімбабве"},
        "home_title": f"{SITE_NAME} — Безкоштовне радіо з усього світу",
        "home_desc": ("Радіо онлайн із {n} країн у грайливому піксельному плеєрі. Обери станцію й слухай, з програмою "
                      "передач і поточною піснею. Нічого не треба встановлювати."),
        "home_h2": "Радіо онлайн з усього світу",
        "home_p": ("Dalga Playful Radio грає радіостанції з {n} країн прямо з потоку кожної станції: безкоштовно, без "
                   "реєстрації та без встановлення. Маленький піксельний світ над плеєром рухається в такт музиці й "
                   "змінюється залежно від того, звідки станція. Натисни «Слухати» або почни з країни."),
        "popular_countries": "Популярні країни",
        "all_countries": "Усі країни ({n})",
        "handpicked": "Станції, вибрані вручну",
        "index_title": f"Радіо за країнами — станції онлайн з {{n}} країн | {BRAND}",
        "index_desc": ("Радіо онлайн із {n} країн, від Бразилії до Японії. Обери країну, щоб побачити найпопулярніші "
                       "станції, і слухай безкоштовно в браузері."),
        "index_h2": "Радіо за країнами",
        "index_p": ("Радіо онлайн із {n} країн. Сторінка кожної країни починається з найпопулярніших станцій; плеєр угорі "
                    "грає їх усі."),
        "radio_by_country": "Радіо за країнами",
        "country_title": (f"{{country}}: радіо онлайн — слухати безкоштовно | {BRAND}", f"{{country}}: радіо онлайн | {BRAND}",
                          f"{{country}}: радіо | {BRAND}", "{country}: радіо"),
        "country_desc": "Слухай {top} та інші радіостанції онлайн ({country}), безкоштовно в браузері.",
        "country_desc_of": "Слухай {top} та інші радіостанції {of} онлайн, безкоштовно в браузері.",
        "country_desc2": " Найпопулярніші — першими, за жанрами й містами.",
        "country_h2": "Радіо онлайн: {country}",
        "country_h2_of": "Радіостанції {of}",
        "country_p": "Найпопулярніші станції зараз: {top}.",
        "country_p_of": "Найпопулярніші станції {of} зараз: {top}.",
        "country_genres": " Популярні жанри: {genres}.",
        "country_p2": ("Обери станцію в списку вище, щоб слухати її онлайн. Radio Browser, відкритий каталог станцій, яким "
                       "користується Dalga, налічує для цієї країни станцій: {count}; плеєр показує ті, які може грати "
                       "браузер."),
        "country_list": "Станції цієї країни",
        "country_list_of": "Станції {of}",
        "more_countries": "Інші країни",
        "station_title": (f"{{name}} — слухати онлайн, {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — радіо онлайн | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "Слухай {name} онлайн ({place}){what}. Безкоштовно в браузері, без встановлення{extra}.",
        "station_desc_short": "Слухай {name} онлайн ({place}){what}. Безкоштовно, без встановлення{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", з програмою передач",
        "station_extra_song": " і поточною піснею",
        "station_extra_song_alone": ", з поточною піснею",
        "station_h2": "Про станцію {name}",
        "station_p_tags": "{name} — радіостанція ({place}). Теги слухачів: {tags}.",
        "station_p_plain": "{name} — радіостанція ({place}).",
        "station_p_handpicked": "{name} — радіостанція ({place}): {tagline}. Жанри: {genres}.",
        "station_p_play": ("Натисни «Слухати» вгорі, щоб слухати онлайн. Dalga Playful Radio грає потік самої станції, "
                           "безкоштовно й без встановлення{extra}."),
        "station_play_guide": "; програма передач показує, що звучить зараз і що буде далі",
        "f_country": "Країна", "f_city": "Місто", "f_genres": "Жанри", "f_language": "Мова",
        "f_stream": "Формат", "f_site": "Сайт", "official_site": "Офіційний сайт",
        "more_from": "Інші станції цієї країни",
        "f_rank": "Популярність у країні", "f_votes": "Голоси слухачів", "f_checked": "Потік перевірено", "similar": "Схожі станції",
        "own_h3": 'Це ваша станція?', "own_p": 'Розмісти цей значок на своєму сайті: він приведе слухачів на цю сторінку.',
        "radio_by_genre": 'Радіо за жанрами', "genres_title": (f'Радіо за жанрами — слухати онлайн | {BRAND}', f'Радіо за жанрами | {BRAND}'),
        "genres_desc": 'Радіо онлайн за жанрами — від джазу й року до новин і класики, з усього світу. Безкоштовно в браузері.',
        "genres_p": 'Обери жанр, щоб побачити найпопулярніші станції з усього світу.',
        "genre_title": (f'{{Genre}}: радіо онлайн з усього світу | {BRAND}', f'{{Genre}}: радіо онлайн | {BRAND}'),
        "genre_desc": 'Слухай {top} та інші станції онлайн, жанр «{genre}», з усього світу. Безкоштовно в браузері, без встановлення.',
        "genre_h2": '{Genre}: радіо онлайн', "genre_p": 'Радіо онлайн у жанрі «{genre}» з усього світу, найпопулярніші — першими. Обери станцію, щоб слухати.',
        "cg_title": (f'{{Genre}}: радіо онлайн — {{country}} | {BRAND}', f'{{Genre}} — {{country}} | {BRAND}'),
        "cg_desc": 'Слухай {top} та інші станції онлайн, жанр «{genre}» — {country}. Безкоштовно в браузері, без встановлення.',
        "cg_h2": '{Genre}: радіо онлайн — {country}', "cg_p": 'Радіо онлайн у жанрі «{genre}» — {country}, найпопулярніші — першими. Обери станцію, щоб слухати.',
        "city_title": (f'{{city}}: радіо онлайн — слухати безкоштовно | {BRAND}', f'{{city}}: радіо онлайн | {BRAND}'),
        "city_desc": 'Слухай {top} та інші станції онлайн — {city}, {country}. Безкоштовно в браузері, без встановлення.',
        "city_h2": '{city}: радіо онлайн', "city_p": 'Радіо онлайн — {city}, {country}, найпопулярніші — першими. Обери станцію, щоб слухати.', "radio_by_city": 'За містами',
        "freq_title": (f'{{city}}: частоти радіостанцій — слухати онлайн | {BRAND}', f'{{city}}: частоти радіостанцій | {BRAND}'),
        "freq_desc": 'Частоти радіостанцій — {city}, {country}: {top} та інші, у кожної вказано джерело. Слухай онлайн, безкоштовно в браузері.',
        "freq_h2": '{city}: частоти радіостанцій', "freq_p": 'Радіо — {city}, {country}, за частотою (станцій: {n}). Обери станцію, щоб слухати.',
        "freq_note": 'Кожна частота — із сайту самої станції або з офіційного списку, посилання поруч.', "freq_crumb": 'Частоти',
        "more_from_of": "Інші станції {of}",
        "home": "Головна",
        "ad_label": "Реклама",
    },
    # Polish as the app speaks it (public/js/lang/pl.js: "ty", "stacja", "ramówka"). "z" takes the genitive: whole
    # phrases in of_phrase ("z Niemiec", "ze Szwecji", "z Wysp Owczych"); no count needs agreeing. Station names stay
    # as they are, so no line puts one after a verb that would want another case ("słuchaj" + genitive).
    "pl": {
        "locale": "pl_PL",
        "thousands": "\u00a0", "and": " i ",
        "tagline_lower": True,
        "place_in_parens": True,
        "of_phrase": {
            "AD": "z Andory", "AE": "ze Zjednoczonych Emiratów Arabskich", "AF": "z Afganistanu",
            "AG": "z Antigui i Barbudy", "AL": "z Albanii", "AM": "z Armenii", "AO": "z Angoli",
            "AQ": "z Antarktydy", "AR": "z Argentyny", "AS": "z Samoa Amerykańskiego", "AT": "z Austrii",
            "AU": "z Australii", "AW": "z Aruby", "AX": "z Wysp Alandzkich", "AZ": "z Azerbejdżanu",
            "BA": "z Bośni i Hercegowiny", "BB": "z Barbadosu", "BD": "z Bangladeszu", "BE": "z Belgii",
            "BF": "z Burkiny Faso", "BG": "z Bułgarii", "BH": "z Bahrajnu", "BI": "z Burundi", "BJ": "z Beninu",
            "BM": "z Bermudów", "BN": "z Brunei", "BO": "z Boliwii", "BR": "z Brazylii", "BS": "z Bahamów",
            "BT": "z Bhutanu", "BW": "z Botswany", "BY": "z Białorusi", "BZ": "z Belize", "CA": "z Kanady",
            "CD": "z Demokratycznej Republiki Konga", "CG": "z Republiki Konga", "CH": "ze Szwajcarii",
            "CI": "z Wybrzeża Kości Słoniowej", "CL": "z Chile", "CM": "z Kamerunu", "CN": "z Chin",
            "CO": "z Kolumbii", "CR": "z Kostaryki", "CU": "z Kuby", "CV": "z Republiki Zielonego Przylądka",
            "CW": "z Curaçao", "CY": "z Cypru", "CZ": "z Czech", "DE": "z Niemiec", "DJ": "z Dżibuti",
            "DK": "z Danii", "DM": "z Dominiki", "DO": "z Dominikany", "DZ": "z Algierii", "EC": "z Ekwadoru",
            "EE": "z Estonii", "EG": "z Egiptu", "EH": "z Sahary Zachodniej", "ER": "z Erytrei", "ES": "z Hiszpanii",
            "ET": "z Etiopii", "FI": "z Finlandii", "FJ": "z Fidżi", "FM": "z Mikronezji", "FO": "z Wysp Owczych",
            "FR": "z Francji", "GA": "z Gabonu", "GB": "z Wielkiej Brytanii", "GD": "z Grenady", "GE": "z Gruzji",
            "GF": "z Gujany Francuskiej", "GG": "z Guernsey", "GH": "z Ghany", "GI": "z Gibraltaru",
            "GL": "z Grenlandii", "GM": "z Gambii", "GN": "z Gwinei", "GP": "z Gwadelupy",
            "GQ": "z Gwinei Równikowej", "GR": "z Grecji", "GT": "z Gwatemali", "GU": "z Guamu",
            "GW": "z Gwinei Bissau", "GY": "z Gujany", "HK": "z Hongkongu", "HN": "z Hondurasu", "HR": "z Chorwacji",
            "HT": "z Haiti", "HU": "z Węgier", "ID": "z Indonezji", "IE": "z Irlandii", "IL": "z Izraela",
            "IM": "z Wyspy Man", "IN": "z Indii", "IQ": "z Iraku", "IR": "z Iranu", "IS": "z Islandii",
            "IT": "z Włoch", "JE": "z Jersey", "JM": "z Jamajki", "JO": "z Jordanii", "JP": "z Japonii",
            "KE": "z Kenii", "KG": "z Kirgistanu", "KH": "z Kambodży", "KI": "z Kiribati", "KM": "z Komorów",
            "KN": "z Saint Kitts i Nevis", "KP": "z Korei Północnej", "KR": "z Korei Południowej", "KW": "z Kuwejtu",
            "KY": "z Kajmanów", "KZ": "z Kazachstanu", "LA": "z Laosu", "LB": "z Libanu", "LC": "z Saint Lucia",
            "LI": "z Liechtensteinu", "LK": "ze Sri Lanki", "LR": "z Liberii", "LS": "z Lesotho", "LT": "z Litwy",
            "LU": "z Luksemburga", "LV": "z Łotwy", "LY": "z Libii", "MA": "z Maroka", "MC": "z Monako",
            "MD": "z Mołdawii", "ME": "z Czarnogóry", "MG": "z Madagaskaru", "MH": "z Wysp Marshalla",
            "MK": "z Macedonii Północnej", "ML": "z Mali", "MM": "z Mjanmy", "MN": "z Mongolii", "MO": "z Makau",
            "MP": "z Marianów Północnych", "MQ": "z Martyniki", "MR": "z Mauretanii", "MT": "z Malty",
            "MU": "z Mauritiusa", "MV": "z Malediwów", "MW": "z Malawi", "MX": "z Meksyku", "MY": "z Malezji",
            "MZ": "z Mozambiku", "NA": "z Namibii", "NC": "z Nowej Kaledonii", "NE": "z Nigru", "NG": "z Nigerii",
            "NI": "z Nikaragui", "NL": "z Holandii", "NO": "z Norwegii", "NP": "z Nepalu", "NR": "z Nauru",
            "NZ": "z Nowej Zelandii", "OM": "z Omanu", "PA": "z Panamy", "PE": "z Peru",
            "PF": "z Polinezji Francuskiej", "PG": "z Papui-Nowej Gwinei", "PH": "z Filipin", "PK": "z Pakistanu",
            "PL": "z Polski", "PR": "z Portoryko", "PS": "z Palestyny", "PT": "z Portugalii", "PW": "z Palau",
            "PY": "z Paragwaju", "QA": "z Kataru", "RE": "z Reunionu", "RO": "z Rumunii", "RS": "z Serbii",
            "RU": "z Rosji", "RW": "z Rwandy", "SA": "z Arabii Saudyjskiej", "SB": "z Wysp Salomona",
            "SC": "z Seszeli", "SD": "z Sudanu", "SE": "ze Szwecji", "SG": "z Singapuru", "SI": "ze Słowenii",
            "SK": "ze Słowacji", "SL": "z Sierra Leone", "SM": "z San Marino", "SN": "z Senegalu", "SO": "z Somalii",
            "SR": "z Surinamu", "SS": "z Sudanu Południowego", "ST": "z Wysp Świętego Tomasza i Książęcej",
            "SV": "z Salwadoru", "SY": "z Syrii", "SZ": "z Eswatini", "TD": "z Czadu", "TG": "z Togo",
            "TH": "z Tajlandii", "TJ": "z Tadżykistanu", "TL": "z Timoru Wschodniego", "TM": "z Turkmenistanu",
            "TN": "z Tunezji", "TO": "z Tonga", "TR": "z Turcji", "TT": "z Trynidadu i Tobago", "TV": "z Tuvalu",
            "TW": "z Tajwanu", "TZ": "z Tanzanii", "UA": "z Ukrainy", "UG": "z Ugandy",
            "US": "ze Stanów Zjednoczonych", "UY": "z Urugwaju", "UZ": "z Uzbekistanu", "VA": "z Watykanu",
            "VC": "z Saint Vincent i Grenadyn", "VE": "z Wenezueli", "VG": "z Brytyjskich Wysp Dziewiczych",
            "VI": "z Wysp Dziewiczych Stanów Zjednoczonych", "VN": "z Wietnamu", "VU": "z Vanuatu", "WS": "z Samoa",
            "XK": "z Kosowa", "YE": "z Jemenu", "YT": "z Majotty", "ZA": "z Republiki Południowej Afryki",
            "ZM": "z Zambii", "ZW": "z Zimbabwe"},
        "home_title": f"{SITE_NAME} — Darmowe radio online z całego świata",
        "home_desc": ("Radio na żywo z {n} krajów w zabawnym pikselowym odtwarzaczu. Wybierz stację i słuchaj, z ramówką "
                      "i aktualnym utworem. Nic nie trzeba instalować."),
        "home_h2": "Radio na żywo z całego świata",
        "home_p": ("Dalga Playful Radio gra stacje radiowe z {n} krajów prosto ze strumienia każdej stacji: za darmo, bez "
                   "rejestracji i bez instalowania. Mały pikselowy świat nad odtwarzaczem rusza się w rytm muzyki i "
                   "zmienia się zależnie od tego, skąd jest stacja. Naciśnij „Graj” albo zacznij od kraju."),
        "popular_countries": "Popularne kraje",
        "all_countries": "Wszystkie kraje ({n})",
        "handpicked": "Stacje wybrane ręcznie",
        "index_title": f"Radio według krajów — stacje na żywo z {{n}} krajów | {BRAND}",
        "index_desc": ("Radio na żywo z {n} krajów, od Brazylii po Japonię. Wybierz kraj, by zobaczyć najchętniej słuchane "
                       "stacje, i słuchaj za darmo w przeglądarce."),
        "index_h2": "Radio według krajów",
        "index_p": ("Radio na żywo z {n} krajów. Strona każdego kraju zaczyna się od najchętniej słuchanych stacji; "
                    "odtwarzacz u góry gra je wszystkie."),
        "radio_by_country": "Radio według krajów",
        "country_title": (f"{{country}}: radio online — słuchaj za darmo | {BRAND}", f"{{country}}: radio online | {BRAND}",
                          f"{{country}}: radio | {BRAND}", "{country}: radio"),
        "country_desc": "Radio online ({country}): {top} i inne stacje. Słuchaj za darmo w przeglądarce.",
        "country_desc_of": "Radio {of} online: {top} i inne stacje. Słuchaj za darmo w przeglądarce.",
        "country_desc2": " Najchętniej słuchane najpierw, według gatunku i miasta.",
        "country_h2": "Radio online: {country}",
        "country_h2_of": "Stacje radiowe {of}",
        "country_p": "Najchętniej słuchane stacje teraz: {top}.",
        "country_p_of": "Najchętniej słuchane stacje {of} teraz: {top}.",
        "country_genres": " Popularne gatunki: {genres}.",
        "country_p2": ("Wybierz stację z listy powyżej, by słuchać jej na żywo. W Radio Browser, otwartym katalogu stacji, "
                       "z którego korzysta Dalga, liczba stacji z tego kraju to {count}; odtwarzacz pokazuje te, które "
                       "przeglądarka potrafi odtworzyć."),
        "country_list": "Stacje z tego kraju",
        "country_list_of": "Stacje {of}",
        "more_countries": "Inne kraje",
        "station_title": (f"{{name}} — słuchaj online, {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — radio online | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "{name} online ({place}){what}. Słuchaj za darmo w przeglądarce, bez instalowania{extra}.",
        "station_desc_short": "{name} online ({place}){what}. Słuchaj za darmo, bez instalowania{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", z ramówką",
        "station_extra_song": " i aktualnym utworem",
        "station_extra_song_alone": ", z aktualnym utworem",
        "station_h2": "O stacji {name}",
        "station_p_tags": "{name} to stacja radiowa ({place}). Tagi słuchaczy: {tags}.",
        "station_p_plain": "{name} to stacja radiowa ({place}).",
        "station_p_handpicked": "{name} to stacja radiowa ({place}): {tagline}. Gatunki: {genres}.",
        "station_p_play": ("Naciśnij „Graj” u góry, by słuchać na żywo. Dalga Playful Radio gra strumień samej stacji, za "
                           "darmo i bez instalowania{extra}."),
        "station_play_guide": "; ramówka pokazuje, co gra teraz i co będzie potem",
        "f_country": "Kraj", "f_city": "Miasto", "f_genres": "Gatunki", "f_language": "Język",
        "f_stream": "Format", "f_site": "Strona", "official_site": "Oficjalna strona",
        "more_from": "Więcej stacji z tego kraju",
        "f_rank": "Popularność w kraju", "f_votes": "Głosy słuchaczy", "f_checked": "Strumień sprawdzony", "similar": "Podobne stacje",
        "own_h3": 'To Twoja stacja?', "own_p": 'Umieść tę odznakę na swojej stronie: zaprowadzi słuchaczy na tę stronę.',
        "radio_by_genre": 'Radio według gatunków', "genres_title": (f'Radio według gatunków — słuchaj online | {BRAND}', f'Radio według gatunków | {BRAND}'),
        "genres_desc": 'Radio online według gatunków — od jazzu i rocka po wiadomości i muzykę klasyczną, z całego świata. Za darmo w przeglądarce.',
        "genres_p": 'Wybierz gatunek, aby zobaczyć najchętniej słuchane stacje z całego świata.',
        "genre_title": (f'{{Genre}}: radio online z całego świata | {BRAND}', f'{{Genre}}: radio online | {BRAND}'),
        "genre_desc": 'Słuchaj {top} i innych stacji online, gatunek: {genre}, z całego świata. Za darmo w przeglądarce, bez instalacji.',
        "genre_h2": '{Genre}: radio online', "genre_p": 'Radio online, gatunek: {genre}, z całego świata — najchętniej słuchane najpierw. Wybierz stację, aby słuchać.',
        "cg_title": (f'{{Genre}}: radio online — {{country}} | {BRAND}', f'{{Genre}} — {{country}} | {BRAND}'),
        "cg_desc": 'Słuchaj {top} i innych stacji online, gatunek: {genre} — {country}. Za darmo w przeglądarce, bez instalacji.',
        "cg_h2": '{Genre}: radio online — {country}', "cg_p": 'Radio online, gatunek: {genre} — {country}, najchętniej słuchane najpierw. Wybierz stację, aby słuchać.',
        "city_title": (f'{{city}}: radio online — słuchaj za darmo | {BRAND}', f'{{city}}: radio online | {BRAND}'),
        "city_desc": 'Słuchaj {top} i innych stacji online — {city}, {country}. Za darmo w przeglądarce, bez instalacji.',
        "city_h2": '{city}: radio online', "city_p": 'Radio online — {city}, {country}, najchętniej słuchane najpierw. Wybierz stację, aby słuchać.', "radio_by_city": 'Według miast',
        "freq_title": (f'{{city}}: częstotliwości radiowe — słuchaj online | {BRAND}', f'{{city}}: częstotliwości radiowe | {BRAND}'),
        "freq_desc": 'Częstotliwości radiowe — {city}, {country}: {top} i inne, każda ze źródłem. Słuchaj online, za darmo w przeglądarce.',
        "freq_h2": '{city}: częstotliwości radiowe', "freq_p": 'Radio — {city}, {country}, według częstotliwości (stacji: {n}). Wybierz stację, aby słuchać.',
        "freq_note": 'Każda częstotliwość pochodzi ze strony samej stacji albo z oficjalnej listy, link obok.', "freq_crumb": 'Częstotliwości',
        "more_from_of": "Więcej stacji {of}",
        "home": "Start",
        "ad_label": "Reklamy",
    },
    # Greek as the app speaks it (public/js/lang/el.js: "εσύ", "σταθμός", "browser"). "από" takes the article and the
    # accusative ("από τη Γερμανία", "από τον Καναδά", "από τις ΗΠΑ"): whole phrases in of_phrase; the rest go without.
    "el": {
        "locale": "el_GR",
        "thousands": ".", "and": " και ",
        "tagline_lower": True,
        "place_in_parens": True,
        "of_phrase": {
            "AD": "από την Ανδόρα", "AE": "από τα Ηνωμένα Αραβικά Εμιράτα", "AF": "από το Αφγανιστάν",
            "AL": "από την Αλβανία", "AM": "από την Αρμενία", "AO": "από την Αγκόλα", "AR": "από την Αργεντινή",
            "AT": "από την Αυστρία", "AU": "από την Αυστραλία", "AZ": "από το Αζερμπαϊτζάν",
            "BA": "από τη Βοσνία-Ερζεγοβίνη", "BB": "από τα Μπαρμπέιντος", "BD": "από το Μπανγκλαντές",
            "BE": "από το Βέλγιο", "BF": "από την Μπουρκίνα Φάσο", "BG": "από τη Βουλγαρία", "BH": "από το Μπαχρέιν",
            "BI": "από το Μπουρούντι", "BJ": "από το Μπενίν", "BO": "από τη Βολιβία", "BR": "από τη Βραζιλία",
            "BS": "από τις Μπαχάμες", "BT": "από το Μπουτάν", "BW": "από την Μποτσουάνα", "BY": "από τη Λευκορωσία",
            "BZ": "από την Μπελίζ", "CA": "από τον Καναδά", "CD": "από τη Λαϊκή Δημοκρατία του Κονγκό",
            "CG": "από τη Δημοκρατία του Κονγκό", "CH": "από την Ελβετία", "CI": "από την Ακτή Ελεφαντοστού",
            "CL": "από τη Χιλή", "CM": "από το Καμερούν", "CN": "από την Κίνα", "CO": "από την Κολομβία",
            "CR": "από την Κόστα Ρίκα", "CU": "από την Κούβα", "CV": "από το Πράσινο Ακρωτήριο",
            "CY": "από την Κύπρο", "CZ": "από την Τσεχία", "DE": "από τη Γερμανία", "DJ": "από το Τζιμπουτί",
            "DK": "από τη Δανία", "DO": "από τη Δομινικανή Δημοκρατία", "DZ": "από την Αλγερία",
            "EC": "από τον Ισημερινό", "EE": "από την Εσθονία", "EG": "από την Αίγυπτο", "ER": "από την Ερυθραία",
            "ES": "από την Ισπανία", "ET": "από την Αιθιοπία", "FI": "από τη Φινλανδία", "FJ": "από τα Φίτζι",
            "FO": "από τις Νήσους Φερόες", "FR": "από τη Γαλλία", "GA": "από την Γκαμπόν",
            "GB": "από το Ηνωμένο Βασίλειο", "GE": "από τη Γεωργία", "GH": "από την Γκάνα",
            "GL": "από τη Γροιλανδία", "GM": "από την Γκάμπια", "GN": "από τη Γουινέα", "GR": "από την Ελλάδα",
            "GT": "από τη Γουατεμάλα", "GY": "από τη Γουιάνα", "HK": "από το Χονγκ Κονγκ", "HN": "από την Ονδούρα",
            "HR": "από την Κροατία", "HT": "από την Αϊτή", "HU": "από την Ουγγαρία", "ID": "από την Ινδονησία",
            "IE": "από την Ιρλανδία", "IL": "από το Ισραήλ", "IN": "από την Ινδία", "IQ": "από το Ιράκ",
            "IR": "από το Ιράν", "IS": "από την Ισλανδία", "IT": "από την Ιταλία", "JM": "από την Τζαμάικα",
            "JO": "από την Ιορδανία", "JP": "από την Ιαπωνία", "KE": "από την Κένυα", "KG": "από το Κιργιστάν",
            "KH": "από την Καμπότζη", "KP": "από τη Βόρεια Κορέα", "KR": "από τη Νότια Κορέα",
            "KW": "από το Κουβέιτ", "KZ": "από το Καζακστάν", "LA": "από το Λάος", "LB": "από τον Λίβανο",
            "LI": "από το Λιχτενστάιν", "LK": "από τη Σρι Λάνκα", "LR": "από τη Λιβερία", "LS": "από το Λεσότο",
            "LT": "από τη Λιθουανία", "LU": "από το Λουξεμβούργο", "LV": "από τη Λετονία", "LY": "από τη Λιβύη",
            "MA": "από το Μαρόκο", "MC": "από το Μονακό", "MD": "από τη Μολδαβία", "ME": "από το Μαυροβούνιο",
            "MG": "από τη Μαδαγασκάρη", "MK": "από τη Βόρεια Μακεδονία", "ML": "από το Μάλι", "MM": "από τη Μιανμάρ",
            "MN": "από τη Μογγολία", "MO": "από το Μακάο", "MR": "από τη Μαυριτανία", "MT": "από τη Μάλτα",
            "MU": "από τον Μαυρίκιο", "MV": "από τις Μαλδίβες", "MW": "από το Μαλάουι", "MX": "από το Μεξικό",
            "MY": "από τη Μαλαισία", "MZ": "από τη Μοζαμβίκη", "NA": "από τη Ναμίμπια", "NE": "από τον Νίγηρα",
            "NG": "από τη Νιγηρία", "NI": "από τη Νικαράγουα", "NL": "από την Ολλανδία", "NO": "από τη Νορβηγία",
            "NP": "από το Νεπάλ", "NZ": "από τη Νέα Ζηλανδία", "OM": "από το Ομάν", "PA": "από τον Παναμά",
            "PE": "από το Περού", "PH": "από τις Φιλιππίνες", "PK": "από το Πακιστάν", "PL": "από την Πολωνία",
            "PR": "από το Πουέρτο Ρίκο", "PS": "από την Παλαιστίνη", "PT": "από την Πορτογαλία",
            "PY": "από την Παραγουάη", "QA": "από το Κατάρ", "RE": "από τη Ρεϊνιόν", "RO": "από τη Ρουμανία",
            "RS": "από τη Σερβία", "RU": "από τη Ρωσία", "RW": "από τη Ρουάντα", "SA": "από τη Σαουδική Αραβία",
            "SC": "από τις Σεϋχέλλες", "SD": "από το Σουδάν", "SE": "από τη Σουηδία", "SG": "από τη Σιγκαπούρη",
            "SI": "από τη Σλοβενία", "SK": "από τη Σλοβακία", "SL": "από τη Σιέρα Λεόνε",
            "SM": "από τον Άγιο Μαρίνο", "SN": "από τη Σενεγάλη", "SO": "από τη Σομαλία", "SR": "από το Σουρινάμ",
            "SS": "από το Νότιο Σουδάν", "SV": "από το Ελ Σαλβαδόρ", "SY": "από τη Συρία", "SZ": "από το Εσουατίνι",
            "TD": "από το Τσαντ", "TG": "από το Τόγκο", "TH": "από την Ταϊλάνδη", "TJ": "από το Τατζικιστάν",
            "TM": "από το Τουρκμενιστάν", "TN": "από την Τυνησία", "TR": "από την Τουρκία",
            "TT": "από το Τρινιντάντ και Τομπάγκο", "TW": "από την Ταϊβάν", "TZ": "από την Τανζανία",
            "UA": "από την Ουκρανία", "UG": "από την Ουγκάντα", "US": "από τις ΗΠΑ", "UY": "από την Ουρουγουάη",
            "UZ": "από το Ουζμπεκιστάν", "VA": "από το Βατικανό", "VE": "από τη Βενεζουέλα", "VN": "από το Βιετνάμ",
            "XK": "από το Κόσοβο", "YE": "από την Υεμένη", "ZA": "από τη Νότια Αφρική", "ZM": "από τη Ζάμπια",
            "ZW": "από τη Ζιμπάμπουε"},
        "home_title": f"{SITE_NAME} — Δωρεάν ραδιόφωνο από όλο τον κόσμο",
        "home_desc": ("Ζωντανό ραδιόφωνο από {n} χώρες σε ένα παιχνιδιάρικο pixel player. Διάλεξε σταθμό και άκου, με το "
                      "πρόγραμμα και το τραγούδι που παίζει. Χωρίς εγκατάσταση."),
        "home_h2": "Ζωντανό ραδιόφωνο από όλο τον κόσμο",
        "home_p": ("Το Dalga Playful Radio παίζει ραδιοφωνικούς σταθμούς από {n} χώρες απευθείας από τη ροή κάθε σταθμού: "
                   "δωρεάν, χωρίς εγγραφή και χωρίς εγκατάσταση. Ένας μικρός κόσμος από pixel πάνω από το player κινείται "
                   "με τη μουσική και αλλάζει ανάλογα με το πού βρίσκεται ο σταθμός. Πάτα «Αναπαραγωγή» ή ξεκίνα από μια "
                   "χώρα."),
        "popular_countries": "Δημοφιλείς χώρες",
        "all_countries": "Όλες οι χώρες ({n})",
        "handpicked": "Σταθμοί που διαλέξαμε",
        "index_title": f"Ραδιόφωνο ανά χώρα — ζωντανοί σταθμοί από {{n}} χώρες | {BRAND}",
        "index_desc": ("Ζωντανό ραδιόφωνο από {n} χώρες, από τη Βραζιλία ως την Ιαπωνία. Διάλεξε χώρα για να δεις τους πιο "
                       "δημοφιλείς σταθμούς και άκου δωρεάν στον browser σου."),
        "index_h2": "Ραδιόφωνο ανά χώρα",
        "index_p": ("Ζωντανό ραδιόφωνο από {n} χώρες. Η σελίδα κάθε χώρας ξεκινά με τους πιο δημοφιλείς σταθμούς· το "
                    "player επάνω τους παίζει όλους."),
        "radio_by_country": "Ραδιόφωνο ανά χώρα",
        "country_title": (f"{{country}}: ραδιόφωνο online — άκου δωρεάν | {BRAND}", f"{{country}}: ραδιόφωνο online | {BRAND}",
                          f"{{country}}: ραδιόφωνο | {BRAND}", "{country}: ραδιόφωνο"),
        "country_desc": "Άκου {top} και άλλους σταθμούς online ({country}), δωρεάν στον browser σου.",
        "country_desc_of": "Άκου {top} και άλλους σταθμούς {of} online, δωρεάν στον browser σου.",
        "country_desc2": " Πρώτα οι πιο δημοφιλείς, ανά είδος και πόλη.",
        "country_h2": "Ραδιόφωνο online: {country}",
        "country_h2_of": "Ραδιοφωνικοί σταθμοί {of}",
        "country_p": "Οι πιο δημοφιλείς σταθμοί αυτή τη στιγμή: {top}.",
        "country_p_of": "Οι πιο δημοφιλείς σταθμοί {of} αυτή τη στιγμή: {top}.",
        "country_genres": " Δημοφιλή είδη: {genres}.",
        "country_p2": ("Διάλεξε σταθμό από τη λίστα παραπάνω για να τον ακούσεις ζωντανά. Στον Radio Browser, τον ανοιχτό "
                       "κατάλογο σταθμών που χρησιμοποιεί το Dalga, οι σταθμοί αυτής της χώρας είναι {count}· το player "
                       "δείχνει όσους μπορεί να παίξει ένας browser."),
        "country_list": "Σταθμοί αυτής της χώρας",
        "country_list_of": "Σταθμοί {of}",
        "more_countries": "Άλλες χώρες",
        "station_title": (f"{{name}} — άκου online, {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — ραδιόφωνο online | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "Άκου {name} online ({place}){what}. Δωρεάν στον browser σου, χωρίς εγκατάσταση{extra}.",
        "station_desc_short": "Άκου {name} online ({place}){what}. Δωρεάν, χωρίς εγκατάσταση{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", με το πρόγραμμα",
        "station_extra_song": " και το τραγούδι που παίζει",
        "station_extra_song_alone": ", με το τραγούδι που παίζει",
        "station_h2": "{name}: πληροφορίες",
        "station_p_tags": "{name}: ραδιοφωνικός σταθμός ({place}). Ετικέτες ακροατών: {tags}.",
        "station_p_plain": "{name}: ραδιοφωνικός σταθμός ({place}).",
        "station_p_handpicked": "{name}: ραδιοφωνικός σταθμός ({place}) — {tagline}. Είδη: {genres}.",
        "station_p_play": ("Πάτα «Αναπαραγωγή» επάνω για να ακούσεις ζωντανά. Το Dalga Playful Radio παίζει τη ροή του ίδιου "
                           "του σταθμού, δωρεάν και χωρίς εγκατάσταση{extra}."),
        "station_play_guide": "· το πρόγραμμα δείχνει τι παίζει τώρα και τι ακολουθεί",
        "f_country": "Χώρα", "f_city": "Πόλη", "f_genres": "Είδη", "f_language": "Γλώσσα",
        "f_stream": "Μορφή", "f_site": "Ιστότοπος", "official_site": "Επίσημος ιστότοπος",
        "more_from": "Περισσότεροι σταθμοί αυτής της χώρας",
        "f_rank": "Δημοτικότητα στη χώρα", "f_votes": "Ψήφοι ακροατών", "f_checked": "Έλεγχος ροής", "similar": "Παρόμοιοι σταθμοί",
        "own_h3": 'Είναι ο σταθμός σου;', "own_p": 'Βάλε αυτό το σήμα στον ιστότοπό σου: οδηγεί τους ακροατές σε αυτή τη σελίδα.',
        "radio_by_genre": 'Ραδιόφωνο ανά είδος', "genres_title": (f'Ραδιόφωνο ανά είδος — σταθμοί online | {BRAND}', f'Ραδιόφωνο ανά είδος | {BRAND}'),
        "genres_desc": 'Ραδιόφωνο online ανά είδος, από τζαζ και ροκ μέχρι ειδήσεις και κλασική μουσική, από όλο τον κόσμο. Δωρεάν στον browser.',
        "genres_p": 'Διάλεξε ένα είδος για να δεις τους πιο δημοφιλείς σταθμούς από όλο τον κόσμο.',
        "genre_title": (f'{{Genre}}: ραδιόφωνο online από όλο τον κόσμο | {BRAND}', f'{{Genre}}: ραδιόφωνο online | {BRAND}'),
        "genre_desc": 'Άκου {top} και άλλους σταθμούς online, είδος: {genre}, από όλο τον κόσμο. Δωρεάν στον browser, χωρίς εγκατάσταση.',
        "genre_h2": '{Genre}: ραδιόφωνο online', "genre_p": 'Ραδιόφωνο online, είδος: {genre}, από όλο τον κόσμο — οι πιο δημοφιλείς πρώτα. Διάλεξε σταθμό για να ακούσεις.',
        "cg_title": (f'{{Genre}}: ραδιόφωνο online — {{country}} | {BRAND}', f'{{Genre}} — {{country}} | {BRAND}'),
        "cg_desc": 'Άκου {top} και άλλους σταθμούς online, είδος: {genre} — {country}. Δωρεάν στον browser, χωρίς εγκατάσταση.',
        "cg_h2": '{Genre}: ραδιόφωνο online — {country}', "cg_p": 'Ραδιόφωνο online, είδος: {genre} — {country}, οι πιο δημοφιλείς πρώτα. Διάλεξε σταθμό για να ακούσεις.',
        "city_title": (f'{{city}}: ραδιόφωνο online — άκου δωρεάν | {BRAND}', f'{{city}}: ραδιόφωνο online | {BRAND}'),
        "city_desc": 'Άκου {top} και άλλους σταθμούς online — {city}, {country}. Δωρεάν στον browser, χωρίς εγκατάσταση.',
        "city_h2": '{city}: ραδιόφωνο online', "city_p": 'Ραδιόφωνο online — {city}, {country}, οι πιο δημοφιλείς πρώτα. Διάλεξε σταθμό για να ακούσεις.', "radio_by_city": 'Ανά πόλη',
        "freq_title": (f'{{city}}: συχνότητες ραδιοφώνου — άκου online | {BRAND}', f'{{city}}: συχνότητες ραδιοφώνου | {BRAND}'),
        "freq_desc": 'Συχνότητες ραδιοφώνου — {city}, {country}: {top} και άλλοι, ο καθένας με την πηγή του. Άκου online, δωρεάν στον browser.',
        "freq_h2": '{city}: συχνότητες ραδιοφώνου', "freq_p": 'Ραδιόφωνο — {city}, {country}, κατά συχνότητα ({n} σταθμοί). Διάλεξε σταθμό για να ακούσεις.',
        "freq_note": 'Κάθε συχνότητα προέρχεται από τον ιστότοπο του ίδιου του σταθμού ή από επίσημη λίστα, με σύνδεσμο δίπλα.', "freq_crumb": 'Συχνότητες',
        "more_from_of": "Περισσότεροι σταθμοί {of}",
        "home": "Αρχική",
        "ad_label": "Διαφημίσεις",
    },
    # Indonesian as the app speaks it (public/js/lang/id.js: "kamu", "stasiun", "jadwal acara"). Names don't change
    # after "dari", so every line can say "dari {country}".
    "id": {
        "locale": "id_ID",
        "thousands": ".", "and": " dan ",
        "tagline_lower": True,
        "place_in_parens": True,
        "home_title": f"{SITE_NAME} — Radio Online Gratis dari Seluruh Dunia",
        "home_desc": ("Radio live dari {n} negara dalam pemutar piksel yang seru. Pilih stasiun dan dengarkan, dengan jadwal "
                      "acara dan lagu yang diputar. Tanpa instalasi."),
        "home_h2": "Radio live dari seluruh dunia",
        "home_p": ("Dalga Playful Radio memutar stasiun radio dari {n} negara langsung dari siaran tiap stasiun: gratis, "
                   "tanpa daftar, dan tanpa instalasi. Dunia piksel kecil di atas pemutar ikut bergerak mengikuti musik "
                   "dan berubah sesuai asal stasiunnya. Tekan Putar atau mulai dari sebuah negara."),
        "popular_countries": "Negara populer",
        "all_countries": "Semua negara ({n})",
        "handpicked": "Stasiun pilihan",
        "index_title": f"Radio per negara — stasiun live dari {{n}} negara | {BRAND}",
        "index_desc": ("Radio live dari {n} negara, dari Brasil sampai Jepang. Pilih negara untuk melihat stasiun yang paling "
                       "banyak didengar, lalu dengarkan gratis di browser."),
        "index_h2": "Radio per negara",
        "index_p": ("Radio live dari {n} negara. Halaman tiap negara dimulai dengan stasiun yang paling banyak didengar; "
                    "pemutar di atasnya memutar semuanya."),
        "radio_by_country": "Radio per negara",
        "country_title": (f"Radio {{country}} online — dengarkan gratis | {BRAND}", f"Radio {{country}} online | {BRAND}",
                          f"Radio {{country}} | {BRAND}", "Radio {country}"),
        "country_desc": "Dengarkan {top} dan stasiun lain dari {country} secara online, gratis di browser.",
        "country_desc2": " Yang paling banyak didengar lebih dulu, per genre dan kota.",
        "country_h2": "Stasiun radio dari {country}",
        "country_p": "Stasiun dari {country} yang paling banyak didengar saat ini: {top}.",
        "country_genres": " Genre populer: {genres}.",
        "country_p2": ("Pilih stasiun dari daftar di atas untuk mendengarkannya secara live. Radio Browser, direktori stasiun "
                       "terbuka yang dipakai Dalga, mencatat {count} stasiun dari negara ini; pemutar menampilkan yang bisa "
                       "diputar browser."),
        "country_list": "Stasiun dari {country}",
        "more_countries": "Negara lain",
        "station_title": (f"{{name}} — dengarkan online, {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — radio online | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "Dengarkan {name} online ({place}){what}. Gratis di browser, tanpa instalasi{extra}.",
        "station_desc_short": "Dengarkan {name} online ({place}){what}. Gratis, tanpa instalasi{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", dengan jadwal acara",
        "station_extra_song": " dan lagu yang sedang diputar",
        "station_extra_song_alone": ", dengan lagu yang sedang diputar",
        "station_h2": "Tentang {name}",
        "station_p_tags": "{name} adalah stasiun radio dari {place}. Tag pendengar: {tags}.",
        "station_p_plain": "{name} adalah stasiun radio dari {place}.",
        "station_p_handpicked": "{name} adalah stasiun radio dari {place}: {tagline}. Genre: {genres}.",
        "station_p_play": ("Tekan Putar di atas untuk mendengarkan secara live. Dalga Playful Radio memutar siaran stasiun "
                           "itu sendiri, gratis dan tanpa instalasi{extra}."),
        "station_play_guide": "; jadwal acara menunjukkan apa yang diputar sekarang dan berikutnya",
        "f_country": "Negara", "f_city": "Kota", "f_genres": "Genre", "f_language": "Bahasa",
        "f_stream": "Format", "f_site": "Situs", "official_site": "Situs resmi",
        "more_from": "Stasiun lain dari {country}",
        "f_rank": "Popularitas di {country}", "f_votes": "Suara pendengar", "f_checked": "Siaran dicek", "similar": "Stasiun serupa",
        "own_h3": 'Ini stasiunmu?', "own_p": 'Pasang lencana ini di situsmu: ia membawa pendengar ke halaman ini.',
        "radio_by_genre": 'Radio per genre', "genres_title": (f'Radio per Genre — Stasiun Live per Gaya | {BRAND}', f'Radio per Genre | {BRAND}'),
        "genres_desc": 'Radio live per genre, dari jazz dan rock sampai berita dan klasik, dari seluruh dunia. Gratis di browser.',
        "genres_p": 'Pilih genre untuk melihat stasiun yang paling banyak didengar dari seluruh dunia.',
        "genre_title": (f'Radio {{Genre}} Online — Stasiun dari Seluruh Dunia | {BRAND}', f'Radio {{Genre}} Online | {BRAND}'),
        "genre_desc": 'Dengarkan {top} dan radio {genre} lainnya secara live dari seluruh dunia. Gratis di browser, tanpa instalasi.',
        "genre_h2": 'Radio {genre}', "genre_p": 'Radio {genre} live dari seluruh dunia, yang paling banyak didengar lebih dulu. Pilih stasiun untuk mendengarkan.',
        "cg_title": (f'Radio {{Genre}} {{country}} Online — Dengarkan Gratis | {BRAND}', f'Radio {{Genre}} {{country}} Online | {BRAND}'),
        "cg_desc": 'Dengarkan {top} dan radio {genre} lainnya dari {country} secara live. Gratis di browser, tanpa instalasi.',
        "cg_h2": 'Radio {genre} {country}', "cg_p": 'Radio {genre} live dari {country}, yang paling banyak didengar lebih dulu. Pilih stasiun untuk mendengarkan.',
        "city_title": (f'Radio {{city}} Online — Dengarkan Gratis | {BRAND}', f'Radio {{city}} Online | {BRAND}'),
        "city_desc": 'Dengarkan {top} dan radio lain dari {city}, {country}, secara live. Gratis di browser, tanpa instalasi.',
        "city_h2": 'Radio {city}', "city_p": 'Radio live dari {city}, {country}, yang paling banyak didengar lebih dulu. Pilih stasiun untuk mendengarkan.', "radio_by_city": 'Per kota',
        "freq_title": (f'Frekuensi Radio {{city}}, {{country}} — Dengarkan Live | {BRAND}', f'Frekuensi Radio {{city}} | {BRAND}'),
        "freq_desc": 'Frekuensi radio {city}, {country}: {top} dan lainnya, masing-masing dengan sumbernya. Dengarkan live, gratis di browser.',
        "freq_h2": 'Frekuensi radio {city}', "freq_p": 'Radio {city}, {country}, menurut frekuensi ({n} stasiun). Pilih stasiun untuk mendengarkan.',
        "freq_note": 'Setiap frekuensi berasal dari situs stasiun itu sendiri atau dari daftar resmi, tautannya di sebelahnya.', "freq_crumb": 'Frekuensi',
        "home": "Beranda",
        "ad_label": "Iklan",
    },
    # Vietnamese as the app speaks it (public/js/lang/vi.js: "bạn", "đài", "lịch phát sóng"). Names don't change, so
    # every line can say "của {country}" / "ở {country}".
    "vi": {
        "locale": "vi_VN",
        "thousands": ".", "and": " và ",
        "tagline_lower": True,
        "place_in_parens": True,
        "slug_letters": {"đ": "d", "Đ": "D"},
        "home_title": f"{SITE_NAME} — Nghe radio miễn phí khắp thế giới",
        "home_desc": ("Radio trực tiếp từ {n} quốc gia trong một trình phát pixel vui nhộn. Chọn đài và nghe, có lịch phát "
                      "sóng và bài hát đang phát. Không cần cài đặt."),
        "home_h2": "Radio trực tiếp khắp thế giới",
        "home_p": ("Dalga Playful Radio phát các đài radio của {n} quốc gia thẳng từ luồng phát của từng đài: miễn phí, "
                   "không cần đăng ký và không cần cài đặt. Một thế giới pixel nhỏ phía trên trình phát chuyển động theo "
                   "nhạc và thay đổi theo nơi đài phát sóng. Nhấn Phát hoặc bắt đầu từ một quốc gia."),
        "popular_countries": "Quốc gia phổ biến",
        "all_countries": "Tất cả quốc gia ({n})",
        "handpicked": "Đài được chọn lọc",
        "index_title": f"Radio theo quốc gia — đài trực tiếp từ {{n}} quốc gia | {BRAND}",
        "index_desc": ("Radio trực tiếp từ {n} quốc gia, từ Brazil đến Nhật Bản. Chọn một quốc gia để xem các đài được nghe "
                       "nhiều nhất và nghe miễn phí trên trình duyệt."),
        "index_h2": "Radio theo quốc gia",
        "index_p": ("Radio trực tiếp từ {n} quốc gia. Trang của mỗi quốc gia bắt đầu bằng các đài được nghe nhiều nhất; "
                    "trình phát phía trên phát được tất cả."),
        "radio_by_country": "Radio theo quốc gia",
        "country_title": (f"Radio {{country}} trực tuyến — nghe miễn phí | {BRAND}", f"Radio {{country}} trực tuyến | {BRAND}",
                          f"Radio {{country}} | {BRAND}", "Radio {country}"),
        "country_desc": "Nghe {top} và các đài khác của {country} trực tuyến, miễn phí trên trình duyệt.",
        "country_desc2": " Đài được nghe nhiều nhất đứng đầu, theo thể loại và thành phố.",
        "country_h2": "Các đài radio của {country}",
        "country_p": "Các đài của {country} được nghe nhiều nhất lúc này: {top}.",
        "country_genres": " Thể loại phổ biến: {genres}.",
        "country_p2": ("Chọn một đài trong danh sách phía trên để nghe trực tiếp. Radio Browser, danh bạ đài mở mà Dalga sử "
                       "dụng, có {count} đài của quốc gia này; trình phát hiển thị những đài mà trình duyệt phát được."),
        "country_list": "Các đài của {country}",
        "more_countries": "Quốc gia khác",
        "station_title": (f"{{name}} — nghe trực tuyến, {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — radio trực tuyến | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "Nghe {name} trực tuyến ({place}){what}. Miễn phí trên trình duyệt, không cần cài đặt{extra}.",
        "station_desc_short": "Nghe {name} trực tuyến ({place}){what}. Miễn phí, không cần cài đặt{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ", có lịch phát sóng",
        "station_extra_song": " và bài hát đang phát",
        "station_extra_song_alone": ", có bài hát đang phát",
        "station_h2": "Về {name}",
        "station_p_tags": "{name} là một đài radio ở {place}. Thẻ của người nghe: {tags}.",
        "station_p_plain": "{name} là một đài radio ở {place}.",
        "station_p_handpicked": "{name} là một đài radio ở {place}: {tagline}. Thể loại: {genres}.",
        "station_p_play": ("Nhấn Phát ở phía trên để nghe trực tiếp. Dalga Playful Radio phát luồng của chính đài đó, miễn "
                           "phí và không cần cài đặt{extra}."),
        "station_play_guide": "; lịch phát sóng cho biết chương trình đang phát và tiếp theo",
        "f_country": "Quốc gia", "f_city": "Thành phố", "f_genres": "Thể loại", "f_language": "Ngôn ngữ",
        "f_stream": "Định dạng", "f_site": "Trang web", "official_site": "Trang web chính thức",
        "more_from": "Thêm đài của {country}",
        "f_rank": "Độ phổ biến tại {country}", "f_votes": "Lượt bình chọn", "f_checked": "Ngày kiểm tra luồng", "similar": "Đài tương tự",
        "own_h3": 'Đây là đài của bạn?', "own_p": 'Gắn huy hiệu này lên trang web của bạn: nó đưa thính giả đến trang này.',
        "radio_by_genre": 'Radio theo thể loại', "genres_title": (f'Radio theo thể loại — Đài trực tuyến | {BRAND}', f'Radio theo thể loại | {BRAND}'),
        "genres_desc": 'Radio trực tuyến theo thể loại, từ jazz, rock đến tin tức và nhạc cổ điển, từ khắp thế giới. Miễn phí trên trình duyệt.',
        "genres_p": 'Chọn một thể loại để xem các đài được nghe nhiều nhất trên thế giới.',
        "genre_title": (f'Radio {{genre}} trực tuyến — Đài khắp thế giới | {BRAND}', f'Radio {{genre}} trực tuyến | {BRAND}'),
        "genre_desc": 'Nghe {top} và các đài {genre} khác trực tuyến từ khắp thế giới. Miễn phí trên trình duyệt, không cần cài đặt.',
        "genre_h2": 'Radio {genre}', "genre_p": 'Radio {genre} trực tuyến từ khắp thế giới, đài được nghe nhiều nhất trước. Chọn một đài để nghe.',
        "cg_title": (f'Radio {{genre}} {{country}} trực tuyến | {BRAND}', f'Radio {{genre}} {{country}} | {BRAND}'),
        "cg_desc": 'Nghe {top} và các đài {genre} khác của {country} trực tuyến. Miễn phí trên trình duyệt, không cần cài đặt.',
        "cg_h2": 'Radio {genre} {country}', "cg_p": 'Radio {genre} trực tuyến của {country}, đài được nghe nhiều nhất trước. Chọn một đài để nghe.',
        "city_title": (f'Radio {{city}} trực tuyến | {BRAND}', f'Radio {{city}} | {BRAND}'),
        "city_desc": 'Nghe {top} và các đài khác của {city}, {country} trực tuyến. Miễn phí trên trình duyệt, không cần cài đặt.',
        "city_h2": 'Radio {city}', "city_p": 'Radio trực tuyến của {city}, {country}, đài được nghe nhiều nhất trước. Chọn một đài để nghe.', "radio_by_city": 'Theo thành phố',
        "freq_title": (f'Tần số radio {{city}}, {{country}} — Nghe trực tuyến | {BRAND}', f'Tần số radio {{city}} | {BRAND}'),
        "freq_desc": 'Tần số radio {city}, {country}: {top} và các đài khác, mỗi tần số kèm nguồn. Nghe trực tuyến miễn phí trên trình duyệt.',
        "freq_h2": 'Tần số radio {city}', "freq_p": 'Radio {city}, {country}, theo tần số ({n} đài). Chọn một đài để nghe.',
        "freq_note": 'Mỗi tần số lấy từ trang web của chính đài hoặc từ danh sách chính thức, có liên kết bên cạnh.', "freq_crumb": 'Tần số',
        "home": "Trang chủ",
        "ad_label": "Quảng cáo",
    },
    # Hindi as the app speaks it (public/js/lang/hi.js: polite "आप" forms, "स्टेशन", "प्रोग्राम गाइड"). Names don't
    # change before "के"/"का", so every line can say "{country} के स्टेशन". Addresses use the English names.
    "hi": {
        "locale": "hi_IN",
        "en_slugs": True,
        "thousands": ",", "and": " और ",
        "place_in_parens": True,
        "home_title": f"{SITE_NAME} — दुनिया भर का मुफ़्त ऑनलाइन रेडियो",
        "home_desc": ("{n} देशों का लाइव रेडियो, एक मज़ेदार पिक्सेल प्लेयर में। स्टेशन चुनें और सुनें, प्रोग्राम गाइड और अभी "
                      "बज रहे गाने के साथ। कुछ भी इंस्टॉल नहीं करना।"),
        "home_h2": "दुनिया भर का लाइव रेडियो",
        "home_p": ("Dalga Playful Radio {n} देशों के रेडियो स्टेशन सीधे हर स्टेशन की अपनी स्ट्रीम से चलाता है: मुफ़्त, बिना "
                   "रजिस्ट्रेशन और बिना कुछ इंस्टॉल किए। प्लेयर के ऊपर की छोटी-सी पिक्सेल दुनिया संगीत के साथ झूमती है और "
                   "स्टेशन कहाँ का है, उसके हिसाब से बदलती है। “चलाएँ” दबाएँ या किसी देश से शुरुआत करें।"),
        "popular_countries": "लोकप्रिय देश",
        "all_countries": "सभी देश ({n})",
        "handpicked": "चुने हुए स्टेशन",
        "index_title": f"देश के अनुसार रेडियो — {{n}} देशों के लाइव स्टेशन | {BRAND}",
        "index_desc": ("{n} देशों का लाइव रेडियो, ब्राज़ील से जापान तक। कोई देश चुनें, सबसे ज़्यादा सुने जाने वाले स्टेशन "
                       "देखें और ब्राउज़र में मुफ़्त सुनें।"),
        "index_h2": "देश के अनुसार रेडियो",
        "index_p": ("{n} देशों का लाइव रेडियो। हर देश का पेज सबसे ज़्यादा सुने जाने वाले स्टेशनों से शुरू होता है; ऊपर का "
                    "प्लेयर सभी को चलाता है।"),
        "radio_by_country": "देश के अनुसार रेडियो",
        "country_title": (f"{{country}} रेडियो ऑनलाइन — मुफ़्त सुनें | {BRAND}", f"{{country}} रेडियो ऑनलाइन | {BRAND}",
                          f"{{country}} रेडियो | {BRAND}", "{country} रेडियो"),
        "country_desc": "{top} और {country} के दूसरे रेडियो स्टेशन ऑनलाइन सुनें, ब्राउज़र में मुफ़्त।",
        "country_desc2": " सबसे ज़्यादा सुने जाने वाले पहले, शैली और शहर के साथ।",
        "country_h2": "{country} के रेडियो स्टेशन",
        "country_p": "{country} के सबसे ज़्यादा सुने जाने वाले स्टेशन अभी: {top}।",
        "country_genres": " लोकप्रिय शैलियाँ: {genres}।",
        "country_p2": ("लाइव सुनने के लिए ऊपर की सूची से कोई स्टेशन चुनें। Radio Browser में, जो स्टेशनों की खुली डायरेक्टरी "
                       "है और जिसे Dalga इस्तेमाल करता है, इस देश के {count} स्टेशन हैं; प्लेयर वे स्टेशन दिखाता है जिन्हें "
                       "ब्राउज़र चला सकता है।"),
        "country_list": "{country} के स्टेशन",
        "more_countries": "दूसरे देश",
        "station_title": (f"{{name}} — ऑनलाइन सुनें, {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — ऑनलाइन रेडियो | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "{name} ऑनलाइन सुनें ({place}){what}। ब्राउज़र में मुफ़्त, बिना कुछ इंस्टॉल किए{extra}।",
        "station_desc_short": "{name} ऑनलाइन सुनें ({place}){what}। मुफ़्त, बिना इंस्टॉल किए{extra}।",
        "station_what": ": {what}",
        "station_extra_guide": ", साथ में प्रोग्राम गाइड",
        "station_extra_song": " और अभी बजता गाना",
        "station_extra_song_alone": ", साथ में अभी बजता गाना",
        "station_h2": "{name} के बारे में",
        "station_p_tags": "{name} एक रेडियो स्टेशन है ({place})। श्रोताओं के टैग: {tags}।",
        "station_p_plain": "{name} एक रेडियो स्टेशन है ({place})।",
        "station_p_handpicked": "{name} एक रेडियो स्टेशन है ({place}): {tagline}। शैलियाँ: {genres}।",
        "station_p_play": ("लाइव सुनने के लिए ऊपर “चलाएँ” दबाएँ। Dalga Playful Radio स्टेशन की अपनी स्ट्रीम चलाता है, मुफ़्त "
                           "और बिना कुछ इंस्टॉल किए{extra}।"),
        "station_play_guide": "; प्रोग्राम गाइड बताता है कि अभी क्या चल रहा है और आगे क्या आएगा",
        "f_country": "देश", "f_city": "शहर", "f_genres": "शैलियाँ", "f_language": "भाषा",
        "f_stream": "फ़ॉर्मेट", "f_site": "वेबसाइट", "official_site": "आधिकारिक वेबसाइट",
        "more_from": "{country} के और स्टेशन",
        "f_rank": "{country} में लोकप्रियता", "f_votes": "श्रोताओं के वोट", "f_checked": "स्ट्रीम जाँच की तारीख़", "similar": "मिलते-जुलते स्टेशन",
        "own_h3": 'क्या यह आपका स्टेशन है?', "own_p": 'यह बैज अपनी वेबसाइट पर लगाएँ: यह श्रोताओं को इस पेज पर लाता है।',
        "radio_by_genre": 'शैली के अनुसार रेडियो', "genres_title": (f'शैली के अनुसार रेडियो — ऑनलाइन स्टेशन | {BRAND}', f'शैली के अनुसार रेडियो | {BRAND}'),
        "genres_desc": 'जैज़ और रॉक से लेकर समाचार और शास्त्रीय संगीत तक, शैली के अनुसार लाइव रेडियो, दुनिया भर से। ब्राउज़र में मुफ़्त।',
        "genres_p": 'कोई शैली चुनें और दुनिया भर के सबसे ज़्यादा सुने जाने वाले स्टेशन देखें।',
        "genre_title": (f'{{genre}} रेडियो ऑनलाइन — दुनिया भर के स्टेशन | {BRAND}', f'{{genre}} रेडियो ऑनलाइन | {BRAND}'),
        "genre_desc": '{top} और दुनिया भर के दूसरे {genre} रेडियो स्टेशन लाइव सुनें। ब्राउज़र में मुफ़्त, कुछ इंस्टॉल नहीं करना।',
        "genre_h2": '{genre} रेडियो', "genre_p": 'दुनिया भर के लाइव {genre} रेडियो, सबसे ज़्यादा सुने जाने वाले पहले। सुनने के लिए कोई स्टेशन चुनें।',
        "cg_title": (f'{{country}} के {{genre}} रेडियो स्टेशन — ऑनलाइन सुनें | {BRAND}', f'{{country}} के {{genre}} रेडियो स्टेशन | {BRAND}'),
        "cg_desc": '{top} और {country} के दूसरे {genre} रेडियो स्टेशन लाइव सुनें। ब्राउज़र में मुफ़्त, कुछ इंस्टॉल नहीं करना।',
        "cg_h2": '{country} के {genre} रेडियो स्टेशन', "cg_p": '{country} के लाइव {genre} रेडियो, सबसे ज़्यादा सुने जाने वाले पहले। सुनने के लिए कोई स्टेशन चुनें।',
        "city_title": (f'{{city}} रेडियो स्टेशन — ऑनलाइन सुनें | {BRAND}', f'{{city}} रेडियो स्टेशन | {BRAND}'),
        "city_desc": '{top} और {city} के दूसरे रेडियो स्टेशन लाइव सुनें। ब्राउज़र में मुफ़्त, कुछ इंस्टॉल नहीं करना।',
        "city_h2": '{city} के रेडियो स्टेशन', "city_p": '{city} के लाइव रेडियो, सबसे ज़्यादा सुने जाने वाले पहले। सुनने के लिए कोई स्टेशन चुनें।', "radio_by_city": 'शहर के अनुसार',
        "freq_title": (f'{{city}} की रेडियो फ़्रीक्वेंसी — लाइव सुनें | {BRAND}', f'{{city}} की रेडियो फ़्रीक्वेंसी | {BRAND}'),
        "freq_desc": '{city} की रेडियो फ़्रीक्वेंसी: {top} और दूसरे स्टेशन, हर एक अपने स्रोत के साथ। ब्राउज़र में मुफ़्त, लाइव सुनें।',
        "freq_h2": '{city} की रेडियो फ़्रीक्वेंसी', "freq_p": '{city} के रेडियो स्टेशन, फ़्रीक्वेंसी के क्रम में ({n} स्टेशन)। सुनने के लिए कोई स्टेशन चुनें।',
        "freq_note": 'हर फ़्रीक्वेंसी स्टेशन की अपनी वेबसाइट या किसी आधिकारिक सूची से है, लिंक साथ में है।', "freq_crumb": 'फ़्रीक्वेंसी',
        "home": "होम",
        "ad_label": "विज्ञापन",
    },
    # Persian as the app speaks it (public/js/lang/fa.js: "تو", "ایستگاه", "برنامه‌ی پخش"), right to left like Arabic.
    # The ezafe joins a name without changing it ("ایستگاه‌های {country}"). Addresses use the English names.
    "fa": {
        "locale": "fa_IR",
        "rtl": True, "en_slugs": True,
        "thousands": ",", "and": " و ", "comma": "، ",
        "place_in_parens": True,
        "home_title": f"{SITE_NAME} — رادیو آنلاین رایگان از سراسر جهان",
        "home_desc": ("رادیوی زنده از {n} کشور در یک پخش‌کننده‌ی پیکسلی بامزه. ایستگاهی انتخاب کن و گوش بده، با برنامه‌ی پخش "
                      "و آهنگی که پخش می‌شود. بدون نصب."),
        "home_h2": "رادیوی زنده از سراسر جهان",
        "home_p": ("Dalga Playful Radio ایستگاه‌های رادیویی {n} کشور را مستقیم از جریان پخش خود هر ایستگاه پخش می‌کند: "
                   "رایگان، بدون ثبت‌نام و بدون نصب. دنیای پیکسلی کوچکی بالای پخش‌کننده با موسیقی تکان می‌خورد و بسته به "
                   "اینکه ایستگاه از کجاست تغییر می‌کند. «پخش» را بزن یا از یک کشور شروع کن."),
        "popular_countries": "کشورهای محبوب",
        "all_countries": "همه‌ی کشورها ({n})",
        "handpicked": "ایستگاه‌های دست‌چین",
        "index_title": f"رادیو بر اساس کشور — ایستگاه‌های زنده از {{n}} کشور | {BRAND}",
        "index_desc": ("رادیوی زنده از {n} کشور، از برزیل تا ژاپن. کشوری انتخاب کن تا پرشنونده‌ترین ایستگاه‌هایش را ببینی و "
                       "رایگان در مرورگرت گوش بدهی."),
        "index_h2": "رادیو بر اساس کشور",
        "index_p": ("رادیوی زنده از {n} کشور. صفحه‌ی هر کشور با پرشنونده‌ترین ایستگاه‌ها شروع می‌شود؛ پخش‌کننده‌ی بالای صفحه "
                    "همه را پخش می‌کند."),
        "radio_by_country": "رادیو بر اساس کشور",
        "country_title": (f"رادیو {{country}} آنلاین — رایگان گوش بده | {BRAND}", f"رادیو {{country}} آنلاین | {BRAND}",
                          f"رادیو {{country}} | {BRAND}", "رادیو {country}"),
        "country_desc": "{top} و ایستگاه‌های دیگر {country} را آنلاین و رایگان در مرورگرت گوش بده.",
        "country_desc2": " پرشنونده‌ترین‌ها اول، با سبک و شهر.",
        "country_h2": "ایستگاه‌های رادیویی {country}",
        "country_p": "پرشنونده‌ترین ایستگاه‌های {country} در حال حاضر: {top}.",
        "country_genres": " سبک‌های محبوب: {genres}.",
        "country_p2": ("یک ایستگاه را از فهرست بالا انتخاب کن تا زنده گوش بدهی. در Radio Browser، فهرست باز ایستگاه‌ها که "
                       "Dalga از آن استفاده می‌کند، {count} ایستگاه از این کشور ثبت شده است؛ پخش‌کننده آن‌هایی را نشان "
                       "می‌دهد که مرورگر می‌تواند پخش کند."),
        "country_list": "ایستگاه‌های {country}",
        "more_countries": "کشورهای دیگر",
        "station_title": (f"{{name}} — آنلاین گوش بده، {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — رادیو آنلاین | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "{name} را آنلاین گوش بده ({place}){what}. رایگان در مرورگرت، بدون نصب{extra}.",
        "station_desc_short": "{name} را آنلاین گوش بده ({place}){what}. رایگان و بدون نصب{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": "، با برنامه‌ی پخش",
        "station_extra_song": " و آهنگی که الان پخش می‌شود",
        "station_extra_song_alone": "، با آهنگی که الان پخش می‌شود",
        "station_h2": "درباره‌ی {name}",
        "station_p_tags": "{name} یک ایستگاه رادیویی است ({place}). برچسب‌های شنوندگان: {tags}.",
        "station_p_plain": "{name} یک ایستگاه رادیویی است ({place}).",
        "station_p_handpicked": "{name} یک ایستگاه رادیویی است ({place}): {tagline}. سبک‌ها: {genres}.",
        "station_p_play": ("برای گوش دادن زنده، «پخش» را در بالا بزن. Dalga Playful Radio جریان پخش خود ایستگاه را پخش "
                           "می‌کند، رایگان و بدون نصب{extra}."),
        "station_play_guide": "؛ برنامه‌ی پخش نشان می‌دهد الان چه پخش می‌شود و بعد چه می‌آید",
        "f_country": "کشور", "f_city": "شهر", "f_genres": "سبک‌ها", "f_language": "زبان",
        "f_stream": "فرمت", "f_site": "وب‌سایت", "official_site": "وب‌سایت رسمی",
        "more_from": "ایستگاه‌های دیگر {country}",
        "f_rank": "محبوبیت در {country}", "f_votes": "رأی شنوندگان", "f_checked": "تاریخ بررسی پخش", "similar": "ایستگاه‌های مشابه",
        "own_h3": 'این ایستگاه مال توست؟', "own_p": 'این نشان را روی سایتت بگذار: شنونده\u200cها را به این صفحه می\u200cآورد.',
        "radio_by_genre": 'رادیو بر اساس سبک', "genres_title": (f'رادیو بر اساس سبک — ایستگاه\u200cهای آنلاین | {BRAND}', f'رادیو بر اساس سبک | {BRAND}'),
        "genres_desc": 'رادیوی زنده بر اساس سبک، از جاز و راک تا خبر و موسیقی کلاسیک، از سراسر جهان. رایگان در مرورگر.',
        "genres_p": 'یک سبک انتخاب کن تا پرشنونده\u200cترین ایستگاه\u200cهای آن را از سراسر جهان ببینی.',
        "genre_title": (f'رادیو {{genre}} آنلاین — ایستگاه\u200cهای سراسر جهان | {BRAND}', f'رادیو {{genre}} آنلاین | {BRAND}'),
        "genre_desc": '{top} و ایستگاه\u200cهای دیگر {genre} را زنده از سراسر جهان گوش بده. رایگان در مرورگر، بدون نصب.',
        "genre_h2": 'رادیو {genre}', "genre_p": 'رادیوی زنده {genre} از سراسر جهان، پرشنونده\u200cترین\u200cها اول. برای گوش دادن یک ایستگاه انتخاب کن.',
        "cg_title": (f'رادیو {{genre}} {{country}} آنلاین | {BRAND}', f'رادیو {{genre}} {{country}} | {BRAND}'),
        "cg_desc": '{top} و ایستگاه\u200cهای دیگر {genre} {country} را زنده گوش بده. رایگان در مرورگر، بدون نصب.',
        "cg_h2": 'رادیو {genre} {country}', "cg_p": 'رادیوی زنده {genre} {country}، پرشنونده\u200cترین\u200cها اول. برای گوش دادن یک ایستگاه انتخاب کن.',
        "city_title": (f'رادیو {{city}} آنلاین | {BRAND}', f'رادیو {{city}} | {BRAND}'),
        "city_desc": '{top} و ایستگاه\u200cهای دیگر {city} را زنده گوش بده. رایگان در مرورگر، بدون نصب.',
        "city_h2": 'رادیو {city}', "city_p": 'رادیوی زنده {city}، پرشنونده\u200cترین\u200cها اول. برای گوش دادن یک ایستگاه انتخاب کن.', "radio_by_city": 'بر اساس شهر',
        "freq_title": (f'فرکانس رادیوهای {{city}} — پخش زنده | {BRAND}', f'فرکانس رادیوهای {{city}} | {BRAND}'),
        "freq_desc": 'فرکانس رادیوهای {city}، {country}: {top} و دیگران، هر کدام با منبعش. زنده و رایگان در مرورگر گوش بده.',
        "freq_h2": 'فرکانس رادیوهای {city}', "freq_p": 'رادیوهای {city}، به ترتیب فرکانس ({n} ایستگاه). برای گوش دادن یک ایستگاه انتخاب کن.',
        "freq_note": 'هر فرکانس از وب\u200cسایت خود ایستگاه یا از یک فهرست رسمی است و پیوندش کنارش آمده.', "freq_crumb": 'فرکانس\u200cها',
        "home": "خانه",
        "ad_label": "تبلیغات",
    },
    # Azerbaijani as the app speaks it (public/js/lang/az.js: "sən", "radio/stansiya", "Oxut"). Suffixes follow vowel
    # harmony, so no line puts one on a country's or a station's name ("{country}: onlayn radio").
    "az": {
        "locale": "az_AZ",
        "thousands": ".", "and": " və ",
        "place_in_parens": True,   # taglines keep their capital: most start with a name ("Azərbaycanın…", "Bakıdan…")
        "slug_letters": {"ə": "e", "Ə": "E"},
        "home_title": f"{SITE_NAME} — Bütün dünyadan pulsuz onlayn radio",
        "home_desc": ("{n} ölkədən canlı radio, əyləncəli piksel pleyerdə. Stansiya seç və dinlə, yayım proqramı və indi "
                      "səslənən mahnı ilə. Heç nə quraşdırmaq lazım deyil."),
        "home_h2": "Bütün dünyadan canlı radio",
        "home_p": ("Dalga Playful Radio {n} ölkənin radio stansiyalarını birbaşa hər stansiyanın öz yayımından səsləndirir: "
                   "pulsuz, qeydiyyatsız və quraşdırmadan. Pleyerin üstündəki balaca piksel dünya musiqi ilə hərəkət edir və "
                   "stansiyanın haradan olmasına görə dəyişir. “Oxut” düyməsini bas və ya bir ölkədən başla."),
        "popular_countries": "Populyar ölkələr",
        "all_countries": "Bütün ölkələr ({n})",
        "handpicked": "Seçilmiş stansiyalar",
        "index_title": f"Ölkələr üzrə radio — {{n}} ölkədən canlı stansiyalar | {BRAND}",
        "index_desc": ("{n} ölkədən canlı radio, Braziliyadan Yaponiyaya qədər. Ölkə seç, ən çox dinlənən stansiyaları gör və "
                       "brauzerdə pulsuz dinlə."),
        "index_h2": "Ölkələr üzrə radio",
        "index_p": ("{n} ölkədən canlı radio. Hər ölkənin səhifəsi ən çox dinlənən stansiyalarla başlayır; yuxarıdakı pleyer "
                    "hamısını səsləndirir."),
        "radio_by_country": "Ölkələr üzrə radio",
        "country_title": (f"{{country}}: onlayn radio — pulsuz dinlə | {BRAND}", f"{{country}}: onlayn radio | {BRAND}",
                          f"{{country}}: radio | {BRAND}", "{country}: radio"),
        "country_desc": "{country}: {top} və digər radio stansiyalarını onlayn, brauzerdə pulsuz dinlə.",
        "country_desc2": " Ən çox dinlənənlər əvvəldə, janr və şəhərlə.",
        "country_h2": "Onlayn radio: {country}",
        "country_p": "Hazırda ən çox dinlənən stansiyalar: {top}.",
        "country_genres": " Populyar janrlar: {genres}.",
        "country_p2": ("Canlı dinləmək üçün yuxarıdakı siyahıdan bir stansiya seç. Stansiyalar açıq kataloq olan Radio "
                       "Browser-dən gəlir, orada bu ölkədən {count} stansiya var; pleyer brauzerin səsləndirə bildiklərini "
                       "göstərir."),
        "country_list": "Bu ölkənin stansiyaları",
        "more_countries": "Digər ölkələr",
        "station_title": (f"{{name}} — onlayn dinlə, {{country}} | {BRAND}", f"{{name}} — {{country}} | {BRAND}",
                          f"{{name}} — onlayn radio | {BRAND}", f"{{name}} | {BRAND}", "{name}"),
        "live": "",
        "station_desc": "{name} onlayn ({place}){what}. Brauzerdə pulsuz dinlə, quraşdırmadan{extra}.",
        "station_desc_short": "{name} onlayn ({place}){what}. Pulsuz dinlə{extra}.",
        "station_what": ": {what}",
        "station_extra_guide": ". Yayım proqramı da var",
        "station_extra_song": " və indi səslənən mahnı görünür",
        "station_extra_song_alone": ". İndi səslənən mahnı da görünür",
        "station_h2": "Stansiya haqqında: {name}",
        "station_p_tags": "{name} — radio stansiyası ({place}). Dinləyici teqləri: {tags}.",
        "station_p_plain": "{name} — radio stansiyası ({place}).",
        "station_p_handpicked": "{name} — radio stansiyası ({place}): {tagline}. Janrlar: {genres}.",
        "station_p_play": ("Canlı dinləmək üçün yuxarıdakı “Oxut” düyməsini bas. Dalga Playful Radio stansiyanın öz yayımını "
                           "səsləndirir, pulsuz və quraşdırmadan{extra}."),
        "station_play_guide": "; yayım proqramı indi nəyin səsləndiyini və sonra nəyin gələcəyini göstərir",
        "f_country": "Ölkə", "f_city": "Şəhər", "f_genres": "Janrlar", "f_language": "Dil",
        "f_stream": "Format", "f_site": "Sayt", "official_site": "Rəsmi sayt",
        "more_from": "Bu ölkədən daha çox stansiya",
        "f_rank": "Ölkədə populyarlıq", "f_votes": "Dinləyici səsləri", "f_checked": "Yayım yoxlanılıb", "similar": "Oxşar stansiyalar",
        "own_h3": 'Bu sənin stansiyandır?', "own_p": 'Bu nişanı saytına qoy: dinləyiciləri bu səhifəyə gətirir.',
        "radio_by_genre": 'Janrlar üzrə radio', "genres_title": (f'Janrlar üzrə radio — onlayn stansiyalar | {BRAND}', f'Janrlar üzrə radio | {BRAND}'),
        "genres_desc": 'Cazdan və rokdan xəbərlərə və klassik musiqiyə qədər janrlar üzrə canlı radio, bütün dünyadan. Brauzerdə pulsuz.',
        "genres_p": 'Bir janr seç və bütün dünyadan ən çox dinlənən stansiyalarını gör.',
        "genre_title": (f'{{Genre}}: bütün dünyadan onlayn radio | {BRAND}', f'{{Genre}}: onlayn radio | {BRAND}'),
        "genre_desc": '{top} və digər {genre} stansiyalarını bütün dünyadan canlı dinlə. Brauzerdə pulsuz, quraşdırmadan.',
        "genre_h2": '{Genre}: onlayn radio', "genre_p": 'Bütün dünyadan canlı {genre} radiosu, ən çox dinlənənlər əvvəldə. Dinləmək üçün bir stansiya seç.',
        "cg_title": (f'{{Genre}}: onlayn radio — {{country}} | {BRAND}', f'{{Genre}} — {{country}} | {BRAND}'),
        "cg_desc": '{top} və digər {genre} stansiyalarını canlı dinlə — {country}. Brauzerdə pulsuz, quraşdırmadan.',
        "cg_h2": '{Genre}: onlayn radio — {country}', "cg_p": 'Canlı {genre} radiosu — {country}, ən çox dinlənənlər əvvəldə. Dinləmək üçün bir stansiya seç.',
        "city_title": (f'{{city}}: onlayn radio — pulsuz dinlə | {BRAND}', f'{{city}}: onlayn radio | {BRAND}'),
        "city_desc": '{top} və digər {city} stansiyalarını canlı dinlə — {country}. Brauzerdə pulsuz, quraşdırmadan.',
        "city_h2": '{city}: onlayn radio', "city_p": 'Canlı radio — {city}, {country}, ən çox dinlənənlər əvvəldə. Dinləmək üçün bir stansiya seç.', "radio_by_city": 'Şəhərlər üzrə',
        "freq_title": (f'{{city}}: radio tezlikləri — canlı dinlə | {BRAND}', f'{{city}}: radio tezlikləri | {BRAND}'),
        "freq_desc": 'Radio tezlikləri — {city}, {country}: {top} və digərləri, hər biri mənbəyi ilə. Brauzerdə pulsuz, canlı dinlə.',
        "freq_h2": '{city}: radio tezlikləri', "freq_p": 'Radio — {city}, {country}, tezliyə görə ({n} stansiya). Dinləmək üçün bir stansiya seç.',
        "freq_note": 'Hər tezlik stansiyanın öz saytından və ya rəsmi siyahıdan götürülüb, linki yanındadır.', "freq_crumb": 'Tezliklər',
        "home": "Ana səhifə",
        "ad_label": "Reklamlar",
    },
}
LANG_NAME = {"en": "English", "tr": "Türkçe", "es": "Español", "pt": "Português", "sv": "Svenska", "ar": "العربية",
             "fr": "Français", "de": "Deutsch", "it": "Italiano", "nl": "Nederlands", "ja": "日本語", "ko": "한국어",
             "zh": "中文", "ru": "Русский", "uk": "Українська",
             "pl": "Polski", "el": "Ελληνικά", "id": "Bahasa Indonesia", "vi": "Tiếng Việt",
             "hi": "हिन्दी", "fa": "فارسی", "az": "Azərbaycanca"}   # each in its own words, for the language links
# countries whose stations get pages in their language too (besides English); the rest have English station pages
COUNTRY_LANG = {"TR": "tr", **dict.fromkeys("AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE".split(), "es"),
                **dict.fromkeys("BR PT AO MZ CV GW ST TL".split(), "pt"), **dict.fromkeys("SE AX".split(), "sv"),
                **dict.fromkeys("EG SA AE IQ JO LB SY KW QA BH OM YE LY SD PS MR SO".split(), "ar"),
                **dict.fromkeys("FR MC CA HT SN CI CM CD CG MG ML BF NE TD GN BJ TG GA CF RW BI SC RE GP MQ GF "
                                "YT PF NC PM WF BL MF".split(), "fr"),
                **dict.fromkeys("MA DZ TN DJ KM".split(), ("ar", "fr")),   # the Maghreb, Djibouti, Comoros: both
                **dict.fromkeys("DE AT LI".split(), "de"), **dict.fromkeys("IT SM VA".split(), "it"),
                "CH": ("de", "fr", "it"), "LU": ("fr", "de"),
                **dict.fromkeys("NL SR AW CW SX BQ".split(), "nl"), "BE": ("nl", "fr"), "JP": "ja",
                **dict.fromkeys("KR KP".split(), "ko"), **dict.fromkeys("CN TW HK MO SG".split(), "zh"),
                **dict.fromkeys("RU BY KZ KG".split(), "ru"), "UA": "uk", "PL": "pl", **dict.fromkeys("GR CY".split(), "el"),
                "ID": "id", "VN": "vi", "IN": "hi", **dict.fromkeys("IR AF".split(), "fa"), "AZ": "az"}

# ------------------------------------------------------------------ the text pages (privacy policy, about)
# Plain HTML per language. {mail} is the contact link, {n} the number of countries, {privacy}/{index} addresses.

PRIVACY_PATH = {"en": "/privacy/", "tr": "/tr/gizlilik/"}
ABOUT_PATH = {"en": "/about/", "tr": "/tr/hakkinda/"}

DOCS = {
    "en": {
        "privacy_title": f"Privacy Policy | {SITE_NAME}",
        "privacy_desc": ("What Dalga Playful Radio and its apps for iPhone, iPad and Android keep, which services they talk to, how "
                         "use is counted, and how ads and cookies work."),
        "privacy": """<h1 id="aboutTitle">Privacy policy</h1>
<p class="doc-date">Last updated: {date}</p>
<p>Dalga Playful Radio (dalgaradio.com) is a free website for listening to radio stations from around the world. This page explains what the site keeps, what other services see when you use it, and how ads work here. The Dalga apps for iPhone, iPad and Android each have their own section below. Questions are welcome at {mail}.</p>
<h3>No account, nothing to sign up for</h3>
<p>Dalga has no accounts, sign-up or newsletter. We don't ask for your name, email address or location.</p>
<h3>What stays in your browser</h3>
<p>Your settings are saved in your own browser's local storage, so they are still there on your next visit: language, theme and display choices, volume, favorite and recently played stations, the country you picked, and the notes and outfits your little radio collects. They stay on your device: we never see your lists or settings, only the counts described under "Visitor statistics" below. Clearing this site's data in your browser removes them.</p>
<h3>Services your browser talks to</h3>
<p>To play radio, your browser connects to other services directly. Like any website, each of them sees your IP address and basic browser details:</p>
<ul>
<li>The radio stations themselves: the sound comes straight from each station's own stream server or streaming provider.</li>
<li><a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>, the open station directory, for station lists and search, and to count a play when one of its stations starts (which station, nothing about you), as it asks every app to.</li>
<li>Stations' public program guide and song title feeds (for example SomaFM, KEXP, NTS, Radio France and ABC), to show what's on.</li>
<li>Cloudflare, which hosts dalgaradio.com and runs the small helpers that fetch station logos and some program guides. Cloudflare may keep short-lived logs for security and reliability.</li>
<li>Google Fonts and jsDelivr, which deliver the site's fonts, country flags and a streaming library.</li>
</ul>
<h3>Visitor statistics</h3>
<p>To know how many people listen, how they find Dalga and what to improve, dalgaradio.com counts visits with two services:</p>
<ul>
<li><a href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noopener">Cloudflare Web Analytics</a> counts page views, the site you came from, your country, your type of device and browser, and how fast the page loaded. It sets no cookies, keeps nothing in your browser and doesn't follow you to other sites.</li>
<li><a href="https://marketingplatform.google.com/about/analytics/" target="_blank" rel="noopener">Google Analytics</a> counts the pages you open and a few things you do on the radio: the station that plays or fails to play (its name and country), the tab or country you open, that you searched (only how many results came up and any country you named, never the words you typed), the language you pick, a favorite you add and the sleep timer you set. It uses cookies (such as <code>_ga</code>) to tell one visit from another. Your browser sends Google your IP address, which Google Analytics uses to work out your approximate location without storing it. Google signals, which would link visits to Google accounts, is off, and detailed data is deleted after 14 months.</li>
</ul>
<p>Neither service learns your name or email address, and we can't tell who you are from them. You can block Google Analytics with Google's <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">opt-out browser add-on</a>.</p>
<h3>Ads</h3>
<p>Dalga is free because of ads from Google AdSense. They appear between the station shelves, and also beside the player on wide screens or under the station information on smaller ones. They are never inside the player and don't play sound.</p>
<ul>
<li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
<li>Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the Internet.</li>
<li>You can opt out of personalised advertising in Google's <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Ads Settings</a>. You can also opt out of some other vendors' cookies for personalised advertising at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">www.aboutads.info</a> (in Europe, <a href="https://www.youronlinechoices.eu/" target="_blank" rel="noopener">www.youronlinechoices.eu</a>).</li>
<li>Google explains <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how it uses information from sites that use its services</a>.</li>
</ul>
<p>If you opt out, you may still see ads, but they won't be personalised.</p>
<h3>Your choices in Europe, the UK and Switzerland</h3>
<p>If you visit from the European Economic Area, the United Kingdom or Switzerland, Google's consent message (a certified consent management platform) first asks whether ads and Google Analytics may use cookies and personal data. Ads use them for personalisation, and Google Analytics sets its cookies, only if you agree; until then Google Analytics only gets cookieless signals that can't tell visitors apart. You can change your answer at any time. Cloudflare Web Analytics uses no cookies, so it doesn't need to ask.</p>
<button type="button" class="pillbtn" id="consentBtn" hidden>Change your cookie choices</button>
<h3>The Dalga app for iPhone and iPad</h3>
<p>The app works like the website: no account, and stations play straight from their own streams. Station lists come from dalgaradio.com; logos and what's on come from the stations themselves. What's different:</p>
<ul>
<li><strong>On your devices.</strong> Your favorites, recent stations, settings, notes and the little radio's wardrobe are kept in the app. If you use iCloud, they sync between your iPhone and iPad through your own iCloud account. We can't see them.</li>
<li><strong>Counting, with Firebase.</strong> Google Analytics for Firebase counts the same things as on the website (a station that plays or fails, the tab or country you open, how many results a search found, a favorite, the sleep timer), plus where you started a station (a shelf, search, favorites or the die), how fast it started, roughly how long it played and the settings you change. It uses an ID made for this install. As on the website, Google signals is off and detailed data is deleted after 14 months.</li>
<li><strong>The game, with GameAnalytics.</strong> <a href="https://www.gameanalytics.com/trust/privacy-notice" target="_blank" rel="noopener">GameAnalytics</a> counts the little world as a game: notes collected, items unlocked, tour steps, stories, taps on the scene, places, die rolls and outfit changes. With them go Apple's ID for apps from one developer, the device model, the iOS version and when you use the app.</li>
<li><strong>Crash reports.</strong> If the app crashes, Firebase Crashlytics gets a report: what went wrong in the code, the device model, the iOS version and the install ID.</li>
<li><strong>Settings from Firebase.</strong> Firebase Remote Config lets us adjust small things, like timing, without an app update.</li>
<li><strong>It asks first in Europe.</strong> If your iPhone's region is in the EEA, the UK or Switzerland, a window asks when you first open the app. Counting and crash reports each wait for their own yes, and nothing is sent before it. Elsewhere both are on. Either way you can switch each one off in the app's Settings at any time.</li>
<li><strong>No advertising ID, no tracking.</strong> The app doesn't use Apple's advertising identifier and doesn't track you across other companies' apps or websites, so it never asks to. It never sends song titles, the words you search for, your name or your precise location. Firebase and GameAnalytics work out your approximate location (your country or city) from your IP address.</li>
<li><strong>The song finder.</strong> On a station that doesn't say what's playing, the app can name the song with Apple's ShazamKit. It listens to the stream, never the microphone: Apple gets a short fingerprint of the sound, not a recording. The songs it finds stay on your phone, and Firebase only counts how often it looks and finds. "Find songs by ear" in Settings turns it off.</li>
<li><strong>The alarm.</strong> When you set a radio alarm, iOS asks once whether Dalga may set alarms. It rings with a Dalga chime; tap Listen and your station plays. Your alarms stay on your phone and aren't counted.</li>
</ul>
<h3>The Dalga app for Android</h3>
<p>The Android app works like the iPhone app above: no account, the same counting with Firebase and GameAnalytics, the same crash reports and settings from Firebase, the same window when your phone's region is in the EEA, the UK or Switzerland, and the same switches in Settings. What's different on Android:</p>
<ul>
<li><strong>On your phone.</strong> Your favorites, recent stations, settings, notes and the little radio's wardrobe are kept in the app. If your phone backs up its apps to your Google account, they go into that backup, so a new phone can get them back. We can't see them.</li>
<li><strong>Android's details, not Apple's.</strong> GameAnalytics and crash reports get the device model and the Android version. Firebase and GameAnalytics each use an ID made for this install.</li>
<li><strong>No advertising ID, no tracking.</strong> The app doesn't use Google's advertising ID and doesn't track you across other companies' apps or websites.</li>
<li><strong>No song finder or alarm.</strong> The Android app has neither, so it never listens to a stream to name a song.</li>
</ul>
<h3>Children</h3>
<p>Dalga is a site for a general audience and isn't directed at children under 13 (16 in some countries). We don't knowingly collect personal information from children.</p>
<h3>Changes and contact</h3>
<p>If this policy changes, the new version will be on this page with a new date. For questions or requests, email {mail}.</p>""",
        "about_title": f"About {SITE_NAME} — Free Live Radio in Pixels",
        "about_desc": ("Dalga Playful Radio: free live radio from {n} countries, drawn in pixels. How it works, where the "
                       "stations come from, and how to get in touch."),
        "about": """<h1 id="aboutTitle">About Dalga</h1>
<p>Dalga Playful Radio is a free website for listening to live radio from {n} countries, drawn in pixels. Pick a station and it plays: no sign-up, nothing to install.</p>
<h3>How it works</h3>
<ul>
<li>Stations play straight from their own streams. Dalga doesn't record, store or change them.</li>
<li>The stations come from <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>, an open directory run by its community, plus a hand-picked selection.</li>
<li>Program guides and song titles come from each station's public feeds, so what you see is what the station publishes.</li>
<li>A little pixel world above the player moves with the music and changes with where the station is.</li>
</ul>
<h3>Free, with a few ads</h3>
<p>Dalga is free to use. To keep it that way, it shows a few ads from Google AdSense: between the station shelves, beside the player on wide screens, and under the station information on smaller ones. They are never inside the player and never play sound. The <a href="{privacy}">privacy policy</a> explains how ads use cookies.</p>
<h3>Where the numbers come from</h3>
<ul>
<li><strong>Popularity</strong> is a station's place in its country's list by Radio Browser's clicks over the last day: the order the player shows them in.</li>
<li><strong>Listener votes</strong> are Radio Browser's: listeners vote for stations in the apps that use it.</li>
<li><strong>Stream checked</strong> is the day Radio Browser last found the stream working. Stations it can't reach are left out of the lists.</li>
<li><strong>Frequency</strong>, where a station has one, is what its own site (or its country's frequency register) says, linked on its page.</li>
</ul>
<h3>Stations</h3>
<p>Missing a station, or found one that doesn't play? Most stations come from Radio Browser, where anyone can add or fix one at <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">radio-browser.info</a>. For anything else, write to us.</p>
<h3>Contact</h3>
<p>Email: {mail}</p>
<p><a class="about-more" href="{index}">Radio by country ›</a></p>""",
    },
    "tr": {
        "privacy_title": f"Gizlilik Politikası | {SITE_NAME}",
        "privacy_desc": ("Dalga Playful Radio ve iPhone, iPad ve Android uygulamaları neleri saklar, hangi hizmetlere bağlanır, "
                         "kullanım nasıl sayılır, reklamlar nasıl çalışır."),
        "privacy": """<h1 id="aboutTitle">Gizlilik politikası</h1>
<p class="doc-date">Son güncelleme: {date}</p>
<p>Dalga Playful Radio (dalgaradio.com), dünyanın dört bir yanından radyo dinlemek için ücretsiz bir web sitesi. Bu sayfa sitenin neleri sakladığını, siteyi kullanırken başka hizmetlerin neleri gördüğünü ve reklamların burada nasıl çalıştığını anlatır. iPhone, iPad ve Android için Dalga uygulamalarının her birinin kendi bölümü aşağıda. Soruların için: {mail}.</p>
<h3>Hesap yok, üyelik yok</h3>
<p>Dalga'da hesap, üyelik ya da bülten yok. Adını, e-posta adresini ya da konumunu sormayız.</p>
<h3>Tarayıcında kalanlar</h3>
<p>Ayarların, bir sonraki ziyaretinde de yerinde olsun diye kendi tarayıcının yerel depolamasına kaydedilir: dil, tema ve görünüm seçimlerin, ses düzeyi, favori ve son dinlediğin radyolar, seçtiğin ülke, küçük radyonun topladığı notalar ve kıyafetler. Bunlar cihazında kalır: listelerini ve ayarlarını görmeyiz, yalnızca aşağıda "Ziyaret istatistikleri" bölümünde anlatılan sayımları görürüz. Tarayıcında bu sitenin verilerini silersen bunlar da silinir.</p>
<h3>Tarayıcının bağlandığı hizmetler</h3>
<p>Radyo çalmak için tarayıcın başka hizmetlere doğrudan bağlanır. Her web sitesinde olduğu gibi, bunların her biri IP adresini ve temel tarayıcı bilgilerini görür:</p>
<ul>
<li>Radyo istasyonlarının kendisi: ses doğrudan her istasyonun kendi yayın sunucusundan ya da yayın sağlayıcısından gelir.</li>
<li>İstasyon listeleri ve arama için açık istasyon rehberi <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>. Rehberdeki bir istasyon çalmaya başlayınca, rehberin her uygulamadan istediği gibi bu dinleme ona sayılır (hangi istasyon olduğu, senin hakkında bir şey değil).</li>
<li>Şu an ne çaldığını göstermek için istasyonların herkese açık yayın akışı ve şarkı bilgisi kaynakları (örneğin SomaFM, KEXP, NTS, Radio France ve ABC).</li>
<li>Cloudflare: dalgaradio.com'u barındırır, istasyon logolarını ve bazı yayın akışlarını getiren küçük yardımcıları çalıştırır. Güvenlik ve sorunsuz çalışma için kısa süreli kayıtlar tutabilir.</li>
<li>Google Fonts ve jsDelivr: sitenin yazı tiplerini, ülke bayraklarını ve bir yayın kitaplığını sunar.</li>
</ul>
<h3>Ziyaret istatistikleri</h3>
<p>Kaç kişinin dinlediğini, Dalga'yı nasıl bulduklarını ve neyi iyileştirmemiz gerektiğini bilmek için dalgaradio.com ziyaretleri iki hizmetle sayar:</p>
<ul>
<li><a href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noopener">Cloudflare Web Analytics</a> sayfa görüntülemelerini, geldiğin siteyi, ülkeni, cihaz ve tarayıcı türünü ve sayfanın ne kadar hızlı açıldığını sayar. Çerez kullanmaz, tarayıcında hiçbir şey saklamaz ve seni başka sitelerde izlemez.</li>
<li><a href="https://marketingplatform.google.com/about/analytics/" target="_blank" rel="noopener">Google Analytics</a> açtığın sayfaları ve radyoda yaptığın birkaç şeyi sayar: çalan ya da çalamayan istasyonu (adı ve ülkesiyle), açtığın sekmeyi ya da ülkeyi, arama yaptığını (yalnızca kaç sonuç çıktığını ve aramada geçen bir ülkeyi; yazdığın kelimeleri asla), seçtiğin dili, eklediğin favoriyi ve kurduğun uyku zamanlayıcısını. Ziyaretleri birbirinden ayırmak için çerez (örneğin <code>_ga</code>) kullanır. Tarayıcın Google'a IP adresini gönderir; Google Analytics bunu yaklaşık konumunu bulmak için kullanır ama saklamaz. Ziyaretleri Google hesaplarına bağlayan Google sinyalleri kapalı, ayrıntılı veriler 14 ay sonra silinir.</li>
</ul>
<p>İki hizmet de adını ya da e-posta adresini öğrenmez; bunlardan kim olduğunu anlayamayız. Google Analytics'i Google'ın <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">devre dışı bırakma eklentisiyle</a> engelleyebilirsin.</p>
<h3>Reklamlar</h3>
<p>Dalga'nın ücretsiz olmasını Google AdSense reklamları sağlıyor. Reklamlar istasyon rafları arasında, ayrıca geniş ekranlarda çaların yanında, küçük ekranlarda istasyon bilgilerinin altında görünür. Hiçbir zaman çaların içinde olmaz ve ses çalmaz.</p>
<ul>
<li>Google dahil üçüncü taraf sağlayıcılar, bu siteye ya da başka sitelere önceki ziyaretlerine göre reklam göstermek için çerez kullanır.</li>
<li>Google'ın reklam çerezlerini kullanması, Google'ın ve iş ortaklarının sana bu siteye ve/veya internetteki başka sitelere yaptığın ziyaretlere göre reklam göstermesini sağlar.</li>
<li>Kişiselleştirilmiş reklamları Google'ın <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Reklam Ayarları</a> sayfasından kapatabilirsin. Bazı başka sağlayıcıların kişiselleştirilmiş reklam çerezlerini de <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">www.aboutads.info</a> adresinden (Avrupa'da <a href="https://www.youronlinechoices.eu/" target="_blank" rel="noopener">www.youronlinechoices.eu</a>) kapatabilirsin.</li>
<li>Google, <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">hizmetlerini kullanan sitelerden gelen bilgileri nasıl kullandığını</a> anlatıyor.</li>
</ul>
<p>Kapatsan da reklam görebilirsin, ama bunlar kişiselleştirilmiş olmaz.</p>
<h3>Avrupa, Birleşik Krallık ve İsviçre'deki seçimlerin</h3>
<p>Avrupa Ekonomik Alanı, Birleşik Krallık ya da İsviçre'den giriyorsan, Google'ın onay mesajı (sertifikalı bir onay yönetim platformu) önce reklamların ve Google Analytics'in çerez ve kişisel veri kullanıp kullanamayacağını sorar. Reklamlar bunları kişiselleştirme için ancak sen kabul edersen kullanır, Google Analytics de çerezlerini ancak o zaman koyar; o zamana kadar Google Analytics'e yalnızca ziyaretçileri birbirinden ayıramayan, çerezsiz sinyaller gider. Cevabını istediğin zaman değiştirebilirsin. Cloudflare Web Analytics çerez kullanmadığı için sormaz.</p>
<button type="button" class="pillbtn" id="consentBtn" hidden>Çerez seçimlerini değiştir</button>
<h3><span lang="en">iPhone</span> ve <span lang="en">iPad</span> için Dalga uygulaması</h3>
<p>Uygulama da web sitesi gibi çalışır: hesap yok, istasyonlar doğrudan kendi yayınlarından çalar. İstasyon listeleri dalgaradio.com'dan, logolar ve yayın bilgileri istasyonların kendisinden gelir. Farklı olanlar:</p>
<ul>
<li><strong>Cihazlarında kalanlar.</strong> Favorilerin, son dinlediğin radyolar, ayarların, notaların ve küçük radyonun gardırobu uygulamada saklanır. iCloud kullanıyorsan bunlar kendi iCloud hesabın üzerinden iPhone ve iPad'in arasında eşitlenir. Biz bunları göremeyiz.</li>
<li><strong>Firebase ile sayım.</strong> Google Analytics for Firebase web sitesindekiyle aynı şeyleri sayar (çalan ya da çalamayan istasyon, açtığın sekme ya da ülke, bir aramada kaç sonuç çıktığı, eklediğin favori, uyku zamanlayıcısı); ayrıca bir istasyonu nereden başlattığını (raf, arama, favoriler ya da zar), ne kadar hızlı açıldığını, yaklaşık ne kadar çaldığını ve değiştirdiğin ayarları. Uygulamanın bu kurulumu için üretilen bir kimlik kullanır. Web sitesinde olduğu gibi Google sinyalleri kapalı, ayrıntılı veriler 14 ay sonra silinir.</li>
<li><strong>Oyun tarafı, GameAnalytics ile.</strong> <a href="https://www.gameanalytics.com/trust/privacy-notice" target="_blank" rel="noopener">GameAnalytics</a> küçük dünyayı bir oyun olarak sayar: toplanan notalar, açılan eşyalar, tur adımları, hikâyeler, sahneye dokunuşlar, gidilen yerler, zar atışları ve kıyafet değişiklikleri. Bunlarla birlikte Apple'ın aynı geliştiricinin uygulamalarına verdiği kimlik, cihaz modeli, iOS sürümü ve uygulamayı ne zaman kullandığın gider.</li>
<li><strong>Çökme raporları.</strong> Uygulama çökerse Firebase Crashlytics'e bir rapor gider: kodda neyin ters gittiği, cihaz modeli, iOS sürümü ve kurulum kimliği.</li>
<li><strong>Firebase'den ayarlar.</strong> Firebase Remote Config, zamanlama gibi küçük şeyleri uygulamayı güncellemeden ayarlamamıza yarar.</li>
<li><strong>Avrupa'da önce sorar.</strong> iPhone'unun bölgesi Avrupa Ekonomik Alanı, Birleşik Krallık ya da İsviçre'deyse, uygulamayı ilk açtığında bir pencere sorar. Sayım da çökme raporları da ayrı ayrı senin evetini bekler; o zamana kadar hiçbir şey gönderilmez. Başka yerlerde ikisi de açıktır. Her durumda ikisini de uygulamanın Ayarlar'ından istediğin zaman ayrı ayrı kapatabilirsin.</li>
<li><strong>Reklam kimliği yok, izleme yok.</strong> Uygulama Apple'ın reklam kimliğini kullanmaz ve seni başka şirketlerin uygulamalarında ya da sitelerinde izlemez; bu yüzden izleme izni de istemez. Şarkı adlarını, aramada yazdığın kelimeleri, adını ya da tam konumunu asla göndermez. Firebase ve GameAnalytics yaklaşık konumunu (ülkeni ya da şehrini) IP adresinden çıkarır.</li>
<li><strong>Şarkı bulucu.</strong> Ne çaldığını söylemeyen bir istasyonda uygulama şarkıyı Apple'ın ShazamKit'iyle bulabilir. Yayını dinler, mikrofonu asla: Apple'a sesin kısa bir parmak izi gider, kayıt değil. Bulduğu şarkılar telefonunda kalır; Firebase yalnızca kaç kez aradığını ve bulduğunu sayar. Ayarlar'daki "Şarkıyı kulaktan bul" ile kapatabilirsin.</li>
<li><strong>Alarm.</strong> Bir radyo alarmı kurduğunda iOS, Dalga'nın alarm kurup kuramayacağını bir kez sorar. Alarm bir Dalga zil sesiyle çalar; Dinle'ye dokununca istasyonun açılır. Alarmların telefonunda kalır ve sayılmaz.</li>
</ul>
<h3><span lang="en">Android</span> için Dalga uygulaması</h3>
<p>Android uygulaması da yukarıdaki iPhone uygulaması gibi çalışır: hesap yok; Firebase ve GameAnalytics ile aynı sayım, aynı çökme raporları ve Firebase'den ayarlar; telefonunun bölgesi Avrupa Ekonomik Alanı, Birleşik Krallık ya da İsviçre'deyse aynı pencere ve Ayarlar'da aynı düğmeler. Android'de farklı olanlar:</p>
<ul>
<li><strong>Telefonunda kalanlar.</strong> Favorilerin, son dinlediğin radyolar, ayarların, notaların ve küçük radyonun gardırobu uygulamada saklanır. Telefonun uygulamalarını Google hesabına yedekliyorsa bunlar da o yedeğe girer; böylece yeni bir telefona geri gelebilir. Biz bunları göremeyiz.</li>
<li><strong>Apple'ınkiler değil, Android'in bilgileri.</strong> GameAnalytics'e ve çökme raporlarına cihaz modeli ve Android sürümü gider. Firebase ve GameAnalytics'in her biri bu kurulum için üretilen bir kimlik kullanır.</li>
<li><strong>Reklam kimliği yok, izleme yok.</strong> Uygulama Google'ın reklam kimliğini kullanmaz ve seni başka şirketlerin uygulamalarında ya da sitelerinde izlemez.</li>
<li><strong>Şarkı bulucu ve alarm yok.</strong> Android uygulamasında ikisi de yok; bu yüzden şarkı adını bulmak için yayını hiç dinlemez.</li>
</ul>
<h3>Çocuklar</h3>
<p>Dalga genel kitleye yönelik bir sitedir; 13 yaşından (bazı ülkelerde 16) küçük çocuklara yönelik değildir. Çocuklardan bilerek kişisel bilgi toplamayız.</p>
<h3>Değişiklikler ve iletişim</h3>
<p>Bu politika değişirse yeni hali, yeni tarihiyle bu sayfada olur. Soruların ve isteklerin için e-posta: {mail}.</p>""",
        "about_title": f"{SITE_NAME} Hakkında — Ücretsiz Canlı Radyo",
        "about_desc": ("Dalga Playful Radio: {n} ülkeden ücretsiz canlı radyo, piksel çizimlerle. Nasıl çalışır, "
                       "istasyonlar nereden gelir, bize nasıl ulaşırsın."),
        "about": """<h1 id="aboutTitle">Dalga hakkında</h1>
<p>Dalga Playful Radio, {n} ülkeden canlı radyoyu piksel çizimlerle dinleyebileceğin ücretsiz bir web sitesi. Bir istasyon seç, hemen çalsın: üyelik yok, kurulum yok.</p>
<h3>Nasıl çalışır</h3>
<ul>
<li>İstasyonlar doğrudan kendi yayınlarından çalar. Dalga yayınları kaydetmez, saklamaz, değiştirmez.</li>
<li>İstasyonlar, topluluğu tarafından yürütülen açık rehber <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>'dan ve elle seçilmiş bir listeden gelir.</li>
<li>Yayın akışları ve şarkı bilgileri istasyonların herkese açık kaynaklarından gelir; yani gördüğün, istasyonun yayımladığıdır.</li>
<li>Çaların üstündeki küçük piksel dünya müzikle birlikte hareket eder, istasyonun ülkesine göre değişir.</li>
</ul>
<h3>Ücretsiz, birkaç reklamla</h3>
<p>Dalga'yı kullanmak ücretsiz. Böyle kalsın diye Google AdSense'ten birkaç reklam gösterir: istasyon rafları arasında, geniş ekranlarda çaların yanında, küçük ekranlarda istasyon bilgilerinin altında. Reklamlar hiçbir zaman çaların içinde olmaz ve ses çalmaz. Reklamların çerezleri nasıl kullandığını <a href="{privacy}">gizlilik politikası</a> anlatıyor.</p>
<h3>Sayılar nereden geliyor</h3>
<ul>
<li><strong>Sıralama</strong>, istasyonun ülkesindeki yeri: Radio Browser'daki son bir günün tıklamalarına göre. Çalar da bu sırayla gösterir.</li>
<li><strong>Dinleyici oyları</strong> Radio Browser'ın: dinleyiciler onu kullanan uygulamalarda istasyonlara oy verir.</li>
<li><strong>Yayın kontrolü</strong>, Radio Browser'ın yayını en son çalışır bulduğu gün. Ulaşamadığı istasyonlar listelerde yer almaz.</li>
<li><strong>Frekans</strong>, varsa, istasyonun kendi sitesinin (ya da ülkesinin frekans kaydının) yazdığıdır; sayfasında bağlantısı var.</li>
</ul>
<h3>İstasyonlar</h3>
<p>Aradığın bir istasyon yok mu, ya da çalmayan bir istasyon mu buldun? İstasyonların çoğu Radio Browser'dan gelir; herkes <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">radio-browser.info</a> adresinde istasyon ekleyip düzeltebilir. Başka her şey için bize yaz.</p>
<h3>İletişim</h3>
<p>E-posta: {mail}</p>
<p><a class="about-more" href="{index}">Ülkelere göre radyolar ›</a></p>""",
    },
}
# the About page in more languages (tools/about_pages.py): the languages most of the site's visitors read. They link to
# the English privacy policy, and say so; their header and footer words are in T.
# a station's frequency on its page (data/station_facts.json): the word for it in every language
FREQ_WORD = {"en": "Frequency", "tr": "Frekans", "es": "Frecuencia", "pt": "Frequência", "sv": "Frekvens", "ar": "التردد",
             "fr": "Fréquence", "de": "Frequenz", "it": "Frequenza", "nl": "Frequentie", "ja": "周波数", "ko": "주파수",
             "zh": "频率", "ru": "Частота", "uk": "Частота", "pl": "Częstotliwość", "el": "Συχνότητα", "id": "Frekuensi",
             "vi": "Tần số", "hi": "फ़्रीक्वेंसी", "fa": "فرکانس", "az": "Tezlik"}
for _lang in T:
    T[_lang]["f_freq"] = FREQ_WORD[_lang]
ABOUT_PATH.update(about_pages.PATHS)
DOCS.update(about_pages.PAGES)
for _lang, _words in about_pages.WORDS.items():
    T[_lang].update(_words)

OTHER_LANGS = "es pt sv ar fr de it nl ja ko zh ru uk pl el id vi hi fa az".split()   # all under /<lang>/radio/
NON_LATIN = {"ar", "fa", "hi", "ru", "uk", "el", "ja", "ko", "zh"}   # languages not written in Latin letters
PREFIX = {"en": "", "tr": "/tr", **{lang: f"/{lang}" for lang in OTHER_LANGS}}
RADIO = {"en": "radio", "tr": "radyo", **dict.fromkeys(OTHER_LANGS, "radio")}


def latin_slug(text, whole_words=False):
    """The address part made from the Latin letters and digits of `text` (letters of other scripts drop out)."""
    text = str(text).replace("ı", "i").replace("İ", "I").replace("ß", "ss").replace("æ", "ae").replace("ø", "o")
    text = text.replace("ł", "l").replace("Ł", "L").replace("đ", "d").replace("&", " and ")
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    if whole_words and len(slug) > 60:
        return slug[:61].rsplit("-", 1)[0]
    return slug[:60].strip("-")


# words that alone don't tell one station from another: an address of only these (or of digits) says nothing
GENERIC = {"radio", "radyo", "fm", "am", "live", "mix", "hit", "hits", "music", "news", "online", "stereo", "the",
           "and", "tv", "station", "channel", "web", "net", "plus", "top", "hd", "aac", "mp3", "kbps", "com"}


def has_words(slug):
    """Does an address say which station it is: a part with 3+ letters that isn't in GENERIC, or a call sign with
    digits in it (ac878)?"""
    for part in slug.split("-"):
        letters = sum(ch.isalpha() for ch in part)
        if part not in GENERIC and (letters >= 3 or (letters >= 2 and len(part) - letters >= 2)):
            return True
    return False


def slugify(text, country=""):
    """An address part for a name. Names in other scripts are written in Latin letters (tools/translit.py):
    /radio/russia/russkoe-radio/, not /radio/russia/station-033fe547/. A name that already has its own Latin
    words next to the other script ("Annaba عنابة", "Radio Svoboda (Радіо Свобода)") keeps just those."""
    plain = latin_slug(text)
    letters = [ch for ch in str(text) if ch.isalpha()]
    others = [ch for ch in letters if translit.foreign(ch)]
    if not others or (len(others) <= 0.6 * len(letters) and has_words(plain)):
        return plain
    kana = any(translit._script(ch) == "KANA" for ch in others)   # Chinese characters in a Japanese name: not Mandarin
    return latin_slug(translit.latin(text, han=not kana and country != "JP"), whole_words=True) or plain


def weak_slug(slug, uuid):
    """An address made before names in other scripts were transliterated, with no word in it: station-63688c44,
    /7/, /fm/ (and the same with a -<uuid> ending that kept two apart)."""
    if slug.endswith("-" + uuid[:6]):
        slug = slug[:-7]
    return slug == f"station-{uuid[:8]}" or not has_words(slug)


def norm_name(name):
    return re.sub(r"[\W_]+", "", str(name).lower())


DUP_TAIL = {"fm", "am", "hd", "radio", "radyo", "online", "live", "stream", "web", "webradio", "official", "oficial"}
_COUNTRY_WORDS = {}


def country_words(code):
    """A country's names and code as address words ("turkey", "turkiye", "tr"): what the directory adds to a
    station's name when the same station is listed twice ("Joy Turk Turkey", "Kiss FM España")."""
    if code not in _COUNTRY_WORDS:
        names = load_names().get(code, {})
        _COUNTRY_WORDS[code] = {code.lower(), latin_slug(EN_SLUG.get(code, "")), *map(latin_slug, names.values())} - {""}
    return _COUNTRY_WORDS[code]


def base_name(name, code=""):
    """One station under the names the directory lists it by: 'Deutschlandfunk | DLF' and 'Deutschlandfunk';
    'JOY TÜRK', 'Joy Türk FM' and 'Joy Turk Turkey'; 'Classic FM' and 'Classic FM HD'. Endings like FM, HD or the
    country's name drop off only while 4+ letters or digits stay ('Joy FM' and 'Joy' are two stations), and a name
    with letters of another script is compared whole."""
    head = re.split(r"\s+[|•·–—-]\s+", str(name))[0]
    words = latin_slug(head).split("-")
    full = "".join(words)
    if not full or any(map(translit.foreign, head)):
        return norm_name(head)
    places = country_words(code) if code else set()
    while len(words) > 1:
        cut = next((k for k in (3, 2, 1) if len(words) > k and "-".join(words[-k:]) in places), 0)
        if (not cut and len(words) > 2 and words[-2].isdigit() and words[-1].isdigit() and len(words[-1]) == 1
                and 87 <= int(words[-2]) <= 108):   # an FM frequency: "KEXP 90.3" is "KEXP"
            cut = 2
        if not cut and words[-1] not in DUP_TAIL:
            break
        words = words[:-(cut or 1)]
    base = "".join(words)
    return base if len(base) >= 4 and "-".join(words) not in places else full   # "Bahrain FM 93.3" isn't "Bahrain"


SCRIPT_HOMES = {"CJK": {"CN", "TW", "HK", "MO", "SG", "JP", "KR", "MY"}, "KANA": {"JP"}, "HANGUL": {"KR", "KP"},
                "THAI": {"TH"}, "LAO": {"LA"}, "KHMER": {"KH"}, "MYANMAR": {"MM"}}


def in_place(name, code):
    """Does a directory station's name fit its country? Radio Browser has entries filed under the wrong one, like
    "香港电台第一台" (Hong Kong) under Afghanistan: a name in Chinese, Japanese, Korean, Thai, Lao, Khmer or Burmese
    letters only belongs to a country that writes them."""
    for ch in str(name):
        if ch.isalpha() and ord(ch) > 0x2FF:
            homes = SCRIPT_HOMES.get(translit._script(ch))
            if homes is not None and code not in homes:
                return False
    return True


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


def ui_text(key, lang):
    """A line of the app's own text (public/js/i18n.js for English, public/js/lang/<lang>.js for the others)."""
    path = os.path.join(server.PUBLIC, "js", "i18n.js" if lang == "en" else os.path.join("lang", f"{lang}.js"))
    with open(path, encoding="utf-8") as fh:
        found = re.search(rf"^\s*{key}: '((?:[^'\\]|\\.)*)',", fh.read(), re.M)
    assert found, f"no {key} in {path}"
    return found.group(1).replace("\\'", "'")


_APP_GENRES = {}


def app_genres():
    """The app's genre rules (js/icons.js: TAG_RULES, LABELS), read from the app itself, so the line a station page is
    born with is the one the app writes there a moment later."""
    if not _APP_GENRES:
        with open(os.path.join(server.PUBLIC, "js", "icons.js"), encoding="utf-8") as fh:
            src = fh.read()
        block = src.split("const TAG_RULES = [", 1)[1].split("\n];", 1)[0]
        # JavaScript's \b and \w (no u flag) know only ASCII letters: so does re.ASCII
        rules = [(m.group(1), re.compile(m.group(2), re.ASCII))
                 for m in re.finditer(r"^\s*\['([\w-]+)',\s*/(.*)/\],", block, re.M)]
        assert len(rules) == block.count("\n  ['"), "a TAG_RULES line this reader doesn't understand"
        labels = src.split("export const LABELS = {", 1)[1].split("\n};", 1)[0]
        _APP_GENRES["rules"] = rules
        _APP_GENRES["labels"] = set(re.findall(r"^\s*'?([\w-]+)'?:", labels, re.M))
    return _APP_GENRES


def app_genre(st):
    """What js/icons.js genreOf says a station is: its own genre for a hand-picked one, else the genre its tags (or
    its name) score highest, earlier tags a little more."""
    g = app_genres()
    tag_genre = lambda tag: next((key for key, rx in g["rules"] if rx.search(str(tag).lower())), None)  # noqa: E731
    own = next((x for x in st.get("genres") or [] if x in g["labels"] and x != "other"), None)
    if own and not str(st.get("id", "")).startswith("rb-"):
        result = own
    else:
        tags = st.get("tags") or st.get("genres") or []
        score = {}
        for i, tag in enumerate(tags):
            key = tag_genre(tag)
            if key:
                score[key] = score.get(key, 0) + (1.5 if key == "faith" else 1) + (len(tags) - i) / (len(tags) * 10)
        result = sorted(score.items(), key=lambda kv: -kv[1])[0][0] if score else tag_genre(st.get("name", ""))
    return "roots" if result == "folk" and st.get("country") and st["country"] != "TR" else result


def player_line(st, lang, country):
    """The player's line under a station's name, as js/app.js writes it before anything plays: a hand-picked station's
    tagline, else "genre · region · country". In the page from the start, it is on a phone's first screen at once:
    written by the app, it came last, and search engines measured the page by it (PageSpeed: 4.2 s, 2026-12-17)."""
    tagline = st.get(f"tagline_{lang}") or (lang == "en" and st.get("tagline"))
    if tagline and not str(st.get("id", "")).startswith("rb-"):
        return tagline
    words = ui_strings(lang)
    genre = app_genre(st)
    label = words.get(f"g_{genre}", genre) if genre else ""
    return " · ".join(x for x in (label, st.get("city", ""), country) if x)


_UI = {}
UI_ENTRY = re.compile(r"""([A-Za-z_]\w*|'[\w-]+')\s*:\s*'((?:[^'\\\n]|\\.)*)'""")


def ui_strings(lang):
    """Every line of the app's own text in `lang`, English where the language has none (as js/i18n.js does)."""
    if lang not in _UI:
        def read(path, start, end):
            with open(os.path.join(server.PUBLIC, "js", path), encoding="utf-8") as fh:
                src = fh.read()
            src = src[src.index(start):]
            src = re.sub(r"^\s*//.*$", "", src[:src.index(end)], flags=re.M)
            return {k.strip("'"): re.sub(r"\\(.)", lambda m: "\n" if m.group(1) == "n" else m.group(1), v)
                    for k, v in UI_ENTRY.findall(src)}
        _UI[lang] = read("i18n.js", "const EN = {", "\n};")
        if lang != "en":
            _UI[lang] = {**_UI[lang], **read(os.path.join("lang", f"{lang}.js"), "export default {", "\n};")}
    return _UI[lang]


_FACTS = {}


def load_facts():
    """{station key: {"frequency", "city", "source", "checked", "also"?}}: what a station's own site (or its country's
    frequency register) says, checked by hand (data/station_facts.json). The key is a Radio Browser uuid, or a
    hand-picked station's id; "also" is the same station in other cities (TRT in İstanbul), each with its own city and
    source. Nothing here is guessed: a station without a published frequency isn't in the file."""
    if not _FACTS and os.path.exists(FACTS_FILE):
        with open(FACTS_FILE, encoding="utf-8") as fh:
            data = json.load(fh)
        for key, f in data["stations"].items():
            for one in [f] + f.get("also", []):
                assert one.get("frequency") and one.get("source", "").startswith("https://"), f"station_facts.json: {key}"
                assert re.fullmatch(r"\d{2,4}(\.\d{1,2})? (FM|AM)", one["frequency"]), f"station_facts.json: {key} {one['frequency']}"
            assert all(one.get("city") for one in f.get("also", [])), f"station_facts.json: {key} also needs a city"
        _FACTS.update(data["stations"])
        FREQ_REGION.update(data.get("regions", {}))
    return _FACTS


def freq_in_name(freq, name):
    """Whether a station's name already says its frequency ("Mega FM 92.7", "Blue FM 100,7", "CAPITAL 958"), or its
    whole megahertz as a brand ("Radio Nova 100" on 100.3: not "Radio Nova 100 100.3 FM")."""
    number = freq.split()[0]
    whole = {number.split(".")[0]} if freq.endswith("FM") and "." in number else set()
    return (any(re.search(rf"(?<![\d.,]){re.escape(v)}(?![\d])", name)
                for v in {number, number.replace(".", ","), number.replace(".", "")})
            or any(re.search(rf"(?<![\d.,]){v}(?![\d.,])", name) for v in whole))


def foot_links(page, lang):
    """The footer's About and Privacy links in the page's language (data-href-<lang> in index.html, which app.js
    renderFootLinks follows when the language changes): a Spanish page linked crawlers to the English About page."""
    def one(m):
        tag = m.group(0)
        own = re.search(rf'\bdata-href-{lang}="([^"]*)"', tag)
        return re.sub(r'\bhref="[^"]*"', f'href="{own.group(1)}"', tag, count=1) if own else tag
    return re.sub(r'<a href="[^"]*"[^>]*\bdata-href-en="[^"]*"[^>]*>', one, page)


def localize_ui(page, lang):
    """The app's own words in the page's language from the start: what js/i18n.js (applyI18n) writes once it runs.
    Search engines read the page before (or without) its scripts, and a German page whose buttons, guide and footer
    say "Program guide" and "Search a station" reads as an English page with a German title."""
    words = ui_strings(lang)
    page = re.sub(r'(<[a-z][\w-]*\b[^>]*\bdata-i18n="([\w-]+)"[^>]*>)([^<]*)(?=<)',
                  lambda m: m.group(1) + (esc(words[m.group(2)]) if m.group(2) in words else m.group(3)), page)
    page = re.sub(r'<[a-z][\w-]*\b[^>]*\bdata-i18n-ph="([\w-]+)"[^>]*>',
                  lambda m: re.sub(r'placeholder="[^"]*"', f'placeholder="{esc(words.get(m.group(1), ""))}"', m.group(0)), page)
    page = re.sub(r'(<[a-z][\w-]*\b[^>]*?)(\s)data-i18n-aria="([\w-]+)"',
                  lambda m: f'{m.group(1)}{m.group(2)}aria-label="{esc(words.get(m.group(3), ""))}" '
                            f'title="{esc(words.get(m.group(3), ""))}" data-i18n-aria="{m.group(3)}"', page)
    return page.replace('<span id="langLabel">EN</span>', f'<span id="langLabel">{lang.upper()}</span>', 1)


def width(text, wide=False):
    """How long a text looks in a search result: with wide, Japanese and Chinese characters count twice, as they
    take about twice the room of a Latin letter (a Japanese title shows about 30 of them)."""
    if not wide:
        return len(text)
    return sum(2 if unicodedata.east_asian_width(ch) in "WF" else 1 for ch in text)


def fit(options, limit=TITLE_MAX, wide=False, **values):
    """The first of `options` (templates, longest wording first) that fits `limit` once filled in; else the last."""
    for option in options:
        text = re.sub(r"\s+", " ", option.format(**values)).strip()
        if width(text, wide) <= limit:
            return text
    return text


def longest(options, limit=DESC_MAX, wide=False):
    """The longest of `options` (whole sentences) that fits `limit`: as much as a search result shows, never cut.
    If none fits, the shortest, cut at a word (clip) as a last resort. Of equal lengths the first one wins."""
    options = [re.sub(r"\s+", " ", o).strip() for o in options]
    fitting = [o for o in options if width(o, wide) <= limit]
    if fitting:
        return max(fitting, key=lambda o: width(o, wide))
    text = min(options, key=lambda o: width(o, wide))
    if not wide:
        return clip(text, limit)
    while width(text, wide) > limit - 1:   # no spaces to cut at: cut by width
        text = text[:-1]
    return text.rstrip("、。・ ") + "…"


def title_name(name):
    """A station's name for a title: directory names come with stray spaces and bars ("  Radio Mix 360   |")."""
    return re.sub(r"\s+", " ", str(name)).strip(" |-–—•·")


# directory tags that say where a station is or how it's sent, not what it plays: Radio Browser's regions, platforms
# and stream formats. Shown as genres they read "GOLD 905 (Singapore): melisten", "Genres: africa, tz, tanzania".
# Country names and codes go too (not_genre), in every language.
NOT_GENRES = {norm_name(t) for t in (
    "africa", "asia", "europe", "america", "américa", "oceania", "caribbean", "antilles", "middle-east", "far-east",
    "central-america", "centroamérica", "south-america", "north-america", "latin-america", "eastern-europe",
    "central-europe", "western-europe", "northern-europe", "southern-europe", "rest-asia", "rest-europe",
    "rest-world", "england", "scotland", "wales", "kktc", "north cyprus",
    "melisten", "acir", "acir online", "mrcrosby", "radio", "internet radio", "web radio", "webradio", "online radio",
    "digital radio", "dab", "dab+", "aac", "aac+", "mp3", "ogg", "24/7", "no ads", "estación", "gachibass", "gachimuchi",
    "cdmx", "nyc")}
GENRE_NAMES = {"indie"}   # genres that are also a country's name somewhere (India in Polish)
_places = None


def not_genre(tag):
    global _places
    if _places is None:
        names = load_names()
        _places = {norm_name(x) for code, row in names.items() for x in [code, *row.values(), *country_slugs(code, names).values()]}
    n = norm_name(tag)
    return (not n or n in NOT_GENRES or (n in _places and n not in GENRE_NAMES)
            or re.match(r"grupo\s", str(tag).strip().lower()) is not None   # a media group ("Grupo Radio Centro"), not a genre
            or re.fullmatch(r"(fm|am)?\d+(fm|am|mhz|khz|kbps|kbit)?", n) is not None)   # "102.5 FM", "974", "192kbps"


def nice_tag(tag):
    """A directory tag as a page shows it, or "" for one that isn't worth showing (too long, or not_genre)."""
    tag = re.sub(r"\s+", " ", str(tag)).strip()
    return tag if len(tag) <= 24 and not not_genre(tag) else ""


def join_words(words, lang):
    words = [w for w in words if w]
    if len(words) <= 1:
        return "".join(words)
    last = T[lang]["and"]
    if lang == "es" and re.match(r"[ií](?![aeiouáéó])", re.sub(r"<[^>]+>", "", words[-1]), re.I):
        last = " e "   # "y" becomes "e" before an i sound: "Radio Uno e Ibiza FM" (not before "ia", nor "Hits")
    return T[lang].get("comma", ", ").join(words[:-1]) + last + words[-1]


def country_lines(lang, c):
    """T[lang] for one country, and how it says "of <country>". Portuguese puts an article before most countries' names
    ("do Brasil", "da Alemanha", "de Portugal"): its lines ending in _of take the preposition L["of"] knows for a
    country, and for the other countries the plain lines do without one ("Rádios ao vivo: Gana")."""
    L = T[lang]
    phrase = L.get("of_phrase", {}).get(c["code"])   # German: the whole "aus der Schweiz", "aus den Niederlanden"
    if phrase:
        return {**L, **{k[:-3]: v for k, v in L.items() if k.endswith("_of")}}, phrase
    prep = L.get("of", {}).get(c["code"])
    if not prep:
        return L, ""
    sep = "" if prep.endswith(("’", "'")) else " "   # French "d’Allemagne"
    return {**L, **{k[:-3]: v for k, v in L.items() if k.endswith("_of")}}, f"{prep}{sep}{c['name'][lang]}"


def lower_first(text):
    """A line after a colon, for languages that go on in lower case there ("…: música nueva"); 'RNE…' stays."""
    return text[:1].lower() + text[1:] if text[1:2].islower() else text


# ------------------------------------------------------------------ data

def load_names():
    """{code: {lang: the country's name}}."""
    with open(NAMES_FILE, encoding="utf-8") as fh:
        data = json.load(fh)
    langs = data.get("langs", ["en", "tr"])
    return {code: dict(zip(langs, row)) for code, row in data["names"].items()}


def fetch_directory(codes, workers=8):
    """{country code: [Radio Browser rows]} for each country's most listened https stations."""
    def one(code):
        query = {"countrycode": code, "hidebroken": "true", "is_https": "true", "order": "clickcount",
                 "reverse": "true", "limit": LIST_LIMIT}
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


def write_directory(out, countries, rows_by_country):
    """Each country's first page of stations as the app shows it, plus the world's and the country list, saved in
    the site: the page reads these from its own address (about 20 KB compressed) instead of downloading the same
    list from Radio Browser, which sends it uncompressed (about 250 KB) from a second and third server.
    js/backend.js uses them while they are under two days old; after that (no deploy since), and for any country
    missing here, it asks Radio Browser live again. Same trimming as the app (server.rb_stations), https only."""
    folder = os.path.join(out, *LIST_DIR)
    os.makedirs(folder, exist_ok=True)
    now = int(time.time())

    def save(name, data):
        with open(os.path.join(folder, name + ".json"), "w", encoding="utf-8", newline="\n") as fh:
            json.dump({"updated": now, **data}, fh, ensure_ascii=False, separators=(",", ":"))

    def page(rows):
        stations = [st for st in server.rb_stations(rows, "atlas") if st["stream"].startswith("https://")]
        return {"stations": stations, "next": LIST_LIMIT if len(rows) >= LIST_LIMIT else None}

    for code, rows in rows_by_country.items():
        save(code, page(rows))
    try:   # the World tab's "most listened" list; without it the page simply asks live
        save("world", page(server.rb_get("/json/stations/search", {
            "hidebroken": "true", "is_https": "true", "order": "clickcount", "reverse": "true", "limit": LIST_LIMIT})))
    except Exception as exc:
        print("  seo: no saved world list:", repr(exc)[:80])
    save("countries", {"countries": countries})
    print(f"Directory: {len(rows_by_country)} country lists (+ world, countries) in {'/'.join(LIST_DIR)}/")


def country_slugs(code, names):
    """A country's address part in each language, from its name there; languages in another script (Arabic) use the
    English one (/ar/radio/egypt/), since "msr" says less than "egypt"."""
    en = EN_SLUG.get(code) or slugify(names[code]["en"]) or code.lower()
    own = lambda lang: "".join(T[lang].get("slug_letters", {}).get(ch, ch) for ch in names[code][lang])  # noqa: E731
    return {lang: en if lang == "en" or T[lang].get("en_slugs") else slugify(own(lang)) or code.lower()
            for lang in T}


def as_station(row):
    """One Radio Browser row as the app's station, or None if a browser can't play it."""
    found = server.rb_stations([row], "atlas") if row else []
    return found[0] if found else None


def build_model(handpicked, countries, rows_by_country, names, limit=None, earlier=None, extra=None):
    """Countries (most stations first) with the stations that get a page: the hand-picked ones, today's
    TOP_STATIONS most listened, and the pages earlier builds made whose station is still on air (`earlier`:
    {code: {slug: uuid, "pick", or None when only the address is known}}; `extra`: Radio Browser rows, by uuid, of
    those stations that have left their country's first LIST_LIMIT). An address, once made, keeps its station.
    The pages for search results (a station with a checked frequency, or one people opened from Google: index_set) stay
    whatever happens in the list around them. Until 2026-12-31 they went like the others when a country had MAX_PAGES,
    when another entry of the same name was listened to more, or when a check failed on the day of a build."""
    earlier, extra = earlier or {}, extra or {}
    facts, earned = load_facts(), earned_paths()
    recent = time.strftime("%Y-%m-%d", time.gmtime(time.time() - FAIL_DAYS * 86400))
    picks_by_country = {}
    for st in handpicked:
        picks_by_country.setdefault(st.get("country", ""), []).append(st)
    model = []
    for c in countries:
        code = c["code"]
        if code not in names:
            continue
        every = rows_by_country.get(code) or []
        rows = every[:SEO_ROWS]
        info = {r["stationuuid"]: r for r in every}
        directory = server.rb_stations(rows, "atlas")
        picks = picks_by_country.get(code, [])
        if not directory and not picks:
            continue
        entry = {"code": code, "count": c["count"], "name": {lang: names[code][lang] for lang in T},
                 "slug": country_slugs(code, names),
                 "stations": [], "listed": [],
                 # a station's place in the country's list, most listened first (Radio Browser's clicks, last 24 h)
                 "rank": {r["stationuuid"]: i + 1 for i, r in enumerate(every)}}
        used_slugs, used_uuids, taken = set(), set(), {base_name(p["name"], code) for p in picks}
        entry["moved"] = {}   # {earlier address: new one}: pages that move to an address with words (weak_slug)
        for p in picks:
            slug = slugify(p["id"])
            used_slugs.add(slug)
            # its directory entry, if it has one under the same name: for its rank and votes (not its stream)
            row = next((r for r in every if base_name(r.get("name", ""), code) == base_name(p["name"], code)), {})
            entry["stations"].append({"slug": slug, "pick": True, "st": p, "row": row})

        def add(st, slug, kept=False):
            used_slugs.add(slug)
            used_uuids.add(st["uuid"])
            taken.add(base_name(st["name"], code))
            entry["stations"].append({"slug": slug, "pick": False, "kept": kept, "st": st,
                                      "row": info.get(st["uuid"]) or extra.get(st["uuid"]) or {}})

        before = earlier.get(code) or {}
        slug_of = {uuid: slug for slug, uuid in before.items() if uuid and uuid != "pick"}

        def place(st, old=None):
            """The address for a station: the one it had (`old`), unless that has no words and its name now gives
            one, then the page moves (the old address redirects to it: gone_pages). A new address never takes one
            an earlier page of another station had."""
            new = slugify(st["name"], code) or f"station-{st['uuid'][:8]}"
            if old and (new == old or not weak_slug(old, st["uuid"]) or not any(map(translit.foreign, st["name"]))
                        or (weak_slug(new, st["uuid"]) and old != f"station-{st['uuid'][:8]}")):
                return old   # (any letters beat station-<uuid>; otherwise a move must bring a word)
            if new in used_slugs or before.get(new) not in (None, st["uuid"]):
                new = f"{new}-{st['uuid'][:6]}"
            if old:
                entry["moved"][old] = new
            return new

        def for_search(uuid, slug):
            return uuid in facts or any(f"{country_path(entry, lang)}{slug}/" in earned for lang in station_langs(code))

        def on_air(row, searched):
            return row.get("lastcheckok", 1) or (searched and str(row.get("lastcheckoktime") or "")[:10] >= recent)

        # {name: the station for search results that has it}: another entry of that name doesn't take its place
        named = {}
        for slug, uuid in before.items():
            row = info.get(uuid) or extra.get(uuid)
            if row and row.get("countrycode") == code and for_search(uuid, slug) and on_air(row, True):
                named.setdefault(base_name(row.get("name", ""), code), uuid)

        top = 0
        for st in directory:
            entry["listed"].append(st)
            name = base_name(st["name"], code)
            if (top >= TOP_STATIONS or name in taken or named.get(name, st["uuid"]) != st["uuid"]
                    or not page_worthy(st["name"]) or not in_place(st["name"], code)):
                continue
            slug = place(st, slug_of.get(st["uuid"]))
            if slug in used_slugs:
                slug = f"{slug}-{st['uuid'][:6]}"
            add(st, slug)
            top += 1

        # earlier pages whose station has dropped out of today's most listened: kept while the station is still in
        # the directory and plays (those for search results, then most listened first, MAX_PAGES directory pages a
        # country at most). The others become redirects to their country (gone_pages).
        by_slug = {}   # addresses read from the sitemap have no uuid: find their station by its name's slug
        if any(uuid is None for uuid in before.values()):
            for r in every:
                st = as_station(r)
                if st:
                    for name in (latin_slug(st["name"]), slugify(st["name"], code)):
                        for key in (name, f"station-{st['uuid'][:8]}", f"{name}-{st['uuid'][:6]}"):
                            by_slug.setdefault(key, st)
        kept = []
        for slug, uuid in before.items():
            if slug in used_slugs or uuid == "pick":
                continue
            st = as_station(info.get(uuid) or extra.get(uuid)) if uuid else by_slug.get(slug)
            row = (info.get(st["uuid"]) or extra.get(st["uuid"]) or {}) if st else {}
            searched = bool(st) and for_search(st["uuid"], slug)
            if (st and st["country"] == code and st["stream"].startswith("https://") and on_air(row, searched)
                    and page_worthy(st["name"]) and in_place(st["name"], code)):
                kept.append((not searched, -(row.get("clickcount") or 0), slug, st))
        for hidden, _, slug, st in sorted(kept, key=lambda k: k[:3]):
            if hidden and len(entry["stations"]) - len(picks) >= MAX_PAGES:
                break
            if slug not in used_slugs and st["uuid"] not in used_uuids and base_name(st["name"], code) not in taken:
                add(st, place(st, slug), kept="listed" if hidden else "search")
        entry["langs"] = [lang for lang in T if len(entry["stations"]) > SMALL_COUNTRY or lang in station_langs(code)]
        model.append(entry)
        if limit and len(model) >= limit:
            break
    return model


def fit_budget(out, model):
    """Keep the whole site under FILE_BUDGET files, with HUB_RESERVE of them free: with every page in place, drop kept
    station pages (those beyond today's TOP_STATIONS), least listened first and those for search results last, a
    station's pages in every language together, until it fits. Their addresses then redirect like any page that's gone (gone_pages), and the next build
    doesn't bring them back. Today's most listened and the hand-picked stations always stay (they may use the
    reserve, never FILE_BUDGET). Returns the stations dropped and the files counted."""
    have = sum(len(files) for _, _, files in os.walk(out))   # the app, its data, the directory lists, so far
    total = (have + len(T) * (2 + len(HUB_RULES) + 1) + sum(len(c["langs"]) for c in model) + LATER_FILES   # homes,
             # country lists, genre pages and their list (at most), countries
             + sum(len(station_langs(c["code"])) for c in model for s in c["stations"]))
    kept = sorted(((s["kept"] == "search", s["row"].get("clickcount") or 0, c["code"], s["slug"], id(s))
                   for c in model for s in c["stations"] if s.get("kept")))
    drop = set()
    for _, _, code, _, key in kept:
        if total <= FILE_BUDGET - HUB_RESERVE:
            break
        drop.add(key)
        total -= len(station_langs(code))
    if total > FILE_BUDGET:
        raise RuntimeError(f"{total:,} files even without kept pages, over FILE_BUDGET ({FILE_BUDGET:,}): "
                           "fewer pages a country (TOP_STATIONS) or fewer languages")
    for c in model:
        c["stations"] = [s for s in c["stations"] if id(s) not in drop]
    return len(drop), total


# ------------------------------------------------------------------ pages from one build to the next
# Each build saves the station and country pages it made (STATE_PATH, served with the site) and the next one reads
# that back from the live site. A station page stays while its station is in the directory, even after it drops
# out of its country's TOP_STATIONS (build_model), and an address that does go answers with a redirect to its
# country, or to the page of a station with the same name that replaced it, instead of a 404 (gone_pages), so what
# search engines have indexed doesn't come and go. The one planned
# exception: a page whose address has no words in it (station-63688c44, /7/, made before names in other scripts were
# transliterated) moves to its name's address, and the old one redirects to the new page (build_model, place).

def fetch_live(url):
    """A file from the live site; None if it isn't there (404). Any other trouble fails the build after a few tries,
    as Radio Browser does: building without it would forget every earlier page."""
    err = None
    for attempt in range(3):
        try:
            return server.get_bytes(f"{url}?build={int(time.time())}", timeout=20)
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                return None
            err = exc
        except Exception as exc:  # try again, then report
            err = exc
        time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"can't read {url} ({err!r}); its earlier pages are needed to build")


def indexnow(site, urls):
    """Tell Bing, Yandex, Naver, Seznam… (IndexNow; Google doesn't take part) about pages whose text changed. These
    are the previous build's changes, which are live by now: this build's own are sent by the next one, as a search
    engine that came at once would find the old page, or none. Only from the real site's builds (Cloudflare,
    branch main); trouble here never stops a build."""
    if not urls or os.environ.get("CF_PAGES") != "1" or os.environ.get("CF_PAGES_BRANCH", "main") != "main":
        return
    host = urlsplit(site).hostname
    for start in range(0, len(urls), INDEXNOW_MAX):
        body = json.dumps({"host": host, "key": INDEXNOW_KEY, "keyLocation": f"{site}/{INDEXNOW_KEY}.txt",
                           "urlList": urls[start:start + INDEXNOW_MAX]}).encode()
        req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, method="POST",
                                     headers={"Content-Type": "application/json; charset=utf-8"})
        try:
            with urllib.request.urlopen(req, timeout=30) as res:
                print(f"  seo: IndexNow took {len(urls[start:start + INDEXNOW_MAX])} changed pages ({res.status})")
        except Exception as exc:  # 4xx/5xx or no answer: the sitemap still has them
            print(f"  seo: IndexNow didn't take {len(urls[start:start + INDEXNOW_MAX])} pages ({exc!r})"[:160])


def codes_by_slug(names):
    """{(language, a country's address part in it): the country's code}."""
    return {(lang, slug): code for code in names for lang, slug in country_slugs(code, names).items()}


def hub_paths(paths, names):
    """{address: its country's code} for the genre, city and frequencies pages among `paths` ("" for a world genre's)."""
    code_of, out = codes_by_slug(names), {}
    for path in paths:
        lang = path_lang(path)
        parts = [p for p in path.split("/") if p][1 if PREFIX[lang] else 0:]
        genre = GENRE_DIR.get(lang, "genre")
        if len(parts) not in (3, 4) or parts[0] != RADIO[lang]:
            continue
        if len(parts) == 3 and parts[1] == genre:
            out[path] = ""
        elif (len(parts) == 4 and parts[2] in (genre, CITY_DIR.get(lang, "city"), FREQ_DIR.get(lang, "frequencies"))
              and (lang, parts[1]) in code_of):
            out[path] = code_of[(lang, parts[1])]
    return out


def pages_from_paths(paths, names):
    """{code: {"slug": …, "stations": {slug: None}}} for the country and station addresses among `paths`."""
    code_of = codes_by_slug(names)
    out = {}
    for path in paths:
        parts = [p for p in path.split("/") if p]
        lang = path_lang(path)
        parts = parts[1:] if PREFIX[lang] else parts
        if len(parts) not in (2, 3) or parts[0] != RADIO[lang] or (lang, parts[1]) not in code_of:
            continue
        code = code_of[(lang, parts[1])]
        entry = out.setdefault(code, {"slug": country_slugs(code, names), "stations": {}})
        if len(parts) == 3:
            entry["stations"].setdefault(parts[2], None)
    return out


def previous_pages(site, names):
    """What the live site publishes now: ({code: {"slug": {lang: slug}, "stations": {slug: uuid, "pick" or None}}},
    {gone path: [where it points, since]}, {path: [hash of its text, the day that last changed]}, [the addresses whose
    text that build changed: live now, so this build tells search engines about them (indexnow)], {a genre, city or
    frequencies page: its country's code} (hub_paths), the ones in LOST_FILE no build has redirected yet included), {the
    addresses that are or were in search results since most pages say noindex (index_set)}."""
    raw = fetch_live(f"{site}/{'/'.join(STATE_PATH)}")
    if raw is not None:
        data = json.loads(raw)
        prev, gone = data.get("countries", {}), data.get("gone", {})
        # addresses added to LOST_FILE since: the ones no build has made or redirected yet join the earlier pages,
        # so each gets its station's page back if it's still on air, else a redirect (never a 404 again)
        added, new = 0, [p for p in lost_paths() if p not in gone]
        for code, e in pages_from_paths(new, names).items():
            if code not in prev:   # a country the live site has no pages for: only the languages its lost ones had
                used = {lang for lang, s in e["slug"].items() for p in new
                        if path_lang(p) == lang and p.startswith(f"{PREFIX[lang]}/{RADIO[lang]}/{s}/")}
                prev[code] = {"slug": {lang: e["slug"][lang] for lang in used}, "stations": {}}
            for slug in e["stations"]:
                if slug not in prev[code].setdefault("stations", {}):
                    prev[code]["stations"][slug] = None
                    added += 1
        if added:
            print(f"  seo: {added} lost addresses from {os.path.basename(LOST_FILE)} join the earlier pages")
        changed = data.get("changed", {})
        # (the state has "shown" since 2026-12-31; before that, the live sitemaps say which pages search engines may show)
        shown = set(data["shown"] if "shown" in data else sitemap_paths(site, hidden=False))
        return prev, gone, changed, data.get("fresh", []), hub_paths([*changed, *new], names), shown
    # the first build that keeps pages: the addresses in the live sitemap (no uuids: build_model finds the stations
    # by name), and the ones Search Console listed as lost before pages were kept (LOST_FILE)
    paths = sitemap_paths(site) + lost_paths()
    print(f"  seo: no {'/'.join(STATE_PATH)} online yet; earlier pages from the sitemap ({len(paths)} addresses)")
    return pages_from_paths(paths, names), {}, {}, [], hub_paths(paths, names), set()


def sitemap_paths(site, hidden=True):
    """The addresses in the live site's sitemaps; hidden=False leaves out the ones that say noindex (RECHECK_SITEMAP)."""
    raw = fetch_live(f"{site}/sitemap.xml")
    if raw and b"<sitemapindex" in raw:   # one sitemap per language and kind (since 2026-12-16)
        raw = b"".join(fetch_live(html.unescape(u)) or b"" for u in re.findall(r"<loc>([^<]+)</loc>", raw.decode("utf-8"))
                       if hidden or not u.endswith(f"/{RECHECK_SITEMAP}"))
    return [urlsplit(html.unescape(u)).path for u in re.findall(r"<loc>([^<]+)</loc>", (raw or b"").decode("utf-8"))]


def lost_paths():
    """The addresses in LOST_FILE (pages search engines know that early builds dropped)."""
    if not os.path.exists(LOST_FILE):
        return []
    with open(LOST_FILE, encoding="utf-8") as fh:
        return [urlsplit(line.strip()).path for line in fh if line.strip() and not line.startswith("#")]


def earned_paths():
    """The addresses in EARNED_FILE (pages people opened from Google)."""
    if not os.path.exists(EARNED_FILE):
        return set()
    with open(EARNED_FILE, encoding="utf-8") as fh:
        return {line.strip() for line in fh if line.strip() and not line.startswith("#")}


def index_set(model, freq_paths):
    """The addresses search engines may show; every other page is made as before, for visitors and links, but says
    noindex and stays out of the sitemaps (Writer.page), but for the temporary RECHECK_SITEMAP. Since 2026-12-23: until then all 13,126 were in the sitemaps,
    most of them a few facts and a list of links. These are the ones with something of their own to say:
    - the homes, the lists of countries, the about and privacy pages
    - a country in English and its own languages, unless it's a SMALL_COUNTRY
    - a station that is hand-picked or has a checked frequency (load_facts), in all its languages
    - the cities' frequencies pages (`freq_paths`)
    - what people found and opened from Google (EARNED_FILE); a station clicked in one language stays in all of its own.
    So not: other stations, countries in other languages, genre and city lists. To show a kind again, add it here."""
    earned, facts = earned_paths(), load_facts()
    same_name = same_name_pages(model)
    built = {station_path(c, s, lang) for c in model for s in c["stations"] for lang in station_langs(c["code"])}
    for path in earned - built:   # a station that has moved since: its new page, where the old one redirects (gone_pages)
        country = path[:path.rstrip("/").rfind("/") + 1]
        if country in same_name:
            earned = earned | {same_station(path, same_name[country])} - {None}
    keep = earned | set(freq_paths) | set(ABOUT_PATH.values()) | set(PRIVACY_PATH.values())
    for lang in T:
        keep |= {home_path(lang), index_path(lang)}
    for c in model:
        langs = station_langs(c["code"])
        if len(c["stations"]) > SMALL_COUNTRY:
            keep |= {country_path(c, lang) for lang in langs}
        for s in c["stations"]:
            paths = {station_path(c, s, lang) for lang in langs}
            if s["pick"] or s["st"].get("uuid") in facts or paths & earned:
                keep |= paths
    return keep


def fetch_by_uuid(uuids):
    """Radio Browser rows, by uuid, for stations with an earlier page that have left their country's first rows."""
    found, uuids = {}, sorted(uuids)
    for i in range(0, len(uuids), 100):
        for attempt in range(3):
            try:
                rows = server.rb_get("/json/stations/byuuid", {"uuids": ",".join(uuids[i:i + 100])})
                break
            except Exception as exc:
                if attempt == 2:
                    raise RuntimeError(f"Radio Browser failed for stations by uuid: {exc!r}") from exc
                time.sleep(2 * (attempt + 1))
        found.update((r["stationuuid"], r) for r in rows)
    return found


def gone_pages(prev, gone, model, built, unchecked, hubs, shown=()):
    """Earlier addresses this build has no page for: {path: [to, since]}. A page that moved to an address with words
    (build_model, entry["moved"]) points at its new address; the others at their country, or at every country when
    the country is gone too. Where a redirect's target has gone since, it points one step up (a station's country),
    so there are no chains and no redirects to nothing. A station page that would point at its country points at a
    page of a station with the same name there instead, when the directory replaced the station with a new entry
    (/radio/belgium/nostalgie-belgique/ to /radio/belgium/nostalgie-belgique-3ca26e/; same_name_pages). An earlier
    genre, city or frequencies page (`hubs`, hub_paths) points at its country, a world genre's at the list of genres.
    A page that comes back stops being one; each stays GONE_DAYS, since search engines keep trying an old address for
    months. GONE_MAX fit in _redirects, so they go in by what they're worth, the newest first: the addresses search
    engines know (`shown` in results, or listed in EARNED_FILE or LOST_FILE), then stations that have a new address,
    then the rest. Those were hidden from search engines, which want nothing more than their 404 to forget them."""
    today = time.strftime("%Y-%m-%d", time.gmtime())
    by_code = {c["code"]: c for c in model}
    same_name = same_name_pages(model)
    out = {path: list(v) for path, v in gone.items()}
    for code, e in prev.items():
        if code in unchecked:   # Radio Browser didn't answer for it, or a --seo-limit build left it out
            continue
        c = by_code.get(code)
        moved = (c or {}).get("moved", {})
        for lang in T:
            if lang not in e["slug"]:   # that build had no pages in this language yet
                continue
            if c and lang not in c["langs"]:   # a small country's page in a language it no longer has: 404 by design
                continue
            old = f"{PREFIX[lang]}/{RADIO[lang]}/{e['slug'][lang]}/"
            to = country_path(c, lang) if c else index_path(lang)
            out.setdefault(old, [to, today])
            if lang in station_langs(code):
                for slug in e.get("stations", {}):
                    if slug in moved:
                        out[f"{old}{slug}/"] = [f"{to}{moved[slug]}/", today]
                    else:
                        out.setdefault(f"{old}{slug}/", [to, today])
    for path, code in hubs.items():
        if code not in unchecked:   # /radio/spain/city/madrid/ to /radio/spain/, /radio/genre/jazz/ to /radio/genre/
            out.setdefault(path, ["/".join(path.split("/")[:-3 if code else -2]) + "/", today])
    oldest = time.strftime("%Y-%m-%d", time.gmtime(time.time() - GONE_DAYS * 86400))
    waiting = {f"{PREFIX[lang]}/{RADIO[lang]}/{prev[code]['slug'][lang]}/" for code in unchecked if code in prev
               for lang in T if lang in prev[code]["slug"]}
    matter = {*shown, *earned_paths(), *lost_paths()}
    result = {}
    for path, (to, since) in out.items():
        if path in built or since < oldest:
            continue
        while to not in built and to not in waiting and to.count("/") > 2:   # gone as well: one step up
            to = to[:to.rstrip("/").rfind("/") + 1]
        if to not in built and to not in waiting:
            to = index_path(path_lang(path))
        if to in same_name and path.count("/") == to.count("/") + 1:   # a station's page, sent to its country
            page = same_station(path, same_name[to])
            if page and page != path and page in built:
                to = page
        result[path] = [to, since]
    # a station's new address is as deep as its old one; its country's isn't
    worth = lambda path: 2 if path in matter else 1 if result[path][0].count("/") == path.count("/") else 0  # noqa: E731
    keep = sorted(sorted(result), key=lambda path: (worth(path), result[path][1]), reverse=True)[:GONE_MAX]
    if len(keep) < len(result):
        print(f"  seo: {len(result) - len(keep)} redirects left out to stay under {GONE_MAX} "
              f"({sum(1 for path in keep if path in matter)} of those kept are addresses search engines know)")
    return {path: result[path] for path in keep}


def same_station(path, pages):
    """The page of the station that replaced the one at `path`, among a country's `pages` (same_name_pages); None if
    there is none."""
    slug = path.rstrip("/").rsplit("/", 1)[1]
    bare = re.sub(r"-[0-9a-f]{6}$", "", slug)
    return (pages.get(slug) or pages.get(bare)   # or the same station under another of its names
            or pages.get("=" + base_name(bare.replace("-", " "), pages["\0code"])))


def same_name_pages(model):
    """{country page: {a station name's address: that station's page}} for this build's station pages, in every
    language they have: where an earlier page whose station has gone finds the station that replaced it. Both the
    name's address and its Latin letters alone count ("nostalgie-belgique"), as the old address may be either, and
    "=" + its base_name, where a page of the same station under another name went (joy-turk-fm to joy-turk). The
    key "\\0code" is the country's code."""
    out = {}
    for c in model:
        for lang in station_langs(c["code"]):
            pages = out.setdefault(country_path(c, lang), {"\0code": c["code"]})
            for s in c["stations"]:
                page = f"{country_path(c, lang)}{s['slug']}/"
                for name in (slugify(s["st"]["name"], c["code"]), latin_slug(s["st"]["name"])):
                    if name:
                        pages.setdefault(name, page)
                pages.setdefault("=" + base_name(s["st"]["name"], c["code"]), page)
    return out


# ------------------------------------------------------------------ addresses

def neighbours(c, model):
    """A country page's "more countries": its region's countries (most stations first), then its continent's, then
    the biggest anywhere, MORE_COUNTRIES in all. Kenya's are Uganda, Tanzania, Ethiopia…, not the United States."""
    cont, sub = REGION_OF.get(c["code"], (None, None))
    rest = [o for o in model if o is not c]   # (model: most stations first)
    near = [o for o in rest if REGION_OF.get(o["code"]) == (cont, sub)]
    wider = [o for o in rest if cont and REGION_OF.get(o["code"], (None,))[0] == cont and o not in near]
    out = []
    for o in near + wider + rest:
        if o not in out:
            out.append(o)
    return out[:MORE_COUNTRIES]


def country_path(c, lang):
    return f"{PREFIX[lang]}/{RADIO[lang]}/{c['slug'][lang]}/"


def country_link(c, lang):
    """Where a link to a country goes from a page in `lang`: its page in that language, or its English one for a
    small country that has none (SMALL_COUNTRY)."""
    return country_path(c, lang if lang in c.get("langs", T) else "en")


def station_langs(code):
    """The languages a country's station pages are in: English, and the country's own ones that have a T."""
    own = COUNTRY_LANG.get(code, ())
    return ("en", *[lang for lang in ((own,) if isinstance(own, str) else own) if lang in T])


def path_lang(path):
    return next((lang for lang in T if PREFIX[lang] and path.startswith(PREFIX[lang] + "/")), "en")


def station_path(c, s, lang):
    return f"{country_path(c, lang)}{s['slug']}/"


# ------------------------------------------------------------------ the phone apps

IOS_APP = "7W5254N928.com.dalgaradio.app"   # its team and bundle id
IOS_LINKS_PATH = (".well-known", "apple-app-site-association")
IOS_LINK_LANGS = ("en", "tr")   # the languages whose addresses the app reads (1.0.0); others would open it on nothing
IOS_LOST_COUNTRIES = {"tr": ("cin", "demokratik-kongo-cumhuriyeti", "filistin", "kongo-cumhuriyeti")}   # it names these differently
ANDROID_APP = "com.dalgaradio.app"
# SHA-256 of the certificates Google Play signs the app with (Play Console, App signing; public by design). Not the
# upload key's: Google signs the app again with its own.
ANDROID_KEYS = (
    "6A:0E:FF:9F:4D:E0:4E:6E:6E:5E:63:BD:46:30:EA:BD:9E:95:37:AC:B0:40:F4:DC:C5:96:D1:74:D7:11:17:AB",
)
ANDROID_LINKS_PATH = (".well-known", "assetlinks.json")
ANDROID_LOST_COUNTRIES = {"tr": ("demokratik-kongo-cumhuriyeti", "kongo-cumhuriyeti")}   # as IOS_LOST_COUNTRIES (Android 16's names)


def app_slugs(st):
    """The addresses the phone apps know a station by. They go by the name's Latin letters alone (latin_slug), so not by
    one written over from another script (slugify)."""
    if not st["id"].startswith("rb-"):
        return {latin_slug(st["id"])}
    name, uuid = latin_slug(st["name"]), st["id"][3:]
    return {name, f"{name}-{uuid[:6]}", f"station-{uuid[:8]}"}


def link_rules(model, app_stations, lost):
    """Which of the site's addresses an app opens when it's installed, as the rules Apple's and Google's files both take:
    the country and station pages of IOS_LINK_LANGS (both apps read those). The rest (genres, cities, frequencies, other
    languages, the home and text pages) stays in the browser, and so does what the app doesn't know: `lost` countries and
    stations it has no name for. The first rule that fits wins. `app_stations`: the apps' own list (app_data.write), or
    None when this build made none."""
    known = {code: set().union(*map(app_slugs, sts)) for code, sts in (app_stations or {}).items()}
    reads = lambda c, s: s["slug"] in (known.get(c["code"], ()) if known else app_slugs(s["st"]))  # noqa: E731
    rules = []
    for lang in IOS_LINK_LANGS:
        top, genre = index_path(lang), GENRE_DIR.get(lang, "genre")
        rules.append({"/": f"{top}{genre}/*", "exclude": True, "comment": "genres"})
        rules += [{"/": f"{top}*/{part}/?*", "exclude": True}
                  for part in (genre, CITY_DIR.get(lang, "city"), FREQ_DIR.get(lang, "frequencies"))]
        rules += [{"/": f"{top}{slug}/*", "exclude": True} for slug in lost.get(lang, ())]
        rules += [{"/": station_path(c, s, lang), "exclude": True}
                  for c in model if lang in station_langs(c["code"]) for s in c["stations"] if not reads(c, s)]
        rules.append({"/": f"{top}?*", "comment": "countries and stations"})
    return rules


def app_links(model, app_stations):
    """apple-app-site-association: the addresses that open the iOS app (Universal Links): link_rules, and any page with
    ?station=<id>."""
    rules = [{"/": "*", "?": {"station": "?*"}, "comment": "a link to any station"}]
    rules += link_rules(model, app_stations, IOS_LOST_COUNTRIES)
    return {"applinks": {"details": [{"appIDs": [IOS_APP], "components": rules}]}}


def android_links(model, app_stations):
    """assetlinks.json: says the Android app is ours, so the addresses its manifest names (0.1.0: all of /radio/ and
    /tr/radyo/) open it (App Links). Android 15 and up also follows link_rules, which only narrow that; older ones don't
    read them. A ?station=<id> link stays in the browser: 0.1.0 doesn't read the station from it. No comments in the
    rules: Google's format names none, and Android drops them all if one field is wrong."""
    relation = "delegate_permission/common.handle_all_urls"
    rules = [{"?": {"station": "?*"}, "exclude": True}]
    rules += [{key: value for key, value in rule.items() if key != "comment"}
              for rule in link_rules(model, app_stations, ANDROID_LOST_COUNTRIES)]
    return [{"relation": [relation],
             "target": {"namespace": "android_app", "package_name": ANDROID_APP, "sha256_cert_fingerprints": list(ANDROID_KEYS)},
             "relation_extensions": {relation: {"dynamic_app_link_components": rules}}}]


def index_path(lang):
    return f"{PREFIX[lang]}/{RADIO[lang]}/"


def home_path(lang):
    return f"{PREFIX[lang]}/" if PREFIX[lang] else "/"


# ------------------------------------------------------------------ page parts

def place_of(st, c, lang):
    city = (st.get("city") or "").strip()
    if T[lang].get("place_in_parens") and "(" in city:   # its lines put the place in brackets already
        city = re.sub(r"\s*\(([^)]*)\)", r", \1", city).strip(" ,")   # "São Paulo (SP)": "São Paulo, SP"
    country = c["name"][lang]
    comma = T[lang].get("comma", ", ")
    for name in c["name"].values():   # "Nairobi, Kenya", "Lima - Peru": the country comes after it anyway
        # (a hyphen only with a space before it: "Île-de-France" is a region, not "Île-de" in France)
        city = re.sub(rf"(?:\s*[,/(–]|\s+-)\s*{re.escape(name)}\)?$", "", city, flags=re.I)
    if not city or norm_name(city) in {norm_name(name) for name in c["name"].values()}:   # "Hong Kong" on /zh/: 香港
        return country
    return T[lang].get("place", "{city}{comma}{country}").format(city=city, comma=comma, country=country)  # ja: 日本・Tokyo


TAG_PLACES = {}   # code -> the cities and regions the directory gives its stations (latin_slug), set by write()


def tag_pairs(s, lang):
    """A station's genres as a page shows them, each with the genre page it belongs to (HUB_RULES key) or None. A
    tag that is a city or region of the station's country ("ciudad de mexico", "guerrero") isn't a genre."""
    st = s["st"]
    if s["pick"]:
        pairs = [(GENRE[lang].get(g, g), g) for g in st.get("genres", [])]
    else:
        city = norm_name(st.get("city") or "")
        places = TAG_PLACES.get(st.get("country"), ())
        raw = [t for t in (nice_tag(t) for t in st.get("tags", []))
               if t and norm_name(t) != city and latin_slug(t) not in places]
        # the directory's English tags in the page's language: "news" is "Nachrichten" on /de/
        pairs = [(GENRE[lang].get(TAG_GENRE.get(t.lower()))
                  or TAG_WORDS.get(TAG_OTHER.get(t.lower()), {}).get(lang) or t if lang != "en" else t, hub_of(t)) for t in raw]
    once = {}   # and each once ("news" and "noticias" on /es/)
    for word, key in pairs:
        once.setdefault(norm_name(word), (word, key))
    return list(once.values())[:4]


def tags_of(s, lang):
    return [word for word, _ in tag_pairs(s, lang)]


TAG_GENRE = {"news": "news", "pop": "pop", "talk": "talk", "rock": "rock", "dance": "dance", "jazz": "jazz",
             "classical": "classical", "classical music": "classical", "folk": "folk", "oldies": "oldies",
             "electronic": "electronic", "electronica": "electronic", "chillout": "chill", "chill": "chill",
             "hip-hop": "hiphop", "hip hop": "hiphop", "hiphop": "hiphop", "world music": "world", "eclectic": "eclectic",
             "arabesk": "arabesk", "pop music": "pop", "rock music": "rock", "news talk": "news", "information": "news",
             "local news": "news", "variety": "eclectic", "talk radio": "talk"}   # directory tag: GENRE key
TAG_OTHER = {"sports": "sports", "sport": "sports", "christian": "christian", "gospel": "christian", "catholic": "christian",
             "christian music": "christian", "islamic": "islamic", "islam": "islamic", "quran": "islamic",
             "religious": "religious", "religion": "religious", "culture": "culture", "hits": "hits", "top 40": "hits",
             "classic rock": "classic rock", "entertainment": "entertainment", "local": "local", "local radio": "local",
             "public radio": "public radio", "public service": "public radio", "christmas": "christmas",
             "christmas music": "christmas"}   # directory tag: TAG_WORDS key
TAG_WORDS = {   # common directory tags no genre page covers, in each page's language (tag_pairs)
    'sports': {'tr': 'spor', 'es': 'deportes', 'pt': 'esportes', 'sv': 'sport', 'ar': 'رياضة', 'fr': 'sport', 'de': 'Sport', 'it': 'sport', 'nl': 'sport', 'ja': 'スポーツ', 'ko': '스포츠', 'zh': '体育', 'ru': 'спорт', 'uk': 'спорт', 'pl': 'sport', 'el': 'αθλητικά', 'id': 'olahraga', 'vi': 'thể thao', 'hi': 'खेल', 'fa': 'ورزش', 'az': 'idman'},
    'christian': {'tr': 'Hristiyan', 'es': 'cristiana', 'pt': 'cristã', 'sv': 'kristen', 'ar': 'مسيحية', 'fr': 'chrétienne', 'de': 'christlich', 'it': 'cristiana', 'nl': 'christelijk', 'ja': 'キリスト教', 'ko': '기독교', 'zh': '基督教', 'ru': 'христианское', 'uk': 'християнське', 'pl': 'chrześcijańskie', 'el': 'χριστιανικό', 'id': 'Kristen', 'vi': 'Cơ Đốc', 'hi': 'ईसाई', 'fa': 'مسیحی', 'az': 'xristian'},
    'islamic': {'tr': 'İslami', 'es': 'islámica', 'pt': 'islâmica', 'sv': 'islamisk', 'ar': 'إسلامي', 'fr': 'islamique', 'de': 'islamisch', 'it': 'islamica', 'nl': 'islamitisch', 'ja': 'イスラム', 'ko': '이슬람', 'zh': '伊斯兰', 'ru': 'исламское', 'uk': 'ісламське', 'pl': 'islamskie', 'el': 'ισλαμικό', 'id': 'Islami', 'vi': 'Hồi giáo', 'hi': 'इस्लामी', 'fa': 'اسلامی', 'az': 'islami'},
    'religious': {'tr': 'dini', 'es': 'religiosa', 'pt': 'religiosa', 'sv': 'religiös', 'ar': 'ديني', 'fr': 'religieuse', 'de': 'religiös', 'it': 'religiosa', 'nl': 'religieus', 'ja': '宗教', 'ko': '종교', 'zh': '宗教', 'ru': 'религиозное', 'uk': 'релігійне', 'pl': 'religijne', 'el': 'θρησκευτικό', 'id': 'religi', 'vi': 'tôn giáo', 'hi': 'धार्मिक', 'fa': 'مذهبی', 'az': 'dini'},
    'culture': {'tr': 'kültür', 'es': 'cultura', 'pt': 'cultura', 'sv': 'kultur', 'ar': 'ثقافة', 'fr': 'culture', 'de': 'Kultur', 'it': 'cultura', 'nl': 'cultuur', 'ja': '文化', 'ko': '문화', 'zh': '文化', 'ru': 'культура', 'uk': 'культура', 'pl': 'kultura', 'el': 'πολιτισμός', 'id': 'budaya', 'vi': 'văn hóa', 'hi': 'संस्कृति', 'fa': 'فرهنگ', 'az': 'mədəniyyət'},
    'hits': {'tr': 'hit şarkılar', 'es': 'éxitos', 'pt': 'sucessos', 'sv': 'hits', 'ar': 'أغاني ناجحة', 'fr': 'tubes', 'de': 'Hits', 'it': 'successi', 'nl': 'hits', 'ja': 'ヒット曲', 'ko': '히트곡', 'zh': '热门歌曲', 'ru': 'хиты', 'uk': 'хіти', 'pl': 'przeboje', 'el': 'επιτυχίες', 'id': 'lagu hits', 'vi': 'bài hit', 'hi': 'हिट गाने', 'fa': 'آهنگ\u200cهای پرطرفدار', 'az': 'hitlər'},
    'classic rock': {'tr': 'klasik rock', 'es': 'rock clásico', 'pt': 'rock clássico', 'sv': 'klassisk rock', 'ar': 'روك كلاسيكي', 'fr': 'rock classique', 'de': 'Classic Rock', 'it': 'rock classico', 'nl': 'classic rock', 'ja': 'クラシックロック', 'ko': '클래식 록', 'zh': '经典摇滚', 'ru': 'классический рок', 'uk': 'класичний рок', 'pl': 'klasyczny rock', 'el': 'κλασικό ροκ', 'id': 'rock klasik', 'vi': 'rock cổ điển', 'hi': 'क्लासिक रॉक', 'fa': 'راک کلاسیک', 'az': 'klassik rok'},
    'entertainment': {'tr': 'eğlence', 'es': 'entretenimiento', 'pt': 'entretenimento', 'sv': 'underhållning', 'ar': 'ترفيه', 'fr': 'divertissement', 'de': 'Unterhaltung', 'it': 'intrattenimento', 'nl': 'entertainment', 'ja': 'エンタメ', 'ko': '엔터테인먼트', 'zh': '娱乐', 'ru': 'развлечения', 'uk': 'розваги', 'pl': 'rozrywka', 'el': 'ψυχαγωγία', 'id': 'hiburan', 'vi': 'giải trí', 'hi': 'मनोरंजन', 'fa': 'سرگرمی', 'az': 'əyləncə'},
    'local': {'tr': 'yerel', 'es': 'local', 'pt': 'local', 'sv': 'lokal', 'ar': 'محلي', 'fr': 'local', 'de': 'lokal', 'it': 'locale', 'nl': 'lokaal', 'ja': '地元', 'ko': '지역', 'zh': '本地', 'ru': 'местное', 'uk': 'місцеве', 'pl': 'lokalne', 'el': 'τοπικό', 'id': 'lokal', 'vi': 'địa phương', 'hi': 'स्थानीय', 'fa': 'محلی', 'az': 'yerli'},
    'public radio': {'tr': 'kamu radyosu', 'es': 'radio pública', 'pt': 'rádio pública', 'sv': 'public service', 'ar': 'إذاعة عامة', 'fr': 'radio publique', 'de': 'öffentlich-rechtlich', 'it': 'radio pubblica', 'nl': 'publieke omroep', 'ja': '公共放送', 'ko': '공영 방송', 'zh': '公共电台', 'ru': 'общественное радио', 'uk': 'суспільне радіо', 'pl': 'radio publiczne', 'el': 'δημόσιο ραδιόφωνο', 'id': 'radio publik', 'vi': 'đài công cộng', 'hi': 'सार्वजनिक रेडियो', 'fa': 'رادیو عمومی', 'az': 'ictimai radio'},
    'christmas': {'tr': 'Noel', 'es': 'Navidad', 'pt': 'Natal', 'sv': 'jul', 'ar': 'عيد الميلاد', 'fr': 'Noël', 'de': 'Weihnachten', 'it': 'Natale', 'nl': 'kerst', 'ja': 'クリスマス', 'ko': '크리스마스', 'zh': '圣诞', 'ru': 'Рождество', 'uk': 'Різдво', 'pl': 'Boże Narodzenie', 'el': 'Χριστούγεννα', 'id': 'Natal', 'vi': 'Giáng sinh', 'hi': 'क्रिसमस', 'fa': 'کریسمس', 'az': 'Milad'},
}

# ------------------------------------------------------------------ genre pages
# /radio/genre/jazz/ (/tr/radyo/tur/caz/, /de/radio/genre/jazz/ …): a genre's most listened station pages from around
# the world, in every language, for the genres many countries play (the GENRE words, so every language has its name).
# Genres that are one country's (arabesk, Turkish classical) wait for pages of a genre in one country.
HUB_RULES = [   # GENRE key, and the directory tags that belong to it (a tag can belong to two: "pop rock")
    ("pop", r"\bpop\b"), ("rock", r"\brock\b"), ("jazz", r"\bjazz\b"),
    ("news", r"\b(news|noticias|nachrichten|haber|actualit[eé]s?|notizie|nieuws|nyheter|новости)\b"), ("talk", r"\btalk\b"),
    ("classical", r"\b(classical|klassik|cl[aá]sica|classique|classica|klassiek|klassisk)\b"),
    ("electronic", r"\b(electronic|electronica|electro|techno|house|trance|edm)\b"),
    ("chill", r"\b(chill|chillout|lounge|ambient|downtempo|lo-?fi)\b"), ("hiphop", r"\b(hip.?hop|rap)\b"),
    ("dance", r"\b(dance|disco)\b"), ("oldies", r"\b(oldies|retro|classic hits|nostalgi[ae]|nostalji)\b"),
    ("folk", r"\b(folk|folklore|folclore|volksmusik|türkü)\b"), ("world", r"\bworld music\b|^world$")]
HUB_MIN, HUB_COUNTRIES, HUB_LIST = 12, 3, 60   # a genre page needs 12 station pages from 3 countries; it lists 60
HUB_KEEP = 4   # a country's genre, city or frequencies page, once made, stays while it has this many stations: the list
# they're counted in changes every day, and with one limit both ways (CG_MIN, CITY_MIN, FREQ_MIN: 8) pages near it
# came and went from build to build, a 404 each time (Search Console, 2026-12-19). Below this it redirects (gone_pages)
SHELF_FIRST = 12   # and the first 12 of them open its shelf in the player (route.shelf)
# a genre in one country (/radio/turkey/genre/arabesk/, /tr/radyo/turkiye/tur/turku/): the country's stations of that
# genre among the LIST_LIMIT most listened the build downloads, whether or not they have a page (those that don't open
# on their country's page, #station=), in English and the country's own languages. Also genres one country plays.
COUNTRY_RULES = HUB_RULES + [("arabesk", r"\barabesk\b"),
                             ("turkish-classical", r"(türk sanat|sanat müziği|\btsm\b|turkish classical|fasıl)")]
CG_MIN, CG_LIST = 8, 40   # stations a genre needs in a country for a page of its own; how many it lists
CG_WORD = {("TR", "folk"): {"tr": "türkü", "en": "Turkish folk"}}   # what a country calls a genre ("türkü radyo")
# the player's shelf (public/js/shelves.js CATS) a genre page opens: the genre the visitor came for
APP_SHELF = {"pop": "pop", "news": "news", "talk": "news", "arabesk": "arabesk", "turkish-classical": "turkish",
             "jazz": "jazz", "classical": "jazz", "rock": "rock", "eclectic": "rock", "hiphop": "urban", "oldies": "oldies",
             "chill": "chill", "electronic": "chill", "dance": "chill", "world": "worldmusic"}


def shelf_item(i):
    """A station of a page's route.shelf: a hand-picked one by its id (the app has it, and shows it rather than its
    directory twin: TRT Türkü is "trt-turku" there, not its Radio Browser entry), a directory one whole."""
    if i["uuid"] is None or (i["s"] and i["s"]["pick"]):
        return {"id": (i["s"] or i)["st"]["id"]}
    return i["st"]


def app_shelf(key, code=None):
    """folk is the bağlama shelf (Türk müziği) in Türkiye, folk & country elsewhere, as in icons.js."""
    return ("turkish" if code == "TR" else "roots") if key == "folk" else APP_SHELF.get(key)

GENRE_DIR = {"tr": "tur", "es": "genero", "pt": "genero", "it": "genere", "pl": "gatunek", "vi": "the-loai", "az": "janr"}


# a city's page (/radio/turkey/city/istanbul/, /tr/radyo/turkiye/sehir/istanbul/): the country's stations from that
# city among the LIST_LIMIT most listened, in English and the country's own languages. Radio Browser's "city" is often
# a region (Bayern, California, São Paulo): those get pages too, as people search for them. The page opens the
# player's search on the city (route.q; app.js, snapToShelf).
CITY_MIN, CITY_LIST = 8, 40
CITY_SHELF = 24   # the first 24 come in the page, for its search to open on at once (route.shelf)
CITY_DIR = {"tr": "sehir", "es": "ciudad", "pt": "cidade", "fr": "ville", "de": "stadt", "it": "citta", "nl": "stad",
            "sv": "stad", "pl": "miasto", "id": "kota", "vi": "thanh-pho", "az": "seher"}
CITY_SKIP = {"england", "scotland", "wales", "northernireland"}   # a whole nation, not a city


# a city's frequencies (/radio/turkey/frequencies/istanbul/, /tr/radyo/turkiye/frekans/istanbul/): the stations whose
# own site, owner's or country's register gives their frequency in that city (data/station_facts.json, "city" or
# "also"), by frequency, each with its source, for a city with FREQ_MIN of them. It hangs under its city page: the one
# of the same name, or the region the directory files the city's stations under (FREQ_REGION: München's frequencies
# under the Bayern page, as Radio Browser's "city" for München's stations is Bayern).
FREQ_MIN = 8
FACT_LINES = 5   # a station page lists at most this many of its cities' frequencies
FREQ_DIR = {"tr": "frekans", "es": "frecuencias", "pt": "frequencias", "fr": "frequences", "de": "frequenzen",
            "it": "frequenze", "nl": "frequenties", "sv": "frekvenser", "pl": "czestotliwosci", "id": "frekuensi",
            "vi": "tan-so", "az": "tezlikler"}
FREQ_REGION = {}   # country code -> {city slug: its region's city page slug}: data/station_facts.json "regions"


def freq_path(c, slug, lang):
    return f"{country_path(c, lang)}{FREQ_DIR.get(lang, 'frequencies')}/{slug}/"


def freq_label(name, freq):
    """A station's name on a frequencies page without another city's frequency in it: "Radio Moda 97.3 FM" on
    Trujillo's 89.1 is "Radio Moda", "Studio 92 (92.5 FM Lima)" is "Studio 92"; "Mega FM 92.7" on 92.7 stays."""
    number = freq.split()[0]
    keep = lambda m: m.group(0) if m.group(1).replace(",", ".") == number else ""  # noqa: E731
    out = re.sub(r"\s*\((\d{2,3}[.,]\d{1,2})[^)]*\)", keep, name)
    out = re.sub(r"\s*(?<![\d.,])(\d{2,3}[.,]\d{1,2})(?:\s*(?:fm|mhz))?(?![\d])", keep, out, flags=re.I)
    return out.strip(" -–") or name


def freq_number(frequency):
    """"92.0 FM" -> its order on a frequencies page: FM up the dial, then AM."""
    number, band = frequency.split()
    return (band != "FM", float(number))


def city_name(raw):
    """A directory city as a page names it: "Madrid, Comunidad de" and "Madrid" are Madrid, "Illes Balears [Islas
    Baleares]" is Illes Balears."""
    return re.split(r"\s*[\[(,]", str(raw or ""))[0].strip()


def city_path(c, slug, lang):
    return f"{country_path(c, lang)}{CITY_DIR.get(lang, 'city')}/{slug}/"


def city_langs(code, name):
    """A city page's languages: the country's station languages, but not one in another script for a city the
    directory spells in Latin letters ("Moskva" on a Russian page)."""
    return [lang for lang in station_langs(code) if lang not in NON_LATIN or not re.search(r"[A-Za-z]", name)]


def hub_of(tag):
    """The genre (page) a directory tag belongs to first, or None."""
    tag = str(tag).lower()
    return next((key for key, rule in COUNTRY_RULES if re.search(rule, tag)), None)


def cg_word(code, key, lang):
    return CG_WORD.get((code, key), {}).get(lang) or GENRE[lang][key]


def cg_path(c, key, lang):
    """A genre's page in one country: /radio/turkey/genre/rock/, /tr/radyo/turkiye/tur/turku/."""
    word = cg_word(c["code"], key, "en" if lang in NON_LATIN or T[lang].get("en_slugs") else lang)
    return f"{country_path(c, lang)}{GENRE_DIR.get(lang, 'genre')}/{latin_slug(word) or latin_slug(GENRE['en'][key])}/"


def genre_keys(name, tags, rules, first=3):
    """The genres a directory station is about: its name says so ("Nostalgie", "Rock Antenne"), or one of its first
    tags does (3; 1 for the closest). Tags further down are often everything a station plays ("news, pop, rock, …")."""
    name = str(name).lower()
    return {key for key, rule in rules if re.search(rule, name) or any(re.search(rule, str(t).lower()) for t in tags[:first])}


def station_hubs(s, first=3):
    """Every genre page a station belongs on."""
    if s["pick"]:
        return set(s["st"].get("genres", [])) & {key for key, _ in HUB_RULES}
    return genre_keys(s["st"]["name"], s["st"].get("tags", []), HUB_RULES, first)


def closest(close, loose, enough):
    """A genre's stations: those whose name or first tag says it, when there are enough of them (enough(list)), else
    those whose first 3 tags do."""
    return close if enough(close) else loose


def genres_path(lang):
    return f"{PREFIX[lang]}/{RADIO[lang]}/{GENRE_DIR.get(lang, 'genre')}/"


def genre_path(key, lang):
    """/radio/genre/world-music/, /tr/radyo/tur/caz/; languages not written in Latin letters use the English word."""
    word = GENRE["en"][key] if lang in NON_LATIN or T[lang].get("en_slugs") else GENRE[lang][key]
    return f"{genres_path(lang)}{latin_slug(word) or latin_slug(GENRE['en'][key])}/"


def cap(word, lang, title=False):
    """A genre's word at the start of a heading ("Jazz radio"), or in a title in title case where the language's
    titles are ("World Music Radio", "Dünya Müziği Radyoları")."""
    if title and lang in ("en", "tr", "id"):
        return " ".join(w[:1].upper() + w[1:] for w in word.split(" "))
    return word[:1].upper() + word[1:]


SIMILAR = 6   # "similar stations" links on a station page (the rest of MORE_LINKS go to "more radio from")
VAGUE = {"music", "radio", "hits", "variety", "entertainment", "local", "fm", "am", "community", "publicradio",
         "localradio", "communityradio", "online", "webradio", "internetradio"}   # tags too broad to make two alike


def similar_stations(s, stations):
    """The station pages most like `s` in its country: shared genres (a hand-picked station's GENRE keys, the
    directory's tags read the same way through TAG_GENRE) and the same city. By score, then address, so they only
    change when the stations or their tags do."""
    def kinds(o):
        if o["pick"]:
            return set(o["st"].get("genres", []))
        return {TAG_GENRE.get(t.lower(), norm_name(t)) for t in o["st"].get("tags", []) if norm_name(t) not in VAGUE} - {""}
    mine, city = kinds(s), norm_name(s["st"].get("city") or "")
    scored = []
    for o in stations:
        if o is s:
            continue
        score = len(mine & kinds(o)) + (2 if city and norm_name(o["st"].get("city") or "") == city else 0)
        if score:
            scored.append((-score, o["slug"], o))
    return [o for _, _, o in sorted(scored, key=lambda x: x[:2])[:SIMILAR]]


def has_guide(st):
    return bool(st.get("schedule"))


STATIC_TRACKS = {"kexp", "somafm", "radiofrance", "dublab"}   # same as STATIC_TRACKS in public/js/backend.js

# the day's schedule written into a station's page, for the guides the build saves (build_static.py, FILE_KINDS):
# what the station publishes, in its own time zone, dated, with its source. Not what's on "now": the page is rebuilt
# only now and then, so it says which day it is.
GUIDE_ZONE = {"TR": ("Europe/Istanbul", {"en": "Türkiye time", "tr": "Türkiye saati"}),
              "GB": ("Europe/London", {"en": "UK time"}), "US": ("America/New_York", {"en": "New York time"})}
GUIDE_BY = {"trt": "TRT", "ntv": "NTV Radyo", "bbc": "BBC", "wnyc": "New York Public Radio"}
MONTHS = {"en": "January February March April May June July August September October November December".split(),
          "tr": "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split()}


BADGE = {"en": ("listen-on-dalga", "Listen to {name} on Dalga"), "tr": ("dalgada-dinle", "{name}: Dalga'da dinle")}


def badge_box(site, page_url, name, lang):
    """"Is this your station?": the "Listen on Dalga" badge (tools/make_badges.py; Turkish on Turkish pages) and the
    code that puts it on the station's own website, linked to this page. The owner places it by choice, which is what
    makes it an honest link (Google's link spam rules are about links pushed into widgets and templates)."""
    L = T[lang]
    file, alt = BADGE.get(lang, BADGE["en"])
    src = f"{site}/badge/{file}.png"
    code = (f'<a href="{page_url}"><img src="{src}" srcset="{site}/badge/{file}@2x.png 2x" width="88" height="31" '
            f'alt="{alt.format(name=name).replace("&", "&amp;").replace(chr(34), "&quot;").replace("<", "&lt;")}"></a>')   # (an apostrophe stays one)
    return (f'<h3>{esc(L["own_h3"])}</h3>\n<div class="own"><img src="/badge/{file}.png" srcset="/badge/{file}@2x.png 2x" '
            f'width="88" height="31" alt="">\n<p>{esc(L["own_p"])}</p>\n'
            f'<textarea class="own-code" readonly rows="4" dir="ltr" onfocus="this.select()" aria-label="HTML">{esc(code)}</textarea></div>\n')


def guide_today(out, st, code, lang):
    """The schedule part of a station's page for today in its time zone (an <h3> and a list), or "" when there's no
    saved guide, no words for this language, or too little of a day in it."""
    import zoneinfo
    kind = (st.get("schedule") or "").split(":")[0]
    zone = GUIDE_ZONE.get(code)
    L = T[lang]
    if kind not in GUIDE_BY or not zone or lang not in zone[1] or "sched_h3" not in L or lang not in MONTHS:
        return ""
    try:
        with open(os.path.join(out, "data", "guides", st["id"] + ".json"), encoding="utf-8") as fh:
            items = json.load(fh)["items"]
        tz = zoneinfo.ZoneInfo(zone[0])
    except Exception:   # no guide this build (the station's feed failed), or no time zones here
        return ""
    from datetime import datetime
    today = datetime.now(tz).date()
    rows = []
    for it in sorted(items, key=lambda i: i["start"]):
        at = datetime.fromtimestamp(it["start"], tz)
        if at.date() == today and (it.get("title") or "").strip():
            rows.append((at.strftime("%H:%M"), it["title"].strip()))
    if len(rows) < 3:
        return ""
    off = datetime.now(tz).utcoffset().total_seconds() / 3600
    date = f"{today.day} {MONTHS[lang][today.month - 1]} {today.year}"
    return (f'<h3>{esc(L["sched_h3"].format(name=st["name"], date=date))}</h3>\n<ul class="sched">'
            + "".join(f"<li><b>{t}</b> {esc(title)}</li>" for t, title in rows[:40]) + "</ul>\n"
            + f'<p class="sched-note">{esc(L["sched_note"].format(zone=zone[1][lang], off=f"{off:+g}", by=GUIDE_BY[kind]))}</p>\n')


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


def org_ld(site):
    """Who runs the site, next to the home page's WebSite. No sameAs: Dalga has no profiles elsewhere yet."""
    return {"@context": "https://schema.org", "@type": "Organization", "@id": f"{site}/#organization", "name": SITE_NAME,
            "alternateName": ["Dalga Radio", "Dalga"], "url": f"{site}/", "email": CONTACT,
            "logo": {"@type": "ImageObject", "url": f"{site}/{LOGO[0]}", "width": LOGO[1], "height": LOGO[1]}}


def station_ld(s, c, row, page_url, lang):
    """The station a page is about, as schema.org's RadioStation, with only what the directory (or our own list)
    says: its name, where it is, its website, its tags and language, and for hand-picked ones our line about it."""
    st = s["st"]
    item = {"@context": "https://schema.org", "@type": "RadioStation", "@id": f"{page_url}#station", "name": st["name"],
            "mainEntityOfPage": page_url,
            "address": {"@type": "PostalAddress", "addressCountry": c["code"],
                        **({"addressLocality": st["city"]} if st.get("city") else {})}}
    if server.homepage(st.get("homepage")).startswith(("http://", "https://")):   # not a lapsed domain (server.py)
        item["url"] = item["sameAs"] = st["homepage"]
    tagline = (st.get(f"tagline_{lang}") if lang != "en" else None) or st.get("tagline")
    if tagline:
        item["description"] = tagline
    tags = tags_of(s, lang)
    if tags:
        item["keywords"] = ", ".join(tags)
    languages = [x.strip().title() for x in (row.get("language") or "").split(",")[:3] if x.strip()]
    if languages:
        item["knowsLanguage"] = languages
    return item


def link_list(links, cls="links"):
    items = "".join(f'<li><a href="{esc(h)}">{esc(t)}</a>{f" <small>{esc(m)}</small>" if m else ""}</li>'
                    for t, h, m in links)
    return f'<ul class="{cls}">{items}</ul>'


def lang_links(lang, alternates):
    """The same page in the other languages it is in, each named in its own words."""
    links = [f'<a href="{esc(href)}" hreflang="{other}" lang="{other}">{esc(LANG_NAME[other])}</a>'
             for other, href in alternates.items() if other != lang]
    return f'<p class="about-lang">{" · ".join(links)}</p>' if links else ""


def about(inner):
    return f'<section class="about" aria-labelledby="aboutTitle">\n{inner}\n</section>\n'


# ------------------------------------------------------------------ ads

ADSENSE_SCRIPT = (f'  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={ADSENSE_CLIENT}" '
                  'crossorigin="anonymous"></script>\n')


def adsense_head(template):
    """The AdSense script (and the account tag) in every page's <head>. Pages without ads drop the script again
    (Writer.page), except the privacy pages: their "Change your cookie choices" button needs it."""
    tags = f'<meta name="google-adsense-account" content="{ADSENSE_CLIENT}">\n' + ADSENSE_SCRIPT
    assert "</head>" in template
    return template.replace("</head>", "  " + tags + "</head>", 1)


def ad_box(lang, kind):
    """Empty ad boxes; js/ads.js puts the ad in when the box is on screen. The label follows the UI language."""
    label = f'<p class="ad-label" data-i18n="adLabel">{esc(T[lang]["ad_label"])}</p>'
    if kind == "about":
        return f'<div class="ad-slot ad-about" data-slot="about">{label}</div>\n'
    if kind == "shelf":   # one per break between the shelves (BREAKS in js/app.js); js/ads.js moves them in
        plank = '<div class="plank" aria-hidden="true"></div>'
        return "".join(f'<div class="ad-slot ad-shelf" data-slot="shelf" hidden>{label}{plank}</div>\n' for _ in range(2))
    # a rail is a column from the player down to the footer; its inner box is what follows the scroll (js/ads.js)
    return "".join(f'<aside class="ad-slot ad-rail ad-rail-{side}" data-slot="rail"><div class="ad-rail-in">{label}</div></aside>\n'
                   for side in "lr")


def with_about_ad(about_html, lang):
    """One ad in the about text: after its first paragraphs (before the first list heading)."""
    box = ad_box(lang, "about")
    for mark in ("<h3", '<p class="about-lang"', "\n</section>"):
        if mark in about_html:
            return about_html.replace(mark, box + mark, 1)
    return about_html


def no_snippet_first(text):
    """The first sentence ("Press play above to listen live.") kept out of search results' snippets: Google quoted it
    for a French station page ("Appuie sur lecture ci-dessus…"), and in a search result there is no "above"."""
    found = re.match(r"(.+?[.。।])\s*(.+)$", text, re.S)
    return f'<span data-nosnippet>{found.group(1)}</span> {found.group(2)}' if found else text


def sub_heads(about_html):
    """Where the about heading is the page's <h1>, its sections' headings go up a level with it, looking the same
    (css/pixel.css .about h2.sub): an <h3> right under the <h1> skips one, which screen readers and page checks
    (PageSpeed, 2026-12-17) count against the page."""
    return re.sub(r"<h3>(.*?)</h3>", r'<h2 class="sub">\1</h2>', about_html)


def doc_body(page, inner, lang):
    """A text page: the header (logo, and a way back to the radio instead of the player's buttons), one card of
    text and a footer. No player, no ads; js/doc.js draws the logo."""
    L, home = T[lang], home_path(lang)
    assert '<a class="brand" href="./">' in page
    page = page.replace('<a class="brand" href="./">', f'<a class="brand" href="{home}">', 1)
    page, found = re.subn(r'<nav class="top-nav".*?</nav>', f'<a class="doc-back" href="{home}">{esc(L["doc_back"])} ›</a>',
                          page, count=1, flags=re.S)
    assert found == 1
    start, end = page.index("</header>") + len("</header>"), page.index("</body>")
    foot = (f'<footer class="foot"><a href="{ABOUT_PATH[lang]}">{esc(L["about_link"])}</a> · '
            f'<a href="{PRIVACY_PATH.get(lang, PRIVACY_PATH["en"])}">{esc(L["privacy_link"])}</a> · <a href="{home}">dalgaradio.com</a></footer>')
    return (page[:start] + f'\n\n  <main class="about doc" aria-labelledby="aboutTitle">\n{inner}\n  </main>\n\n  {foot}\n</div>\n'
            '<script type="module" src="js/doc.js"></script>\n' + page[end:])


# ------------------------------------------------------------------ share cards

def card_letters():
    """The letters the cards can write: (Jersey 10's, Pixelify Sans's), as card/art.js has them."""
    found = {}
    with open(os.path.join(CARD_DIR, "art.js"), encoding="utf-8") as fh:
        for line in fh:
            for name in ("JERSEY", "PIXELIFY"):
                if line.startswith(f"export const {name} = "):
                    found[name] = json.loads(line.split(" = ", 1)[1].rstrip().rstrip(";"))
    return set(found["JERSEY"]), set(found["PIXELIFY"]["56"])


def card_text(text, letters):
    """`text` as a card can write it: as it is when one of its fonts has every letter (Cyrillic: Pixelify Sans, as in
    the player), else in Latin letters (tools/translit.py, each word it wrote with a capital), with any letter still
    missing as its plain letter ("ộ" as "o") or left out."""
    text = re.sub(r"\s+", " ", str(text or "")).strip()
    jersey, pixelify = letters
    fits = lambda t, have: all(ch in have or ch == " " for ch in t)  # noqa: E731
    if fits(text, jersey) or fits(text, pixelify):
        return text
    if any(translit.foreign(ch) for ch in text):
        before = set(text.split(" "))
        text = " ".join(w[:1].upper() + w[1:] if w not in before and w == w.lower() else w
                        for w in translit.latin(text).split(" ") if w)
    out = []
    for ch in text:
        ch = CARD_PLAIN.get(ch, ch)
        plain = unicodedata.normalize("NFD", ch)[0]
        out.append(ch if ch in jersey or ch == " " else plain if plain in jersey else "")
    return re.sub(r"\s+", " ", "".join(out)).strip()


CARD_PLAIN = {"ə": "e", "Ə": "E"}   # letters neither font has and that have no accent to drop (Azərbaycan: Azerbaycan)


def first_places():
    """{country code: place} without Node: the first place of the country's list in public/js/pixel/geo.js that
    needs nothing around it (the market for Türkiye, the highway for the US)."""
    with open(os.path.join(ROOT, "public", "js", "pixel", "geo.js"), encoding="utf-8") as fh:
        src = fh.read()
    regions = src[src.index("const REGION_LIST"):src.index("export const REGIONS")]
    needs = src[src.index("const NEEDS = {"):]
    needs = set(re.findall(r"(\w+): '", needs[:needs.index("};")]))
    out = {}
    for codes, lands in re.findall(r"\['([A-Z ]+)', '([a-z ]+)'\]", regions):
        for code in codes.split():
            out[code] = next((land for land in lands.split() if land not in needs), "city")
    return out


def card_places(model):
    """{country code, or code/slug for a station: place} for every card: where the pixel page takes the station first,
    picked by the page's own code (card/pick.js in Node, which the Cloudflare build has). Without Node, or if it
    fails, each country's first place (first_places), so a build never stops over a card."""
    stations = {}
    for c in model:
        stations[c["code"]] = {"country": c["code"]}
        for s in c["stations"]:
            st = s["st"]
            stations[f'{c["code"]}/{s["slug"]}'] = {**{k: st[k] for k in ("id", "name", "city", "genres", "tags") if st.get(k)},
                                                    "country": c["code"]}
    node = shutil.which("node")
    if node:
        try:
            bundle = os.path.join(CARD_DIR, "brain.js")
            subprocess.run([sys.executable, os.path.join(ROOT, "tools", "brain_bundle.py"), bundle], check=True, capture_output=True)
            with open(bundle, "a", encoding="utf-8", newline="\n") as fh:
                fh.write("\nexport default globalThis.DalgaBrain;\n")
            done = subprocess.run([node, os.path.join(CARD_DIR, "pick.js")], input=json.dumps(stations).encode(),
                                  capture_output=True, timeout=600, cwd=ROOT)
            if done.returncode == 0:
                places = json.loads(done.stdout)
                print(f"Cards: {len(places)} places picked by the pixel page's own code (Node)")
                return places
            print("  seo: card places: node failed:", done.stderr.decode("utf-8", "replace")[-400:])
        except Exception as exc:  # the cards then show each country's first place
            print("  seo: card places:", repr(exc)[:200])
    first = first_places()
    print(f"Cards: no Node here, so each country's first place ({len(stations)} cards)")
    return {key: first.get(key.split("/")[0], "city") for key in stations}


def card_version():
    """Changes when the cards' drawing does (their addresses carry it, so shared links get the new picture)."""
    digest = hashlib.sha256()
    for name in ("art.js", "draw.js"):
        with open(os.path.join(CARD_DIR, name), "rb") as fh:
            digest.update(fh.read())
    return digest.hexdigest()[:8]


def card_for(base, path, name, sub, place, letters, version, general):
    """A page's share card: what it says, its file on the cards' site (radio/turkey/kral-fm.png for
    /radio/turkey/kral-fm/) and its address there, <base>/<file>?v=<hash of all that>, so a changed card gets a new
    one. Without `base` (the cards aren't published: publish_cards) the address is the `general` picture's."""
    card = {"name": card_text(name, letters), "sub": card_text(sub, letters), "place": place}
    v = hashlib.sha256((version + json.dumps(card, ensure_ascii=False, sort_keys=True)).encode()).hexdigest()[:10]
    file = path.strip("/") + ".png"
    drawn = bool(base) and bool(CARD_FILE.fullmatch(file))
    return {**card, "file": file, "url": f"{base}/{file}?v={v}" if drawn else general, "drawn": drawn, "own": True}


def cards_base():
    """Where the cards are, or None when this build doesn't publish them: they need Node to draw them and
    Cloudflare's token to upload them (CLOUDFLARE_API_TOKEN; the README's "Share cards" says how to set it up)."""
    if not os.environ.get("CLOUDFLARE_API_TOKEN"):
        print("Cards: no CLOUDFLARE_API_TOKEN, so the pages show the general picture")
        return None
    if not shutil.which("node"):
        print("Cards: no Node to draw them, so the pages show the general picture")
        return None
    return CARDS_SITE


def publish_cards(out, site, cards, version):
    """Draw every page's card (card/batch.js) into the folder next to `out` (site-cards for site) and, in the real
    site's builds (Cloudflare, branch main), upload them to the cards' own Pages project, before this build's pages
    go live; not when they're the same as the live ones (cards.json says what each one says). Trouble here never
    stops a build: the cards uploaded before stay online."""
    if not cards:
        return
    folder = os.path.abspath(out).rstrip("\\/") + "-cards"
    on_cloudflare = os.environ.get("CF_PAGES") == "1"
    if on_cloudflare and os.environ.get("CF_PAGES_BRANCH", "main") != "main":
        print(f"Cards: {len(cards):,}, not drawn on branch {os.environ.get('CF_PAGES_BRANCH')} (only on main)")
        return
    listing = {"version": version, "cards": cards}
    if on_cloudflare:
        try:
            # (as a browser asks: Cloudflare turns Python's own requests away with a 403; ?t=: not a cached copy)
            if json.loads(server.get_bytes(f"{CARDS_SITE}/cards.json?t={int(time.time())}", timeout=30)) == listing:
                print(f"Cards: {len(cards):,}, the same as the live ones")
                return
        except Exception as exc:  # none yet, or no answer: draw them all
            print(f"  seo: cards: couldn't read the live ones ({exc!r})"[:160])
    marker = os.path.join(folder, ".dalga-cards")
    if os.path.exists(folder):
        if os.listdir(folder) and not os.path.isfile(marker):
            print(f"  seo: cards: {folder} exists and wasn't made by this script, so no cards")
            return
        shutil.rmtree(folder)
    os.makedirs(folder)
    open(marker, "w").close()
    with open(os.path.join(folder, "_headers"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("# the share cards (dalgaradio.com's tools/seo.py, publish_cards): a changed card gets a new ?v= address\n"
                 "/*\n  Cache-Control: public, max-age=604800\n  X-Content-Type-Options: nosniff\n"
                 "# keep the *.pages.dev copies out of search results\n"
                 "https://:project.pages.dev/*\n  X-Robots-Tag: noindex\n"
                 "https://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n")
    with open(os.path.join(folder, "_redirects"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(f"/ {site}/ 301\n")
    with open(os.path.join(folder, "404.html"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(f'<!doctype html><meta charset="utf-8"><title>Dalga</title><a href="{site}/">{urlsplit(site).hostname}</a>\n')
    listed = os.path.join(folder, "cards.json")   # drawn from it, and served with them for the next build to compare
    with open(listed, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(listing, fh, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    node = shutil.which("node")
    try:
        done = subprocess.run([node, os.path.join(CARD_DIR, "batch.js"), listed, folder], capture_output=True, timeout=900, cwd=ROOT)
    except Exception as exc:
        print("  seo: cards: drawing them failed:", repr(exc)[:200])
        return
    if done.returncode != 0:
        print("  seo: cards: drawing them failed:", done.stderr.decode("utf-8", "replace")[-600:])
        return
    print(done.stdout.decode("utf-8", "replace").strip() + ("" if on_cloudflare else f" into {folder}"))
    if not on_cloudflare:
        return
    if len(cards) > CARDS_MAX:
        print(f"  seo: cards: {len(cards):,} is more than one upload takes ({CARDS_MAX:,}), so none were uploaded")
        return
    npx = shutil.which("npx")
    if not npx:
        print("  seo: cards: no npx to upload them with")
        return
    try:
        have = tuple(int(n) for n in re.findall(r"\d+", subprocess.run([node, "--version"], capture_output=True, text=True).stdout)[:2])
    except Exception:
        have = (0, 0)
    tool = next((f"wrangler@{v}" for need, v in WRANGLERS if have >= need), None)
    if not tool:
        print(f"  seo: cards: Node {'.'.join(map(str, have))} is too old for wrangler (18 at least)")
        return
    sha = os.environ.get("CF_PAGES_COMMIT_SHA", "")
    env = {**os.environ, "WRANGLER_SEND_METRICS": "false", "FORCE_COLOR": "0", "NO_COLOR": "1"}   # plain build log
    wrangler = [npx, "--yes", tool, "pages"]
    deploy = wrangler + ["deploy", folder, f"--project-name={CARDS_PROJECT}", "--branch=main", "--commit-dirty=true"] \
        + ([f"--commit-hash={sha}", f"--commit-message=cards for {sha[:7]}"] if sha else [])
    for attempt in (1, 2):
        try:
            done = subprocess.run(deploy, capture_output=True, timeout=900, cwd=folder, env=env)
        except Exception as exc:
            print("  seo: cards: the upload failed:", repr(exc)[:200])
            return
        said = (done.stdout + done.stderr).decode("utf-8", "replace")
        if done.returncode == 0:
            uploaded = [line.strip(" ✨") for line in said.splitlines() if "Uploaded" in line]
            print(f"Cards: uploaded to {CARDS_SITE} with {tool}" + (f" ({uploaded[-1][:120]})" if uploaded else ""))
            return
        if attempt == 1 and re.search(r"Project not found|8000007|project \S+ does not exist", said):   # make the project
            made = subprocess.run(wrangler + ["project", "create", CARDS_PROJECT, "--production-branch=main"],
                                  capture_output=True, timeout=300, cwd=folder, env=env)
            print(f"Cards: made the Pages project {CARDS_PROJECT}" if made.returncode == 0 else
                  "  seo: cards: couldn't make the project: " + (made.stdout + made.stderr).decode("utf-8", "replace")[-400:])
            continue
        print("  seo: cards: the upload failed:", said[-800:])
        return


# ------------------------------------------------------------------ what a page's lastmod follows

LASTMOD_HASH = "2:"   # marks the hashes of what search engines read on a page (Writer.page) made after 2026-12-17


def text_hash(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]


def page_words(fragment):
    """A piece of a page as its lastmod sees it: the words a reader gets and where its links go, not the markup around
    them (classes, heading levels, landmarks, a link's target or rel), which releases change without the page saying
    anything new. On 2026-12-17 the day's releases gave all 12,000 pages that day's date, while three in four of
    Google's visits went to pages it already knew (Search Console's crawl stats) and 3,700 new ones waited."""
    return [" ".join(html.unescape(re.sub(r"<[^>]+>", " ", fragment)).split()), re.findall(r'href="([^"]*)"', fragment)]


def no_images(ld):
    """Structured data without its images: a share card's address changes with the cards' drawing (card_version)."""
    return [{k: v for k, v in item.items() if k != "image"} for item in ld]


# ------------------------------------------------------------------ the page itself

class Writer:
    def __init__(self, out, site, template):
        self.out, self.site, self.template = out, site.rstrip("/"), template
        self.urls = []
        self.paths = set()   # every address that is a page
        self.hashes = {}     # address -> hash of what search engines read there (for the sitemap's lastmod)
        self.cards = {}      # file on the cards' site -> what its card says (publish_cards draws them)
        self.localized = {}  # lang -> the template in that language (localize_ui)
        self.index = None    # the addresses search engines may show (index_set); None: all of them
        self.hidden = []     # the pages that say noindex for not being among them (RECHECK_SITEMAP)
        for lang, path in ABOUT_PATH.items():   # the footer's About link knows every language's page (foot_links)
            assert f'data-href-{lang}="{path.lstrip("/")}"' in template, f"index.html's About link lacks {lang}: {path}"
        for lang, path in PRIVACY_PATH.items():
            assert f'data-href-{lang}="{path.lstrip("/")}"' in template, f"index.html's Privacy link lacks {lang}: {path}"
        backend_js = open(os.path.join(server.PUBLIC, "js", "backend.js"), encoding="utf-8").read()
        listed = set(re.findall(r"'([^']+)'", re.search(r"const LAPSED = \[(.*?)\];", backend_js, re.S).group(1)))
        assert listed == server.LAPSED_HOSTS, f"backend.js LAPSED and data/lapsed_homepages.txt differ: {listed ^ server.LAPSED_HOSTS}"

    def page(self, path, *, lang, title, desc, about_html, alternates=None, route=None, ld=(), h1=None, line=None,
             robots=None, file=None, sitemap=True, ads=True, doc=False, flags=(), card=None, stable=None, hash_ld=True):
        if path:   # the page's own text, not the app around it (that changes with every release) nor the route's
            # stream addresses (some carry a token that changes daily). `stable`: what stands for the text where parts
            # of it change every build without saying anything new (a country's station count, today's order, the
            # words every station page shares). Words and links only (page_words), and no share card addresses
            # (no_images): a release that changes markup or the cards' drawing says nothing new on any page
            marks = no_images(ld) if hash_ld else None
            text = [title, h1, marks, alternates, stable] if stable is not None else [title, desc, h1, page_words(about_html), marks, alternates]
            self.hashes[path] = LASTMOD_HASH + text_hash(text)
            if self.index is not None:   # (after the hash: being shown or not says nothing new on a page)
                if path not in self.index:
                    if sitemap and not robots:
                        self.hidden.append(self.site + path)
                    robots = robots or "noindex"
                # language links only between pages that search engines may show
                alternates = {k: v for k, v in (alternates or {}).items() if v in self.index}
                if robots or len(alternates) < 2:
                    alternates = None
        if lang not in self.localized:
            self.localized[lang] = foot_links(localize_ui(self.template, lang), lang)
        page = self.localized[lang]
        # flags: what the app will show at once, so css/pixel.css keeps the room for it (data-station, data-guide, ...)
        rtl = ' dir="rtl"' if T[lang].get("rtl") else ""   # Arabic: the app sets it too, but only once it runs
        if rtl:   # and the about text stays right to left whatever language the app is in
            about_html = about_html.replace('<section class="about"', f'<section class="about"{rtl}', 1)
        page = page.replace('<html lang="en"', f'<html lang="{lang}"{rtl}' + (f' data-page-lang="{lang}"' if lang != "en" else "")
                            + "".join(f" data-{f}" for f in flags), 1)
        page = page.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="/">', 1)
        page = re.sub(r"<title>.*?</title>", f"<title>{esc(title)}</title>", page, count=1, flags=re.S)
        page = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(desc)}">', page, count=1)
        head = []
        if robots:
            head.append(f'<meta name="robots" content="{robots}">')
        if path:
            url = self.site + path
            head.append(f'<meta http-equiv="content-language" content="{lang}">')   # Bing reads this more than hreflang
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
                f'<meta property="og:image" content="{esc(card["url"]) if card else f"{self.site}/{OG_IMAGE}"}">',
                '<meta property="og:image:type" content="image/png">',
                '<meta property="og:image:width" content="1200">',
                '<meta property="og:image:height" content="630">',
                f'<meta property="og:image:alt" content="{esc(card["name"] if card and card["drawn"] else SITE_NAME)}">',
                f'<meta property="og:locale" content="{T[lang]["locale"]}">',
                '<meta name="twitter:card" content="summary_large_image">',
            ]
            if card and card.get("own") and card["drawn"]:   # its card, for publish_cards to draw
                self.cards[card["file"]] = {k: card[k] for k in ("name", "sub", "place")}
        for item in ld:
            head.append('<script type="application/ld+json">' + json.dumps(item, ensure_ascii=False).replace("</", "<\\/") + "</script>")
        if route:
            head.append('<script type="application/json" id="dalga-route">' + json.dumps(route, ensure_ascii=False).replace("</", "<\\/") + "</script>")
        page = page.replace("</head>", "  " + "\n  ".join(head) + "\n</head>", 1)
        player_h1 = '<h1 class="station" id="stationName" dir="auto">Dalga</h1>'
        if h1:
            page = page.replace(player_h1, f'<h1 class="station" id="stationName" dir="auto">{esc(h1)}</h1>', 1)
            if line:
                empty = '<p class="line" id="line" dir="auto"></p>'
                assert empty in page
                page = page.replace(empty, f'<p class="line" id="line" dir="auto" title="{esc(line)}">{esc(line)}</p>', 1)
        elif not doc:
            # No station here (home, countries, 404): the app fills the player's name with "Pick a record", which is
            # what search engines would take for the page's heading. So the about section's heading is the <h1>
            # ("Radio in Türkiye"), and the player's name an <h2> that looks the same (css/pixel.css).
            assert player_h1 in page
            page = page.replace(player_h1, '<h2 class="station" id="stationName" dir="auto">Dalga</h2>', 1)
            about_html, found = re.subn(r'<h2 id="aboutTitle">(.*?)</h2>', r'<h1 id="aboutTitle">\1</h1>', about_html, count=1)
            assert found == 1, "no about heading to make the page's <h1>"
            about_html = sub_heads(about_html)
            # the player's line says "Pick any station below…" from the start (the app writes the same words), so
            # it doesn't push the page down when the app starts: on phones it takes two lines
            line = '<p class="line" id="line" dir="auto"></p>'
            assert line in page
            page = page.replace(line, f'<p class="line" id="line" dir="auto">{esc(ui_text("pickHint", lang))}</p>', 1)
        if (doc or not ads) and 'id="consentBtn"' not in about_html:
            # no ad boxes here (the 404 and the about pages), so no ad script either; the account tag stays.
            # The privacy pages keep it: their button reopens Google's consent message, which comes with it.
            assert ADSENSE_SCRIPT in page
            page = page.replace(ADSENSE_SCRIPT, "", 1)
        if doc:
            page = doc_body(page, sub_heads(about_html), lang)
        else:
            if ads:
                about_html = with_about_ad(about_html, lang)
                # the rails hang beside the app (after it in the page), the shelf ads wait there until js/ads.js
                # moves them between the shelves, and js/ads.js fills the boxes
                page, found = re.subn(r"(</footer>\s*</div>\n)", lambda m: m.group(1) + ad_box(lang, "rail") + ad_box(lang, "shelf"), page, count=1)
                assert found == 1, "no end of the app to put the side ads after"
                main_js = '<script type="module" src="js/pixel/main.js"></script>'
                assert main_js in page
                page = page.replace(main_js, main_js + '\n<script type="module" src="js/ads.js"></script>', 1)
            assert page.count("</main>") == 1
            page = page.replace("</main>", about_html + "  </main>", 1)
        target = file or os.path.join(self.out, *[p for p in path.split("/") if p], "index.html")
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(page)
        if path:
            self.paths.add(path)
        if path and sitemap and not robots:
            self.urls.append(self.site + path)


def write(out, site, handpicked, limit=None):
    """Write the search pages into the built site at `out` (its index.html is the pixel page)."""
    started = time.time()
    names = load_names()
    countries = server.countries()
    codes = [c["code"] for c in countries if c["code"] in names][: (limit or None)]
    rows = fetch_directory(codes)
    write_directory(out, countries, rows)
    for code, rs in rows.items():   # (tag_pairs)
        TAG_PLACES[code] = {latin_slug(city_name(r.get("state"))) for r in rs if r.get("state")} - {""}
    # the iOS app's station data (/app/v1/): every working station of every country, with its shelf (tools/app_data.py)
    import app_data
    app_codes = list(dict.fromkeys([c["code"] for c in countries] + sorted({s["country"] for s in handpicked if s.get("country")})))
    app_stations = app_data.write(out, handpicked, countries, app_codes[: (limit or None)], fallback_rows=rows)
    # the pages the live site has now: they stay while their station is on air, the others redirect (gone_pages)
    prev, gone, was, fresh, had, searched = previous_pages(site.rstrip("/"), names)
    # the stations a country's genre, city or frequencies page needs: `least` for a new one, HUB_KEEP for one that's there
    needs = lambda least, paths: HUB_KEEP if any(path in had for path in paths) else least  # noqa: E731
    unchecked = (set(codes) - set(rows)) | ({code for code in prev if code not in codes} if limit else set())
    listed = {code: {r["stationuuid"] for r in rows[code]} for code in rows}
    missing = {uuid for code, e in prev.items() if code in rows for uuid in e.get("stations", {}).values()
               if uuid and uuid != "pick" and uuid not in listed[code]}
    earlier = {code: dict(e.get("stations", {})) for code, e in prev.items()}
    # a station with a checked frequency always has a page while it's on air: one that lost it gets it back, at the
    # address that redirects now if there is one
    known = {uuid for stations in earlier.values() for uuid in stations.values()}
    lapsed = {uuid for uuid in load_facts() if re.fullmatch(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}", uuid)} - known
    extra = fetch_by_uuid(missing | lapsed) if missing | lapsed else {}
    for uuid in sorted(lapsed & set(extra)):
        code, name = extra[uuid].get("countrycode"), extra[uuid].get("name", "")
        if code in rows and code in names:
            base = f"/{RADIO['en']}/{country_slugs(code, names)['en']}/"
            slugs = [s for s in (slugify(name, code), latin_slug(name)) if s]
            slugs = [s for s in [*slugs, *(f"{s}-{uuid[:6]}" for s in slugs)] if s not in earlier.get(code, {})]
            slug = next((s for s in slugs if f"{base}{s}/" in gone), slugs[0] if slugs else None)
            if slug:
                earlier.setdefault(code, {})[slug] = uuid
    model = build_model(handpicked, [c for c in countries if c["code"] in codes], rows, names, limit,
                        earlier=earlier, extra=extra)
    dropped, files = fit_budget(out, model)
    # share cards: where each one is (the pixel page's first place for it), the letters they can write
    places, letters, card_v, card_site = card_places(model), card_letters(), card_version(), cards_base()
    with open(os.path.join(out, "index.html"), encoding="utf-8") as fh:
        template = adsense_head(fh.read())
    w = Writer(out, site, template)
    n = len(model)
    by_alpha = {lang: sorted(model, key=lambda c: unicodedata.normalize("NFKD", c["name"][lang]).lower()) for lang in T}
    site_ld = lambda lang: {"@context": "https://schema.org", "@type": "WebSite", "name": SITE_NAME,  # noqa: E731
                            "alternateName": ["Dalga Radio", "Dalga", "dalgaradio.com"], "url": w.site + "/", "inLanguage": lang,
                            "publisher": {"@id": f"{w.site}/#organization"}}
    # hand-picked stations for the home page, taking turns between countries so it isn't all one country
    queues = [[(c, s) for s in c["stations"] if s["pick"]] for c in model]
    picks_pages = []
    while any(queues):
        for q in queues:
            if q:
                picks_pages.append(q.pop(0))
    pages = 0
    # genre pages: each genre's station pages, most listened first (Radio Browser's clicks)
    close, loose = {}, {}
    for c in model:
        for s in c["stations"]:
            for key in station_hubs(s, 1):
                close.setdefault(key, []).append((c, s))
            for key in station_hubs(s):
                loose.setdefault(key, []).append((c, s))
    enough = lambda v: len(v) >= HUB_MIN and len({c["code"] for c, _ in v}) >= HUB_COUNTRIES  # noqa: E731
    hubs = {key: sorted(closest(close.get(key, []), v, enough),
                        key=lambda cs: (-(cs[1]["row"].get("clickcount") or 0), cs[0]["code"], cs[1]["slug"]))
            for key, v in loose.items() if enough(v)}
    hub_order = [key for key, _ in HUB_RULES if key in hubs]
    genre_index = {lang: genres_path(lang) for lang in T}
    # a genre in one country: {(code, key): [{"name", "s": its station page or None, "uuid", "city"}]}
    cgs, cg_keys = {}, [key for key, _ in COUNTRY_RULES]
    for c in model:
        if c["code"] not in rows or any(GENRE_DIR.get(lang, "genre") == s["slug"] for s in c["stations"]
                                        for lang in station_langs(c["code"])):
            continue
        page_of = {}
        for s in c["stations"]:
            uuid = s["st"].get("uuid") or s["row"].get("stationuuid")
            if uuid:
                page_of.setdefault(uuid, s)
        found = {}
        for st in server.rb_stations(rows[c["code"]], "atlas"):
            if page_worthy(st["name"]) and in_place(st["name"], c["code"]):
                s = page_of.get(st["uuid"])
                near = genre_keys(st["name"], st.get("tags", []), COUNTRY_RULES, 1)
                for key in genre_keys(st["name"], st.get("tags", []), COUNTRY_RULES):
                    found.setdefault(key, []).append({"name": (s or {"st": st})["st"]["name"], "s": s, "uuid": st["uuid"], "st": st,
                                                      "city": st.get("city", ""), "rank": c["rank"].get(st["uuid"], 10 ** 6),
                                                      "close": key in near})
        for s in c["stations"]:   # hand-picked stations by their GENRE keys
            if s["pick"]:
                for key in set(s["st"].get("genres", [])) & set(cg_keys):
                    found.setdefault(key, []).append({"name": s["st"]["name"], "s": s, "uuid": None, "st": s["st"], "city": s["st"].get("city", ""),
                                                      "rank": c["rank"].get(s["row"].get("stationuuid"), 10 ** 6), "close": True})
        for key, items in found.items():
            def distinct(items):
                once = {}
                for item in sorted(items, key=lambda i: (i["rank"], i["s"] is None, i["name"])):   # most listened first
                    once.setdefault(base_name(item["name"], c["code"]), item)
                return list(once.values())
            chosen = closest(distinct([i for i in items if i["close"]]), distinct(items), lambda v: len(v) >= CG_MIN)
            if len(chosen) >= needs(CG_MIN, [cg_path(c, key, lang) for lang in station_langs(c["code"])]):
                cgs[(c["code"], key)] = chosen[:CG_LIST]
    cg_of = {}   # code -> its genres with a page, in COUNTRY_RULES order
    for code, key in sorted(cgs, key=lambda ck: cg_keys.index(ck[1])):
        cg_of.setdefault(code, []).append(key)
    # a city: {(code, slug): (its name, [items as above])}, and code -> its city slugs, most stations first
    cities, city_of = {}, {}
    for c in model:
        if c["code"] not in rows or any(CITY_DIR.get(lang, "city") == s["slug"] for s in c["stations"]
                                        for lang in station_langs(c["code"])):
            continue
        page_of = {}
        for s in c["stations"]:
            uuid = s["st"].get("uuid") or s["row"].get("stationuuid")
            if uuid:
                page_of.setdefault(uuid, s)
        own_names = {norm_name(n) for n in c["name"].values()}
        found, spelled = {}, {}

        def add(raw, item):
            name = city_name(raw)
            slug = latin_slug(name)
            if not slug or norm_name(name) in own_names or norm_name(name) in CITY_SKIP:
                return
            found.setdefault(slug, []).append(item)
            spelled.setdefault(slug, {}).setdefault(name, 0)
            spelled[slug][name] += 1
        for st in server.rb_stations(rows[c["code"]], "atlas"):
            if page_worthy(st["name"]) and in_place(st["name"], c["code"]):
                s = page_of.get(st["uuid"])
                add(st.get("city"), {"name": (s or {"st": st})["st"]["name"], "s": s, "uuid": st["uuid"], "st": st,
                                     "rank": c["rank"].get(st["uuid"], 10 ** 6)})
        for s in c["stations"]:
            if s["pick"]:
                add(s["st"].get("city"), {"name": s["st"]["name"], "s": s, "uuid": None, "st": s["st"],
                                          "rank": c["rank"].get(s["row"].get("stationuuid"), 10 ** 6)})
        for slug, items in found.items():
            once = {}
            for item in sorted(items, key=lambda i: (i["rank"], i["s"] is None, i["name"])):   # most listened first
                once.setdefault(base_name(item["name"], c["code"]), item)
            if len(once) >= needs(CITY_MIN, [city_path(c, slug, lang) for lang in station_langs(c["code"])]):
                name = max(spelled[slug].items(), key=lambda kv: (kv[1], kv[0]))[0]   # its most usual spelling
                cities[(c["code"], slug)] = (name, list(once.values())[:CITY_LIST])
                city_of.setdefault(c["code"], []).append(slug)
    for code in city_of:
        city_of[code].sort(key=lambda slug: (-len(cities[(code, slug)][1]), slug))
    # a city's frequencies: {(code, slug): [(frequency, station, source)]}, up the dial; one line a station. Its name
    # (the facts' most usual spelling), and the city page it hangs under, if any (freq_home)
    freqs, spelled = {}, {}
    load_facts()
    for c in model:
        if any(s["slug"] == FREQ_DIR.get(lang, "frequencies") for s in c["stations"] for lang in station_langs(c["code"])):
            continue
        for s in c["stations"]:
            known = load_facts().get(s["st"]["id"] if s["pick"] else s["row"].get("stationuuid"))
            for one in ([known] + known.get("also", [])) if known else []:
                name = city_name(one.get("city"))
                key = (c["code"], latin_slug(name))
                if key[1] and all(o[1] is not s for o in freqs.get(key, [])):
                    freqs.setdefault(key, []).append((one["frequency"], s, one["source"]))
                    spelled.setdefault(key, {}).setdefault(name, 0)
                    spelled[key][name] += 1
    # one line a frequency: a station with two pages (Ö3 and Hitradio Ö3) is listed once, under its most listened one
    by_code = {c["code"]: c for c in model}
    for key, rows in freqs.items():
        rank = lambda r: (by_code[key[0]]["rank"].get(r[1]["row"].get("stationuuid"), 10 ** 6), r[1]["slug"])  # noqa: E731
        once = {}
        for r in sorted(rows, key=rank):
            once.setdefault(r[0], r)
        rows[:] = list(once.values())
    freqs = {key: sorted(rows, key=lambda r: (freq_number(r[0]), r[1]["st"]["name"]))
             for key, rows in freqs.items()
             if len(rows) >= needs(FREQ_MIN, [freq_path(by_code[key[0]], key[1], lang) for lang in station_langs(key[0])])}
    freq_name = {key: max(spelled[key].items(), key=lambda kv: (kv[1], kv[0]))[0] for key in freqs}
    freq_home = {}
    for code, slug in freqs:
        home = (code, FREQ_REGION.get(code, {}).get(slug, slug))
        if home in cities:
            freq_home[(code, slug)] = home
    freq_of = {}   # a city page -> the frequencies pages under it
    for key, home in sorted(freq_home.items()):
        freq_of.setdefault(home, []).append(key)
    freq_langs = lambda code, slug: [lang for lang in city_langs(code, freq_name[(code, slug)]) if "freq_h2" in T[lang]]  # noqa: E731

    w.index = index_set(model, [freq_path(by_code[code], slug, lang) for code, slug in freqs for lang in freq_langs(code, slug)])

    # ---- homes
    homes = {lang: home_path(lang) for lang in T}
    for lang, L in T.items():
        top = model[:HOME_COUNTRIES]
        picks = [(s["st"]["name"], station_path(c, s, lang if lang in station_langs(c["code"]) else "en"),
                  c["name"][lang]) for c, s in picks_pages][:24]
        inner = (f'<h2 id="aboutTitle">{esc(L["home_h2"])}</h2>\n<p>{esc(L["home_p"].format(n=n))}</p>\n'
                 f'<h3>{esc(L["popular_countries"])}</h3>\n'
                 + link_list([(c["name"][lang], country_link(c, lang), "") for c in top], "links links-cols")
                 + f'\n<p><a class="about-more" href="{index_path(lang)}">{esc(L["all_countries"].format(n=n))} ›</a></p>\n'
                 f'<h3>{esc(L["handpicked"])}</h3>\n' + link_list(picks, "links links-cols")
                 + f'\n<h3>{esc(L["radio_by_genre"])}</h3>\n'
                 + link_list([(cap(GENRE[lang][k], lang), genre_path(k, lang), "") for k in hub_order], "links links-cols")
                 + "\n" + lang_links(lang, homes))
        w.page(homes[lang], lang=lang, title=L["home_title"], desc=longest([L["home_desc"].format(n=n)], wide=L.get("wide", False)),
               about_html=about(inner), alternates=homes, ld=[site_ld(lang), org_ld(w.site)],
               route={"lang": lang} if lang != "en" else None,
               file=os.path.join(out, "index.html") if lang == "en" else None)
        pages += 1

    # ---- every country
    indexes = {lang: index_path(lang) for lang in T}
    for lang, L in T.items():
        trail = [(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang])]
        inner = (crumbs(trail) + f'\n<h2 id="aboutTitle">{esc(L["index_h2"])}</h2>\n<p>{esc(L["index_p"].format(n=n))}</p>\n'
                 + link_list([(c["name"][lang], country_link(c, lang), f'{c["count"]:,}'.replace(",", L["thousands"]))
                              for c in by_alpha[lang]], "links links-cols")
                 + "\n" + lang_links(lang, indexes))
        index_desc = longest([L["index_desc"].format(n=n)], wide=L.get("wide", False))
        w.page(indexes[lang], lang=lang, title=L["index_title"].format(n=n), desc=index_desc,
               about_html=about(inner), alternates=indexes, ld=[crumbs_ld(trail, w.site)],
               route={"world": True, **({"lang": lang} if lang != "en" else {})},
               # its lastmod moves when a country comes or goes, not with each country's daily station count
               stable=[index_desc, [(c["name"][lang], country_link(c, lang)) for c in by_alpha[lang]]])
        pages += 1

    # ---- each country, each station
    for ci, c in enumerate(model):
        others = neighbours(c, model)
        alt_country = {lang: country_path(c, lang) for lang in c["langs"]}
        for lang in c["langs"]:
            L, of = country_lines(lang, c)
            # its cities' frequencies pages, the most stations first
            country_freqs = [(freq_name[k], freq_path(c, k[1], lang), "") for k in sorted(freqs, key=lambda k: (-len(freqs[k]), k[1]))
                             if k[0] == c["code"] and lang in freq_langs(*k)]
            country, comma = c["name"][lang], L.get("comma", ", ")   # Arabic "،"
            st_lang = lambda s: lang if lang in station_langs(c["code"]) else "en"  # noqa: E731
            vivo = L.get(f"live_{c['code']}", L["live"]).strip()   # Spanish: "en directo" in Spain, else "en vivo"
            top = [s["st"]["name"] for s in c["stations"][:3]]
            # "the most listened right now": today's most listened directory stations (Radio Browser's clicks), not the
            # hand-picked ones the station list starts with
            heard = [s for s in c["stations"] if not s["pick"] and not s.get("kept")][:3] or c["stations"][:3]
            top_links = [f'<a href="{esc(station_path(c, s, st_lang(s)))}">{esc(s["st"]["name"])}</a>' for s in heard]
            named = EN_TITLE.get(c["code"], country) if lang == "en" else country   # "Turkey (Türkiye)"
            genres = {}
            for st in c["listed"]:
                for g in [g for g in (nice_tag(g).lower() for g in st.get("tags", [])) if g][:3]:
                    genres[g] = genres.get(g, 0) + 1
            top_genres = [g for g, k in sorted(genres.items(), key=lambda kv: -kv[1]) if k >= 2][:5]
            trail = [(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang]), (country, alt_country[lang])]
            p1 = esc(L["country_p"].format(country=country, of=of, top="\x00")).replace("\x00", join_words(top_links, lang))
            if top_genres and lang == "en":
                p1 += esc(L["country_genres"].format(genres=", ".join(top_genres)))
            count = f'{c["count"]:,}'.replace(",", L["thousands"])
            inner = (crumbs(trail) + f'\n<h2 id="aboutTitle">{esc(L["country_h2"].format(country=named, of=of, vivo=vivo))}</h2>\n'
                     f'<p>{p1}</p>\n<p>{esc(L["country_p2"].format(count=count, country=country, of=of, vivo=vivo))}</p>\n'
                     f'<h3>{esc(L["country_list"].format(country=country, of=of))}</h3>\n'
                     + link_list([(s["st"]["name"], station_path(c, s, st_lang(s)),
                                   " · ".join(x for x in [s["st"].get("city", ""), comma.join(tags_of(s, lang)[:2])] if x))
                                  for s in c["stations"]], "links links-cols")
                     + (f'\n<h3>{esc(cap(L["radio_by_genre"], lang))}</h3>\n'
                        + link_list([(cap(cg_word(c["code"], k, lang), lang), cg_path(c, k, lang), "") for k in cg_of[c["code"]]],
                                    "links links-cols") if c["code"] in cg_of and lang in station_langs(c["code"]) else "")
                     + (f'\n<h3>{esc(L["radio_by_city"])}</h3>\n'
                        + link_list([(cities[(c["code"], sl)][0], city_path(c, sl, lang), "") for sl in city_of[c["code"]]
                                     if lang in city_langs(c["code"], cities[(c["code"], sl)][0])], "links links-cols")
                        if any(lang in city_langs(c["code"], cities[(c["code"], sl)][0]) for sl in city_of.get(c["code"], [])) else "")
                     + (f'\n<h3>{esc(L["freq_crumb"])}</h3>\n' + link_list(country_freqs, "links links-cols") if country_freqs else "")
                     + f'\n<h3>{esc(L["more_countries"])}</h3>\n'
                     + link_list([(o["name"][lang], country_link(o, lang), "") for o in others], "links links-cols")
                     + f'\n<p><a class="about-more" href="{indexes[lang]}">{esc(L["all_countries"].format(n=n))} ›</a></p>\n'
                     + lang_links(lang, alt_country))
            card_lang = lang if lang in CARD_LANGS else "en"
            card = card_for(card_site, alt_country[card_lang], c["name"][card_lang], " · ".join(top), places[c["code"]], letters, card_v,
                            f"{w.site}/{OG_IMAGE}")
            w.page(alt_country[lang], lang=lang, title=fit(L["country_title"], wide=L.get("wide", False), country=named, of=of, vivo=vivo),
                   desc=longest([L["country_desc"].format(top=comma.join(top[:k]), country=country, of=of, vivo=vivo) + more
                                 for k in (3, 2, 1) for more in (L["country_desc2"], "")], wide=L.get("wide", False)),
                   about_html=about(inner), alternates=alt_country,
                   ld=[crumbs_ld(trail, w.site),
                       {"@context": "https://schema.org", "@type": "ItemList", "name": L["country_list"].format(country=country, of=of),
                        "numberOfItems": len(c["stations"]),
                        "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": s["st"]["name"],
                                             "url": w.site + station_path(c, s, st_lang(s))} for i, s in enumerate(c["stations"])]}],
                   hash_ld=False,
                   route={"country": c["code"], **({"lang": lang} if lang != "en" else {})},
                   card={**card, "own": card_lang == lang},
                   # its lastmod moves when stations come or go, not with the daily count and order
                   stable=[sorted((s["st"]["name"], station_path(c, s, st_lang(s))) for s in c["stations"]),
                           sorted(s["st"]["name"] for s in heard), sorted(top), sorted(top_genres) if lang == "en" else [],
                           sorted(country_link(o, lang) for o in others),
                           cg_of.get(c["code"], []) if lang in station_langs(c["code"]) else [],
                           [sl for sl in city_of.get(c["code"], []) if lang in city_langs(c["code"], cities[(c["code"], sl)][0])],
                           [link for _, link, _ in country_freqs]])
            pages += 1

        # "more radio from": the next stations by address, not by today's ranking, so the links (and with them the
        # page's lastmod) only change when a station comes or goes; every page still gets MORE_LINKS links in
        by_slug = sorted(c["stations"], key=lambda o: o["slug"])
        for s in c["stations"]:
            st, row = s["st"], s["row"]
            langs = station_langs(c["code"])
            alts = {lang: station_path(c, s, lang) for lang in langs}
            si = by_slug.index(s)
            alike = similar_stations(s, c["stations"])
            ring = [o for o in by_slug[si + 1:] + by_slug[:si] if o not in alike]
            known = load_facts().get(st["id"] if s["pick"] else row.get("stationuuid"))   # its own site's frequency
            # the city its frequency is for, where the directory has none ("Radyo 7": İstanbul)
            st_place = {**st, "city": known["city"]} if known and known.get("city") and not st.get("city") else st
            for lang in langs:
                L, of = country_lines(lang, c)
                country, place, name = c["name"][lang], place_of(st_place, c, lang), st["name"]
                card_lang = lang if lang in CARD_LANGS else "en"
                card = card_for(card_site, alts[card_lang], name, place_of(st, c, card_lang), places[f'{c["code"]}/{s["slug"]}'], letters,
                                card_v, f"{w.site}/{OG_IMAGE}")
                comma = L.get("comma", ", ")
                tags = tags_of(s, lang)
                tagline = (st.get(f"tagline_{lang}") if lang != "en" else None) or st.get("tagline") or ""
                if tagline and L.get("tagline_lower"):
                    tagline = lower_first(tagline)
                guide, song = has_guide(st), has_song(st)
                live_word = L.get(f"live_{c['code']}", L["live"])
                live = "" if re.search(rf"(?<!\w){live_word.strip()}(?!\w)", name, re.I) else live_word   # "BBC Radio 5 Live"
                whats = [tagline.rstrip(". ")] if tagline else []
                whats += [comma.join(tags[:k]) for k in (3, 2, 1) if len(tags) >= k] + [""]
                # lists, not sets: among descriptions of the same length the first one wins, the same one every build
                song_line = lambda g: L["station_extra_song"] if g else L.get("station_extra_song_alone", L["station_extra_song"])  # noqa: E731
                extras = list(dict.fromkeys((L["station_extra_guide"] if g else "") + (song_line(g) if so else "")
                                            for g in (guide, False) for so in (song, False)))
                desc = longest([L[key].format(name=title_name(name), live=live, place=pl, what=L["station_what"].format(what=wh) if wh else "", extra=ex)
                                for key in ("station_desc_long", "station_desc", "station_desc_short") if key in L
                                for pl in dict.fromkeys((place, country))
                                for wh in whats for ex in extras], wide=L.get("wide", False))
                if s["pick"] and tagline:
                    p = L["station_p_handpicked"].format(name=name, place=place, genres=join_words(tags[:2], lang) or "radio", tagline=tagline)
                elif tags:
                    p = L["station_p_tags"].format(name=name, place=place, tags=comma.join(tags))
                else:
                    p = L["station_p_plain"].format(name=name, place=place)
                facts = [(L["f_country"], f'<a href="{esc(country_path(c, lang))}">{esc(country)}</a>')]
                daily = []   # facts that change every day: shown, but not what the page's lastmod follows
                if st.get("city") and norm_name(st["city"]) != norm_name(country):
                    cs = latin_slug(city_name(st["city"]))
                    facts.append((L["f_city"], f'<a href="{esc(city_path(c, cs, lang))}">{esc(st["city"])}</a>'
                                  if (c["code"], cs) in cities and lang in city_langs(c["code"], cities[(c["code"], cs)][0])
                                  else esc(st["city"])))
                if known:   # "92.0 FM, İstanbul · kralmuzik.com.tr": where it says so, linked; a city with a frequencies
                    bands = []   # page links to it. TRT FM: Ankara's, then İstanbul's ("also"). A national network's
                    # first FACT_LINES: its main city's, then the cities with the biggest frequencies pages (Vav Radyo has 27)
                    page_size = lambda o: len(freqs.get((c["code"], latin_slug(city_name(o.get("city")))), []))  # noqa: E731
                    others = sorted(known.get("also", []), key=lambda o: -page_size(o))
                    for one in ([known] + others)[:FACT_LINES]:
                        where = one.get("city") or ""
                        fk = (c["code"], latin_slug(city_name(where)))
                        text = esc(one["frequency"] + (comma + where if where else ""))
                        if where and fk in freqs and lang in freq_langs(*fk):
                            text = f'<a href="{esc(freq_path(c, fk[1], lang))}">{text}</a>'
                        bands.append(text + f' · <a href="{esc(one["source"])}" target="_blank" rel="noopener nofollow">'
                                     f'{esc(urlsplit(one["source"]).netloc.removeprefix("www."))}</a>')
                    facts.append((L["f_freq"], "<br>".join(bands)))
                if tags:
                    href = lambda k: (cg_path(c, k, lang) if (c["code"], k) in cgs else genre_path(k, lang) if k in hubs  # noqa: E731
                                      else None)
                    facts.append((L["f_genres"], comma.join(f'<a href="{esc(href(k))}">{esc(word)}</a>' if href(k)
                                                            else esc(word) for word, k in tag_pairs(s, lang))))
                language = (row.get("language") or "").strip()
                if lang != "en" and lang in [x.strip() for x in (row.get("languagecodes") or "").split(",")]:
                    facts.append((L["f_language"], esc(LANG_NAME[lang])))
                elif language and lang == "en":
                    facts.append((L["f_language"], esc(", ".join(x.strip().title() for x in language.split(",")[:3] if x.strip()))))
                rank = c["rank"].get(row.get("stationuuid"))
                if rank:
                    daily.append((L["f_rank"].format(country=country, of=of), f"#{rank}"))
                if (row.get("votes") or 0) > 0:
                    daily.append((L["f_votes"], f'{row["votes"]:,}'.replace(",", L["thousands"])))
                if st.get("codec") and st["codec"] != "UNKNOWN":
                    facts.append((L["f_stream"], esc(st["codec"].upper() + (f' · {st["bitrate"]} kbps' if st.get("bitrate") else ""))))
                checked = str(row.get("lastcheckoktime_iso") or row.get("lastcheckoktime") or "")[:10]
                if row.get("lastcheckok") == 1 and not s["pick"] and re.fullmatch(r"\d{4}-\d\d-\d\d", checked):
                    daily.append((L["f_checked"], checked))
                if server.homepage(st.get("homepage")).startswith(("http://", "https://")):
                    facts.append((L["f_site"], f'<a href="{esc(st["homepage"])}" target="_blank" rel="noopener nofollow">{esc(L["official_site"])}</a>'))
                link = lambda o: (o["st"]["name"], station_path(c, o, lang), o["st"].get("city", ""))  # noqa: E731
                more = [link(o) for o in ring[:MORE_LINKS - len(alike)]]
                dl = lambda items: '<dl class="facts">' + "".join(f"<div><dt>{esc(k)}</dt><dd>{v}</dd></div>" for k, v in items) + "</dl>\n"  # noqa: E731
                trail = [(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang]),
                         (country, country_path(c, lang)), (name, alts[lang])]
                site_fact = facts.pop() if facts[-1][0] == L["f_site"] else None   # the website stays last
                shown = facts + daily + ([site_fact] if site_fact else [])
                rest = (f'<p>{no_snippet_first(esc(L["station_p_play"].format(extra=L["station_play_guide"] if guide else "", vivo=live_word.strip())))}</p>\n'
                        + (f'<h3>{esc(L["similar"])}</h3>\n' + link_list([link(o) for o in alike], "links links-cols") if alike else "")
                        + (f'<h3>{esc(L["more_from"].format(country=country, of=of))}</h3>\n' + link_list(more, "links links-cols") if more else "")
                        + badge_box(w.site, w.site + alts[lang], name, lang)
                        + lang_links(lang, alts))
                head = crumbs(trail) + f'\n<h2 id="aboutTitle">{esc(L["station_h2"].format(name=name))}</h2>\n<p>{esc(p)}</p>\n'
                sched = guide_today(out, st, c["code"], lang) if s["pick"] and guide else ""
                inner = head + dl(shown) + sched + rest
                route_st = {"id": st["id"]} if s["pick"] else st
                # the city in the title where there is one ("Kral Pop Canlı Dinle — İstanbul, Türkiye"): what local
                # searches add to a station's name. Not a Latin-letter city in a title of another script.
                titles = L["station_title"]
                if place != country and (lang not in NON_LATIN or not re.search(r"[A-Za-z]", st_place.get("city") or "")):
                    titles = (*L.get("station_title_place", ()),
                              *[t.replace("{country}", "{place}") for t in titles if "{country}" in t], *titles)
                # its frequency after its name where the name doesn't say it ("Kral FM 92.0 Dinle — İstanbul"): what
                # people type with it. The same titles without it follow, for when that doesn't fit
                # (only where its frequency is for the place the title names: not İstanbul's next to "Ankara")
                # ("Bogotá" is "Distrito Capital de Bogotá", "Kuala Lumpur" "Wilayah Persekutuan Kuala Lumpur")
                kc, sc = norm_name(known.get("city") or "") if known else "", norm_name(st_place.get("city") or "")
                same_place = known and (not kc or (sc and (kc in sc or sc in kc)))
                freq = known["frequency"] if same_place and not freq_in_name(known["frequency"], name) else ""
                if freq and re.search(rf"(?<![\w]){freq.split()[1]}(?![\w])", name, re.I):   # "Kral FM 92.0", not "Kral FM 92.0 FM"
                    freq = freq.split()[0]
                if freq:
                    titles = (*[t.replace("{name}", "{name} {freq}") for t in titles], *titles)
                w.page(alts[lang], lang=lang, title=fit(titles, wide=L.get("wide", False), name=title_name(name), live=live, country=country, place=place, freq=freq),
                       desc=desc, about_html=about(inner), alternates=alts if len(langs) > 1 else None,
                       ld=[crumbs_ld(trail, w.site), {**station_ld(s, c, row, w.site + alts[lang], lang), "image": card["url"]}], h1=name,
                       line=player_line(st, lang, names.get(c["code"], {}).get(lang) or names.get(c["code"], {}).get("en", "")),
                       flags=["station"] + (["guide", "small"] if guide else ["small"] if song else []),
                       route={"station": route_st, **({"lang": lang} if lang != "en" else {})},
                       card={**card, "own": card_lang == lang},
                       # its lastmod moves when what it says about the station does (title, facts, line, links), not
                       # with the words every station page shares (labels, "press play", the badge) nor daily facts
                       stable=[tagline, guide, song, [page_words(v) for _, v in facts + ([site_fact] if site_fact else [])],
                               [link(o) for o in alike], more])
                pages += 1

    # ---- genres: the list, and a page for each
    for lang, L in T.items():
        wide = L.get("wide", False)
        comma = L.get("comma", ", ")
        trail = [(SITE_NAME, homes[lang]), (L["radio_by_genre"], genre_index[lang])]
        every = [(cap(GENRE[lang][k], lang), genre_path(k, lang), "") for k in hub_order]
        inner = (crumbs(trail) + f'\n<h2 id="aboutTitle">{esc(cap(L["radio_by_genre"], lang))}</h2>\n<p>{esc(L["genres_p"])}</p>\n'
                 + link_list(every, "links links-cols") + "\n" + lang_links(lang, genre_index))
        w.page(genre_index[lang], lang=lang, title=fit(L["genres_title"], wide=wide), desc=longest([L["genres_desc"]], wide=wide),
               about_html=about(inner), alternates=genre_index, ld=[crumbs_ld(trail, w.site)],
               route={"world": True, **({"lang": lang} if lang != "en" else {})})
        pages += 1
        for k in hub_order:
            word = GENRE[lang][k]
            alts = {l: genre_path(k, l) for l in T}
            on_page = lambda c, s: station_path(c, s, lang if lang in station_langs(c["code"]) else "en")  # noqa: E731
            listed = hubs[k][:HUB_LIST]
            top = [s["st"]["name"] for _, s in listed[:3]]
            h1 = L["genre_h2"].format(Genre=cap(word, lang), genre=word)
            crumb = trail + [(cap(word, lang), alts[lang])]
            inner = (crumbs(crumb) + f'\n<h2 id="aboutTitle">{esc(h1)}</h2>\n'
                     f'<p>{esc(L["genre_p"].format(Genre=cap(word, lang), genre=word))}</p>\n'
                     + link_list([(s["st"]["name"], on_page(c, s), " · ".join(x for x in (c["name"][lang], s["st"].get("city", "")) if x))
                                  for c, s in listed], "links links-cols")
                     + (f'\n<h3>{esc(L["radio_by_country"])}</h3>\n'
                        + link_list(sorted([(c["name"][lang], cg_path(c, k, lang), "") for c in model if (c["code"], k) in cgs
                                            and lang in station_langs(c["code"])], key=lambda x: unicodedata.normalize("NFKD", x[0]).lower()),
                                    "links links-cols") if any((c["code"], k) in cgs and lang in station_langs(c["code"]) for c in model) else "")
                     + f'\n<h3>{esc(cap(L["radio_by_genre"], lang))}</h3>\n'
                     + link_list([(cap(GENRE[lang][o], lang), genre_path(o, lang), "") for o in hub_order if o != k], "links links-cols")
                     + "\n" + lang_links(lang, alts))
            item_list = {"@context": "https://schema.org", "@type": "ItemList", "name": h1,
                         "itemListOrder": "https://schema.org/ItemListOrderDescending", "numberOfItems": len(listed),
                         "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": s["st"]["name"],
                                              "url": w.site + on_page(c, s)} for i, (c, s) in enumerate(listed)]}
            w.page(alts[lang], lang=lang, title=fit(L["genre_title"], wide=wide, Genre=cap(word, lang, title=True), genre=word),
                   desc=longest([L["genre_desc"].format(top=comma.join(top[:n]), genre=word, Genre=cap(word, lang))
                                 for n in (3, 2, 1)], wide=wide),
                   about_html=about(inner), alternates=alts, ld=[crumbs_ld(crumb, w.site), item_list],
                   # the player's shelves open on the genre, and the page glides down to them (app.js, snapToShelf);
                   # the page's first stations (the ones its search result names) go first on that shelf: the world's
                   # most listened has few of most genres (jazz: three classical stations and a pop one)
                   route={"world": True, "cat": app_shelf(k), "shelf": [{"id": s["st"]["id"]} if s["pick"] else s["st"]
                                                                       for _, s in listed[:SHELF_FIRST]],
                          **({"lang": lang} if lang != "en" else {})},
                   # its lastmod moves when its stations come or go, not with their daily order
                   stable=[sorted(on_page(c, s) for c, s in hubs[k])], hash_ld=False)
            pages += 1

    # ---- a city, in English and the country's own languages
    by_code = {c["code"]: c for c in model}
    for (code, slug), (name, items) in cities.items():
        c = by_code[code]
        langs = city_langs(code, name)
        alts = {lang: city_path(c, slug, lang) for lang in langs}
        for lang in langs:
            L, of = country_lines(lang, c)
            wide, comma = L.get("wide", False), L.get("comma", ", ")
            country = c["name"][lang]
            vivo = L.get(f"live_{code}", L["live"]).strip()
            href = lambda i: (station_path(c, i["s"], lang) if i["s"] else f'{country_path(c, lang)}#station={i["uuid"]}')  # noqa: E731
            top = [i["name"] for i in items[:3]]
            h1 = L["city_h2"].format(city=name, country=country, vivo=vivo)
            crumb = [(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang]), (country, country_path(c, lang)),
                     (name, alts[lang])]
            more = [(cities[(code, sl)][0], city_path(c, sl, lang), "") for sl in city_of[code]
                    if sl != slug and lang in city_langs(code, cities[(code, sl)][0])]
            its_freqs = [k for k in freq_of.get((code, slug), []) if lang in freq_langs(*k)]
            inner = (crumbs(crumb) + f'\n<h2 id="aboutTitle">{esc(h1)}</h2>\n'
                     f'<p>{esc(L["city_p"].format(city=name, country=country, vivo=vivo))}</p>\n'
                     + link_list([(i["name"], href(i), "") for i in items], "links links-cols")
                     + "".join(f'\n<p><a class="about-more" href="{esc(freq_path(c, k[1], lang))}">'
                               f'{esc(L["freq_h2"].format(city=freq_name[k], country=country, vivo=vivo))} ›</a></p>' for k in its_freqs)
                     + (f'\n<h3>{esc(L["radio_by_city"])}</h3>\n' + link_list(more, "links links-cols") if more else "")
                     + "\n" + lang_links(lang, alts))
            item_list = {"@context": "https://schema.org", "@type": "ItemList", "name": h1,
                         "itemListOrder": "https://schema.org/ItemListOrderDescending", "numberOfItems": len(items),
                         "itemListElement": [{"@type": "ListItem", "position": n + 1, "name": i["name"], "url": w.site + href(i)}
                                             for n, i in enumerate(items)]}
            w.page(alts[lang], lang=lang, title=fit(L["city_title"], wide=wide, city=name, country=country, vivo=vivo),
                   desc=longest([L["city_desc"].format(top=comma.join(top[:n]), city=name, country=country, vivo=vivo)
                                 for n in (3, 2, 1)], wide=wide),
                   about_html=about(inner), alternates=alts if len(alts) > 1 else None, ld=[crumbs_ld(crumb, w.site), item_list],
                   # the player's search opens on the city, and the page glides down to it (app.js, snapToShelf).
                   # Its stations come with it (route.shelf): Radio Browser's search by region can take seconds, and
                   # the page opened on an empty search while it did
                   route={"country": code, "q": name,
                          "shelf": [shelf_item(i) for i in items[:CITY_SHELF]],
                          **({"lang": lang} if lang != "en" else {})},
                   stable=[sorted(i["name"] for i in items), sorted(alts.values()), [m[1] for m in more]]
                   + [freq_path(c, k[1], lang) for k in its_freqs], hash_ld=False)
            pages += 1

    # ---- a city's frequencies, in English and the country's own languages (as its city page)
    for (code, slug), rows in freqs.items():
        c, name, home = by_code[code], freq_name[(code, slug)], freq_home.get((code, slug))
        home_name = cities[home][0] if home else None
        langs = freq_langs(code, slug)
        alts = {lang: freq_path(c, slug, lang) for lang in langs}
        for lang in langs:
            L, of = country_lines(lang, c)
            wide, comma = L.get("wide", False), L.get("comma", ", ")
            country = c["name"][lang]
            vivo = L.get(f"live_{code}", L["live"]).strip()
            words = dict(city=name, country=country, vivo=vivo)
            h1 = L["freq_h2"].format(**words)
            on_home = home and lang in city_langs(code, home_name)
            crumb = ([(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang]), (country, country_path(c, lang))]
                     + ([(home_name, city_path(c, home[1], lang))] if on_home else []) + [(L["freq_crumb"], alts[lang])])
            dial = lambda fr: fr.removesuffix(" FM")   # noqa: E731   "92.0", "783 AM"
            lines = "".join(f'<li><b>{esc(dial(fr))}</b> <a href="{esc(station_path(c, s, lang))}">{esc(freq_label(s["st"]["name"], fr))}</a> '
                            f'<small><a href="{esc(src)}" target="_blank" rel="noopener nofollow">'
                            f'{esc(urlsplit(src).netloc.removeprefix("www."))}</a></small></li>' for fr, s, src in rows)
            inner = (crumbs(crumb) + f'\n<h2 id="aboutTitle">{esc(h1)}</h2>\n'
                     f'<p>{esc(L["freq_p"].format(**words, n=len(rows)))}</p>\n'
                     f'<ul class="sched">{lines}</ul>\n<p class="sched-note">{esc(L["freq_note"])}</p>\n'
                     + (f'<p><a class="about-more" href="{esc(city_path(c, home[1], lang))}">'
                        f'{esc(L["city_h2"].format(city=home_name, country=country, vivo=vivo))} ›</a></p>' if on_home else "")
                     + "\n" + lang_links(lang, alts))
            known_first = sorted(rows, key=lambda r: (c["rank"].get(r[1]["row"].get("stationuuid"), 10 ** 6), r[1]["slug"]))   # most listened
            pairs = [label if freq_in_name(fr, label) else f'{label} {dial(fr)}'
                     for fr, s, _ in known_first for label in [freq_label(s["st"]["name"], fr)]]
            item_list = {"@context": "https://schema.org", "@type": "ItemList", "name": h1,
                         "numberOfItems": len(rows),
                         "itemListElement": [{"@type": "ListItem", "position": n + 1, "name": f'{freq_label(s["st"]["name"], fr)} — {fr}',
                                              "url": w.site + station_path(c, s, lang)} for n, (fr, s, _) in enumerate(rows)]}
            w.page(alts[lang], lang=lang, title=fit(L["freq_title"], wide=wide, **words),
                   desc=longest([L["freq_desc"].format(top=comma.join(pairs[:k]), **words) for k in (4, 3, 2)], wide=wide),
                   about_html=about(inner), alternates=alts if len(alts) > 1 else None, ld=[crumbs_ld(crumb, w.site), item_list],
                   # the player opens on the city's stations, as its page does (app.js, snapToShelf), these first
                   route={"country": code, "q": home_name or name,
                          "shelf": [{"id": s["st"]["id"]} if s["pick"] else s["st"] for _, s, _ in rows][:CITY_SHELF],
                          **({"lang": lang} if lang != "en" else {})},
                   stable=[[(fr, s["slug"], src) for fr, s, src in rows], sorted(alts.values())], hash_ld=False)
            pages += 1

    # ---- a genre in one country, in English and the country's own languages
    by_code = {c["code"]: c for c in model}
    for (code, k), items in cgs.items():
        c = by_code[code]
        langs = station_langs(code)
        alts = {lang: cg_path(c, k, lang) for lang in langs}
        for lang in langs:
            L, of = country_lines(lang, c)
            wide, comma = L.get("wide", False), L.get("comma", ", ")
            country = c["name"][lang]
            named = EN_TITLE.get(code, country) if lang == "en" else country
            vivo = L.get(f"live_{code}", L["live"]).strip()
            word = cg_word(code, k, lang)
            href = lambda i: (station_path(c, i["s"], lang) if i["s"] else f'{country_path(c, lang)}#station={i["uuid"]}')  # noqa: E731
            top = [i["name"] for i in items[:3]]
            h1 = L["cg_h2"].format(Genre=cap(word, lang), genre=word, country=named, vivo=vivo)
            crumb = [(SITE_NAME, homes[lang]), (L["radio_by_country"], indexes[lang]), (country, country_path(c, lang)),
                     (cap(word, lang), alts[lang])]
            more = [(cap(cg_word(code, o, lang), lang), cg_path(c, o, lang), "") for o in cg_of[code] if o != k]
            inner = (crumbs(crumb) + f'\n<h2 id="aboutTitle">{esc(h1)}</h2>\n'
                     f'<p>{esc(L["cg_p"].format(Genre=cap(word, lang), genre=word, country=country, vivo=vivo))}</p>\n'
                     + link_list([(i["name"], href(i), "" if norm_name(i["city"]) in norm_name(i["name"]) else i["city"])
                                  for i in items], "links links-cols")
                     + (f'\n<h3>{esc(cap(L["radio_by_genre"], lang))}</h3>\n' + link_list(more, "links links-cols") if more else "")
                     + (f'\n<p><a class="about-more" href="{genre_path(k, lang)}">{esc(L["genre_h2"].format(Genre=cap(GENRE[lang][k], lang), genre=GENRE[lang][k]))} ›</a></p>'
                        if k in hubs else "")
                     + "\n" + lang_links(lang, alts))
            item_list = {"@context": "https://schema.org", "@type": "ItemList", "name": h1,
                         "itemListOrder": "https://schema.org/ItemListOrderDescending", "numberOfItems": len(items),
                         "itemListElement": [{"@type": "ListItem", "position": n + 1, "name": i["name"], "url": w.site + href(i)}
                                             for n, i in enumerate(items)]}
            w.page(alts[lang], lang=lang,
                   title=fit(L["cg_title"], wide=wide, Genre=cap(word, lang, title=True), genre=word, country=named, vivo=vivo),
                   desc=longest([L["cg_desc"].format(top=comma.join(top[:n]), genre=word, Genre=cap(word, lang), country=country, vivo=vivo)
                                 for n in (3, 2, 1)], wide=wide),
                   about_html=about(inner), alternates=alts if len(alts) > 1 else None, ld=[crumbs_ld(crumb, w.site), item_list],
                   # its first stations first on that shelf, as on a genre's page (route.shelf; app.js, loadPlace)
                   route={"country": code, "cat": app_shelf(k, code),
                          "shelf": [shelf_item(i) for i in items[:SHELF_FIRST]],
                          **({"lang": lang} if lang != "en" else {})},
                   stable=[sorted(i["name"] for i in items), sorted(alts.values()), [m[1] for m in more]], hash_ld=False)
            pages += 1

    # ---- not found: the app with a note, for any address that isn't a page
    L = T["en"]
    inner = (f'<h2 id="aboutTitle">{esc(L["nf_h2"])}</h2>\n<p>{esc(L["nf_p"])}</p>\n'
             + link_list([(L["home"], "/", ""), (L["radio_by_country"], index_path("en"), ""),
                          *[(LANG_NAME[lang], home_path(lang), "") for lang in T if lang != "en"]], "links"))
    w.page(None, lang="en", title=L["nf_title"], desc=L["nf_p"], about_html=about(inner), robots="noindex",
           file=os.path.join(out, "404.html"), ads=False)   # AdSense allows no ads on error pages

    # ---- the text pages: privacy policy and about, in both languages
    # email_off: Cloudflare's email obfuscation (Scrape Shield) would otherwise swap the link for a /cdn-cgi/ address
    # that only works with its script, and is a broken link for everything else
    mail = f'<!--email_off--><a href="mailto:{CONTACT}">{CONTACT}</a><!--/email_off-->'
    for lang, D in DOCS.items():
        def fill(text, lang=lang):
            for key, value in {"{mail}": mail, "{date}": POLICY_DATE.get(lang, ""), "{n}": str(n),
                               "{privacy}": PRIVACY_PATH.get(lang, PRIVACY_PATH["en"]), "{index}": index_path(lang)}.items():
                text = text.replace(key, value)
            return text
        if lang in PRIVACY_PATH:
            w.page(PRIVACY_PATH[lang], lang=lang, title=D["privacy_title"], desc=longest([D["privacy_desc"]]),
                   about_html=fill(D["privacy"]), alternates=PRIVACY_PATH, doc=True)
            pages += 1
        w.page(ABOUT_PATH[lang], lang=lang, title=D["about_title"], desc=longest([fill(D["about_desc"])]),
               about_html=fill(D["about"]), alternates=ABOUT_PATH, doc=True)
        pages += 1

    # ---- what this build published, for the next one, and redirects for the addresses that are gone
    gone = gone_pages(prev, gone, model, w.paths, unchecked, had, searched)
    state = {code: e for code, e in prev.items() if code in unchecked}
    for c in model:
        state[c["code"]] = {"slug": c["slug"], "stations": {s["slug"]: "pick" if s["pick"] else s["st"]["uuid"]
                                                             for s in c["stations"]}}
    # the day each page's text last changed (the sitemap's lastmod): kept from the last build while the text is the same
    today = time.strftime("%Y-%m-%d", time.gmtime())
    in_sitemap = {url[len(w.site):] for url in w.urls}
    now_fresh = sorted(path for path, h in w.hashes.items() if path in in_sitemap and was.get(path, [None])[0] != h)
    changed = {path: (was[path] if was.get(path, [None])[0] == h else [h, today]) for path, h in w.hashes.items()}
    # the next build knows the genre, city and frequencies pages from here (previous_pages): also those of a country
    # this one couldn't check
    changed.update((path, was[path]) for path, code in had.items() if code in unchecked and path in was)
    with open(os.path.join(out, *STATE_PATH), "w", encoding="utf-8", newline="\n") as fh:
        json.dump({"updated": int(time.time()), "countries": state, "gone": gone, "changed": changed, "fresh": now_fresh,
                   "shown": sorted(in_sitemap | (searched - w.paths))},   # (one that's gone stays: its redirect matters)
                  fh, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    with open(os.path.join(out, "_redirects"), "a", encoding="utf-8", newline="\n") as fh:
        fh.write("# search pages that are gone: to their country, or a station of the same name (tools/seo.py, gone_pages)\n")
        fh.writelines(f"{path} {to} 301\n" for path, (to, _) in sorted(gone.items()))
        # the cards' addresses before 2026-12-21, when a function drew them here (/og/<page>.png?v=…)
        fh.write(f"/og/* {card_site}/:splat 301\n" if card_site else f"/og/* /{OG_IMAGE} 302\n")
    publish_cards(out, w.site, w.cards, card_v)
    kept = sum(1 for c in model for s in c["stations"] if s.get("kept"))
    print(f"Earlier pages: {kept} kept beyond today's top {TOP_STATIONS}"
          + (f" ({dropped} least listened left out to stay under {FILE_BUDGET:,} files)" if dropped else "")
          + f", {len(gone)} redirects, {len(extra)} stations looked up by uuid; about {files:,} files in all")

    # ---- sitemaps (one for each language's station pages, one for its other pages, so Search Console counts what
    # is indexed of each), robots, headers
    parts = {}
    for url in w.urls:
        path = url[len(w.site):]
        lang = path_lang(path)
        segs = [p for p in path.split("/") if p][1 if PREFIX[lang] else 0:]
        kind = "stations" if len(segs) == 3 and segs[1] != GENRE_DIR.get(lang, "genre") else "pages"
        parts.setdefault(f"sitemap-{lang}-{kind}.xml", []).append((url, changed[path][1]))
    if w.hidden and today <= RECHECK_UNTIL:
        parts[RECHECK_SITEMAP] = [(url, HIDDEN_SINCE) for url in w.hidden]
    xmlns = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'
    for name, urls in parts.items():
        with open(os.path.join(out, name), "w", encoding="utf-8", newline="\n") as fh:
            fh.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset {xmlns}>\n')
            fh.writelines(f"  <url><loc>{esc(url)}</loc><lastmod>{day}</lastmod></url>\n" for url, day in urls)
            fh.write("</urlset>\n")
    with open(os.path.join(out, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex {xmlns}>\n')
        fh.writelines(f"  <sitemap><loc>{w.site}/{name}</loc><lastmod>{max(day for _, day in parts[name])}</lastmod></sitemap>\n"
                      for name in sorted(parts))
        fh.write("</sitemapindex>\n")
    with open(os.path.join(out, f"{INDEXNOW_KEY}.txt"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(INDEXNOW_KEY)
    indexnow(w.site, [w.site + path for path in fresh if path in in_sitemap])
    with open(os.path.join(out, "robots.txt"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(f"User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {w.site}/sitemap.xml\n")
    os.makedirs(os.path.join(out, IOS_LINKS_PATH[0]), exist_ok=True)
    with open(os.path.join(out, *IOS_LINKS_PATH), "w", encoding="utf-8", newline="\n") as fh:
        json.dump(app_links(model, app_stations), fh, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(out, *ANDROID_LINKS_PATH), "w", encoding="utf-8", newline="\n") as fh:
        json.dump(android_links(model, app_stations), fh, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(out, "_headers"), "a", encoding="utf-8", newline="\n") as fh:
        fh.write(f"# the iOS app's links (app_links); the file has no ending to tell its type by\n"
                 f"/{'/'.join(IOS_LINKS_PATH)}\n  Content-Type: application/json\n")
        fh.write("# keep the *.pages.dev copies out of search results (dalgaradio.com is the real address)\n"
                 "https://:project.pages.dev/*\n  X-Robots-Tag: noindex\n"
                 "https://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n")
    station_pages = sum(len(c["stations"]) for c in model)
    print(f"SEO: {pages} pages ({n} countries, {station_pages} stations), {len(w.urls)} for search results and the rest noindex"
          f"{f' (in {RECHECK_SITEMAP} until {RECHECK_UNTIL})' if RECHECK_SITEMAP in parts else ''}, "
          f"{time.time() - started:.0f}s")
