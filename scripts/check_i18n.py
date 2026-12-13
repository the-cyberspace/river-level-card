#!/usr/bin/env python3
"""Check the translations in src/river-level-card.js.

Every language must have exactly the same keys as English, the same {placeholders} per key and no empty texts.
Every key the card asks for with t("...") or tr(lang, "...") must exist in English, and every language must be
offered in the language dropdown of the editor.

Usage: python3 scripts/check_i18n.py
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
code = (ROOT / "src" / "river-level-card.js").read_text(encoding="utf-8")


def load():
    start = code.index("  const I18N = {")
    end = code.index("\n  };", start)
    langs, cur = {}, None
    for line in code[start:end].splitlines()[1:]:
        if m := re.match(r"^    ([a-z]{2}): \{$", line):
            cur = langs.setdefault(m.group(1), {})
        elif m := re.match(r'^      ([a-z_]+): "((?:[^"\\]|\\.)*)",$', line):
            if m.group(1) in cur:
                sys.exit(f"duplicate key {m.group(1)}")
            cur[m.group(1)] = m.group(2)
        elif line.strip() and not line.strip().startswith("//") and line.strip() != "},":
            sys.exit(f"cannot parse translation line: {line.strip()}")
    return langs


def main():
    langs = load()
    fail = []
    en = langs.get("en") or {}
    if not en:
        fail.append("no English translations found")
    for lang, texts in langs.items():
        for k in sorted(set(en) - set(texts)):
            fail.append(f"{lang}: missing key {k}")
        for k in sorted(set(texts) - set(en)):
            fail.append(f"{lang}: extra key {k}")
        for k in sorted(set(en) & set(texts)):
            if not texts[k].strip():
                fail.append(f"{lang}: empty text for {k}")
            if sorted(re.findall(r"\{\w+\}", texts[k])) != sorted(re.findall(r"\{\w+\}", en[k])):
                fail.append(f"{lang}: placeholders of {k} differ from English")
    used = set(re.findall(r'\bt\("([a-z_]+)"', code)) | set(re.findall(r'\btr\(\w+, "([a-z_]+)"', code))
    for k in sorted(used - set(en)):
        fail.append(f"key used in the card but not translated: {k}")
    m = re.search(r'name: "language", selector: \{ select: \{ mode: "dropdown", options: \[(.*?)\] \}', code)
    offered = set(re.findall(r'value: "([a-z]{2})"', m.group(1))) if m else set()
    for lang in sorted(set(langs) - offered):
        fail.append(f"language {lang} is missing from the language dropdown in the editor")
    if fail:
        sys.exit("translation check failed:\n  " + "\n  ".join(fail))
    print(f"translations complete: {', '.join(langs)} ({len(en)} keys each)")


if __name__ == "__main__":
    main()
