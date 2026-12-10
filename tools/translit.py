"""Latin letters for station names written in other scripts, so their pages get an address with words in it
(/radio/russia/russkoe-radio/ instead of /radio/russia/station-033fe547/). Used by seo.slugify.

Standard library only (the Cloudflare build has nothing else). Tables for the alphabets (Cyrillic, Greek, Georgian,
Armenian, Hebrew, Arabic and Persian); the syllables of Hangul are taken apart by arithmetic; kana, Ethiopic, the
Indic scripts, Thai and Lao are read from their Unicode character names ("KATAKANA LETTER RA" -> ra); Chinese
characters from data/pinyin.txt (Mandarin readings, made once with ICU). It aims at an address a reader recognises,
not at a scholarly romanisation: no tones, no vowel marks the script doesn't write.

    latin("Русское Радио")      -> "Russkoe Radio"-ish lower case: "russkoe radio"
    latin("香港電台第一台")       -> "xiang gang dian tai di yi tai"
    latin("Radio NS Павлодар")  -> "Radio NS pavlodar" (Latin letters stay as they are)
"""
import os
import re
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PINYIN_FILE = os.path.join(ROOT, "data", "pinyin.txt")

CYRILLIC = dict(zip("абвгдезийклмнопрстуфыэ", "abvgdeziyklmnoprstufye")) | {
    "ё": "yo", "ж": "zh", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "shch", "ъ": "", "ь": "", "ю": "yu",
    "я": "ya", "є": "ye", "і": "i", "ї": "yi", "ґ": "g", "ў": "u", "ђ": "dj", "ј": "j", "љ": "lj", "њ": "nj",
    "ћ": "c", "џ": "dz", "ѓ": "gj", "ѕ": "dz", "ќ": "kj", "ә": "a", "ғ": "gh", "қ": "q", "ң": "ng", "ө": "o",
    "ұ": "u", "ү": "u", "һ": "h", "ҳ": "h", "ҷ": "j", "ӣ": "i", "ӯ": "u", "ҡ": "q", "ҙ": "z", "ҫ": "s", "ӊ": "ng",
    "ҧ": "p", "ӡ": "dz", "ҭ": "t", "ҟ": "q", "ҵ": "ts", "ҩ": "a", "ӏ": "",
}
GREEK = dict(zip("αβγδεζηικλμνξοπρστυφω", "avgdeziiklmnxoprstyfo")) | {"θ": "th", "χ": "ch", "ψ": "ps", "ς": "s"}
GREEK_PAIRS = {"ου": "ou", "αυ": "av", "ευ": "ev", "ηυ": "iv", "γγ": "ng", "γκ": "gk", "γξ": "nx", "γχ": "nch"}
GEORGIAN = dict(zip("აბგდევზთიკლმნოპრსტუფქყჰ", "abgdevztiklmnoprstupkqh")) | {
    "ჟ": "zh", "ღ": "gh", "შ": "sh", "ჩ": "ch", "ც": "ts", "ძ": "dz", "წ": "ts", "ჭ": "ch", "ხ": "kh", "ჯ": "j"}
ARMENIAN = dict(zip("աբգդեզէըթիլկհմյնոպռսվտրփքօֆ", "abgdezeytilkhmynoprsvtrpkof")) | {
    "ժ": "zh", "խ": "kh", "ծ": "ts", "ձ": "dz", "ղ": "gh", "ճ": "ch", "շ": "sh", "չ": "ch", "ջ": "j", "ց": "ts",
    "ւ": "v", "և": "ev"}
HEBREW = {"א": "a", "ב": "v", "ג": "g", "ד": "d", "ה": "h", "ז": "z", "ח": "ch", "ט": "t", "כ": "kh", "ך": "kh",
          "ל": "l", "מ": "m", "ם": "m", "נ": "n", "ן": "n", "ס": "s", "ע": "", "פ": "f", "ף": "f", "צ": "ts",
          "ץ": "ts", "ק": "k", "ר": "r", "ש": "sh", "ת": "t"}
HEBREW_FIRST = {"ב": "b", "כ": "k", "פ": "p"}   # at the start of a word
ARABIC = {
    "ا": "a", "أ": "a", "إ": "i", "آ": "a", "ٱ": "a", "ء": "", "ؤ": "u", "ئ": "i", "ب": "b", "ت": "t", "ث": "th",
    "ج": "j", "ح": "h", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d",
    "ط": "t", "ظ": "z", "ع": "", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h",
    "ة": "a", "ى": "a", "پ": "p", "چ": "ch", "ژ": "zh", "ک": "k", "گ": "g", "ے": "e", "ۀ": "e", "ہ": "h", "ھ": "h",
    "ٹ": "t", "ڈ": "d", "ڑ": "r", "ں": "n", "ۃ": "a", "ڤ": "v", "ڭ": "ng",
    "َ": "a", "ِ": "i", "ُ": "u", "ً": "an", "ٍ": "in", "ٌ": "un", "ٰ": "a",
}
ARABIC_LONG = {"و": ("w", "u"), "ي": ("y", "i"), "ی": ("y", "i")}   # (as a consonant, as a vowel)
ARABIC_VOWELS = set("اأإآىةويی")
ARABIC_WORDS = {   # the commonest words in station names, spelled the way they are usually written in Latin
    "راديو": "radio", "رادیو": "radio", "إذاعة": "idhaat", "اذاعة": "idhaat", "إذاعه": "idhaat", "اذاعه": "idhaat",
    "القرآن": "al-quran", "القران": "al-quran", "الكريم": "al-karim", "صوت": "sawt", "قناة": "qanat",
    "الله": "allah", "عبد": "abd",
}
HANGUL_LEAD = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"]
HANGUL_VOWEL = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi",
                "yu", "eu", "ui", "i"]
HANGUL_TAIL = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t",
               "ng", "t", "t", "k", "t", "p", "t"]
KANA_FIX = {"si": "shi", "zi": "ji", "ti": "chi", "di": "ji", "tu": "tsu", "du": "zu", "hu": "fu", "wo": "o"}
INDIC_VOWELS = {"A": "a", "AA": "a", "I": "i", "II": "i", "U": "u", "UU": "u", "E": "e", "EE": "e", "AI": "ai",
                "O": "o", "OO": "o", "AU": "au", "VOCALIC R": "ri", "VOCALIC RR": "ri", "VOCALIC L": "li",
                "SHORT E": "e", "SHORT O": "o", "CANDRA E": "e", "CANDRA O": "o"}
INDIC_SCRIPTS = ("DEVANAGARI", "BENGALI", "GURMUKHI", "GUJARATI", "ORIYA", "TAMIL", "TELUGU", "KANNADA", "MALAYALAM",
                 "SINHALA")
INDIC_CONSONANT = {"C": "ch", "CH": "chh", "TT": "t", "TTH": "th", "DD": "d", "DDH": "dh", "NN": "n", "SS": "sh",
                   "LL": "l", "LLL": "l", "RR": "r", "NNN": "n", "V": "v", "NY": "ny", "NG": "ng"}
ETHIOPIC_CONSONANT = {"HH": "h", "SZ": "s", "QH": "q", "X": "h", "KX": "kh", "GLOTTAL": "", "PHARYNGEAL": "",
                      "TH": "t", "PH": "p", "TZ": "ts", "C": "ch", "DD": "d", "GG": "g"}
SE_ASIAN_LEADING = {"SARA E", "SARA AE", "SARA O", "SARA AI MAIMUAN", "SARA AI MAIMALAI",
                    "VOWEL SIGN E", "VOWEL SIGN EI", "VOWEL SIGN O", "VOWEL SIGN AY", "VOWEL SIGN AI"}
HANDLED = {"CYRILLIC", "GREEK", "GEORGIAN", "ARMENIAN", "HEBREW", "ARABIC", "HANGUL", "KANA", "CJK", "ETHIOPIC",
           "THAI", "LAO", *("DEVANAGARI", "BENGALI", "GURMUKHI", "GUJARATI", "ORIYA", "TAMIL", "TELUGU", "KANNADA",
                            "MALAYALAM", "SINHALA")}
SE_ASIAN_VOWEL = {"A": "a", "AA": "a", "AM": "am", "I": "i", "II": "i", "UE": "ue", "UEE": "ue", "Y": "ue", "YY": "ue",
                  "U": "u", "UU": "u", "E": "e", "AE": "ae", "EI": "ae", "O": "o", "OO": "o", "AI MAIMUAN": "ai",
                  "AI MAIMALAI": "ai", "AY": "ai", "AI": "ai", "MAI HAN-AKAT": "a", "MAI KAN": "a", "MAI KON": "o"}
SE_ASIAN_CONSONANT = {"CO": "ch", "NYO": "ny"}

_pinyin = None


def pinyin():
    global _pinyin
    if _pinyin is None:
        _pinyin = {}
        with open(PINYIN_FILE, encoding="utf-8") as fh:
            for line in fh:
                if line.strip() and not line.startswith("#"):
                    syllable, chars = line.split()
                    _pinyin.update((ch, syllable) for ch in chars)
    return _pinyin


def foreign(ch):
    """A letter (or mark) of one of the scripts this file reads; everything else (Latin letters, digits, symbols,
    other scripts) is left to seo.slugify, as before."""
    return ord(ch) > 0x2FF and unicodedata.category(ch)[0] in "LM" and _script(ch) in HANDLED


def _name(ch):
    try:
        return unicodedata.name(ch)
    except ValueError:
        return ""


def _hangul(ch):
    s = ord(ch) - 0xAC00
    return HANGUL_LEAD[s // 588] + HANGUL_VOWEL[(s % 588) // 28] + HANGUL_TAIL[s % 28]


def _kana(text, i, out):
    """One kana at text[i]: appends its syllable to `out` (a list of strings); small letters join the one before."""
    name = _name(text[i])
    if "PROLONGED SOUND MARK" in name or "ITERATION MARK" in name:
        return
    if "MIDDLE DOT" in name:
        out.append(" ")
        return
    word = name.rsplit(" ", 1)[-1].lower()
    if "SMALL TU" in name:   # doubles the consonant that follows
        out.append("\x01")
        return
    if " SMALL " in name and out and out[-1] and out[-1][-1] in "aeiou":
        prev = out.pop()
        if word in ("ya", "yu", "yo"):   # ki+ya -> kya, shi+ya -> sha, chi+ya -> cha, ji+ya -> ja
            out.append(prev[:-1] + (word[1:] if prev[:-1] in ("sh", "ch", "j") else word))
        else:   # fu+a -> fa, te+i -> ti
            out.append(prev[:-1] + word)
        return
    syllable = KANA_FIX.get(word, word)
    if out and out[-1] == "\x01":
        out[-1] = "t" if syllable.startswith("ch") else syllable[0]
    out.append(syllable)


def _ethiopic(ch):
    name = _name(ch)
    if not name.startswith("ETHIOPIC SYLLABLE "):
        return ""
    parts = name[len("ETHIOPIC SYLLABLE "):].split()
    word = parts[-1]
    lead = " ".join(parts[:-1])
    for vowel, sound in (("WAA", "wa"), ("WEE", "we"), ("WI", "wi"), ("WE", "w"), ("WA", "wa"), ("AA", "a"),
                         ("EE", "e"), ("A", "a"), ("U", "u"), ("I", "i"), ("E", ""), ("O", "o")):
        if word.endswith(vowel):
            consonant = lead or word[: -len(vowel)]
            return ETHIOPIC_CONSONANT.get(consonant, consonant.lower()) + sound
    return ""


def _indic(text, i, out):
    """One letter of an Indic script: consonants carry an 'a' until a vowel sign or virama replaces it."""
    name = _name(text[i])
    script = name.split(" ", 1)[0]
    rest = name[len(script) + 1:]
    if rest.startswith("LETTER "):
        letter = rest[len("LETTER "):]
        if letter in INDIC_VOWELS:
            out.append(INDIC_VOWELS[letter])
        elif letter.endswith("A"):
            consonant = letter[:-1]
            out.append(INDIC_CONSONANT.get(consonant, consonant.lower()) + "\x02")   # \x02: the inherent vowel
    elif rest.startswith("VOWEL SIGN "):
        sound = INDIC_VOWELS.get(rest[len("VOWEL SIGN "):], "")
        if out and out[-1].endswith("\x02"):
            out[-1] = out[-1][:-1]
        out.append(sound)
    elif rest in ("SIGN VIRAMA", "SIGN HALANT", "AL-LAKUNA", "SIGN AL-LAKUNA"):
        if out and out[-1].endswith("\x02"):
            out[-1] = out[-1][:-1]
    elif rest in ("SIGN ANUSVARA", "SIGN CANDRABINDU"):
        out.append("n")
    elif rest == "SIGN VISARGA":
        out.append("h")


def _se_asian(text, i, out, held):
    """Thai and Lao: consonants from their names ("THAI CHARACTER KHO KHAI" -> kh), vowels from "SARA ..." or
    "VOWEL SIGN ..."; the vowels written before their consonant (เ, แ, โ, ใ, ไ) are said after it. Tone marks are
    silent, and so is a letter under a cancellation mark."""
    name = _name(text[i])
    for head in ("THAI CHARACTER ", "LAO LETTER ", "LAO "):
        if name.startswith(head):
            rest = name[len(head):]
            break
    else:
        return
    vowel = None
    for head in ("SARA ", "VOWEL SIGN "):
        if rest.startswith(head):
            vowel = rest[len(head):]
    if rest in ("MAI HAN-AKAT", "VOWEL SIGN MAI KAN"):
        vowel = "A"
    elif rest == "VOWEL SIGN MAI KON":
        vowel = "O"
    if vowel is not None:
        sound = SE_ASIAN_VOWEL.get(vowel, vowel.lower())
        (held if rest in SE_ASIAN_LEADING else out).append(sound)
        return
    if rest == "SEMIVOWEL SIGN NYO":
        out.append("ia")
    elif rest in ("THANTHAKHAT", "CANCELLATION MARK"):
        if out:
            out.pop()
    elif rest in ("O ANG", "O"):   # the vowel carrier: silent at the start, an o after a consonant
        out.append("o" if out and out[-1] and out[-1][-1] not in "aeiou" else "")
    elif rest in ("RU", "LU"):
        out.append(rest.lower() + "e")
    elif rest.split(" ")[0].endswith("O") and not rest.startswith(("MAI", "TONE", "SIGN", "DIGIT")):
        first = rest.split(" ")[0]
        out.append(SE_ASIAN_CONSONANT.get(first, first[:-1].lower()))
        if held:
            out.append(held.pop())
    elif rest.startswith("DIGIT "):
        out.append(str(unicodedata.digit(text[i], "")))


def _word(word, han=True):
    """One run of letters of one script (no spaces in it) in Latin letters."""
    if word in ARABIC_WORDS:
        return ARABIC_WORDS[word]
    first = word[0]
    script = _name(first).split(" ", 1)[0]
    out = []
    if script == "CYRILLIC":
        return "".join(CYRILLIC.get(ch.lower(), "") for ch in word)
    if script == "GREEK":
        plain = "".join(unicodedata.normalize("NFD", ch)[0].lower() for ch in word)
        i = 0
        while i < len(plain):
            pair = plain[i:i + 2]
            if pair in GREEK_PAIRS:
                out.append(GREEK_PAIRS[pair])
                i += 2
                continue
            out.append(GREEK.get(plain[i], ""))
            i += 1
        return "".join(out)
    if script == "GEORGIAN":
        return "".join(GEORGIAN.get(ch.lower(), GEORGIAN.get(chr(ord(ch) - 0x1C90 + 0x10D0), "")) for ch in word)
    if script == "ARMENIAN":
        return "".join(ARMENIAN.get(ch.lower(), "") for ch in word.lower().replace("ու", "u"))
    if script == "HEBREW":
        for i, ch in enumerate(word):
            nxt = word[i + 1] if i + 1 < len(word) else ""
            if ch in "וי":
                consonant = "v" if ch == "ו" else "y"
                if i == 0 or nxt == ch:
                    out.append(consonant)
                elif word[i - 1] != ch:
                    out.append("o" if ch == "ו" else "i")
            elif ch == "ה" and i == len(word) - 1 and i > 0:
                out.append("a")
            else:
                out.append(HEBREW_FIRST.get(ch, HEBREW.get(ch, "")) if i == 0 else HEBREW.get(ch, ""))
        return "".join(out)
    if script == "ARABIC":
        if word.startswith(("ال", "ٱل")) and len(word) > 3:
            return "al-" + _word(word[2:], han)
        for i, ch in enumerate(word):
            if ch == "ّ" and out:   # shadda: the consonant twice
                out.append(out[-1][-1:])
            elif ch in ARABIC_LONG:
                consonant, vowel = ARABIC_LONG[ch]
                prev = word[i - 1] if i else ""
                nxt = word[i + 1] if i + 1 < len(word) else ""
                if i == 0 or prev in ARABIC_VOWELS or nxt in "اأآ":
                    out.append(consonant)
                else:
                    out.append(vowel)
            elif ch == "ع" and i == 0:   # an ayn starts a word with a vowel: عمر -> amr
                out.append("a")
            elif unicodedata.category(ch) == "Nd":
                out.append(str(unicodedata.digit(ch)))
            else:
                out.append(ARABIC.get(ch, ""))
        return "".join(out)
    if script == "HANGUL":
        return "".join(_hangul(ch) for ch in word if 0xAC00 <= ord(ch) <= 0xD7A3)
    if script in ("HIRAGANA", "KATAKANA", "KATAKANA-HIRAGANA"):
        for i in range(len(word)):
            _kana(word, i, out)
        return "".join(x for x in out if x != "\x01")
    if script == "CJK":
        table = pinyin() if han else {}
        text = word.replace("音乐", "音樂")
        syllables = []
        for i, ch in enumerate(text):
            if text[i:i + 2] == "音樂":
                syllables += ["yin", "yue"]
            elif text[i - 1:i + 1] == "音樂" and i:
                continue
            elif ch in table:
                syllables.append(table[ch])
        return " ".join(syllables)
    if script == "ETHIOPIC":
        return "".join(_ethiopic(ch) for ch in word)
    if script in INDIC_SCRIPTS:
        for i in range(len(word)):
            _indic(word, i, out)
        return "".join(out).replace("\x02", "a")
    if script in ("THAI", "LAO"):
        held = []
        for i in range(len(word)):
            _se_asian(word, i, out, held)
        return "".join(out + held)
    return ""


def _script(ch):
    name = _name(ch)
    first = name.split(" ", 1)[0]
    if first in ("HIRAGANA", "KATAKANA", "KATAKANA-HIRAGANA"):
        return "KANA"
    if first == "CJK" and "IDEOGRAPH" in name:
        return "CJK"
    return first


def latin(text, han=True):
    """`text` with every run of another script's letters replaced by Latin letters, a space on each side. Latin
    letters, digits and punctuation stay as they are. han=False leaves Chinese characters out (they are read in
    Mandarin, which is wrong for Japanese names)."""
    out, i = [], 0
    text = unicodedata.normalize("NFC", str(text))
    while i < len(text):
        ch = text[i]
        if not foreign(ch):
            out.append(ch)
            i += 1
            continue
        script, j = _script(ch), i + 1
        while j < len(text) and (foreign(text[j]) and (_script(text[j]) == script or unicodedata.category(text[j])[0] == "M")):
            j += 1
        # syllable scripts get a space on each side (AsiaFM亚洲 -> AsiaFM ya zhou); alphabets join what is next to
        # them, since names mix in look-alike Latin letters (Сталiца, with a Latin i -> stalitsa)
        gap = " " if script in ("CJK", "KANA", "HANGUL", "ETHIOPIC", "THAI", "LAO") else ""
        out.append(gap + _word(text[i:j], han) + gap)
        i = j
    return re.sub(r"\s+", " ", "".join(out)).strip()
