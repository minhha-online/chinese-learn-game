"""Makes the recorded Chinese voice, one file per word, example or line that has none yet.

What to record: data/voice_list.json (words and examples, by hanzi) and every line in
data/stages/*_lines.json. Files go to assets/audio/voice/: <word id>.mp3, <word id>_ex.mp3,
<line key>.mp3, and the same name with _slow for the slow version (same pitch, so same tones).

    python tools/voice/make_voice.py            make what is missing
    python tools/voice/make_voice.py --list     only say what is missing
    python tools/voice/make_voice.py --redo KEY [KEY ...]   make these again

The voice is Kokoro 82M v1.1-zh (Apache-2.0), an open model that runs on this computer: no key, no
daily limit, and the same speaker every time. A single word alone comes out with a sagging tone, so
a short text is said four times in a list of other words, and the take with the clearest tone is cut out.

Setup, once: Python 3.12, ffmpeg, `pip install -r tools/voice/requirements.txt`, then put
kokoro-v1.1-zh.onnx and voices-v1.1-zh.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1
in one folder and name it in KOKORO_DIR. Afterwards: tools/voice/check_voice.py, then a person's ear.
"""
import json, os, pathlib, re, subprocess, sys, tempfile, time, unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "assets/audio/voice"
VOICE, SPEED, RATE = "zf_008", 0.85, 24000
SLOW = 0.7
SHORT = 3  # characters: up to this many, the text is said in a list of other words and cut out
AMONG = ["包子", None, "大", None, "茶", None, "一", None, "四"]  # None: the word itself, four takes
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"
CLEAN = f"{TRIM},areverse,{TRIM},areverse,loudnorm=I=-18:TP=-2:LRA=7,apad=pad_dur=0.12"


def words_by_hanzi():
    """The first entry of every word, lowest level first."""
    words = {}
    for f in sorted((ROOT / "assets/data/chinese").glob("words_hsk*.json")):
        for w in json.loads(f.read_text("utf-8")):
            words.setdefault(w["hanzi"], w)
    return words


def words_by_id():
    """Every entry of every word list, keyed by ID."""
    out = {}
    for f in sorted((ROOT / "assets/data/chinese").glob("words_hsk*.json")):
        for w in json.loads(f.read_text("utf-8")):
            out[w["id"]] = w
    return out


def wanted():
    """Every clip the game may ask for: key -> Chinese text."""
    words, by_id = words_by_hanzi(), words_by_id()
    todo, pick = {}, json.loads((ROOT / "data/voice_list.json").read_text("utf-8"))
    for h in pick["words"]:
        todo[words[h]["id"]] = h + "。"
    for h in pick["examples"]:
        todo[words[h]["id"] + "_ex"] = words[h]["example"]["hanzi"]
    for wid in pick.get("ids", []):
        todo[wid] = by_id[wid]["hanzi"] + "。"
    for wid in pick.get("example_ids", []):
        todo[wid + "_ex"] = by_id[wid]["example"]["hanzi"]
    for f in sorted((ROOT / "data/stages").glob("*_lines.json")):
        for key, line in json.loads(f.read_text("utf-8")).items():
            todo[key] = line["zh"]
    return todo


def tones(pinyin):
    """The tone numbers written in a pinyin text, 5 for none, one a syllable's mark."""
    marks = {"\u0304": "1", "\u0301": "2", "\u030c": "3", "\u0300": "4"}
    return "".join(marks[c] for c in unicodedata.normalize("NFD", pinyin) if c in marks)


class Speaker:
    """The model, loaded once."""

    def __init__(self):
        from kokoro_onnx import Kokoro
        from misaki import zh
        home = pathlib.Path(os.environ.get("KOKORO_DIR", "."))
        self.g2p = zh.ZHG2P(version="1.1")
        self.voice = Kokoro(str(home / "kokoro-v1.1-zh.onnx"), str(home / "voices-v1.1-zh.bin"))

    def sounds(self, text, key=""):
        # 哪个 and 哪些 are read něige and něixiē by the model's dictionary; the word list writes nǎge and nǎxiē, as 哪儿 is nǎr. 早上 is written with a light
        # second syllable, like 晚上; the tool gives only 晚上 one. The 一 of a number that is read out, as in 零一分 and 五月一号, keeps its first tone.
        # 只 alone is the measure word zhī here, not zhǐ, only. The second 喝 of 喝喝 is light, as in every verb said twice.
        if text.rstrip("。") == "只":
            return "ㄓ十1"
        # 得 as hsk3_0087 is děi (must), never de; 照片 uses 4th-tone piàn in Mainland Mandarin.
        if key == "hsk3_0087":
            return "ㄉㄟ3"
        # 教 alone and after 她 is the verb jiāo here, not the jiào of 教室; 一班 is the name of a class, so its 一 keeps the first tone; 画画 is a verb with
        # its object, both falling; 介绍 keeps the tone the word list writes.
        if text.rstrip("。") == "教":
            return "ㄐ要1"
        out = self.g2p(text)[0]
        if any(w in text for w in ("我们得", "我得")):
            out = out.replace("我3/ㄉㄜ5/", "我3/ㄉㄟ3/").replace("ㄇㄣ5/ㄉㄜ5/", "ㄇㄣ5/ㄉㄟ3/")
        if "照片" in text:
            out = out.replace("ㄓㄠ4ㄆ言1", "ㄓㄠ4ㄆ言4")
        if "一班" in text:
            out = out.replace("ㄧ4ㄅㄢ1", "ㄧ1ㄅㄢ1")
        if any(w in text for w in ("她教", "画画", "介绍")):
            out = out.replace("ㄊㄚ1/ㄐ要4", "ㄊㄚ1/ㄐ要1").replace("ㄏ穵4ㄏ穵5", "ㄏ穵4ㄏ穵4").replace("ㄐㄝ4ㄕㄠ5", "ㄐㄝ4ㄕㄠ4")
        return out.replace("ㄋㄟ3ㄍㄜ4", "ㄋㄚ3ㄍㄜ5").replace("ㄋㄟ3ㄒㄝ1", "ㄋㄚ3ㄒㄝ1").replace("ㄗㄠ3ㄕㄤ4", "ㄗㄠ3ㄕㄤ5").replace("ㄌ应2/ㄧ4ㄈㄣ1", "ㄌ应2/ㄧ1ㄈㄣ1").replace("月4/ㄧ2ㄏㄠ4", "月4/ㄧ1ㄏㄠ4").replace("ㄏㄜ1/ㄏㄜ1", "ㄏㄜ1ㄏㄜ5")

    def say(self, text, tone=None, key=""):
        """The samples of one text. tone: the written tone of a one-syllable word, to pick the clearest take."""
        import numpy as np
        from pitch import RATE as LOW, fits, pitch
        body = text.rstrip("。！？!?.")
        if len(body) > SHORT:
            return self.voice.create(self.sounds(text, key), voice=VOICE, speed=SPEED, is_phonemes=True)[0]
        one = self.sounds(body, key).rstrip(".")
        line = ", ".join(one if n is None else self.sounds(n).rstrip(".") for n in AMONG) + "."
        x, _, times = self.voice.create_timed(line, voice=VOICE, speed=SPEED * .9, is_phonemes=True)
        commas = [t for t in times if t.phoneme in ",."]
        takes = []
        for i, n in enumerate(AMONG):
            if n is None:
                a, b = commas[i - 1].end + .05, commas[i].start + .01
                y = x[int(a * RATE):int(b * RATE)].copy()
                y[-480:] *= np.linspace(1, 0, 480)  # 20 ms, so nothing of the next word is heard
                takes.append(y)
        if not tone:
            return takes[0]
        step = np.arange
        return max(takes, key=lambda y: fits(pitch(np.interp(step(0, len(y), RATE / LOW), step(len(y)), y).astype(np.float32)))[tone])


def make(speaker, key, text, tone=None):
    import soundfile
    with tempfile.TemporaryDirectory() as tmp:
        raw = f"{tmp}/raw.wav"
        soundfile.write(raw, speaker.say(text, tone, key), RATE)
        for name, extra in ((key, ""), (key + "_slow", f",atempo={SLOW}")):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-map_metadata", "-1", "-af", CLEAN + extra,
                            "-ac", "1", "-ar", str(RATE), "-b:a", "40k", str(OUT / f"{name}.mp3")], check=True)


def main(args):
    todo = wanted()
    if args[:1] == ["--redo"]:
        jobs = {k: todo[k] for k in args[1:]}
    else:
        jobs = {k: t for k, t in todo.items() if not (OUT / f"{k}.mp3").exists() or not (OUT / f"{k}_slow.mp3").exists()}
    if args[:1] == ["--list"]:
        print("\n".join(f"{k}\t{t}" for k, t in jobs.items()) or "nothing missing")
        return 0
    OUT.mkdir(parents=True, exist_ok=True)
    start, failed = time.time(), 0
    speaker = Speaker() if jobs else None
    written = words_by_id()
    for key, text in jobs.items():
        try:
            pinyin = written[key]["pinyin"] if key in written else ""
            make(speaker, key, text, int(tones(pinyin) or 0) if key in written and len(written[key]["hanzi"]) == 1 else None)
        except Exception as e:  # one failed clip must not lose the others
            failed += 1
            print(f"FAILED\t{key}\t{text}\t{e}")
        if key in written:  # a character with two readings must be said as the list writes it
            said = re.sub(r"[^1-4]", "", speaker.sounds(text, key))
            if said != tones(written[key]["pinyin"]):
                print(f"READING\t{key}\t{text}\twritten {written[key]['pinyin']}\tsaid with tones {said}")
    print(f"made {len(jobs) - failed} of {len(jobs)} clips in {time.time() - start:.0f} s")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
