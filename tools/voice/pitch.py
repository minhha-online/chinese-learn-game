"""Pitch of a recording, and how well its shape fits one of the four tones."""
import pathlib, subprocess
import numpy as np

RATE = 16000
CENTRE = 205.0  # Hz: the middle of this speaker's voice


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def pitch(x):
    """Pitch in Hz every 10 ms, voiced parts only, by autocorrelation. x: a path, or samples at RATE."""
    if isinstance(x, (str, pathlib.Path)):
        x = load(x)
    win, out = 640, []
    loud = np.sqrt(np.mean(x ** 2)) if len(x) else 0
    for i in range(0, len(x) - win, 160):
        s = x[i:i + win] - x[i:i + win].mean()
        if np.sqrt(np.mean(s ** 2)) < loud * .35:
            continue
        ac = np.correlate(s, s, "full")[win - 1:]
        ac = ac / (np.arange(win, 0, -1) * (ac[0] / win + 1e-9))
        lo, hi = RATE // 420, RATE // 70
        k = lo + int(np.argmax(ac[lo:hi]))
        first = next((j for j in range(lo + 1, k) if ac[j] > .9 * ac[k] and ac[j] >= ac[j - 1] and ac[j] >= ac[j + 1]), k)
        if ac[k] > .55:
            out.append(RATE / first)
    return np.array(out)


def shape(p):
    """Start, middle, end and lowest pitch, in semitones from the speaker's middle."""
    st = 12 * np.log2(p / CENTRE)
    n = max(2, len(st) // 5)
    at = lambda c: float(np.median(st[max(0, c - n // 2):c + n // 2 + 1]))
    return at(int(len(st) * .15)), at(len(st) // 2), at(int(len(st) * .85)), float(np.min(np.convolve(st, np.ones(3) / 3, "valid")))


def fits(p):
    """How well a one-syllable pitch line fits tones 1 to 4: bigger is better, above 0 is a clear fit."""
    if len(p) < 6:
        return {1: -9., 2: -9., 3: -9., 4: -9.}
    a, m, b, low = shape(p)
    return {1: 2.5 - abs(a - b) + min(0, m), 2: min(b - a, b - low) - 1.5, 3: min(-2 - low, 1 - m, 3 - (b - a)), 4: min(a - b - 4, a + 1)}
