import copy
import json
import tempfile
import unittest
from pathlib import Path

from check_data import HERE, check

SAMPLE = json.loads((HERE / "words_sample.json").read_text(encoding="utf-8"))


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

    def test_broken_json(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "words.json"
            path.write_text("[", encoding="utf-8")
            self.assertIn("not valid", check([path])[0])


if __name__ == "__main__":
    unittest.main()
