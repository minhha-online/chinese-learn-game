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
AFTER = {"过": "坐"}  # a light word that still falls when it is said alone: it is cut out behind this verb, where it is short and low
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"
CLEAN = f"{TRIM},areverse,{TRIM},areverse,loudnorm=I=-18:TP=-2:LRA=7,apad=pad_dur=0.12"


def words_by_hanzi():
    """Every word, lowest level first. A later one of the same characters has its id behind them, as in the game (过:hsk2_0047)."""
    words = {}
    for f in sorted((ROOT / "assets/data/chinese").glob("words_hsk*.json")):
        for w in json.loads(f.read_text("utf-8")):
            words.setdefault(w["hanzi"] if w["hanzi"] not in words else f'{w["hanzi"]}:{w["id"]}', w)
    return words


def wanted():
    """Every clip the game may ask for: key -> Chinese text."""
    words = words_by_hanzi()
    todo, pick = {}, json.loads((ROOT / "data/voice_list.json").read_text("utf-8"))
    for h in pick["words"]:
        todo[words[h]["id"]] = words[h]["hanzi"] + "。"
    for h in pick["examples"]:
        todo[words[h]["id"] + "_ex"] = words[h]["example"]["hanzi"]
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

    def read(self, text):
        """The tool's own reading. 得 behind 我 or 我们 is děi, must, 照片 ends in piàn, and 过马路 begins with guò. 草地 ends on a full fourth tone."""
        out = self.g2p(text)[0]
        if "还书" in text:
            out = out.replace("ㄏㄞ2/ㄕㄨ1", "ㄏ万2ㄕㄨ1")
        if "我得" in text or "我们得" in text:
            out = out.replace("我3/ㄉㄜ5/", "我3/ㄉㄟ3/").replace("ㄇㄣ5/ㄉㄜ5/", "ㄇㄣ5/ㄉㄟ3/")
        if "心里" in text:
            out = out.replace("ㄒ阴1ㄌㄧ5", "ㄒ阴1ㄌㄧ3")
        # 得 alone is dé, to win, of HSK 3, and so it is before 了第一 and 第一.
        if text.rstrip("。") == "得":
            return "ㄉㄜ2"
        if "得了第一" in text or "得第一" in text:
            out = out.replace("ㄉㄜ5/ㄌㄜ5/ㄉㄧ4", "ㄉㄜ2/ㄌㄜ5/ㄉㄧ4").replace("ㄉㄜ5/ㄉㄧ4", "ㄉㄜ2/ㄉㄧ4")
        # 得 before 想个 is děi, must; 休假 keeps its falling end after 不, and 打算 the full suàn.
        if any(w in text for w in ("得想个", "不休假", "打算")):
            out = out.replace("ㄉㄜ5/ㄒ阳3ㄍㄜ4", "ㄉㄟ3/ㄒ阳3ㄍㄜ5").replace("ㄒ又1ㄐ压3", "ㄒ又1ㄐ压4").replace("ㄉㄚ3ㄙ万5", "ㄉㄚ3ㄙ万4")
        if any(w in text for w in ("照片", "以上", "聪明", "十一")):
            out = out.replace("ㄧ3ㄕㄤ5", "ㄧ3ㄕㄤ4").replace("ㄘ中1ㄇ应5", "ㄘ中1ㄇ应2").replace("ㄕ十2ㄧ2", "ㄕ十2ㄧ1")
        if any(w in text for w in ("啊，", "这只鞋", "两只大", "太干了", "纸底下")):  # 只 counts, zhī; 干 is dry, gān (Stage 54)
            out = out.replace("ㄚ5,", "ㄚ1,").replace("ㄓㄜ4/ㄓ十3", "ㄓㄜ4/ㄓ十1").replace("ㄌ阳2ㄓ十3", "ㄌ阳3ㄓ十1").replace("ㄍㄢ4/ㄌㄜ5", "ㄍㄢ1/ㄌㄜ5").replace("ㄉㄧ3ㄒ压4", "ㄉㄧ3ㄒ压5")
        # 要是, if, has a light second syllable, as the word list writes it; and 过 in 过了三天 is the verb, guò (Stage 97).
        if "要是" in text or "过了三天" in text:
            return re.sub("^ㄍ我5", "ㄍ我4", self.read(text)).replace("要4ㄕ十4", "要4ㄕ十5")
        # 整个 and 网上 keep the full second syllable that the word list writes; 过 in 过得愉快 is the verb, guò; and in 信上船 the letter goes on board, shàng (Stage 102).
        if any(w in text for w in ("整个", "过得愉快", "信上船", "网上非常流行")):
            return self.read(text).replace("ㄓㄥ3ㄍㄜ5", "ㄓㄥ3ㄍㄜ4").replace("ㄍ我5/ㄉㄜ5", "ㄍ我4/ㄉㄜ5").replace("ㄒ阴4/ㄕㄤ5ㄔ万2", "ㄒ阴4/ㄕㄤ4ㄔ万2").replace("王3ㄕㄤ5", "王3ㄕㄤ4")
        # A second syllable that the word list writes in full, and the tool makes light.
        for word, short, full in (("当地", "ㄉㄤ1ㄉㄧ5", "ㄉㄤ1ㄉㄧ4"), ("新鲜", "ㄒ阴1ㄒ言5", "ㄒ阴1ㄒ言1"), ("味道", "为4ㄉㄠ5", "为4ㄉㄠ4"), ("实在", "ㄕ十2ㄗㄞ5", "ㄕ十2ㄗㄞ4")):
            if word in text:
                out = out.replace(short, full)
        return out.replace("ㄓ中4ㄒㄝ3", "ㄔ中2ㄒㄝ3").replace("外4ㄉㄧ5", "外4ㄉㄧ4").replace("ㄑㄩ4ㄍ我4", "ㄑㄩ4ㄍ我5").replace("ㄓㄠ4ㄒ阳1", "ㄓㄠ4ㄒ阳4").replace("ㄓㄠ4ㄆ言1", "ㄓㄠ4ㄆ言4").replace("ㄍ我5/ㄇㄚ3ㄌㄨ4", "ㄍ我4/ㄇㄚ3ㄌㄨ4").replace("ㄘㄠ3ㄉㄧ5", "ㄘㄠ3ㄉㄧ4").replace("ㄓㄠ4ㄍㄨ5", "ㄓㄠ4ㄍㄨ4").replace("ㄍㄤ1ㄍㄤ5", "ㄍㄤ1ㄍㄤ1")

    def sounds(self, text, light=False, key=""):
        """How a text is said. light: a word that the list writes with no tone, such as 过 (guo), which alone would be said guò."""
        if light:
            return re.sub(r"\d(?=\.?$)", "5", self.sounds(text))
        if key == "hsk3_0087":  # 得 as děi, must
            return "ㄉㄟ3"
        alone = {"hsk4_0366": "ㄐㄧ1ㄅㄣ3ㄕㄤ4", "hsk4_0954": "ㄓ中4", "hsk4_0812": "ㄒㄝ3", "hsk4_0715": "ㄊㄢ2", "hsk4_0920": "ㄓㄠ2", "hsk4_0807": "ㄒ要2ㄏ我3ㄗㄭ5", "hsk4_0086": "ㄔ中2", "hsk4_0021": "ㄅㄟ1", "hsk4_0120": "ㄉㄞ1", "hsk4_0435": "ㄎ中4", "hsk4_0462": "ㄌ阳2", "hsk4_0767": "为2", "hsk4_0532": "ㄋ4"}  # 量 as liáng, to measure; 背 as bēi, to carry on the back; 待 as dāi, to stay; 为 as wéi, to serve as; 空 as kòng, free time; 嗯 falling, ǹg, “I see”
        if key in alone:
            return alone[key]
        if key == "hsk3_0471":  # 只 as zhǐ, only
            return "ㄓ十3"
        if key == "hsk4_0001":  # 啊 as a cry is ā; at the end of a sentence it is light
            return "ㄚ1"
        if key == "hsk3_0174":  # 还 as huán, to give back
            return "ㄏ万2"
        # 哪个 and 哪些 are read něige and něixiē by the model's dictionary; the word list writes nǎge and nǎxiē, as 哪儿 is nǎr. 早上 is written with a light
        # second syllable, like 晚上; the tool gives only 晚上 one. The 一 of a number that is read out, as in 零一分 and 五月一号, keeps its first tone.
        # 只 alone is the measure word zhī here, not zhǐ, only. The second 喝 of 喝喝 is light, as in every verb said twice, and so is the 是 of 还是.
        if text.rstrip("。") == "只":
            return "ㄓ十1"
        # 过 behind a verb, have done before, is light: 去过, 坐过. In 时间过得很快 it is the verb, guò.
        # 长 is read zhǎng, to grow, wherever the tool sees it alone. Where it can only be cháng, long, it is given 常, which sounds just the same.
        text = re.sub("^长(?=。?$)|(?<=[很太不])长|(?<=有点儿)长|(?<![校队家市班部院])长(?=的)", "常", text)
        # 教 alone and after 她 is the verb jiāo here, not the jiào of 教室; 一班 is the name of a class, so its 一 keeps the first tone; 画画 is a verb with
        # its object, both falling; 介绍 keeps the tone the word list writes.
        # 地 alone is the ground, dì, of HSK 3; the light de of HSK 2 is never said alone. 脏 is zāng, dirty, not the zàng of 心脏; 扫地 ends on a full dì.
        if text.rstrip("。") == "地":
            return "ㄉㄧ4"
        # 得 alone is dé, to win, of HSK 3, and so it is before 了第一 and 第一; the light de of HSK 2 is never said alone.
        if text.rstrip("。") == "得":
            return "ㄉㄜ2"
        if "得了第一" in text or "得第一" in text:
            return self.g2p(text)[0].replace("ㄉㄜ5/ㄌㄜ5/ㄉㄧ4", "ㄉㄜ2/ㄌㄜ5/ㄉㄧ4").replace("ㄉㄜ5/ㄉㄧ4", "ㄉㄜ2/ㄉㄧ4")
        if "脏" in text or "扫地" in text:
            return self.read(text).replace("ㄅㄨ2ㄗㄤ4", "ㄅㄨ4ㄗㄤ1").replace("ㄗㄤ4", "ㄗㄤ1").replace("ㄙㄠ3ㄉㄧ5", "ㄙㄠ3ㄉㄧ4")
        if text.rstrip("。") == "教":
            return "ㄐ要1"
        if "目的地" in text:  # 地 is a place here, dì, not the light de
            return self.read(text).replace("ㄇㄨ4ㄉㄧ4ㄉㄧ5", "ㄇㄨ4ㄉㄧ4ㄉㄧ4")
        if "没收到" in text or "得拿去" in text:  # not got, méi, and not 没收 mò shōu, to seize; and must, děi
            return self.read(text).replace("ㄇㄛ4ㄕㄡ1/ㄉㄠ4", "ㄇㄟ2/ㄕㄡ1ㄉㄠ4").replace("ㄉㄜ5/ㄋㄚ2", "ㄉㄟ3/ㄋㄚ2")
        if any(w in text for w in ("待在", "过安检", "还得等")):  # to stay, dāi; to go through, guò; and must, děi, before a third tone
            return self.read(text).replace("ㄉㄞ4/ㄗㄞ4", "ㄉㄞ1/ㄗㄞ4").replace("ㄉㄞ4ㄗㄞ4", "ㄉㄞ1ㄗㄞ4").replace("ㄍ我5/ㄢ1", "ㄍ我4/ㄢ1").replace("ㄉㄜ5/ㄉㄥ3", "ㄉㄟ2/ㄉㄥ3")
        if "过了桥" in text or "得加油" in text:  # to cross, guò, and must, děi
            return re.sub("^ㄍ我5", "ㄍ我4", self.read(text)).replace("ㄉㄜ5/ㄐ压1", "ㄉㄟ3/ㄐ压1").replace("ㄉㄜ2/ㄐ压1", "ㄉㄟ3/ㄐ压1")
        if "量了体温" in text or "两边的" in text:  # to measure, liáng, not the liàng of 数量; and both sides, with a full biān
            return self.read(text).replace("ㄌ阳4/ㄌㄜ5/ㄊㄧ3", "ㄌ阳2/ㄌㄜ5/ㄊㄧ3").replace("ㄌ阳3ㄅ言5", "ㄌ阳3ㄅ言1")
        # The word list writes the second syllable of a father, a mother, a mother and son and of brothers in full; the tool makes it light.
        # xiōngdi with a light end would be a younger brother only.
        if any(w in text for w in ("父亲", "母亲", "父子", "母子", "兄弟")):
            return self.read(text).replace("ㄈㄨ4ㄑ阴5", "ㄈㄨ4ㄑ阴1").replace("ㄇㄨ3ㄑ阴5", "ㄇㄨ3ㄑ阴1").replace("ㄈㄨ4ㄗㄭ5", "ㄈㄨ4ㄗㄭ3").replace("ㄇㄨ3ㄗㄭ5", "ㄇㄨ2ㄗㄭ3").replace("ㄒ用1ㄉㄧ5", "ㄒ用1ㄉㄧ4")
        if "我的计划" in text or "信上" in text:  # a plan, jìhuà, with both tones; and 上 behind a noun is light
            return self.read(text).replace("ㄐㄧ4ㄏ穵5", "ㄐㄧ4ㄏ穵4").replace("ㄒ阴4/ㄕㄤ4", "ㄒ阴4/ㄕㄤ5")
        if "干毛巾" in text:  # a dry towel, gān, not gàn, to work
            return self.read(text).replace("ㄍㄢ4/ㄇㄠ2", "ㄍㄢ1/ㄇㄠ2")
        if "早晨" in text:  # the word list writes zǎochen, with a light end
            return self.read(text).replace("ㄗㄠ3ㄔㄣ2", "ㄗㄠ3ㄔㄣ5")
        # 教学, teaching, is jiàoxué, and not the two verbs read apart; 教 before 汉语 is the verb, jiāo.
        if "教学" in text or "教汉语" in text:
            return self.read(text).replace("ㄐ要1ㄒ月2", "ㄐ要4ㄒ月2").replace("ㄐ要4/ㄏㄢ4ㄩ3", "ㄐ要1/ㄏㄢ4ㄩ3")
        if any(w in text for w in ("获得", "取得", "庆祝过", "报名表上", "一张上")):  # dé in full in 获得 and 取得; 过 behind a verb and 上 behind a noun are light
            return self.read(text).replace("ㄏ我4ㄉㄜ5", "ㄏ我4ㄉㄜ2").replace("ㄑㄩ3ㄉㄜ5", "ㄑㄩ3ㄉㄜ2").replace("ㄓㄨ4/ㄍ我4", "ㄓㄨ4/ㄍ我5").replace("ㄅ要3/ㄕㄤ4", "ㄅ要3/ㄕㄤ5").replace("ㄓㄤ1/ㄕㄤ4", "ㄓㄤ1/ㄕㄤ5")
        # 教学, teaching, is jiàoxué, and not the two verbs read apart; 教 before 汉语 is the verb, jiāo.
        if "赢得" in text:  # to earn, yíngdé: the tool makes the 得 light, as behind a verb
            return self.read(text).replace("应2ㄉㄜ5", "应2ㄉㄜ2")
        for word, short, full in (("活泼", "ㄏ我2ㄆㄛ5", "ㄏ我2ㄆㄛ1"), ("草地", "ㄘㄠ3ㄉㄧ5", "ㄘㄠ3ㄉㄧ4"), ("照顾", "ㄓㄠ4ㄍㄨ5", "ㄓㄠ4ㄍㄨ4"), ("刚刚", "ㄍㄤ1ㄍㄤ5", "ㄍㄤ1ㄍㄤ1"), ("当地", "ㄉㄤ1ㄉㄧ5", "ㄉㄤ1ㄉㄧ4"), ("新鲜", "ㄒ阴1ㄒ言5", "ㄒ阴1ㄒ言1"), ("味道", "为4ㄉㄠ5", "为4ㄉㄠ4"), ("幸福", "ㄒ应4ㄈㄨ5", "ㄒ应4ㄈㄨ2"), ("为代表", "/为4/ㄉㄞ4", "/为2/ㄉㄞ4"), ("为我们的班长", "/为4/我3", "/为2/我3"), ("计划顺利", "ㄐㄧ4ㄏ穵5", "ㄐㄧ4ㄏ穵4"), ("计划通过", "ㄐㄧ4ㄏ穵5", "ㄐㄧ4ㄏ穵4"), ("计划读完", "ㄐㄧ4ㄏ穵5", "ㄐㄧ4ㄏ穵4"), ("计划上有", "ㄐㄧ4ㄏ穵5", "ㄐㄧ4ㄏ穵4")):
            if word in text:
                return self.read(text).replace(short, full)
        # 肚子 is the belly, dùzi; the tool reads dǔzi, which is tripe. 熟悉 ends in the full xī that the word list writes.
        # 嗯 alone is read rising by the tool, ń, which asks "what?"; here it answers, ǹg.
        return out.replace("ㄓㄠ4ㄆ言1", "ㄓㄠ4ㄆ言4").replace("ㄉㄨ3ㄗㄭ5", "ㄉㄨ4ㄗㄭ5").replace("ㄕㄨ2ㄒㄧ5", "ㄕㄨ2ㄒㄧ1").replace("ㄋ2", "ㄋ4")
        if "种了" in text:  # planted, zhòng, not zhǒng, a kind
            return self.read(text).replace("ㄓ中3/ㄌㄜ5", "ㄓ中4/ㄌㄜ5").replace("ㄌㄧ2ㄓ中4", "ㄌㄧ3ㄓ中4")
        # 数 is the verb shǔ, to count, in these two; the tool reads the noun shù.
        if "我们数的是" in text or "只数一次" in text:
            return self.read(text).replace("我3ㄇㄣ5/ㄕㄨ4", "我3ㄇㄣ5/ㄕㄨ3").replace("ㄓ十3/ㄕㄨ4", "ㄓ十3/ㄕㄨ3").replace("ㄏㄞ2ㄕ十4", "ㄏㄞ2ㄕ十5")
        # 计划 and 目的 keep their full second syllable, and 任务 has a light one, as the word list writes them (Stage 91). One line can hold two of them.
        if any(w in text for w in ("计划", "目的", "任务")):
            return self.read(text).replace("ㄐㄧ4ㄏ穵5", "ㄐㄧ4ㄏ穵4").replace("ㄇㄨ4ㄉㄧ5", "ㄇㄨ4ㄉㄧ4").replace("ㄖㄣ4ㄨ4", "ㄖㄣ4ㄨ5")
        for word, short, full in (("各地", "ㄍㄜ4ㄉㄧ5", "ㄍㄜ4ㄉㄧ4"), ("各个", "ㄍㄜ4ㄍㄜ5", "ㄍㄜ4ㄍㄜ4"), ("这个计划", "ㄐㄧ4ㄏ穵5", "ㄐㄧ4ㄏ穵4"), ("十一点", "ㄕ十2ㄧ4", "ㄕ十2ㄧ1"), ("两边都", "ㄌ阳3ㄅ言5", "ㄌ阳3ㄅ言1"), ("活泼", "ㄏ我2ㄆㄛ5", "ㄏ我2ㄆㄛ1"), ("草地", "ㄘㄠ3ㄉㄧ5", "ㄘㄠ3ㄉㄧ4"), ("照顾", "ㄓㄠ4ㄍㄨ5", "ㄓㄠ4ㄍㄨ4"), ("刚刚", "ㄍㄤ1ㄍㄤ5", "ㄍㄤ1ㄍㄤ1"), ("当地", "ㄉㄤ1ㄉㄧ5", "ㄉㄤ1ㄉㄧ4"), ("新鲜", "ㄒ阴1ㄒ言5", "ㄒ阴1ㄒ言1"), ("味道", "为4ㄉㄠ5", "为4ㄉㄠ4")):
            return re.sub("(^|, )ㄍ我5", r"\1ㄍ我4", self.read(text)).replace("ㄉㄜ5/ㄐ压1", "ㄉㄟ3/ㄐ压1").replace("ㄉㄜ2/ㄐ压1", "ㄉㄟ3/ㄐ压1")
        if "一行" in text or "上个月" in text or "行有" in text or "行写" in text or "哪一行" in text:  # a line of print, háng, not xíng, to walk; and 个 behind 上 is light
            return self.read(text).replace("ㄒ应2", "ㄏㄤ2").replace("ㄕㄤ4ㄍㄜ4", "ㄕㄤ4ㄍㄜ5")
        if "错过" in text:  # to miss, cuòguò: 过 is part of the word, not the light one of 去过
            return self.read(text).replace("ㄘ我4ㄍ我5", "ㄘ我4ㄍ我4").replace("ㄘ我4/ㄍ我5", "ㄘ我4/ㄍ我4").replace("ㄗㄠ3ㄕㄤ4", "ㄗㄠ3ㄕㄤ5")
        if "一班" in text and "一班车" not in text:  # Class One, not one bus
            return self.read(text).replace("ㄧ4ㄅㄢ1", "ㄧ1ㄅㄢ1")
        if any(w in text for w in ("她教", "画画", "介绍")):
            return self.read(text).replace("ㄊㄚ1/ㄐ要4", "ㄊㄚ1/ㄐ要1").replace("ㄏ穵4ㄏ穵5", "ㄏ穵4ㄏ穵4").replace("ㄐㄝ4ㄕㄠ5", "ㄐㄝ4ㄕㄠ4")
        # 长 after 很, 不 and 又 is long, cháng, and 只 after 这, 那 and 两 counts an animal, zhī; the dictionary reads both as the other word.
        if any(w in text for w in ("很长", "不长", "又长", "这只", "那只", "两只")):
            return self.read(text).replace("ㄏㄣ2ㄓㄤ3", "ㄏㄣ3ㄔㄤ2").replace("ㄅㄨ4ㄓㄤ3ㄝ3", "ㄅㄨ4ㄔㄤ2ㄝ3").replace("又4/ㄓㄤ3", "又4/ㄔㄤ2").replace("ㄓㄜ4/ㄓ十3", "ㄓㄜ4/ㄓ十1").replace("ㄌ阳2ㄓ十3", "ㄌ阳3ㄓ十1").replace("ㄋㄚ4/ㄓ十3", "ㄋㄚ4/ㄓ十1")
        return self.read(text).replace("ㄋㄟ3ㄍㄜ4", "ㄋㄚ3ㄍㄜ5").replace("ㄋㄟ3ㄒㄝ1", "ㄋㄚ3ㄒㄝ1").replace("ㄗㄠ3ㄕㄤ4", "ㄗㄠ3ㄕㄤ5").replace("ㄌ应2/ㄧ4ㄈㄣ1", "ㄌ应2/ㄧ1ㄈㄣ1").replace("月4/ㄧ2ㄏㄠ4", "月4/ㄧ1ㄏㄠ4").replace("ㄏㄜ1/ㄏㄜ1", "ㄏㄜ1ㄏㄜ5").replace("ㄏㄞ2ㄕ十4", "ㄏㄞ2ㄕ十5").replace("ㄑㄩ4ㄍ我4", "ㄑㄩ4ㄍ我5").replace("ㄗ我4ㄍ我4", "ㄗ我4ㄍ我5").replace("ㄐ言1/ㄍ我5/ㄉㄜ5", "ㄐ言1/ㄍ我4/ㄉㄜ5")

    def say(self, text, tone=None, key=""):
        """The samples of one text. tone: the written tone of a one-syllable word, to pick the clearest take; 0 for a light one."""
        import numpy as np
        from pitch import RATE as LOW, fits, pitch
        body = text.rstrip("。！？!?.")
        if len(body) > SHORT:
            return self.voice.create(self.sounds(text, key=key), voice=VOICE, speed=SPEED, is_phonemes=True)[0]
        one = self.sounds(body, tone == 0, key).rstrip(".")
        if tone == 0 and body in AFTER:
            pair = self.sounds(AFTER[body]).rstrip(".") + one
            x, _, times = self.voice.create_timed(", ".join([pair] * 3) + ".", voice=VOICE, speed=SPEED * .8, is_phonemes=True)
            commas = [i for i, t in enumerate(times) if t.phoneme == ","]
            first = times[commas[1] - len(one)]  # the middle one: the first is said high, the last sinks and drags
            y = x[int((first.start - .02) * RATE):int((times[commas[1]].start + .02) * RATE)].copy()
            y[-480:] *= np.linspace(1, 0, 480)
            return y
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
    written = {w["id"]: w for w in words_by_hanzi().values()}
    for key, text in jobs.items():
        try:
            pinyin = written[key]["pinyin"] if key in written else ""
            make(speaker, key, text, int(tones(pinyin) or 0) if key in written and len(written[key]["hanzi"]) == 1 else None)
        except Exception as e:  # one failed clip must not lose the others
            failed += 1
            print(f"FAILED\t{key}\t{text}\t{e}")
        if key in written:  # a character with two readings must be said as the list writes it
            said = re.sub(r"[^1-4]", "", speaker.sounds(text, not tones(written[key]["pinyin"]), key))
            if said != tones(written[key]["pinyin"]):
                print(f"READING\t{key}\t{text}\twritten {written[key]['pinyin']}\tsaid with tones {said}")
    print(f"made {len(jobs) - failed} of {len(jobs)} clips in {time.time() - start:.0f} s")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
