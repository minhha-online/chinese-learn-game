"""Makes assets/fonts/ from two npm packages, so the game's text looks the same on every device.

    npm pack @fontsource/noto-sans@6.0.1 @fontsource/noto-serif@6.0.1   # unpack each into <from>/noto-sans, <from>/noto-serif
    pip install fonttools brotli
    python tools/build/fonts.py <from>

Every face is three files, as the packages have them: latin, vietnamese, and latin-ext, which is cut down here to
European letters and the pinyin letters with tone marks (most of the package's file is letters the game never shows).
"""
import shutil
import sys
from pathlib import Path

from fontTools import subset

FACES = [("noto-sans", 400), ("noto-sans", 700), ("noto-serif", 700)]
# Latin Extended-A, the vowels with horn, the pinyin vowels, n with a grave, the caron, m with an acute, small digits.
EXT = "U+0100-017F,U+01A0-01A1,U+01AF-01B0,U+01CD-01DC,U+01F8-01F9,U+02C7,U+0300-0304,U+1E3E-1E3F,U+2080-2089,U+20AB"

here = Path("assets/fonts")
here.mkdir(parents=True, exist_ok=True)
for family, weight in FACES:
    package = Path(sys.argv[1]) / family
    for part in ("latin", "vietnamese", "latin-ext"):
        source, out = package / f"files/{family}-{part}-{weight}-normal.woff2", here / f"{family}-{weight}-{part}.woff2"
        if part == "latin-ext":
            subset.main([str(source), f"--unicodes={EXT}", "--flavor=woff2", "--layout-features=*", f"--output-file={out}"])
        else:
            shutil.copyfile(source, out)
    shutil.copyfile(package / "LICENSE", here / f"{family}-LICENSE.txt")
