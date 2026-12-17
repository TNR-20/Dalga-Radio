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
</ul>
<h3>ایستگاه‌ها</h3>
<p>ایستگاهی کم است یا یکی پخش نمی‌شود؟ بیشتر ایستگاه‌ها از Radio Browser می‌آیند، جایی که هر کسی می‌تواند در {RB}radio-browser.info</a> ایستگاهی اضافه یا اصلاح کند. برای هر چیز دیگر، به ما بنویس.</p>
<h3>تماس</h3>
<p>ایمیل: {{mail}}</p>
<p><a class="about-more" href="{{index}}">رادیو بر اساس کشور ›</a></p>""",
    },
}
