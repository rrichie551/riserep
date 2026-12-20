#!/usr/bin/env python3
"""Check and fill character counts in the RiseRep store listing files.

Each limited field in a listing file looks like this:

    <!-- field: subtitle | max: 30 -->
    ```text
    No Snooze Wake Up Missions
    ```
    Characters: 26 / 30

The script finds every marker, measures the text inside the code block that
follows it, rewrites the "Characters:" line with the real count, and exits
with an error if any field is over its limit.

Extra checks for the App Store keywords field (marker "keywords"):
  - no spaces
  - no word that already appears in the name or subtitle
  - no duplicate keywords
  - the limit is counted in bytes (UTF-8), as Apple does

Usage: python3 check_counts.py FILE [FILE ...]
"""
import re
import sys

MARKER = re.compile(r"<!-- field: (?P<name>[\w-]+) \| max: (?P<max>\d+) -->\n```text\n(?P<body>.*?)\n```\n(?P<countline>Characters: [^\n]*)", re.S)


def words(text):
    return {w.lower() for w in re.split(r"[^A-Za-z0-9]+", text) if w}


def check_file(path):
    src = open(path, encoding="utf-8").read()
    fields = {}
    problems = []

    def repl(m):
        name, limit, body = m.group("name"), int(m.group("max")), m.group("body")
        fields[name] = body
        n_chars = len(body)
        n_bytes = len(body.encode("utf-8"))
        measured = n_bytes if name == "keywords" else n_chars
        unit = "bytes" if name == "keywords" else "characters"
        status = "OK" if measured <= limit else "OVER LIMIT"
        if measured > limit:
            problems.append(f"{path}: {name} is {measured} {unit}, limit {limit}")
        print(f"{path.split('/')[-1]:28} {name:28} {measured:5} / {limit:<5} {status}")
        return m.group(0).replace(m.group("countline"), f"Characters: {measured} / {limit} ({unit}, checked by scripts/check_counts.py) {status}")

    new = MARKER.sub(repl, src)

    if "keywords" in fields:
        kw = fields["keywords"]
        if " " in kw:
            problems.append(f"{path}: keywords field contains a space")
        parts = [p.lower() for p in kw.split(",")]
        if len(parts) != len(set(parts)):
            problems.append(f"{path}: duplicate keyword")
        taken = words(fields.get("app-name", "")) | words(fields.get("subtitle", ""))
        clash = sorted(set(parts) & taken)
        if clash:
            problems.append(f"{path}: keywords repeat words from name/subtitle: {clash}")
        print(f"{'':28} keyword check: {len(parts)} keywords, no spaces={' ' not in kw}, clashes with name/subtitle={clash or 'none'}")

    for dash in ("\u2014", "\u2013"):
        if dash in src:
            problems.append(f"{path}: contains an em or en dash")

    with open(path, "w", encoding="utf-8") as fh:
        fh.write(new)
    return problems


def main():
    all_problems = []
    for p in sys.argv[1:]:
        all_problems += check_file(p)
    if all_problems:
        print("\nPROBLEMS:")
        for p in all_problems:
            print(" -", p)
        sys.exit(1)
    print("\nAll fields within limits.")


if __name__ == "__main__":
    main()
