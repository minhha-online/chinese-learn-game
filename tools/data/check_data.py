"""Check the Chinese data. Usage: python tools/data/check_data.py [file.json ...]

With no arguments, checks every .json file in assets/data/chinese/. The file's name says what it holds:
grammar_*.json grammar points, topics_*.json communicative topics, anything else a word list.
Checks form only: it cannot tell whether a translation or a tone is right.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

from jsonschema import Draft202012Validator

HERE = Path(__file__).resolve().parent
DATA = HERE.parents[1] / "assets" / "data" / "chinese"
SCHEMAS = {
    kind: Draft202012Validator(json.loads((HERE / f"{kind}.schema.json").read_text(encoding="utf-8")))
    for kind in ("words", "grammar", "topics")
}

# The four real tone marks. A breve (ă) is a common typo for the third tone (ǎ), so it is not here.
TONES = dict.fromkeys(map(ord, "\u0304\u0301\u030c\u0300"))
FINALS = (
    "a ai an ang ao e ei en eng er i ia ian iang iao ie in ing iong iu "
    "o ong ou u ua uai uan uang ue ui un uo ü üan üe ün"
).split()
INITIALS = "b p m f d t n l g k h j q x zh ch sh r z c s y w".split()
# Looser than real Mandarin (it allows "bü"), which is enough to catch typos. "r" is erhua: wánr.
SYLLABLES = {i + f for i in INITIALS for f in FINALS} | {"r"} | set("a ai an ang ao e ei en eng er o ou".split())
# Interjections with no vowel (嗯 ǹg). Whole words only: as syllables, "nín" would also split into ni + n.
INTERJECTIONS = {"m", "n", "ng", "hm", "hng"}
HANZI = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff]")


def syllable_counts(word):
    """Every number of syllables the word can be split into; empty if it is not pinyin."""
    reach = [set() for _ in range(len(word) + 1)]
    reach[0] = {0}
    for end in range(1, len(word) + 1):
        for start in range(max(0, end - 6), end):
            if word[start:end] in SYLLABLES:
                reach[end] |= {n + 1 for n in reach[start]}
    return reach[-1]


def pinyin_errors(hanzi, pinyin):
    if not HANZI.search(hanzi):
        return [f"no Chinese characters in {hanzi!r}"]
    plain = unicodedata.normalize("NFC", unicodedata.normalize("NFD", pinyin.lower()).translate(TONES))
    totals = {0}
    for word in re.findall(r"\w+", plain):
        counts = {1} if word in INTERJECTIONS else syllable_counts(word)
        if not counts:
            return [f"{word!r} in {pinyin!r} is not pinyin with tone marks"]
        totals = {a + b for a in totals for b in counts}
    expected = len(HANZI.findall(hanzi))
    # Digits and Latin letters in the Chinese text (3个, T恤) make the count unknowable.
    if expected not in totals and not re.search(r"[0-9A-Za-z]", hanzi):
        return [f"{pinyin!r} does not have {expected} syllables to match {hanzi!r}"]
    return []


def kind_of(name):
    return next((kind for kind in ("grammar", "topics") if name.startswith(kind)), "words")


def entry_errors(kind, entry):
    """The faults of one entry, and what no other entry may share with it besides the id."""
    if kind == "words":
        found = pinyin_errors(entry["hanzi"], entry["pinyin"])
        found += pinyin_errors(entry["example"]["hanzi"], entry["example"]["pinyin"])
        if entry["hanzi"] not in entry["example"]["hanzi"]:
            found.append(f"example does not contain {entry['hanzi']}")
        return found, (entry["hanzi"], entry["pinyin"])
    if kind == "grammar":
        # A point can be a pattern (小～) or a name (完成态), so its examples need not contain it.
        found = [e for x in entry["examples"] for e in pinyin_errors(x["hanzi"], x["pinyin"])]
        return found, (entry["point"], entry["category"]["vi"], entry["meaning"]["vi"])
    return [], (entry["hsk_level"], *(entry[k]["vi"] for k in ("level1", "level2", "level3")))


def check(paths):
    errors, ids, contents = [], {}, {}
    for path in paths:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except ValueError as e:
            errors.append(f"{path.name}: not valid UTF-8 JSON: {e}")
            continue
        kind = kind_of(path.name)
        bad = [f"{path.name}: {e.json_path}: {e.message}" for e in SCHEMAS[kind].iter_errors(data)]
        if bad:
            errors += bad
            continue
        for entry in data:
            where = f"{path.name}: {entry['id']}"
            found, content = entry_errors(kind, entry)
            if not entry["id"].startswith(f"hsk{entry['hsk_level']}_"):
                found.append(f"id does not match hsk_level {entry['hsk_level']}")
            for seen, key in ((ids, entry["id"]), (contents, (kind, *content))):
                if key in seen:
                    found.append(f"duplicate {key}, first in {seen[key]}")
                seen.setdefault(key, where)
            errors += [f"{where}: {e}" for e in found]
    return errors


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # Windows consoles default to a code page without hanzi
    files = [Path(a) for a in sys.argv[1:]] or sorted(DATA.rglob("*.json"))
    problems = check(files)
    print("\n".join(problems) or f"OK: {len(files)} file(s) checked")
    sys.exit(bool(problems))
