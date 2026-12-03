#!/usr/bin/env python3
"""
The app's brain as one plain script, for JavaScriptCore.

    python3 tools/brain_bundle.py <file>             -> the brain with the 206 city tables (about 1 MB)
    python3 tools/brain_bundle.py <file> --no-places -> without them (57 KB; the host hands each table in with
                                                        DalgaBrain.addPlaces(country, table))

The iOS app's copy script runs it at the pinned commit and bundles the file; nothing here keeps a copy.

The brain (public/app/brain.js) is a set of ES modules: the pixel page's place picker, the search matching and the
shelf rules, with no DOM. JavaScriptCore's public API runs plain scripts, not modules, so this joins the brain and
everything it imports into one script that sets `globalThis.DalgaBrain` to the brain's exports. Each module stays a
function of its own (run once, the first time something imports it), so the code is the website's, unchanged.
`import('./places/XX.js')` finds the bundled table (a promise, as in a browser).

It understands the import and export forms these modules use, one statement per line (and one name per exported
declaration), and stops with an error on anything else, so a new form can't slip through half-converted.
Standard library only, like the rest.
"""

import argparse
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
ENTRY = "app/brain.js"

IMPORT_NAMED = re.compile(r"""^import\s*\{([^}]*)\}\s*from\s*(['"])([^'"]+)\2\s*;?\s*$""")
IMPORT_DEFAULT = re.compile(r"""^import\s+([A-Za-z_$][\w$]*)\s+from\s*(['"])([^'"]+)\2\s*;?\s*$""")
IMPORT_STAR = re.compile(r"""^import\s*\*\s*as\s+([A-Za-z_$][\w$]*)\s+from\s*(['"])([^'"]+)\2\s*;?\s*$""")
IMPORT_BARE = re.compile(r"""^import\s*(['"])([^'"]+)\1\s*;?\s*$""")
EXPORT_DECL = re.compile(r"""^export\s+((?:async\s+)?function\s*\*?\s*|class\s+|const\s+|let\s+|var\s+)([A-Za-z_$][\w$]*)""")
EXPORT_LIST_FROM = re.compile(r"""^export\s*\{([^}]*)\}\s*from\s*(['"])([^'"]+)\2\s*;?\s*$""")
EXPORT_LIST = re.compile(r"""^export\s*\{([^}]*)\}\s*;?\s*$""")
EXPORT_DEFAULT = re.compile(r"""^export\s+default\s+""")
DYNAMIC = re.compile(r"""\bimport\((['"`])(\.{1,2}/[^'"`]*)\1\)""")
LEFTOVER = re.compile(r"""^\s*(import|export)\b(?!\s*\()|\bimport\.meta\b""")


def resolve(from_id, spec):
    if not spec.startswith("."):
        sys.exit(f"{from_id}: only relative imports can be bundled, not {spec!r}")
    return os.path.normpath(os.path.join(os.path.dirname(from_id), spec)).replace(os.sep, "/")


def names(listing):
    """'a, b as c' -> [('a', 'a'), ('b', 'c')] (local or imported name, then the name it goes by)."""
    out = []
    for part in listing.split(","):
        part = part.strip()
        if not part:
            continue
        bits = part.split()
        if len(bits) == 1:
            out.append((bits[0], bits[0]))
        elif len(bits) == 3 and bits[1] == "as":
            out.append((bits[0], bits[2]))
        else:
            sys.exit(f"can't read the names {listing!r}")
    return out


def convert(mod_id, code):
    """One module -> (the body of its function, the modules it imports by name, the folders it import()s from)."""
    exports, deps, dynamic, lines = [], [], set(), []
    for n, line in enumerate(code.split("\n"), 1):
        where = f"{mod_id}:{n}"
        if m := IMPORT_NAMED.match(line):
            dep = resolve(mod_id, m.group(3))
            deps.append(dep)
            pairs = ", ".join(a if a == b else f"{a}: {b}" for a, b in names(m.group(1)))
            line = f"const {{ {pairs} }} = __require({dep!r});"
        elif m := IMPORT_DEFAULT.match(line):
            dep = resolve(mod_id, m.group(3))
            deps.append(dep)
            line = f"const {m.group(1)} = __require({dep!r}).default;"
        elif m := IMPORT_STAR.match(line):
            dep = resolve(mod_id, m.group(3))
            deps.append(dep)
            line = f"const {m.group(1)} = __require({dep!r});"
        elif m := IMPORT_BARE.match(line):
            dep = resolve(mod_id, m.group(2))
            deps.append(dep)
            line = f"__require({dep!r});"
        elif m := EXPORT_LIST_FROM.match(line):
            dep = resolve(mod_id, m.group(3))
            deps.append(dep)
            alias = f"__from{len(deps)}"
            exports += [(outer, f"{alias}.{inner}") for inner, outer in names(m.group(1))]
            line = f"const {alias} = __require({dep!r});"
        elif m := EXPORT_LIST.match(line):
            exports += [(outer, local) for local, outer in names(m.group(1))]
            line = ""
        elif m := EXPORT_DECL.match(line):
            if m.group(1).strip() == "let":
                sys.exit(f"{where}: `export let` would be copied, not live: {line.strip()[:80]}")
            exports.append((m.group(2), m.group(2)))
            line = line[len("export "):]
        elif EXPORT_DEFAULT.match(line):
            line = EXPORT_DEFAULT.sub("__exports.default = ", line, count=1)
        if DYNAMIC.search(line):
            for _, spec in DYNAMIC.findall(line):
                folder = resolve(mod_id, spec.split("${")[0] + ("x" if "${" in spec else ""))
                dynamic.add(os.path.dirname(folder) if "${" in spec else folder)
            line = DYNAMIC.sub(lambda m: f"__import({m.group(1)}{m.group(2)}{m.group(1)}, {mod_id!r})", line)
        if LEFTOVER.search(line):
            sys.exit(f"{where}: can't bundle this statement: {line.strip()[:80]}")
        lines.append(line)
    getters = ", ".join(f"{name}: () => {expr}" for name, expr in exports)
    head = f"'use strict';\n__export(__exports, {{ {getters} }});\n" if exports else "'use strict';\n"
    return head + "\n".join(lines), deps, dynamic


RUNTIME = r"""(function () {
  'use strict';
  const defs = {}, done = {};
  const join = (from, spec) => {
    const out = from.split('/').slice(0, -1);
    for (const part of spec.split('/')) { if (part === '..') out.pop(); else if (part !== '.') out.push(part); }
    return out.join('/');
  };
  const __export = (target, getters) => {
    for (const [name, get] of Object.entries(getters)) Object.defineProperty(target, name, { get, enumerable: true });
  };
  function __require(id) {
    if (done[id]) return done[id];
    if (!defs[id]) throw new Error('DalgaBrain: ' + id + ' is not in the bundle');
    const exports = done[id] = {};
    defs[id](exports, __require, __import, __export);
    return exports;
  }
  function __import(spec, from) {
    const id = join(from, spec);
    try { return Promise.resolve(__require(id)); } catch (err) { return Promise.reject(err); }
  }
"""


def git_label():
    try:
        rev = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True,
                             check=True).stdout.strip()
        dirty = subprocess.run(["git", "status", "--porcelain", "--", "public"], cwd=ROOT, capture_output=True,
                               text=True, check=True).stdout.strip()
        return rev + ("+changes" if dirty else "")
    except (OSError, subprocess.CalledProcessError):
        return "unknown"


def bundle(places=True):
    order, bodies, queue, seen = [], {}, [ENTRY], set()
    while queue:
        mod_id = queue.pop(0)
        if mod_id in seen:
            continue
        seen.add(mod_id)
        path = os.path.join(PUBLIC, mod_id)
        if not os.path.isfile(path):
            sys.exit(f"{mod_id}: no such file in public/")
        with open(path, encoding="utf-8") as fh:
            body, deps, dynamic = convert(mod_id, fh.read())
        order.append(mod_id)
        bodies[mod_id] = body
        queue += deps
        for folder in sorted(dynamic):
            if not places and folder.endswith("/places"):
                continue
            for name in sorted(os.listdir(os.path.join(PUBLIC, folder))):
                if name.endswith(".js"):
                    queue.append(f"{folder}/{name}")
    out = [f"// DalgaBrain: public/app/brain.js and the modules it uses, joined into one plain script by\n"
           f"// tools/brain_bundle.py (source {git_label()}{'' if places else ', no city tables'}). Generated: edit the modules, not this.\n",
           RUNTIME]
    for mod_id in order:
        out.append(f"  defs[{mod_id!r}] = function (__exports, __require, __import, __export) {{\n{bodies[mod_id]}\n}};\n")
    out.append(f"  globalThis.DalgaBrain = __require({ENTRY!r});\n}})();\n")
    return "".join(out), order


def main():
    parser = argparse.ArgumentParser(description="Bundle the app's brain into one script for JavaScriptCore.")
    parser.add_argument("out", help="the file to write, e.g. Scene/brain.bundle.js in the app")
    parser.add_argument("--no-places", action="store_true", help="leave the city tables out (hand them in with addPlaces)")
    args = parser.parse_args()
    code, order = bundle(places=not args.no_places)
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(code)
    print(f"Brain: {len(order)} modules, {len(code.encode()) // 1024} KB -> {args.out}")


if __name__ == "__main__":
    main()
