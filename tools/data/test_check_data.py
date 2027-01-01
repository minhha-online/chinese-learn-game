import copy
import json
import tempfile
import unittest
from pathlib import Path

from check_data import HERE, check

SAMPLE = json.loads((HERE / "words_sample.json").read_text(encoding="utf-8"))
GRAMMAR = json.loads((HERE / "grammar_sample.json").read_text(encoding="utf-8"))
TOPICS = json.loads((HERE / "topics_sample.json").read_text(encoding="utf-8"))


class CheckData(unittest.TestCase):
    def errors(self, change=lambda words: None):
        words = copy.deepcopy(SAMPLE)
        change(words)
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "words.json"
            path.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
            return "\n".join(check([path]))

    def test_sample_is_valid(self):
        self.assertEqual(self.errors(), "")

    def test_good_pinyin(self):
        for hanzi, pinyin in [("玩儿", "wánr"), ("西安", "Xī'ān"), ("觉得", "juéde"), ("旅行", "lǚxíng"), ("二", "èr"), ("嗯", "Ǹg"), ("嗯", "ǹ"), ("呣", "ḿ")]:
            def change(w):
                w[0].update(hanzi=hanzi, pinyin=pinyin)
                w[0]["example"].update(hanzi=hanzi, pinyin=pinyin)
            self.assertEqual(self.errors(change), "", hanzi)

    def test_bad_words(self):
        cases = {
            "not pinyin": [{"pinyin": "ni3 hao3"}, {"pinyin": "nĭ hăo"}, {"pinyin": "nvér"}],
            "syllables": [{"pinyin": "nǐ"}],
            "no Chinese": [{"hanzi": "hello"}],
            "does not match hsk_level": [{"hsk_level": 2}],
            "example does not contain": [{"hanzi": "再见", "pinyin": "zàijiàn"}],
            "duplicate": [{"id": "hsk1_0002"}],
            "'extra' was unexpected": [{"extra": 1}],
            "'en' is a required": [{"meaning": {"vi": "xin chào"}}],
        }
        for message, changes in cases.items():
            for change in changes:
                self.assertIn(message, self.errors(lambda w: w[0].update(change)), change)

    def other(self, sample, name, change=lambda entries: None):
        entries = copy.deepcopy(sample)
        change(entries)
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / name
            path.write_text(json.dumps(entries, ensure_ascii=False), encoding="utf-8")
            return "\n".join(check([path]))

    def test_grammar_and_topic_samples_are_valid(self):
        self.assertEqual(self.other(GRAMMAR, "grammar_hsk1_01.json"), "")
        self.assertEqual(self.other(TOPICS, "topics_hsk1_01.json"), "")

    def test_bad_grammar(self):
        example = {"hanzi": "我会。", "pinyin": "wo3 hui4", "meaning": {"vi": "a", "en": "a"}}
        cases = {
            "not pinyin": {"examples": [example]},
            "should be non-empty": {"examples": []},
            "does not match hsk_level": {"hsk_level": 2},
            "does not match": {"id": "hsk1_0001"},
            "'extra' was unexpected": {"extra": 1},
        }
        for message, change in cases.items():
            self.assertIn(message, self.other(GRAMMAR, "grammar_hsk1_01.json", lambda g: g[0].update(change)), change)

    def test_bad_topics(self):
        cases = {
            "'en' is a required": {"level2": {"vi": "Mua sắm"}},
            "does not match hsk_level": {"hsk_level": 2},
            "does not match": {"id": "hsk1_g0001"},
        }
        for message, change in cases.items():
            self.assertIn(message, self.other(TOPICS, "topics_hsk1_01.json", lambda t: t[0].update(change)), change)

    def test_repeats(self):
        for sample, name in ((GRAMMAR, "grammar_hsk1_01.json"), (TOPICS, "topics_hsk1_01.json")):
            self.assertIn("duplicate", self.other(sample, name, lambda e: e.append(dict(e[0], id=e[0]["id"][:-1] + "9"))), name)
            self.assertIn("is too long", self.other(sample, name, lambda e: e.extend(e * 30)), name)

    def test_broken_json(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "words.json"
            path.write_text("[", encoding="utf-8")
            self.assertIn("not valid", check([path])[0])


if __name__ == "__main__":
    unittest.main()
