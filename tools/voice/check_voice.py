"""Measures the recorded voice. It reports numbers; a person's ear still decides.

    python tools/voice/check_voice.py

One row a clip: seconds, middle pitch (Hz), pitch at the start, middle and end in semitones from
the speaker's own middle, the tone the shape looks like (one-syllable words only), the tone written
in the word list. Then the spread of the middle pitch: a steady voice stays within a few semitones.
Needs ffmpeg, numpy.
"""
import json, pathlib, sys, unicodedata
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from make_voice import OUT, ROOT, wanted  # noqa: E402
from pitch import CENTRE, RATE, fits, load, pitch, shape  # noqa: E402

def tone_of(pinyin):
    marks = {"\u0304": 1, "\u0301": 2, "\u030c": 3, "\u0300": 4}
    return next((marks[c] for c in unicodedata.normalize("NFD", pinyin) if c in marks), 0)


def main():
    todo = wanted()
    words = {w["id"]: w for f in (ROOT / "assets/data/chinese").glob("words_hsk*.json") for w in json.loads(f.read_text("utf-8"))}
    sound = {k: load(OUT / f"{k}.mp3") for k in todo if (OUT / f"{k}.mp3").exists()}
    rows = {k: (len(x) / RATE, pitch(x)) for k, x in sound.items()}
    mids = {k: float(np.median(p)) for k, (_, p) in rows.items() if len(p) > 4}
    odd = 0
    print("key\ttext\tseconds\tHz\tstart\tmiddle\tend\tlooks like\twritten")
    for k, (secs, p) in rows.items():
        if len(p) < 5:
            print(f"{k}\t{todo[k]}\t{secs:.2f}\tNOT MEASURED")
            odd += 1
            continue
        a, m, b, _ = shape(p)
        look = written = ""
        if k in words and len(words[k]["hanzi"]) == 1:
            written = tone_of(words[k]["pinyin"])
            score = fits(p)
            look = max(score, key=score.get)
            if look != written:
                odd += 1
        print(f"{k}\t{todo[k]}\t{secs:.2f}\t{mids[k]:.0f}\t{a:+.1f}\t{m:+.1f}\t{b:+.1f}\t{look}\t{written}{'  <- listen' if look != written else ''}")
    sent = [v for k, v in mids.items() if k not in words]
    spread = 12 * np.log2(np.array(sent) / np.median(sent))
    print(f"\nclips {len(rows)} of {len(todo)}, speaker's middle {CENTRE:.0f} Hz; sentences sit {spread.min():+.1f} to {spread.max():+.1f} semitones around their middle; {odd} to listen to")


if __name__ == "__main__":
    main()
