"""Check the language files in public/js/lang against the English strings in public/js/i18n.js.

    python tools/check_lang.py          # every language
    python tools/check_lang.py de fr    # just these

For each file it reports missing or unknown keys, placeholders that don't match English ({n}, {place}…),
plural forms that don't exist, and anything in the file that isn't a plain `key: 'string',` entry.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BS = chr(92)
ENTRY = re.compile(
    r"""(?P<key>'[\w-]+'|[A-Za-z_]\w*)\s*:\s*(?P<val>'(?:[^'BS\n]|BS.)*'|"(?:[^"BS\n]|BS.)*")\s*,?""".replace('BS', BS + BS))
PLACEHOLDER = re.compile(r'\{(\w+)\}')
PLURAL_FORMS = ('zero', 'one', 'two', 'few', 'many')


def entries(body, where):
    """Every `key: 'value'` in a block, and complaints about anything else in it."""
    found, problems, pos = [], [], 0
    body_wo_comments = re.sub(r'^\s*//.*$', '', body, flags=re.M)
    for m in ENTRY.finditer(body_wo_comments):
        gap = body_wo_comments[pos:m.start()].strip()
        if gap:
            problems.append(f'{where}: unexpected text {gap[:60]!r}')
        found.append((m.group('key').strip("'"), m.group('val')[1:-1]))
        pos = m.end()
    tail = body_wo_comments[pos:].strip()
    if tail:
        problems.append(f'{where}: unexpected text {tail[:60]!r}')
    return found, problems


def english():
    src = (ROOT / 'public/js/i18n.js').read_text(encoding='utf-8')
    body = src[src.index('const EN = {') + len('const EN = {'):src.index('\n};')]
    found, problems = entries(body, 'i18n.js')
    if problems:
        sys.exit('\n'.join(problems))
    return dict(found)


def check(code, en):
    path = ROOT / 'public/js/lang' / f'{code}.js'
    src = path.read_text(encoding='utf-8')
    problems = []
    m = re.search(r'export default \{(.*)\n\};\s*$', src, re.S)
    if not m:
        return [f'{code}: the file must be `export default {{ ... }};`']
    found, problems = entries(m.group(1), code)
    seen = {}
    for key, val in found:
        if key in seen:
            problems.append(f'{code}: {key} appears twice')
        seen[key] = val
    for key in en:
        if key.endswith('_one') and key[:-4] in en:
            continue   # English's own plural form: other languages bring their own
        if key not in seen:
            problems.append(f'{code}: missing {key}')
    for key, val in seen.items():
        base, _, form = key.rpartition('_')
        if not (form in PLURAL_FORMS and base in en and '{n}' in en[base]):
            base = key   # not a plural form: it must be one of English's own keys
            if key not in en:
                problems.append(f'{code}: unknown key {key}')
                continue
        want = set(PLACEHOLDER.findall(en[base]))
        got = set(PLACEHOLDER.findall(val))
        if got - want:
            problems.append(f'{code}: {key} has {sorted(got - want)} that English doesn\'t')
        if want - got and not (key != base and want - got <= {'n'}):
            problems.append(f'{code}: {key} lost {sorted(want - got)}')
        if not val.strip():
            problems.append(f'{code}: {key} is empty')
    return problems


def main():
    en = english()
    codes = sys.argv[1:] or sorted(p.stem for p in (ROOT / 'public/js/lang').glob('*.js'))
    bad = 0
    for code in codes:
        problems = check(code, en)
        bad += bool(problems)
        print(f'{code}: ok' if not problems else '\n'.join(problems))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
