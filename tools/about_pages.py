"""The About page in more languages (tools/seo.py, DOCS has English and Turkish, with the privacy policy).

The privacy policy stays in English and Turkish: these pages link to the English one, and say so. The words for the
station facts ("Popularity", "Listener votes", "Stream checked") are the station pages' own (T[lang]["f_rank"] etc.),
so the page explains what a visitor saw there. Placeholders: {n} countries, {mail}, {privacy}, {index}.
"""

RB = '<a href="https://www.radio-browser.info/" target="_blank" rel="noopener">'

# the paths, and the few words the page's header and footer need (doc_body)
PATHS = {"es": "/es/acerca-de/", "fr": "/fr/a-propos/", "de": "/de/ueber-dalga/", "pt": "/pt/sobre/",
         "ar": "/ar/about/", "fa": "/fa/about/"}

WORDS = {
    "es": {"doc_back": "Escuchar la radio", "about_link": "Acerca de Dalga", "privacy_link": "Política de privacidad"},
    "fr": {"doc_back": "Écouter la radio", "about_link": "À propos de Dalga", "privacy_link": "Politique de confidentialité"},
    "de": {"doc_back": "Radio hören", "about_link": "Über Dalga", "privacy_link": "Datenschutz"},
    "pt": {"doc_back": "Ouvir rádio", "about_link": "Sobre o Dalga", "privacy_link": "Política de privacidade"},
    "ar": {"doc_back": "استمع إلى الراديو", "about_link": "عن Dalga", "privacy_link": "سياسة الخصوصية"},
    "fa": {"doc_back": "رادیو گوش بده", "about_link": "درباره Dalga", "privacy_link": "سیاست حریم خصوصی"},
}

PAGES = {
    "es": {
        "about_title": "Acerca de Dalga Playful Radio — Radio en vivo gratis, en píxeles",
        "about_desc": ("Dalga Playful Radio: radio en vivo gratis de {n} países, dibujada en píxeles. Cómo funciona, de "
                       "dónde vienen las emisoras y cómo escribirnos."),
        "about": f"""<h1 id="aboutTitle">Acerca de Dalga</h1>
<p>Dalga Playful Radio es un sitio web gratuito para escuchar radio en vivo de {{n}} países, dibujado en píxeles. Elige una emisora y empieza a sonar: sin registro y sin instalar nada.</p>
<h3>Cómo funciona</h3>
<ul>
<li>Las emisoras suenan directamente desde su propia señal. Dalga no las graba, no las guarda ni las cambia.</li>
<li>Las emisoras vienen de {RB}Radio Browser</a>, un directorio abierto que mantiene su comunidad, más una selección hecha a mano.</li>
<li>Las programaciones y los títulos de las canciones vienen de las fuentes públicas de cada emisora: lo que ves es lo que la emisora publica.</li>
<li>Un pequeño mundo de píxeles sobre el reproductor se mueve con la música y cambia según de dónde sea la emisora.</li>
</ul>
<h3>Gratis, con algunos anuncios</h3>
<p>Dalga es gratis. Para que siga así, muestra algunos anuncios de Google AdSense: entre los estantes de emisoras, junto al reproductor en pantallas anchas y debajo de la información de la emisora en las más pequeñas. Nunca están dentro del reproductor y nunca suenan. La <a href="{{privacy}}">política de privacidad</a> (en inglés) explica cómo usan cookies los anuncios.</p>
<h3>De dónde salen los datos</h3>
<ul>
<li><strong>Popularidad</strong> es el puesto de una emisora en la lista de su país según los clics de Radio Browser del último día: el orden en que las muestra el reproductor.</li>
<li><strong>Votos de oyentes</strong> son los de Radio Browser: los oyentes votan por las emisoras en las apps que lo usan.</li>
<li><strong>Señal comprobada</strong> es el último día en que Radio Browser encontró la señal funcionando. Las emisoras a las que no llega quedan fuera de las listas.</li>
<li><strong>Frecuencia</strong>, cuando la emisora tiene una, es la que indica su propio sitio (o el registro de frecuencias de su país), enlazado en su página.</li>
</ul>
<h3>Emisoras</h3>
<p>¿Falta una emisora o hay una que no suena? La mayoría vienen de Radio Browser, donde cualquiera puede añadir o corregir una en {RB}radio-browser.info</a>. Para todo lo demás, escríbenos.</p>
<h3>Contacto</h3>
<p>Correo: {{mail}}</p>
<p><a class="about-more" href="{{index}}">Radio por país ›</a></p>""",
    },
    "fr": {
        "about_title": "À propos de Dalga Playful Radio — La radio en direct gratuite, en pixels",
        "about_desc": ("Dalga Playful Radio : la radio en direct gratuite de {n} pays, dessinée en pixels. Comment ça "
                       "marche, d’où viennent les stations et comment nous écrire."),
        "about": f"""<h1 id="aboutTitle">À propos de Dalga</h1>
<p>Dalga Playful Radio est un site gratuit pour écouter la radio en direct de {{n}} pays, dessiné en pixels. Choisis une station et elle démarre : sans inscription, sans rien installer.</p>
<h3>Comment ça marche</h3>
<ul>
<li>Les stations jouent directement depuis leur propre flux. Dalga ne les enregistre pas, ne les stocke pas et ne les modifie pas.</li>
<li>Les stations viennent de {RB}Radio Browser</a>, un annuaire ouvert tenu par sa communauté, plus une sélection faite à la main.</li>
<li>Les grilles de programmes et les titres des morceaux viennent des flux publics de chaque station : ce que tu vois est ce que la station publie.</li>
<li>Un petit monde en pixels au-dessus du lecteur bouge avec la musique et change selon l’origine de la station.</li>
</ul>
<h3>Gratuit, avec quelques publicités</h3>
<p>Dalga est gratuit. Pour que ça dure, il affiche quelques publicités Google AdSense : entre les étagères de stations, à côté du lecteur sur les grands écrans et sous les informations de la station sur les plus petits. Elles ne sont jamais dans le lecteur et ne font jamais de son. La <a href="{{privacy}}">politique de confidentialité</a> (en anglais) explique comment les publicités utilisent les cookies.</p>
<h3>D’où viennent les chiffres</h3>
<ul>
<li><strong>Popularité</strong> : la place d’une station dans la liste de son pays selon les clics Radio Browser du dernier jour, l’ordre dans lequel le lecteur les affiche.</li>
<li><strong>Votes des auditeurs</strong> : ceux de Radio Browser ; les auditeurs votent pour les stations dans les applis qui l’utilisent.</li>
<li><strong>Flux vérifié le</strong> : le dernier jour où Radio Browser a trouvé le flux en état de marche. Les stations qu’il n’arrive pas à joindre sont retirées des listes.</li>
<li><strong>Fréquence</strong> : quand une station en a une, celle qu’indique son propre site (ou le registre des fréquences de son pays), avec le lien sur sa page.</li>
</ul>
<h3>Stations</h3>
<p>Il manque une station, ou une station ne joue pas ? La plupart viennent de Radio Browser, où chacun peut en ajouter ou en corriger une sur {RB}radio-browser.info</a>. Pour tout le reste, écris-nous.</p>
<h3>Contact</h3>
<p>E-mail : {{mail}}</p>
<p><a class="about-more" href="{{index}}">Radio par pays ›</a></p>""",
    },
    "de": {
        "about_title": "Über Dalga Playful Radio — Kostenlos Radio live hören, in Pixeln",
        "about_desc": ("Dalga Playful Radio: kostenlos Live-Radio aus {n} Ländern, in Pixeln gezeichnet. Wie es "
                       "funktioniert, woher die Sender kommen und wie du uns erreichst."),
        "about": f"""<h1 id="aboutTitle">Über Dalga</h1>
<p>Dalga Playful Radio ist eine kostenlose Website, auf der du Live-Radio aus {{n}} Ländern hörst, in Pixeln gezeichnet. Wähl einen Sender und er spielt: ohne Anmeldung, ohne Installation.</p>
<h3>So funktioniert es</h3>
<ul>
<li>Die Sender spielen direkt aus ihrem eigenen Stream. Dalga nimmt sie nicht auf, speichert sie nicht und verändert sie nicht.</li>
<li>Die Sender stammen aus {RB}Radio Browser</a>, einem offenen Verzeichnis, das seine Community pflegt, dazu eine handverlesene Auswahl.</li>
<li>Programmpläne und Songtitel kommen aus den öffentlichen Feeds der Sender: Du siehst, was der Sender selbst veröffentlicht.</li>
<li>Eine kleine Pixelwelt über dem Player bewegt sich mit der Musik und ändert sich mit dem Ort des Senders.</li>
</ul>
<h3>Kostenlos, mit ein paar Anzeigen</h3>
<p>Dalga ist kostenlos. Damit das so bleibt, zeigt es ein paar Anzeigen von Google AdSense: zwischen den Senderregalen, neben dem Player auf breiten Bildschirmen und unter den Senderinfos auf kleineren. Sie sind nie im Player und machen nie Ton. Die <a href="{{privacy}}">Datenschutzerklärung</a> (auf Englisch) erklärt, wie Anzeigen Cookies nutzen.</p>
<h3>Woher die Zahlen kommen</h3>
<ul>
<li><strong>Beliebtheit</strong> ist der Platz eines Senders in der Liste seines Landes nach den Klicks bei Radio Browser am letzten Tag: die Reihenfolge, in der der Player sie zeigt.</li>
<li><strong>Hörerstimmen</strong> sind die von Radio Browser: Hörer stimmen in den Apps, die es nutzen, für Sender ab.</li>
<li><strong>Stream geprüft am</strong> ist der Tag, an dem Radio Browser den Stream zuletzt funktionierend vorfand. Sender, die es nicht erreicht, fallen aus den Listen.</li>
<li><strong>Frequenz</strong> ist, wo ein Sender eine hat, die Angabe seiner eigenen Website (oder des Frequenzregisters seines Landes), auf seiner Seite verlinkt.</li>
</ul>
<h3>Sender</h3>
<p>Fehlt ein Sender oder spielt einer nicht? Die meisten kommen von Radio Browser, wo jeder auf {RB}radio-browser.info</a> einen hinzufügen oder korrigieren kann. Für alles andere schreib uns.</p>
<h3>Kontakt</h3>
<p>E-Mail: {{mail}}</p>
<p><a class="about-more" href="{{index}}">Radio nach Land ›</a></p>""",
    },
    "pt": {
        "about_title": "Sobre o Dalga Playful Radio — Rádio ao vivo grátis, em pixels",
        "about_desc": ("Dalga Playful Radio: rádio ao vivo grátis de {n} países, desenhado em pixels. Como funciona, de "
                       "onde vêm as rádios e como falar com a gente."),
        "about": f"""<h1 id="aboutTitle">Sobre o Dalga</h1>
<p>O Dalga Playful Radio é um site gratuito para ouvir rádio ao vivo de {{n}} países, desenhado em pixels. Escolha uma rádio e ela começa a tocar: sem cadastro, sem instalar nada.</p>
<h3>Como funciona</h3>
<ul>
<li>As rádios tocam direto do próprio sinal. O Dalga não grava, não armazena e não altera nada.</li>
<li>As rádios vêm do {RB}Radio Browser</a>, um diretório aberto mantido pela sua comunidade, mais uma seleção feita à mão.</li>
<li>Programações e nomes das músicas vêm dos feeds públicos de cada rádio: o que você vê é o que a rádio publica.</li>
<li>Um pequeno mundo de pixels acima do player se move com a música e muda conforme o lugar da rádio.</li>
</ul>
<h3>Grátis, com alguns anúncios</h3>
<p>O Dalga é gratuito. Para continuar assim, mostra alguns anúncios do Google AdSense: entre as prateleiras de rádios, ao lado do player em telas largas e abaixo das informações da rádio nas menores. Eles nunca ficam dentro do player e nunca tocam som. A <a href="{{privacy}}">política de privacidade</a> (em inglês) explica como os anúncios usam cookies.</p>
<h3>De onde vêm os números</h3>
<ul>
<li><strong>Popularidade</strong> é a posição de uma rádio na lista do seu país pelos cliques no Radio Browser no último dia: a ordem em que o player as mostra.</li>
<li><strong>Votos dos ouvintes</strong> são os do Radio Browser: os ouvintes votam nas rádios nos apps que o usam.</li>
<li><strong>Transmissão verificada</strong> é o último dia em que o Radio Browser encontrou o sinal funcionando. Rádios que ele não alcança ficam fora das listas.</li>
<li><strong>Frequência</strong>, quando a rádio tem uma, é a que o próprio site dela (ou o registro de frequências do país) informa, com o link na página dela.</li>
</ul>
<h3>Rádios</h3>
<p>Falta uma rádio ou alguma não toca? A maioria vem do Radio Browser, onde qualquer pessoa pode adicionar ou corrigir uma em {RB}radio-browser.info</a>. Para todo o resto, escreva para a gente.</p>
<h3>Contato</h3>
<p>E-mail: {{mail}}</p>
<p><a class="about-more" href="{{index}}">Rádio por país ›</a></p>""",
    },
    "ar": {
        "about_title": "عن Dalga Playful Radio — راديو مباشر مجاني بالبكسل",
        "about_desc": ("Dalga Playful Radio: راديو مباشر مجاني من {n} دولة، مرسوم بالبكسل. كيف يعمل، ومن أين تأتي "
                       "المحطات، وكيف تتواصل معنا."),
        "about": f"""<h1 id="aboutTitle">عن Dalga</h1>
<p>Dalga Playful Radio موقع مجاني للاستماع إلى الراديو المباشر من {{n}} دولة، مرسوم بالبكسل. اختر محطة وستبدأ فورًا: بلا تسجيل ولا تثبيت.</p>
<h3>كيف يعمل</h3>
<ul>
<li>تُشغَّل المحطات مباشرة من بثها الخاص. لا يسجّلها Dalga ولا يخزّنها ولا يغيّرها.</li>
<li>تأتي المحطات من {RB}Radio Browser</a>، وهو دليل مفتوح يديره مجتمعه، إضافة إلى مجموعة مختارة يدويًا.</li>
<li>جداول البرامج وأسماء الأغاني تأتي من المصادر العامة لكل محطة: ما تراه هو ما تنشره المحطة.</li>
<li>عالم صغير من البكسل فوق المشغّل يتحرك مع الموسيقى ويتغيّر حسب مكان المحطة.</li>
</ul>
<h3>مجاني، مع بعض الإعلانات</h3>
<p>Dalga مجاني، وليبقى كذلك يعرض بعض إعلانات Google AdSense: بين رفوف المحطات، وبجانب المشغّل على الشاشات العريضة، وتحت معلومات المحطة على الشاشات الأصغر. لا تظهر أبدًا داخل المشغّل ولا تُصدر صوتًا. تشرح <a href="{{privacy}}">سياسة الخصوصية</a> (بالإنجليزية) كيف تستخدم الإعلانات ملفات تعريف الارتباط.</p>
<h3>من أين تأتي الأرقام</h3>
<ul>
<li><strong>الشعبية</strong> هي ترتيب المحطة في قائمة بلدها حسب نقرات Radio Browser في اليوم الأخير: الترتيب الذي يعرضه المشغّل.</li>
<li><strong>أصوات المستمعين</strong> من Radio Browser: يصوّت المستمعون للمحطات في التطبيقات التي تستخدمه.</li>
<li><strong>آخر فحص للبث</strong> هو آخر يوم وجد فيه Radio Browser البث يعمل. المحطات التي لا يصل إليها تُستبعد من القوائم.</li>
<li><strong>التردد</strong>، إن وُجد، هو ما يذكره موقع المحطة نفسها (أو سجل الترددات في بلدها)، مع رابط إليه في صفحتها.</li>
</ul>
<h3>المحطات</h3>
<p>هل تنقصك محطة أو وجدت محطة لا تعمل؟ معظم المحطات تأتي من Radio Browser، حيث يمكن لأي شخص إضافة محطة أو تصحيحها على {RB}radio-browser.info</a>. ولأي شيء آخر، راسلنا.</p>
<h3>تواصل معنا</h3>
<p>البريد الإلكتروني: {{mail}}</p>
<p><a class="about-more" href="{{index}}">الراديو حسب الدولة ›</a></p>""",
    },
    "fa": {
        "about_title": "درباره Dalga Playful Radio — رادیو زنده رایگان، با پیکسل",
        "about_desc": ("Dalga Playful Radio: رادیو زنده رایگان از {n} کشور، با پیکسل کشیده شده. چطور کار می‌کند، "
                       "ایستگاه‌ها از کجا می‌آیند و چطور با ما در تماس باشی."),
        "about": f"""<h1 id="aboutTitle">درباره Dalga</h1>
<p>Dalga Playful Radio یک وب‌سایت رایگان برای گوش دادن به رادیوی زنده از {{n}} کشور است، با پیکسل کشیده شده. یک ایستگاه انتخاب کن تا پخش شود: بدون ثبت‌نام، بدون نصب.</p>
<h3>چطور کار می‌کند</h3>
<ul>
<li>ایستگاه‌ها مستقیم از جریان پخش خودشان پخش می‌شوند. Dalga آن‌ها را ضبط، ذخیره یا عوض نمی‌کند.</li>
<li>ایستگاه‌ها از {RB}Radio Browser</a> می‌آیند، یک فهرست باز که جامعه‌اش آن را اداره می‌کند، به‌علاوه مجموعه‌ای دست‌چین‌شده.</li>
<li>جدول برنامه‌ها و نام آهنگ‌ها از منابع عمومی هر ایستگاه می‌آیند: آنچه می‌بینی همان چیزی است که ایستگاه منتشر می‌کند.</li>
<li>یک دنیای کوچک پیکسلی بالای پخش‌کننده با موسیقی حرکت می‌کند و بسته به جای ایستگاه عوض می‌شود.</li>
</ul>
<h3>رایگان، با چند تبلیغ</h3>
<p>Dalga رایگان است. برای اینکه همین‌طور بماند، چند تبلیغ از Google AdSense نشان می‌دهد: بین قفسه‌های ایستگاه‌ها، کنار پخش‌کننده در صفحه‌های عریض و زیر اطلاعات ایستگاه در صفحه‌های کوچک‌تر. هیچ‌وقت داخل پخش‌کننده نیستند و هیچ‌وقت صدا پخش نمی‌کنند. <a href="{{privacy}}">سیاست حریم خصوصی</a> (به انگلیسی) توضیح می‌دهد تبلیغ‌ها چطور از کوکی استفاده می‌کنند.</p>
<h3>عددها از کجا می‌آیند</h3>
<ul>
<li><strong>محبوبیت</strong> جایگاه یک ایستگاه در فهرست کشورش بر اساس کلیک‌های Radio Browser در روز گذشته است: همان ترتیبی که پخش‌کننده نشان می‌دهد.</li>
<li><strong>رأی شنوندگان</strong> از Radio Browser است: شنونده‌ها در اپ‌هایی که از آن استفاده می‌کنند به ایستگاه‌ها رأی می‌دهند.</li>
<li><strong>تاریخ بررسی پخش</strong> آخرین روزی است که Radio Browser پخش را سالم دیده. ایستگاه‌هایی که به آن‌ها دسترسی ندارد از فهرست‌ها کنار گذاشته می‌شوند.</li>
<li><strong>فرکانس</strong>، اگر ایستگاه داشته باشد، همان است که سایت خود ایستگاه (یا فهرست رسمی فرکانس‌های کشورش) می‌گوید، با لینکش در صفحهٔ ایستگاه.</li>
</ul>
<h3>ایستگاه‌ها</h3>
<p>ایستگاهی کم است یا یکی پخش نمی‌شود؟ بیشتر ایستگاه‌ها از Radio Browser می‌آیند، جایی که هر کسی می‌تواند در {RB}radio-browser.info</a> ایستگاهی اضافه یا اصلاح کند. برای هر چیز دیگر، به ما بنویس.</p>
<h3>تماس</h3>
<p>ایمیل: {{mail}}</p>
<p><a class="about-more" href="{{index}}">رادیو بر اساس کشور ›</a></p>""",
    },
}


# ---- the other fourteen languages the site has pages in (17 December 2026): the same page, built from its parts
def _page(h1, intro, how_h, how, free_h, free_p, num_h, nums, st_h, st_p, contact_h, mail, index):
    li = lambda items: "".join(f"<li>{x}</li>\n" for x in items)  # noqa: E731
    return (f'<h1 id="aboutTitle">{h1}</h1>\n<p>{intro}</p>\n<h3>{how_h}</h3>\n<ul>\n{li(how)}</ul>\n'
            f'<h3>{free_h}</h3>\n<p>{free_p}</p>\n<h3>{num_h}</h3>\n<ul>\n{li(nums)}</ul>\n'
            f'<h3>{st_h}</h3>\n<p>{st_p}</p>\n<h3>{contact_h}</h3>\n<p>{mail}: {{mail}}</p>\n'
            f'<p><a class="about-more" href="{{index}}">{index} ›</a></p>')


PATHS.update({"it": "/it/chi-siamo/", "nl": "/nl/over-dalga/", "sv": "/sv/om-dalga/", "pl": "/pl/o-dalga/", "ru": "/ru/about/",
              "uk": "/uk/about/", "el": "/el/about/", "ja": "/ja/about/", "ko": "/ko/about/", "zh": "/zh/about/",
              "id": "/id/tentang/", "vi": "/vi/gioi-thieu/", "hi": "/hi/about/", "az": "/az/haqqinda/"})

WORDS.update({
    "it": {"doc_back": "Ascolta la radio", "about_link": "Informazioni su Dalga", "privacy_link": "Informativa sulla privacy"},
    "nl": {"doc_back": "Luister naar de radio", "about_link": "Over Dalga", "privacy_link": "Privacybeleid"},
    "sv": {"doc_back": "Lyssna på radio", "about_link": "Om Dalga", "privacy_link": "Integritetspolicy"},
    "pl": {"doc_back": "Słuchaj radia", "about_link": "O Dalga", "privacy_link": "Polityka prywatności"},
    "ru": {"doc_back": "Слушать радио", "about_link": "О Dalga", "privacy_link": "Политика конфиденциальности"},
    "uk": {"doc_back": "Слухати радіо", "about_link": "Про Dalga", "privacy_link": "Політика конфіденційності"},
    "el": {"doc_back": "Άκου ραδιόφωνο", "about_link": "Σχετικά με το Dalga", "privacy_link": "Πολιτική απορρήτου"},
    "ja": {"doc_back": "ラジオを聴く", "about_link": "Dalgaについて", "privacy_link": "プライバシーポリシー"},
    "ko": {"doc_back": "라디오 듣기", "about_link": "Dalga 소개", "privacy_link": "개인정보처리방침"},
    "zh": {"doc_back": "收听电台", "about_link": "关于 Dalga", "privacy_link": "隐私政策"},
    "id": {"doc_back": "Dengarkan radio", "about_link": "Tentang Dalga", "privacy_link": "Kebijakan privasi"},
    "vi": {"doc_back": "Nghe radio", "about_link": "Giới thiệu Dalga", "privacy_link": "Chính sách quyền riêng tư"},
    "hi": {"doc_back": "रेडियो सुनें", "about_link": "Dalga के बारे में", "privacy_link": "गोपनीयता नीति"},
    "az": {"doc_back": "Radioya qulaq as", "about_link": "Dalga haqqında", "privacy_link": "Məxfilik siyasəti"},
})

PAGES.update({
    "it": {"about_title": "Informazioni su Dalga Playful Radio — Radio in diretta gratis, in pixel",
           "about_desc": "Dalga Playful Radio: radio in diretta gratis da {n} paesi, disegnata in pixel. Come funziona, da dove arrivano le stazioni e come scriverci.",
           "about": _page("Informazioni su Dalga",
                          "Dalga Playful Radio è un sito gratuito per ascoltare la radio in diretta da {n} paesi, disegnato in pixel. Scegli una stazione e parte subito: niente registrazione, niente da installare.",
                          "Come funziona",
                          ["Le stazioni suonano direttamente dal loro flusso. Dalga non le registra, non le conserva e non le modifica.",
                           f"Le stazioni vengono da {RB}Radio Browser</a>, un elenco aperto gestito dalla sua comunità, più una selezione fatta a mano.",
                           "I palinsesti e i titoli dei brani arrivano dai feed pubblici di ogni stazione: quello che vedi è quello che la stazione pubblica.",
                           "Un piccolo mondo in pixel sopra il lettore si muove con la musica e cambia secondo il luogo della stazione."],
                          "Gratis, con qualche annuncio",
                          "Dalga è gratuito. Per restare così mostra qualche annuncio di Google AdSense: tra gli scaffali delle stazioni, accanto al lettore sugli schermi larghi e sotto le informazioni della stazione su quelli più piccoli. Non sono mai dentro il lettore e non fanno mai suono. L’<a href=\"{privacy}\">informativa sulla privacy</a> (in inglese) spiega come gli annunci usano i cookie.",
                          "Da dove vengono i numeri",
                          ["<strong>Popolarità</strong> è il posto di una stazione nella lista del suo paese secondo i clic su Radio Browser dell’ultimo giorno: l’ordine in cui le mostra il lettore.",
                           "<strong>Voti degli ascoltatori</strong> sono quelli di Radio Browser: gli ascoltatori votano le stazioni nelle app che lo usano.",
                           "<strong>Stream verificato il</strong> è l’ultimo giorno in cui Radio Browser ha trovato il flusso funzionante. Le stazioni che non raggiunge restano fuori dalle liste.",
                           "<strong>Frequenza</strong>, se la stazione ne ha una, è quella indicata dal suo sito (o dal registro delle frequenze del suo paese), con il link nella sua pagina."],
                          "Stazioni",
                          f"Manca una stazione o ce n’è una che non suona? La maggior parte arriva da Radio Browser, dove chiunque può aggiungerne o correggerne una su {RB}radio-browser.info</a>. Per tutto il resto, scrivici.",
                          "Contatti", "E-mail", "Radio per paese")},
    "nl": {"about_title": "Over Dalga Playful Radio — Gratis live radio, in pixels",
           "about_desc": "Dalga Playful Radio: gratis live radio uit {n} landen, getekend in pixels. Hoe het werkt, waar de zenders vandaan komen en hoe je ons bereikt.",
           "about": _page("Over Dalga",
                          "Dalga Playful Radio is een gratis website om live radio te luisteren uit {n} landen, getekend in pixels. Kies een zender en hij speelt: zonder account, zonder iets te installeren.",
                          "Zo werkt het",
                          ["Zenders spelen rechtstreeks uit hun eigen stream. Dalga neemt ze niet op, bewaart ze niet en verandert ze niet.",
                           f"De zenders komen uit {RB}Radio Browser</a>, een open gids die door de eigen community wordt bijgehouden, plus een handgekozen selectie.",
                           "Programmagidsen en songtitels komen uit de openbare feeds van elke zender: wat je ziet, is wat de zender zelf publiceert.",
                           "Een kleine pixelwereld boven de speler beweegt mee met de muziek en verandert met de plek van de zender."],
                          "Gratis, met een paar advertenties",
                          "Dalga is gratis. Om dat zo te houden toont het een paar advertenties van Google AdSense: tussen de zenderplanken, naast de speler op brede schermen en onder de zenderinformatie op kleinere. Ze staan nooit in de speler en maken nooit geluid. Het <a href=\"{privacy}\">privacybeleid</a> (in het Engels) legt uit hoe advertenties cookies gebruiken.",
                          "Waar de cijfers vandaan komen",
                          ["<strong>Populariteit</strong> is de plaats van een zender in de lijst van zijn land, naar de klikken op Radio Browser van de laatste dag: de volgorde waarin de speler ze toont.",
                           "<strong>Stemmen van luisteraars</strong> zijn die van Radio Browser: luisteraars stemmen op zenders in de apps die het gebruiken.",
                           "<strong>Stream gecontroleerd op</strong> is de laatste dag dat Radio Browser de stream werkend vond. Zenders die het niet bereikt, staan niet in de lijsten.",
                           "<strong>Frequentie</strong> is, waar een zender er een heeft, wat zijn eigen site (of het frequentieregister van zijn land) zegt, gelinkt op zijn pagina."],
                          "Zenders",
                          f"Mis je een zender, of speelt er een niet? De meeste komen van Radio Browser, waar iedereen er een kan toevoegen of verbeteren op {RB}radio-browser.info</a>. Voor al het andere: schrijf ons.",
                          "Contact", "E-mail", "Radio per land")},
    "sv": {"about_title": "Om Dalga Playful Radio — Gratis liveradio, i pixlar",
           "about_desc": "Dalga Playful Radio: gratis liveradio från {n} länder, ritad i pixlar. Hur det fungerar, var kanalerna kommer ifrån och hur du når oss.",
           "about": _page("Om Dalga",
                          "Dalga Playful Radio är en gratis webbplats för att lyssna på liveradio från {n} länder, ritad i pixlar. Välj en kanal så spelar den: inget konto, inget att installera.",
                          "Så fungerar det",
                          ["Kanalerna spelar direkt från sina egna strömmar. Dalga spelar inte in, sparar eller ändrar dem.",
                           f"Kanalerna kommer från {RB}Radio Browser</a>, en öppen katalog som sköts av sin gemenskap, plus ett handplockat urval.",
                           "Tablåer och låttitlar kommer från varje kanals öppna flöden: det du ser är det kanalen själv publicerar.",
                           "En liten pixelvärld ovanför spelaren rör sig med musiken och ändras efter var kanalen finns."],
                          "Gratis, med några annonser",
                          "Dalga är gratis. För att det ska förbli så visar sidan några annonser från Google AdSense: mellan kanalhyllorna, bredvid spelaren på breda skärmar och under kanalinformationen på mindre. De ligger aldrig i spelaren och låter aldrig. <a href=\"{privacy}\">Integritetspolicyn</a> (på engelska) förklarar hur annonserna använder cookies.",
                          "Var siffrorna kommer ifrån",
                          ["<strong>Popularitet</strong> är en kanals plats i sitt lands lista efter klicken på Radio Browser det senaste dygnet: ordningen spelaren visar dem i.",
                           "<strong>Lyssnarröster</strong> är Radio Browsers: lyssnare röstar på kanaler i apparna som använder den.",
                           "<strong>Strömmen kontrollerad</strong> är dagen då Radio Browser senast fann strömmen fungerande. Kanaler den inte når hålls utanför listorna.",
                           "<strong>Frekvens</strong> är, där en kanal har en, vad dess egen webbplats (eller landets frekvensregister) anger, länkat på dess sida."],
                          "Kanaler",
                          f"Saknar du en kanal, eller spelar någon inte? De flesta kommer från Radio Browser, där vem som helst kan lägga till eller rätta en på {RB}radio-browser.info</a>. För allt annat, skriv till oss.",
                          "Kontakt", "E-post", "Radio efter land")},
    "pl": {"about_title": "O Dalga Playful Radio — Darmowe radio na żywo, w pikselach",
           "about_desc": "Dalga Playful Radio: darmowe radio na żywo z {n} krajów, narysowane w pikselach. Jak to działa, skąd są stacje i jak do nas napisać.",
           "about": _page("O Dalga",
                          "Dalga Playful Radio to darmowa strona do słuchania radia na żywo z {n} krajów, narysowana w pikselach. Wybierz stację i od razu gra: bez rejestracji, bez instalowania.",
                          "Jak to działa",
                          ["Stacje grają prosto ze swoich strumieni. Dalga ich nie nagrywa, nie przechowuje ani nie zmienia.",
                           f"Stacje pochodzą z {RB}Radio Browser</a>, otwartego katalogu prowadzonego przez jego społeczność, oraz z ręcznie wybranej listy.",
                           "Ramówki i tytuły utworów pochodzą z publicznych kanałów każdej stacji: widzisz to, co stacja sama publikuje.",
                           "Mały pikselowy świat nad odtwarzaczem rusza się z muzyką i zmienia się zależnie od miejsca stacji."],
                          "Za darmo, z kilkoma reklamami",
                          "Dalga jest darmowa. Żeby tak zostało, pokazuje kilka reklam Google AdSense: między półkami stacji, obok odtwarzacza na szerokich ekranach i pod informacjami o stacji na mniejszych. Nigdy nie są w odtwarzaczu i nigdy nie grają dźwięku. <a href=\"{privacy}\">Polityka prywatności</a> (po angielsku) wyjaśnia, jak reklamy używają plików cookie.",
                          "Skąd są liczby",
                          ["<strong>Popularność</strong> to miejsce stacji na liście jej kraju według kliknięć w Radio Browser z ostatniego dnia: kolejność, w jakiej pokazuje je odtwarzacz.",
                           "<strong>Głosy słuchaczy</strong> pochodzą z Radio Browser: słuchacze głosują na stacje w aplikacjach, które z niego korzystają.",
                           "<strong>Strumień sprawdzony</strong> to ostatni dzień, w którym Radio Browser zastał działający strumień. Stacje, do których nie dociera, wypadają z list.",
                           "<strong>Częstotliwość</strong>, jeśli stacja ją ma, to ta podana na jej własnej stronie (albo w rejestrze częstotliwości jej kraju), z linkiem na jej stronie."],
                          "Stacje",
                          f"Brakuje stacji albo któraś nie gra? Większość pochodzi z Radio Browser, gdzie każdy może dodać lub poprawić stację na {RB}radio-browser.info</a>. W innych sprawach napisz do nas.",
                          "Kontakt", "E-mail", "Radio według krajów")},
    "ru": {"about_title": "О Dalga Playful Radio — бесплатное радио онлайн, в пикселях",
           "about_desc": "Dalga Playful Radio: бесплатное радио в прямом эфире из {n} стран, нарисованное в пикселях. Как это работает, откуда станции и как нам написать.",
           "about": _page("О Dalga",
                          "Dalga Playful Radio — бесплатный сайт, где можно слушать радио в прямом эфире из {n} стран, нарисованный в пикселях. Выбери станцию, и она сразу заиграет: без регистрации и установки.",
                          "Как это работает",
                          ["Станции играют напрямую из своих потоков. Dalga их не записывает, не хранит и не меняет.",
                           f"Станции берутся из {RB}Radio Browser</a> — открытого каталога, который ведёт его сообщество, плюс подборка, сделанная вручную.",
                           "Программы передач и названия песен приходят из открытых источников каждой станции: ты видишь то, что публикует сама станция.",
                           "Маленький пиксельный мир над плеером движется под музыку и меняется в зависимости от того, откуда станция."],
                          "Бесплатно, с небольшой рекламой",
                          "Dalga бесплатна. Чтобы так и оставалось, на сайте есть немного рекламы Google AdSense: между полками станций, рядом с плеером на широких экранах и под информацией о станции на небольших. Её никогда нет внутри плеера, и она никогда не звучит. <a href=\"{privacy}\">Политика конфиденциальности</a> (на английском) объясняет, как реклама использует cookie.",
                          "Откуда берутся цифры",
                          ["<strong>Популярность</strong> — место станции в списке её страны по кликам в Radio Browser за последние сутки: в этом порядке их показывает плеер.",
                           "<strong>Голоса слушателей</strong> — из Radio Browser: слушатели голосуют за станции в приложениях, которые им пользуются.",
                           "<strong>Поток проверен</strong> — последний день, когда Radio Browser нашёл поток рабочим. Станции, до которых он не достучался, в списки не попадают.",
                           "<strong>Частота</strong>, если она у станции есть, — та, что указана на её собственном сайте (или в реестре частот её страны), со ссылкой на её странице."],
                          "Станции",
                          f"Не хватает станции или какая-то не играет? Большинство станций — из Radio Browser, где любой может добавить или исправить станцию на {RB}radio-browser.info</a>. По всем остальным вопросам — пиши нам.",
                          "Контакты", "Эл. почта", "Радио по странам")},
    "uk": {"about_title": "Про Dalga Playful Radio — безкоштовне радіо онлайн, у пікселях",
           "about_desc": "Dalga Playful Radio: безкоштовне радіо в прямому ефірі з {n} країн, намальоване в пікселях. Як це працює, звідки станції і як нам написати.",
           "about": _page("Про Dalga",
                          "Dalga Playful Radio — безкоштовний сайт, де можна слухати радіо в прямому ефірі з {n} країн, намальований у пікселях. Обери станцію, і вона одразу заграє: без реєстрації та встановлення.",
                          "Як це працює",
                          ["Станції грають напряму зі своїх потоків. Dalga їх не записує, не зберігає і не змінює.",
                           f"Станції беруться з {RB}Radio Browser</a> — відкритого каталогу, який веде його спільнота, плюс добірка, зроблена вручну.",
                           "Програми передач і назви пісень надходять із відкритих джерел кожної станції: ти бачиш те, що публікує сама станція.",
                           "Маленький піксельний світ над плеєром рухається під музику і змінюється залежно від того, звідки станція."],
                          "Безкоштовно, з невеликою рекламою",
                          "Dalga безкоштовна. Щоб так і лишалося, на сайті є трохи реклами Google AdSense: між полицями станцій, поруч із плеєром на широких екранах і під інформацією про станцію на менших. Її ніколи немає всередині плеєра, і вона ніколи не звучить. <a href=\"{privacy}\">Політика конфіденційності</a> (англійською) пояснює, як реклама використовує cookie.",
                          "Звідки цифри",
                          ["<strong>Популярність</strong> — місце станції у списку її країни за кліками в Radio Browser за останню добу: у такому порядку їх показує плеєр.",
                           "<strong>Голоси слухачів</strong> — з Radio Browser: слухачі голосують за станції в застосунках, які ним користуються.",
                           "<strong>Потік перевірено</strong> — останній день, коли Radio Browser знайшов потік робочим. Станції, до яких він не достукався, до списків не потрапляють.",
                           "<strong>Частота</strong>, якщо вона у станції є, — та, що вказана на її власному сайті (або в реєстрі частот її країни), з посиланням на її сторінці."],
                          "Станції",
                          f"Бракує станції або якась не грає? Більшість станцій — з Radio Browser, де будь-хто може додати або виправити станцію на {RB}radio-browser.info</a>. З усіх інших питань — пиши нам.",
                          "Контакти", "Ел. пошта", "Радіо за країнами")},
    "el": {"about_title": "Σχετικά με το Dalga Playful Radio — Δωρεάν ζωντανό ραδιόφωνο, σε pixel",
           "about_desc": "Dalga Playful Radio: δωρεάν ζωντανό ραδιόφωνο από {n} χώρες, ζωγραφισμένο σε pixel. Πώς λειτουργεί, από πού έρχονται οι σταθμοί και πώς θα μας γράψεις.",
           "about": _page("Σχετικά με το Dalga",
                          "Το Dalga Playful Radio είναι ένας δωρεάν ιστότοπος για να ακούς ζωντανό ραδιόφωνο από {n} χώρες, ζωγραφισμένος σε pixel. Διάλεξε σταθμό και παίζει αμέσως: χωρίς εγγραφή, χωρίς εγκατάσταση.",
                          "Πώς λειτουργεί",
                          ["Οι σταθμοί παίζουν απευθείας από τη δική τους ροή. Το Dalga δεν τους ηχογραφεί, δεν τους αποθηκεύει και δεν τους αλλάζει.",
                           f"Οι σταθμοί προέρχονται από το {RB}Radio Browser</a>, έναν ανοιχτό κατάλογο που συντηρεί η κοινότητά του, και από μια επιλογή φτιαγμένη με το χέρι.",
                           "Τα προγράμματα και οι τίτλοι των τραγουδιών έρχονται από τις δημόσιες ροές κάθε σταθμού: ό,τι βλέπεις είναι ό,τι δημοσιεύει ο ίδιος ο σταθμός.",
                           "Ένας μικρός κόσμος από pixel πάνω από το πρόγραμμα αναπαραγωγής κινείται με τη μουσική και αλλάζει ανάλογα με το πού βρίσκεται ο σταθμός."],
                          "Δωρεάν, με λίγες διαφημίσεις",
                          "Το Dalga είναι δωρεάν. Για να μείνει έτσι, δείχνει λίγες διαφημίσεις Google AdSense: ανάμεσα στα ράφια των σταθμών, δίπλα στο πρόγραμμα αναπαραγωγής στις φαρδιές οθόνες και κάτω από τις πληροφορίες του σταθμού στις μικρότερες. Δεν είναι ποτέ μέσα στο πρόγραμμα αναπαραγωγής και δεν παίζουν ποτέ ήχο. Η <a href=\"{privacy}\">πολιτική απορρήτου</a> (στα αγγλικά) εξηγεί πώς οι διαφημίσεις χρησιμοποιούν cookies.",
                          "Από πού έρχονται οι αριθμοί",
                          ["<strong>Δημοτικότητα</strong> είναι η θέση ενός σταθμού στη λίστα της χώρας του με βάση τα κλικ στο Radio Browser την τελευταία ημέρα: η σειρά με την οποία τους δείχνει το πρόγραμμα αναπαραγωγής.",
                           "<strong>Ψήφοι ακροατών</strong> είναι του Radio Browser: οι ακροατές ψηφίζουν σταθμούς στις εφαρμογές που το χρησιμοποιούν.",
                           "<strong>Έλεγχος ροής</strong> είναι η τελευταία ημέρα που το Radio Browser βρήκε τη ροή να λειτουργεί. Οι σταθμοί που δεν μπορεί να φτάσει μένουν εκτός λιστών.",
                           "<strong>Συχνότητα</strong>, όπου ο σταθμός έχει, είναι αυτή που αναφέρει ο δικός του ιστότοπος (ή το μητρώο συχνοτήτων της χώρας του), με σύνδεσμο στη σελίδα του."],
                          "Σταθμοί",
                          f"Λείπει κάποιος σταθμός ή κάποιος δεν παίζει; Οι περισσότεροι έρχονται από το Radio Browser, όπου ο καθένας μπορεί να προσθέσει ή να διορθώσει έναν σταθμό στο {RB}radio-browser.info</a>. Για οτιδήποτε άλλο, γράψε μας.",
                          "Επικοινωνία", "Email", "Ραδιόφωνο ανά χώρα")},
    "ja": {"about_title": "Dalga Playful Radioについて — ピクセルで描いた無料ライブラジオ",
           "about_desc": "Dalga Playful Radio：{n}か国のライブラジオを無料で、ピクセルで描いて。仕組み、放送局の出どころ、連絡先について。",
           "about": _page("Dalgaについて",
                          "Dalga Playful Radioは、{n}か国のライブラジオを無料で聴けるウェブサイトです。画面はピクセルで描かれています。局を選べばすぐに再生され、登録もインストールも必要ありません。",
                          "仕組み",
                          ["放送局はそれぞれのストリームから直接再生されます。Dalgaが録音・保存・変更することはありません。",
                           f"放送局は、コミュニティが運営するオープンなディレクトリ{RB}Radio Browser</a>と、手で選んだ局から来ています。",
                           "番組表と曲名は、各局が公開しているフィードから取得しています。表示されるのは、局自身が公開している内容です。",
                           "プレーヤーの上の小さなピクセルの世界は、音楽に合わせて動き、局のある場所によって変わります。"],
                          "無料、広告は少しだけ",
                          "Dalgaは無料です。無料のまま続けるために、Google AdSenseの広告を少しだけ表示しています。場所は局の棚のあいだ、広い画面ではプレーヤーの横、小さな画面では局の情報の下です。プレーヤーの中に出ることはなく、音が鳴ることもありません。広告によるCookieの使い方は<a href=\"{privacy}\">プライバシーポリシー</a>（英語）で説明しています。",
                          "数字の出どころ",
                          ["<strong>人気順位</strong>は、Radio Browserでの直近1日のクリック数による、その国のリストでの順位です。プレーヤーもこの順で表示します。",
                           "<strong>リスナーの投票</strong>はRadio Browserのものです。Radio Browserを使うアプリで、リスナーが局に投票しています。",
                           "<strong>配信の確認日</strong>は、Radio Browserが最後にストリームの動作を確認した日です。つながらない局はリストに載りません。",
                           "<strong>周波数</strong>は、局にある場合、その局自身のサイト（またはその国の公的な周波数の登録）に書かれているもので、局のページにリンクがあります。"],
                          "放送局",
                          f"見つからない局や、再生されない局はありますか？ほとんどの局はRadio Browserから来ており、{RB}radio-browser.info</a>で誰でも局を追加・修正できます。そのほかのことは、メールでどうぞ。",
                          "お問い合わせ", "メール", "国別ラジオ")},
    "ko": {"about_title": "Dalga Playful Radio 소개 — 픽셀로 그린 무료 라이브 라디오",
           "about_desc": "Dalga Playful Radio: {n}개국의 라이브 라디오를 무료로, 픽셀로 그려서. 작동 방식, 방송국의 출처, 연락 방법을 소개해요.",
           "about": _page("Dalga 소개",
                          "Dalga Playful Radio는 {n}개국의 라이브 라디오를 무료로 듣는 웹사이트예요. 화면은 픽셀로 그렸어요. 방송국을 고르면 바로 재생되고, 가입도 설치도 필요 없어요.",
                          "작동 방식",
                          ["방송국은 각자의 스트림에서 바로 재생돼요. Dalga는 녹음하거나 저장하거나 바꾸지 않아요.",
                           f"방송국은 커뮤니티가 운영하는 열린 디렉터리 {RB}Radio Browser</a>와, 직접 고른 방송국에서 와요.",
                           "편성표와 곡 제목은 각 방송국이 공개하는 피드에서 가져와요. 보이는 내용은 방송국이 직접 공개한 것이에요.",
                           "플레이어 위의 작은 픽셀 세계는 음악에 맞춰 움직이고, 방송국이 있는 곳에 따라 바뀌어요."],
                          "무료, 광고는 조금만",
                          "Dalga는 무료예요. 계속 무료로 두기 위해 Google AdSense 광고를 조금 보여 줘요. 방송국 선반 사이, 넓은 화면에서는 플레이어 옆, 작은 화면에서는 방송국 정보 아래예요. 플레이어 안에는 나오지 않고, 소리도 나지 않아요. 광고가 쿠키를 어떻게 쓰는지는 <a href=\"{privacy}\">개인정보처리방침</a>(영어)에서 설명해요.",
                          "숫자의 출처",
                          ["<strong>인기 순위</strong>는 최근 하루 동안 Radio Browser에서 받은 클릭 수로 정한, 그 나라 목록에서의 순위예요. 플레이어도 이 순서로 보여 줘요.",
                           "<strong>청취자 투표</strong>는 Radio Browser의 것이에요. Radio Browser를 쓰는 앱에서 청취자가 방송국에 투표해요.",
                           "<strong>스트림 확인일</strong>은 Radio Browser가 마지막으로 스트림이 작동하는 것을 확인한 날이에요. 연결되지 않는 방송국은 목록에서 빠져요.",
                           "<strong>주파수</strong>는 방송국에 있는 경우, 방송국 자신의 사이트(또는 그 나라의 공식 주파수 등록부)에 적힌 것이고, 방송국 페이지에 링크가 있어요."],
                          "방송국",
                          f"없는 방송국이 있거나 재생되지 않는 방송국이 있나요? 대부분의 방송국은 Radio Browser에서 오고, {RB}radio-browser.info</a>에서 누구나 방송국을 추가하거나 고칠 수 있어요. 그 밖의 일은 메일로 알려 주세요.",
                          "연락처", "이메일", "나라별 라디오")},
    "zh": {"about_title": "关于 Dalga Playful Radio — 免费在线直播电台，像素风格",
           "about_desc": "Dalga Playful Radio：免费收听来自 {n} 个国家和地区的直播电台，用像素画成。介绍它如何运作、电台从哪里来，以及如何联系我们。",
           "about": _page("关于 Dalga",
                          "Dalga Playful Radio 是一个免费网站，可以收听来自 {n} 个国家和地区的直播电台，界面用像素画成。选一个电台就会马上播放：无需注册，无需安装。",
                          "它如何运作",
                          ["电台直接从各自的直播流播放。Dalga 不录制、不保存，也不修改它们。",
                           f"电台来自由社区维护的开放目录 {RB}Radio Browser</a>，以及一份人工挑选的电台。",
                           "节目表和歌曲名来自各电台公开的数据源：你看到的就是电台自己发布的内容。",
                           "播放器上方的小小像素世界会随音乐而动，并随着电台所在的地方而变化。"],
                          "免费，只有少量广告",
                          "Dalga 是免费的。为了保持免费，网站会显示少量 Google AdSense 广告：在电台货架之间，在宽屏上位于播放器旁边，在小屏上位于电台信息下方。广告从不出现在播放器里，也从不发出声音。<a href=\"{privacy}\">隐私政策</a>（英文）说明了广告如何使用 Cookie。",
                          "数字从哪里来",
                          ["<strong>人气排名</strong>是电台按最近一天在 Radio Browser 上的点击数，在所在国家列表中的位置，也就是播放器显示它们的顺序。",
                           "<strong>听众投票</strong>来自 Radio Browser：听众在使用它的应用里为电台投票。",
                           "<strong>直播流检查日期</strong>是 Radio Browser 最近一次发现直播流正常的日子。无法连接的电台不会出现在列表中。",
                           "<strong>频率</strong>：电台有频率时，显示的是电台自己网站（或其所在国家的官方频率登记）上写的频率，并在电台页面上附有链接。"],
                          "电台",
                          f"缺少某个电台，或者某个电台无法播放？大多数电台来自 Radio Browser，任何人都可以在 {RB}radio-browser.info</a> 上添加或修正电台。其他问题请写信给我们。",
                          "联系我们", "邮箱", "按国家和地区")},
    "id": {"about_title": "Tentang Dalga Playful Radio — Radio live gratis, dalam piksel",
           "about_desc": "Dalga Playful Radio: radio live gratis dari {n} negara, digambar dalam piksel. Cara kerjanya, dari mana stasiunnya, dan cara menghubungi kami.",
           "about": _page("Tentang Dalga",
                          "Dalga Playful Radio adalah situs gratis untuk mendengarkan radio live dari {n} negara, digambar dalam piksel. Pilih stasiun dan langsung diputar: tanpa daftar, tanpa memasang apa pun.",
                          "Cara kerjanya",
                          ["Stasiun diputar langsung dari siaran mereka sendiri. Dalga tidak merekam, menyimpan, atau mengubahnya.",
                           f"Stasiun berasal dari {RB}Radio Browser</a>, direktori terbuka yang dikelola komunitasnya, ditambah stasiun yang dipilih langsung.",
                           "Jadwal acara dan judul lagu berasal dari sumber publik setiap stasiun: yang kamu lihat adalah yang diterbitkan stasiun itu sendiri.",
                           "Dunia piksel kecil di atas pemutar bergerak mengikuti musik dan berubah sesuai tempat stasiunnya."],
                          "Gratis, dengan sedikit iklan",
                          "Dalga gratis. Supaya tetap begitu, situs ini menampilkan sedikit iklan Google AdSense: di antara rak stasiun, di samping pemutar pada layar lebar, dan di bawah info stasiun pada layar yang lebih kecil. Iklan tidak pernah ada di dalam pemutar dan tidak pernah bersuara. <a href=\"{privacy}\">Kebijakan privasi</a> (dalam bahasa Inggris) menjelaskan cara iklan memakai cookie.",
                          "Dari mana angkanya",
                          ["<strong>Popularitas</strong> adalah peringkat stasiun di daftar negaranya menurut klik di Radio Browser dalam sehari terakhir: urutan yang dipakai pemutar.",
                           "<strong>Suara pendengar</strong> berasal dari Radio Browser: pendengar memberi suara untuk stasiun di aplikasi yang memakainya.",
                           "<strong>Siaran dicek</strong> adalah hari terakhir Radio Browser mendapati siarannya berjalan. Stasiun yang tidak terjangkau tidak masuk daftar.",
                           "<strong>Frekuensi</strong>, jika stasiun punya, adalah yang tertulis di situs stasiun itu sendiri (atau di daftar frekuensi resmi negaranya), dengan tautan di halamannya."],
                          "Stasiun",
                          f"Ada stasiun yang tidak ada, atau ada yang tidak bisa diputar? Sebagian besar stasiun berasal dari Radio Browser, tempat siapa pun bisa menambah atau memperbaiki stasiun di {RB}radio-browser.info</a>. Untuk hal lain, tulis ke kami.",
                          "Kontak", "Email", "Radio per negara")},
    "vi": {"about_title": "Giới thiệu Dalga Playful Radio — Radio trực tiếp miễn phí, vẽ bằng pixel",
           "about_desc": "Dalga Playful Radio: radio trực tiếp miễn phí từ {n} quốc gia, vẽ bằng pixel. Cách hoạt động, các đài từ đâu đến và cách liên hệ với chúng tôi.",
           "about": _page("Giới thiệu Dalga",
                          "Dalga Playful Radio là trang web miễn phí để nghe radio trực tiếp từ {n} quốc gia, vẽ bằng pixel. Chọn một đài là phát ngay: không cần đăng ký, không cần cài đặt.",
                          "Cách hoạt động",
                          ["Các đài phát thẳng từ luồng của chính họ. Dalga không ghi âm, lưu trữ hay thay đổi chúng.",
                           f"Các đài đến từ {RB}Radio Browser</a>, một danh bạ mở do cộng đồng duy trì, cùng một danh sách được chọn thủ công.",
                           "Lịch phát sóng và tên bài hát lấy từ nguồn công khai của từng đài: những gì bạn thấy là do chính đài đó công bố.",
                           "Một thế giới pixel nhỏ phía trên trình phát chuyển động theo âm nhạc và thay đổi theo nơi của đài."],
                          "Miễn phí, có một ít quảng cáo",
                          "Dalga miễn phí. Để giữ như vậy, trang hiển thị một ít quảng cáo Google AdSense: giữa các kệ đài, cạnh trình phát trên màn hình rộng và dưới thông tin đài trên màn hình nhỏ hơn. Quảng cáo không bao giờ nằm trong trình phát và không bao giờ phát âm thanh. <a href=\"{privacy}\">Chính sách quyền riêng tư</a> (bằng tiếng Anh) giải thích cách quảng cáo dùng cookie.",
                          "Các con số từ đâu",
                          ["<strong>Độ phổ biến</strong> là thứ hạng của đài trong danh sách nước mình theo số lượt nhấp trên Radio Browser trong ngày gần nhất: thứ tự mà trình phát hiển thị.",
                           "<strong>Lượt bình chọn</strong> là của Radio Browser: người nghe bình chọn cho đài trong các ứng dụng dùng nó.",
                           "<strong>Ngày kiểm tra luồng</strong> là ngày gần nhất Radio Browser thấy luồng còn hoạt động. Các đài không kết nối được sẽ không có trong danh sách.",
                           "<strong>Tần số</strong>, nếu đài có, là tần số ghi trên trang web của chính đài (hoặc trong danh mục tần số chính thức của nước đó), có liên kết trên trang của đài."],
                          "Các đài",
                          f"Thiếu một đài, hay có đài không phát được? Hầu hết các đài đến từ Radio Browser, nơi ai cũng có thể thêm hoặc sửa đài tại {RB}radio-browser.info</a>. Với mọi việc khác, hãy viết cho chúng tôi.",
                          "Liên hệ", "Email", "Radio theo quốc gia")},
    "hi": {"about_title": "Dalga Playful Radio के बारे में — मुफ़्त लाइव रेडियो, पिक्सल में",
           "about_desc": "Dalga Playful Radio: {n} देशों का मुफ़्त लाइव रेडियो, पिक्सल में बना। यह कैसे काम करता है, स्टेशन कहाँ से आते हैं और हमसे कैसे संपर्क करें।",
           "about": _page("Dalga के बारे में",
                          "Dalga Playful Radio {n} देशों का लाइव रेडियो सुनने की एक मुफ़्त वेबसाइट है, जो पिक्सल में बनी है। कोई स्टेशन चुनें और वह तुरंत बजने लगेगा: न साइन-अप, न कुछ इंस्टॉल करना।",
                          "यह कैसे काम करता है",
                          ["स्टेशन सीधे अपनी स्ट्रीम से बजते हैं। Dalga उन्हें न रिकॉर्ड करता है, न सहेजता है, न बदलता है।",
                           f"स्टेशन {RB}Radio Browser</a> से आते हैं, जो अपने समुदाय द्वारा चलाई जाने वाली एक खुली डायरेक्टरी है, और साथ में हाथ से चुने गए स्टेशन।",
                           "कार्यक्रम सूची और गानों के नाम हर स्टेशन के सार्वजनिक फ़ीड से आते हैं: आप वही देखते हैं जो स्टेशन ख़ुद प्रकाशित करता है।",
                           "प्लेयर के ऊपर पिक्सल की एक छोटी दुनिया संगीत के साथ चलती है और स्टेशन की जगह के हिसाब से बदलती है।"],
                          "मुफ़्त, थोड़े विज्ञापनों के साथ",
                          "Dalga मुफ़्त है। इसे ऐसा ही रखने के लिए यह Google AdSense के कुछ विज्ञापन दिखाता है: स्टेशनों की अलमारियों के बीच, चौड़ी स्क्रीन पर प्लेयर के बगल में और छोटी स्क्रीन पर स्टेशन की जानकारी के नीचे। विज्ञापन कभी प्लेयर के अंदर नहीं होते और कभी आवाज़ नहीं करते। विज्ञापन कुकी का कैसे उपयोग करते हैं, यह <a href=\"{privacy}\">गोपनीयता नीति</a> (अंग्रेज़ी में) में बताया गया है।",
                          "आँकड़े कहाँ से आते हैं",
                          ["<strong>लोकप्रियता</strong> पिछले एक दिन में Radio Browser पर मिले क्लिक के आधार पर स्टेशन के देश की सूची में उसका स्थान है: इसी क्रम में प्लेयर उन्हें दिखाता है।",
                           "<strong>श्रोताओं के वोट</strong> Radio Browser के हैं: श्रोता उसका उपयोग करने वाले ऐप में स्टेशनों को वोट देते हैं।",
                           "<strong>स्ट्रीम जाँच की तारीख़</strong> वह आख़िरी दिन है जब Radio Browser ने स्ट्रीम को चलता हुआ पाया। जिन स्टेशनों तक वह नहीं पहुँच पाता, वे सूचियों से बाहर रहते हैं।",
                           "<strong>फ़्रीक्वेंसी</strong>, अगर स्टेशन की हो, वही है जो स्टेशन की अपनी वेबसाइट (या उसके देश की आधिकारिक फ़्रीक्वेंसी सूची) बताती है, और उसकी कड़ी स्टेशन के पेज पर दी गई है।"],
                          "स्टेशन",
                          f"कोई स्टेशन नहीं मिल रहा, या कोई बज नहीं रहा? ज़्यादातर स्टेशन Radio Browser से आते हैं, जहाँ कोई भी {RB}radio-browser.info</a> पर स्टेशन जोड़ या ठीक कर सकता है। बाक़ी किसी भी बात के लिए हमें लिखें।",
                          "संपर्क", "ईमेल", "देश के अनुसार रेडियो")},
    "az": {"about_title": "Dalga Playful Radio haqqında — Pulsuz canlı radio, piksellərlə",
           "about_desc": "Dalga Playful Radio: {n} ölkədən pulsuz canlı radio, piksellərlə çəkilib. Necə işləyir, stansiyalar haradan gəlir və bizə necə yazmaq olar.",
           "about": _page("Dalga haqqında",
                          "Dalga Playful Radio {n} ölkədən canlı radio dinləmək üçün pulsuz saytdır, piksellərlə çəkilib. Stansiya seç, dərhal səslənsin: qeydiyyat yoxdur, heç nə quraşdırmaq lazım deyil.",
                          "Necə işləyir",
                          ["Stansiyalar birbaşa öz yayımlarından səslənir. Dalga onları yazmır, saxlamır və dəyişmir.",
                           f"Stansiyalar icması tərəfindən aparılan açıq kataloq olan {RB}Radio Browser</a>-dən və əllə seçilmiş siyahıdan gəlir.",
                           "Proqram cədvəlləri və mahnı adları hər stansiyanın açıq mənbələrindən gəlir: gördüyün stansiyanın özünün dərc etdiyidir.",
                           "Pleyerin üstündəki kiçik piksel dünyası musiqiyə uyğun hərəkət edir və stansiyanın yerinə görə dəyişir."],
                          "Pulsuz, bir az reklamla",
                          "Dalga pulsuzdur. Belə qalması üçün bir neçə Google AdSense reklamı göstərir: stansiya rəflərinin arasında, geniş ekranlarda pleyerin yanında və kiçik ekranlarda stansiya məlumatının altında. Reklamlar heç vaxt pleyerin içində olmur və heç vaxt səs çıxarmır. Reklamların kukilərdən necə istifadə etdiyini <a href=\"{privacy}\">məxfilik siyasəti</a> (ingilis dilində) izah edir.",
                          "Rəqəmlər haradan gəlir",
                          ["<strong>Populyarlıq</strong> stansiyanın son bir gündə Radio Browser-də aldığı kliklərə görə ölkəsinin siyahısındakı yeridir: pleyer onları bu ardıcıllıqla göstərir.",
                           "<strong>Dinləyici səsləri</strong> Radio Browser-dəndir: dinləyicilər ondan istifadə edən tətbiqlərdə stansiyalara səs verirlər.",
                           "<strong>Yayım yoxlanılıb</strong> Radio Browser-in yayımı sonuncu dəfə işlək tapdığı gündür. Çata bilmədiyi stansiyalar siyahılara düşmür.",
                           "<strong>Tezlik</strong>, stansiyanın varsa, onun öz saytında (və ya ölkəsinin rəsmi tezlik reyestrində) yazılandır və stansiyanın səhifəsində keçidi var."],
                          "Stansiyalar",
                          f"Hansısa stansiya yoxdur, ya da biri səslənmir? Stansiyaların çoxu Radio Browser-dən gəlir, orada hər kəs {RB}radio-browser.info</a> saytında stansiya əlavə edə və ya düzəldə bilər. Qalan hər şey üçün bizə yaz.",
                          "Əlaqə", "E-poçt", "Ölkələr üzrə radio")},
})
