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

The station lists it downloads for these pages (each country's 200 most listened https stations) are also saved for
the app itself as data/directory/<CC>.json, world.json and countries.json (write_directory): the page reads those
instead of asking Radio Browser, while they're under two days old (js/backend.js).

Also the plain text pages every site with ads needs, in English and Turkish: /privacy/ (/tr/gizlilik/) and
/about/ (/tr/hakkinda/), linked from the footer.

Ads (Google AdSense, since 2026-11-30): the app pages and the privacy pages get the AdSense script in their <head>
(that is how AdSense recognises the site and shows its consent message in the EEA, UK and Switzerland; the privacy
pages' "Change your cookie choices" button reopens that message), every page the account tag. The app pages also get the
ad boxes and js/ads.js, which fills them: one tall ad in each empty margin beside the player on wide screens,
one in the "about" text on narrower ones. The text pages and the 404 page carry no ads. Local runs
(server.py) never see any of it.

Visitor statistics (Cloudflare Web Analytics and Google Analytics 4, since 2026-11-30) are not added here: they are
in public/index.html's <head>, which every page here is built from, and they only switch on at dalgaradio.com. The
privacy pages below describe them: keep the two in step with what public/js/stats.js sends.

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
SEO_ROWS = 60            # of those, the rows the pages are chosen from (before dropping duplicates and non-https)
LIST_LIMIT = 200         # rows asked for per country: the app's first page of a country (loadPlace in app.js)
LIST_DIR = ("data", "directory")   # where the saved lists go (read by js/backend.js, savedList)
MORE_LINKS = 12          # "more radio from ..." links on a station page
HOME_COUNTRIES = 24      # countries linked from the home page
OG_IMAGE = "og-image.png"
NAMES_FILE = os.path.join(ROOT, "data", "country_names.json")
EN_SLUG = {"TR": "turkey"}   # what English speakers search for
# Google AdSense publisher: the owner's AdSense account (the same one as Search Console). public/ads.txt names it
# too; the ad unit ids live in public/js/ads.js.
ADSENSE_CLIENT = "ca-pub-9236645995870114"
CONTACT = "tanerapps20@gmail.com"   # shown on the privacy and about pages (the owner's choice)
POLICY_DATE = {"en": "3 December 2026", "tr": "3 Aralık 2026"}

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
        "home_desc": ("Free live radio from {n} countries in a playful pixel player: pick a station and "
                      "listen, with program guides and the song playing now on many stations. Nothing to install."),
        "home_h2": "Live radio from around the world",
        "home_p": ("Dalga Playful Radio plays radio stations from {n} countries, streamed straight from each station: "
                   "free, with no sign-up and nothing to install. A little pixel world above the player moves with "
                   "the music and changes with where the station is. Press play, or start with a country."),
        "popular_countries": "Popular countries",
        "all_countries": "All {n} countries",
        "handpicked": "Hand-picked stations",
        "index_title": f"Radio by Country — Live Stations from {{n}} Countries | {SITE_NAME}",
        "index_desc": "Live radio from {n} countries, from Brazil to Japan. Pick a country to see its most listened stations and listen free in your browser.",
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
        "ad_label": "Advertisements",
        "doc_back": "Listen to the radio",
        "about_link": "About Dalga",
        "privacy_link": "Privacy policy",
    },
    "tr": {
        "locale": "tr_TR",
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
        "index_title": f"Ülkelere Göre Radyolar — {{n}} Ülkeden Canlı Radyo | {SITE_NAME}",
        "index_desc": "Brezilya'dan Japonya'ya {n} ülkeden canlı radyo. Bir ülke seç, en çok dinlenen istasyonlarını gör, tarayıcında ücretsiz dinle.",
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
        "ad_label": "Reklamlar",
        "doc_back": "Radyoyu dinle",
        "about_link": "Dalga hakkında",
        "privacy_link": "Gizlilik politikası",
    },
}

# ------------------------------------------------------------------ the text pages (privacy policy, about)
# Plain HTML per language. {mail} is the contact link, {n} the number of countries, {privacy}/{index} addresses.

PRIVACY_PATH = {"en": "/privacy/", "tr": "/tr/gizlilik/"}
ABOUT_PATH = {"en": "/about/", "tr": "/tr/hakkinda/"}

DOCS = {
    "en": {
        "privacy_title": f"Privacy Policy | {SITE_NAME}",
        "privacy_desc": ("What Dalga Playful Radio and its iPhone and iPad app keep, which services they talk to, how use "
                         "is counted, and how Google AdSense ads and cookies work."),
        "privacy": """<h1 id="aboutTitle">Privacy policy</h1>
<p class="doc-date">Last updated: {date}</p>
<p>Dalga Playful Radio (dalgaradio.com) is a free website for listening to radio stations from around the world. This page explains what the site keeps, what other services see when you use it, and how ads work here. The Dalga app for iPhone and iPad has its own section below. Questions are welcome at {mail}.</p>
<h3>No account, nothing to sign up for</h3>
<p>Dalga has no accounts, sign-up or newsletter. We don't ask for your name, email address or location.</p>
<h3>What stays in your browser</h3>
<p>Your settings are saved in your own browser's local storage, so they are still there on your next visit: language, theme and display choices, volume, favorite and recently played stations, the country you picked, and the notes and outfits your little radio collects. They stay on your device: we never see your lists or settings, only the counts described under "Visitor statistics" below. Clearing this site's data in your browser removes them.</p>
<h3>Services your browser talks to</h3>
<p>To play radio, your browser connects to other services directly. Like any website, each of them sees your IP address and basic browser details:</p>
<ul>
<li>The radio stations themselves: the sound comes straight from each station's own stream server or streaming provider.</li>
<li><a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>, the open station directory, for station lists and search.</li>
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
<p>Dalga is free because of ads from Google AdSense. They appear beside the player on wide screens and under the station information on smaller ones. They are never inside the player and don't play sound.</p>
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
<p>The app works like the website: no account, and stations play straight from their own streams. Its station lists come from dalgaradio.com. What's different:</p>
<ul>
<li><strong>On your devices.</strong> Your favorites, recent stations, settings, notes and the little radio's wardrobe are kept in the app. If you use iCloud, your favorites, notes and wardrobe also sync between your iPhone, iPad and Mac through your own iCloud account. We can't see them.</li>
<li><strong>Counting, with Firebase.</strong> Google Analytics for Firebase counts how the app is used: the same kind of events as on the website (a station that plays or fails, the tab or country you open, how many results a search found, a favorite, the sleep timer), plus where you started a station (a shelf, search, the die, a widget, Siri or CarPlay), roughly how long it played, which widgets and features you use, and how fast stations start. It uses an ID made for this install of the app, with the same Google Analytics settings as the website.</li>
<li><strong>Crash reports.</strong> If the app crashes, Firebase Crashlytics gets a report: what went wrong in the code, the device model, the iOS version and the install ID.</li>
<li><strong>Settings from Firebase.</strong> Firebase Remote Config lets us adjust wording and timing without an app update, and compare two versions. The app fetches them with its install ID.</li>
<li><strong>The game, with GameAnalytics.</strong> <a href="https://www.gameanalytics.com/trust/privacy-notice" target="_blank" rel="noopener">GameAnalytics</a> counts the little world as a game: notes collected and where, items unlocked, tour steps, stories, taps on the scene, places visited, die rolls and outfit changes, with a random ID for the install (Apple's ID for apps from one developer), the device model, the iOS version and when you use the app.</li>
<li><strong>Never sent:</strong> song titles, the words you search for, your name, your contacts or your precise location. Both services work out your approximate location (your country or city) from your IP address.</li>
<li><strong>No advertising ID.</strong> The app doesn't use Apple's advertising identifier and doesn't track you across other companies' apps or websites, so it never asks for permission to track.</li>
<li><strong>It asks first in Europe.</strong> In the EEA, the UK and Switzerland, the little radio asks once, when you first open the app, whether it may count how Dalga is used. Until you say yes, Firebase Analytics keeps nothing, GameAnalytics sends nothing and crash reports stay off. Elsewhere counting is on. Either way you can switch it off, or change your answer, in the app's Settings at any time.</li>
<li><strong>The song finder.</strong> On a station that doesn't say what's playing, the app can recognise the song with Apple's ShazamKit: it sends Apple's Shazam service a short fingerprint of the station's sound (not a recording, and never from the microphone). The songs it finds stay on your phone. Firebase only counts the lookups and matches, never the song. You can turn it off in Settings.</li>
</ul>
<h3>Children</h3>
<p>Dalga is a site for a general audience and isn't directed at children under 13 (16 in some countries). We don't knowingly collect personal information from children.</p>
<h3>Changes and contact</h3>
<p>If this policy changes, the new version will be on this page with a new date. For questions or requests, email {mail}.</p>""",
        "about_title": f"About {SITE_NAME} — Free Live Radio in Pixels",
        "about_desc": ("Dalga Playful Radio is a free website for live radio from {n} countries, drawn in pixels. How it "
                       "works, where the stations and program guides come from, and how to get in touch."),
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
<p>Dalga is free to use. To keep it that way, it shows a few ads from Google AdSense: beside the player on wide screens, and under the station information on smaller ones. They are never inside the player and never play sound. The <a href="{privacy}">privacy policy</a> explains how ads use cookies.</p>
<h3>Stations</h3>
<p>Missing a station, or found one that doesn't play? Most stations come from Radio Browser, where anyone can add or fix one at <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">radio-browser.info</a>. For anything else, write to us.</p>
<h3>Contact</h3>
<p>Email: {mail}</p>
<p><a class="about-more" href="{index}">Radio by country ›</a></p>""",
    },
    "tr": {
        "privacy_title": f"Gizlilik Politikası | {SITE_NAME}",
        "privacy_desc": ("Dalga Playful Radio ve iPhone ile iPad uygulaması neleri saklar, hangi hizmetlere bağlanır, kullanım "
                         "nasıl sayılır, Google AdSense reklamları ve çerezler nasıl çalışır."),
        "privacy": """<h1 id="aboutTitle">Gizlilik politikası</h1>
<p class="doc-date">Son güncelleme: {date}</p>
<p>Dalga Playful Radio (dalgaradio.com), dünyanın dört bir yanından radyo dinlemek için ücretsiz bir web sitesi. Bu sayfa sitenin neleri sakladığını, siteyi kullanırken başka hizmetlerin neleri gördüğünü ve reklamların burada nasıl çalıştığını anlatır. iPhone ve iPad için Dalga uygulamasının kendi bölümü aşağıda. Soruların için: {mail}.</p>
<h3>Hesap yok, üyelik yok</h3>
<p>Dalga'da hesap, üyelik ya da bülten yok. Adını, e-posta adresini ya da konumunu sormayız.</p>
<h3>Tarayıcında kalanlar</h3>
<p>Ayarların, bir sonraki ziyaretinde de yerinde olsun diye kendi tarayıcının yerel depolamasına kaydedilir: dil, tema ve görünüm seçimlerin, ses düzeyi, favori ve son dinlediğin radyolar, seçtiğin ülke, küçük radyonun topladığı notalar ve kıyafetler. Bunlar cihazında kalır: listelerini ve ayarlarını görmeyiz, yalnızca aşağıda "Ziyaret istatistikleri" bölümünde anlatılan sayımları görürüz. Tarayıcında bu sitenin verilerini silersen bunlar da silinir.</p>
<h3>Tarayıcının bağlandığı hizmetler</h3>
<p>Radyo çalmak için tarayıcın başka hizmetlere doğrudan bağlanır. Her web sitesinde olduğu gibi, bunların her biri IP adresini ve temel tarayıcı bilgilerini görür:</p>
<ul>
<li>Radyo istasyonlarının kendisi: ses doğrudan her istasyonun kendi yayın sunucusundan ya da yayın sağlayıcısından gelir.</li>
<li>İstasyon listeleri ve arama için açık istasyon rehberi <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>.</li>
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
<p>Dalga'nın ücretsiz olmasını Google AdSense reklamları sağlıyor. Reklamlar geniş ekranlarda çaların yanında, küçük ekranlarda istasyon bilgilerinin altında görünür. Hiçbir zaman çaların içinde olmaz ve ses çalmaz.</p>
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
<p>Uygulama da web sitesi gibi çalışır: hesap yok, istasyonlar doğrudan kendi yayınlarından çalar. İstasyon listeleri dalgaradio.com'dan gelir. Farklı olanlar:</p>
<ul>
<li><strong>Cihazlarında kalanlar.</strong> Favorilerin, son dinlediğin radyolar, ayarların, notaların ve küçük radyonun gardırobu uygulamada saklanır. iCloud kullanıyorsan favorilerin, notaların ve gardırobun kendi iCloud hesabın üzerinden iPhone, iPad ve Mac'in arasında eşitlenir. Biz bunları göremeyiz.</li>
<li><strong>Firebase ile sayım.</strong> Google Analytics for Firebase uygulamanın nasıl kullanıldığını sayar: web sitesindekiyle aynı türden olaylar (çalan ya da çalamayan istasyon, açtığın sekme ya da ülke, bir aramada kaç sonuç çıktığı, eklediğin favori, uyku zamanlayıcısı), ayrıca bir istasyonu nereden başlattığın (raf, arama, zar, widget, Siri ya da CarPlay), yaklaşık ne kadar çaldığı, hangi widget'ları ve özellikleri kullandığın ve istasyonların ne kadar hızlı açıldığı. Uygulamanın bu kurulumu için üretilen bir kimlik kullanır ve web sitesiyle aynı Google Analytics ayarlarıyla çalışır.</li>
<li><strong>Çökme raporları.</strong> Uygulama çökerse Firebase Crashlytics'e bir rapor gider: kodda neyin ters gittiği, cihaz modeli, iOS sürümü ve kurulum kimliği.</li>
<li><strong>Firebase'den ayarlar.</strong> Firebase Remote Config, uygulamayı güncellemeden metinleri ve zamanlamaları ayarlamamıza ve iki sürümü karşılaştırmamıza yarar. Uygulama bunları kurulum kimliğiyle ister.</li>
<li><strong>Oyun tarafı, GameAnalytics ile.</strong> <a href="https://www.gameanalytics.com/trust/privacy-notice" target="_blank" rel="noopener">GameAnalytics</a> küçük dünyayı bir oyun olarak sayar: toplanan notalar ve nerede toplandıkları, açılan eşyalar, tur adımları, hikâyeler, sahneye dokunuşlar, gidilen yerler, zar atışları ve kıyafet değişiklikleri. Bunlarla birlikte kurulum için rastgele bir kimlik (Apple'ın aynı geliştiricinin uygulamalarına verdiği kimlik), cihaz modeli, iOS sürümü ve uygulamayı ne zaman kullandığın gider.</li>
<li><strong>Asla gönderilmeyenler:</strong> şarkı adları, aramada yazdığın kelimeler, adın, kişilerin ya da tam konumun. İki hizmet de yaklaşık konumunu (ülkeni ya da şehrini) IP adresinden çıkarır.</li>
<li><strong>Reklam kimliği yok.</strong> Uygulama Apple'ın reklam kimliğini kullanmaz ve seni başka şirketlerin uygulamalarında ya da sitelerinde izlemez; bu yüzden izleme izni de istemez.</li>
<li><strong>Avrupa'da önce sorar.</strong> Avrupa Ekonomik Alanı, Birleşik Krallık ve İsviçre'de küçük radyo, uygulamayı ilk açtığında Dalga'nın nasıl kullanıldığını sayıp sayamayacağını bir kez sorar. Sen evet diyene kadar Firebase Analytics hiçbir şey saklamaz, GameAnalytics hiçbir şey göndermez, çökme raporları da kapalı kalır. Başka yerlerde sayım açıktır. Her durumda sayımı kapatabilir ya da cevabını değiştirebilirsin: uygulamanın Ayarlar'ından, istediğin zaman.</li>
<li><strong>Şarkı bulucu.</strong> Ne çaldığını söylemeyen bir istasyonda uygulama şarkıyı Apple'ın ShazamKit'iyle tanıyabilir: Apple'ın Shazam hizmetine istasyonun sesinden kısa bir parmak izi gönderir (kayıt değil; mikrofondan da asla). Bulduğu şarkılar telefonunda kalır. Firebase yalnızca aramaları ve eşleşmeleri sayar, şarkıyı asla. Ayarlar'dan kapatabilirsin.</li>
</ul>
<h3>Çocuklar</h3>
<p>Dalga genel kitleye yönelik bir sitedir; 13 yaşından (bazı ülkelerde 16) küçük çocuklara yönelik değildir. Çocuklardan bilerek kişisel bilgi toplamayız.</p>
<h3>Değişiklikler ve iletişim</h3>
<p>Bu politika değişirse yeni hali, yeni tarihiyle bu sayfada olur. Soruların ve isteklerin için e-posta: {mail}.</p>""",
        "about_title": f"{SITE_NAME} Hakkında — Ücretsiz Canlı Radyo, Piksel Piksel",
        "about_desc": ("Dalga Playful Radio, {n} ülkeden canlı radyoyu piksel çizimlerle dinleyebileceğin ücretsiz bir site. "
                       "Nasıl çalışır, istasyonlar ve yayın akışları nereden gelir, bize nasıl ulaşırsın."),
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
<p>Dalga'yı kullanmak ücretsiz. Böyle kalsın diye Google AdSense'ten birkaç reklam gösterir: geniş ekranlarda çaların yanında, küçük ekranlarda istasyon bilgilerinin altında. Reklamlar hiçbir zaman çaların içinde olmaz ve ses çalmaz. Reklamların çerezleri nasıl kullandığını <a href="{privacy}">gizlilik politikası</a> anlatıyor.</p>
<h3>İstasyonlar</h3>
<p>Aradığın bir istasyon yok mu, ya da çalmayan bir istasyon mu buldun? İstasyonların çoğu Radio Browser'dan gelir; herkes <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">radio-browser.info</a> adresinde istasyon ekleyip düzeltebilir. Başka her şey için bize yaz.</p>
<h3>İletişim</h3>
<p>E-posta: {mail}</p>
<p><a class="about-more" href="{index}">Ülkelere göre radyolar ›</a></p>""",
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
        rows = (rows_by_country.get(code) or [])[:SEO_ROWS]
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
    return "".join(f'<aside class="ad-slot ad-rail ad-rail-{side}" data-slot="rail">{label}</aside>\n' for side in "lr")


def with_about_ad(about_html, lang):
    """One ad in the about text: after its first paragraphs (before the first list heading)."""
    box = ad_box(lang, "about")
    for mark in ("<h3", '<p class="about-lang"', "\n</section>"):
        if mark in about_html:
            return about_html.replace(mark, box + mark, 1)
    return about_html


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
            f'<a href="{PRIVACY_PATH[lang]}">{esc(L["privacy_link"])}</a> · <a href="{home}">dalgaradio.com</a></footer>')
    return (page[:start] + f'\n\n  <main class="about doc" aria-labelledby="aboutTitle">\n{inner}\n  </main>\n\n  {foot}\n</div>\n'
            '<script type="module" src="js/doc.js"></script>\n' + page[end:])


# ------------------------------------------------------------------ the page itself

class Writer:
    def __init__(self, out, site, template):
        self.out, self.site, self.template = out, site.rstrip("/"), template
        self.urls = []

    def page(self, path, *, lang, title, desc, about_html, alternates=None, route=None, ld=(), h1=None,
             robots=None, file=None, sitemap=True, ads=True, doc=False):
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
        if (doc or not ads) and 'id="consentBtn"' not in about_html:
            # no ad boxes here (the 404 and the about pages), so no ad script either; the account tag stays.
            # The privacy pages keep it: their button reopens Google's consent message, which comes with it.
            assert ADSENSE_SCRIPT in page
            page = page.replace(ADSENSE_SCRIPT, "", 1)
        if doc:
            page = doc_body(page, about_html, lang)
        else:
            if ads:
                about_html = with_about_ad(about_html, lang)
                # the rails hang beside the app (after it in the page), and js/ads.js fills the boxes
                page, found = re.subn(r"(</footer>\s*</div>\n)", lambda m: m.group(1) + ad_box(lang, "rail"), page, count=1)
                assert found == 1, "no end of the app to put the side ads after"
                main_js = '<script type="module" src="js/pixel/main.js"></script>'
                assert main_js in page
                page = page.replace(main_js, main_js + '\n<script type="module" src="js/ads.js"></script>', 1)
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
    write_directory(out, countries, rows)
    # the iOS app's station data (/app/v1/): every working station of every country, with its shelf (tools/app_data.py)
    import app_data
    app_codes = list(dict.fromkeys([c["code"] for c in countries] + sorted({s["country"] for s in handpicked if s.get("country")})))
    app_data.write(out, handpicked, countries, app_codes[: (limit or None)], fallback_rows=rows)
    model = build_model(handpicked, [c for c in countries if c["code"] in codes], rows, names, limit)
    with open(os.path.join(out, "index.html"), encoding="utf-8") as fh:
        template = adsense_head(fh.read())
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
           file=os.path.join(out, "404.html"), ads=False)   # AdSense allows no ads on error pages

    # ---- the text pages: privacy policy and about, in both languages
    # email_off: Cloudflare's email obfuscation (Scrape Shield) would otherwise swap the link for a /cdn-cgi/ address
    # that only works with its script, and is a broken link for everything else
    mail = f'<!--email_off--><a href="mailto:{CONTACT}">{CONTACT}</a><!--/email_off-->'
    for lang, D in DOCS.items():
        def fill(text, lang=lang):
            for key, value in {"{mail}": mail, "{date}": POLICY_DATE[lang], "{n}": str(n),
                               "{privacy}": PRIVACY_PATH[lang], "{index}": index_path(lang)}.items():
                text = text.replace(key, value)
            return text
        w.page(PRIVACY_PATH[lang], lang=lang, title=D["privacy_title"], desc=clip(D["privacy_desc"], 170),
               about_html=fill(D["privacy"]), alternates=PRIVACY_PATH, doc=True)
        w.page(ABOUT_PATH[lang], lang=lang, title=D["about_title"], desc=clip(fill(D["about_desc"]), 170),
               about_html=fill(D["about"]), alternates=ABOUT_PATH, doc=True)
        pages += 2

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
    station_pages = sum(len(c["stations"]) for c in model)
    print(f"SEO: {pages} pages ({n} countries, {station_pages} stations), {len(w.urls)} in sitemap.xml, "
          f"{time.time() - started:.0f}s")
