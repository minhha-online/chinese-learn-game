// The read-only language and media checks (docs/upgrades/learning.md, U04). No network, and it writes nothing: cli.mjs does
// that, only where asked. Findings are flags for a person; nothing is ever corrected by itself.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const HAN = /\p{Script=Han}/gu;
const TRADITIONAL = /[們個這國學說買賣書車門時會對裡麼嗎媽愛飯請謝貓馬鳥魚龍開關東聽寫讀話語醫難舊歲幾]/u;
const REGIONAL = ['计程车', '德士', '巴士', '脚踏车', '便当', '礼拜天'];
const byText = (a, b) => a < b ? -1 : a > b ? 1 : 0;

/** Letters and tone marks only, for comparing one reading with a sentence. */
export const plain = py => py.normalize('NFD').toLowerCase().replace(/[^a-zü\u0300\u0301\u0304\u0308\u030c]/g, '').normalize('NFC');
export const toneless = py => plain(py).normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC');

const json = path => {
  if (!existsSync(path)) throw new MissingInput(path);
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch (e) { throw new MissingInput(`${path} (unreadable: ${e.message})`); }
};
/** Is the reading in the sentence with nothing but tone marks left off, as a light syllable is written? */
export function lightly(line, word) {
  const a = plain(line).normalize('NFD'), w = plain(word).normalize('NFD'), bare = x => x.replace(/[\u0300\u0301\u0304\u030c]/g, '');
  const at = bare(a).indexOf(bare(w));
  if (at < 0) return false;
  // Every mark the sentence has in that stretch must be one the word has in the same place.
  const marks = x => { const out = new Map(); let n = 0; for (const c of x) if (/[\u0300\u0301\u0304\u030c]/.test(c)) out.set(n - 1, c); else n++; return out; };
  const here = marks(a), there = marks(w), length = bare(w).length;
  return [...here].every(([n, c]) => n < at || n >= at + length || there.get(n - at) === c);
}

export class MissingInput extends Error {
  constructor(what) { super(`Missing input: ${what}`); this.name = 'MissingInput'; }
}

const lineRows = (file, data) => Object.entries(data).map(([key, l]) => ({ file, key, ...l }));
const wordsIn = (dir, shown) => {
  if (!existsSync(dir)) throw new MissingInput(dir);
  return readdirSync(dir).filter(f => /^words_hsk\d_\d+\.json$/.test(f)).sort().flatMap(f => json(join(dir, f)).map(w => ({ ...w, file: `${shown}/${f}` })));
};

/** What is audited in the game itself. scope: 'pilot', 'all', or a stage's name. */
export function fromRepo(root, scope) {
  const dir = join(root, 'data/stages'), pilot = json(join(root, 'tools/upgrades/audit/pilot.json'));
  const names = scope === 'pilot' ? pilot.stages : scope === 'all' ? readdirSync(dir).filter(f => f.endsWith('_lines.json')).map(f => f.slice(0, -'_lines.json'.length)).sort() : [scope];
  const lines = names.flatMap(n => lineRows(`data/stages/${n}_lines.json`, json(join(dir, `${n}_lines.json`))));
  const voice = join(root, 'assets/audio/voice');
  if (!existsSync(voice)) throw new MissingInput(voice);
  const strokes = join(root, 'node_modules/hanzi-writer-data');
  if (!existsSync(strokes)) throw new MissingInput(`${strokes} (npm ci)`);
  const traced = scope === 'pilot' || scope === 'all' ? pilot.lessons.map(l => ({ ...l, source: readFileSync(join(root, l.stageFile), 'utf8') })) : [];
  return {
    lines, words: wordsIn(join(root, 'assets/data/chinese'), 'assets/data/chinese'), voiceList: json(join(root, 'data/voice_list.json')), hanViet: json(join(root, 'data/han_viet.json')),
    bytes: clip => readFileSync(join(voice, `${clip}.mp3`)),
    clips: new Set(readdirSync(voice).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4))),
    hasStrokes: c => existsSync(join(strokes, `${c}.json`)), questions: [], lessons: traced, groups: scope === 'all' || scope === 'pilot' ? json(join(root, 'data/confusions.json')) : [],
  };
}

/** A made-up set in the same shape, for seeded faults: lines.json, words.json, media.json and questions.json. */
export function fromFixture(dir) {
  const media = json(join(dir, 'media.json'));
  return {
    lines: lineRows('lines.json', json(join(dir, 'lines.json'))), words: json(join(dir, 'words.json')).map(w => ({ ...w, file: 'words.json' })),
    voiceList: media.voiceList, hanViet: {}, clips: new Set(media.clips), hasStrokes: c => media.strokes.includes(c), questions: json(join(dir, 'questions.json')), lessons: [], groups: [],
  };
}

/** Every finding, in an order that does not depend on how the files were listed. severity: fail, warn or pending. */
export function audit(input, { build } = {}) {
  const findings = [], manifest = [], excluded = [];
  const add = (severity, file, id, check, context, reason) => findings.push({ severity, file, id, check, context, reason });
  const byHanzi = new Map(), byKey = new Map();
  // The game's keys, as tools/voice/make_voice.py makes them: the first word of some characters goes by them, a later one has its id behind them.
  for (const w of input.words) { byHanzi.set(w.hanzi, [...byHanzi.get(w.hanzi) ?? [], w]); byKey.set(byKey.has(w.hanzi) ? `${w.hanzi}:${w.id}` : w.hanzi, w); }
  const spelled = key => key.split(':')[0];
  /** A line names one reading with an id; by the characters alone it may be any. */
  const readings = key => key.includes(':') ? (byKey.has(key) ? [byKey.get(key)] : byHanzi.get(spelled(key))?.filter(w => w.id === key.split(':')[1])) : byHanzi.get(key);
  const built = build && existsSync(join(build, 'assets')) ? readdirSync(join(build, 'assets')) : null;
  if (build && !built) throw new MissingInput(`${build}/assets (npm run build)`);
  let code;
  // A small recording is not a file of the build but text inside its code.
  const inlined = clip => {
    code ??= built.filter(f => f.endsWith('.js')).map(f => readFileSync(join(build, 'assets', f), 'utf8'));
    const data = input.bytes?.(clip).toString('base64');
    return !!data && code.some(c => c.includes(data));
  };
  const shipped = clip => !built ? null : !input.clips.has(clip) ? false : built.some(f => f.startsWith(`${clip}-`) && f.endsWith('.mp3') && f.length === clip.length + 13) || inlined(clip);

  const clipCheck = (file, id, clip, context) => {
    if (!input.clips.has(clip)) add('fail', file, id, 'recording', context, `no recording ${clip}.mp3; only the device's own voice could say it`);
    else {
      if (!input.clips.has(`${clip}_slow`)) add('warn', file, id, 'recording_slow', context, `no slow recording ${clip}_slow.mp3`);
      if (shipped(clip) === false) add('fail', file, id, 'not_shipped', context, `${clip}.mp3 is not in the built game`);
    }
  };
  const glyphs = (file, id, text) => {
    for (const c of new Set(text.match(HAN))) if (!input.hasStrokes(c)) add('fail', file, id, 'strokes', text, `no stroke data for ${c}, so it cannot be drawn or written`);
    if (TRADITIONAL.test(text)) add('warn', file, id, 'region', text, 'a traditional character in a simplified text');
    for (const w of REGIONAL) if (text.includes(w)) add('warn', file, id, 'region', text, `${w} is not the usual mainland word`);
  };

  for (const l of [...input.lines].sort((a, b) => byText(a.file, b.file) || byText(a.key, b.key))) {
    const empty = ['zh', 'py', 'vi', 'en'].filter(k => typeof l[k] !== 'string' || !l[k].trim());
    if (empty.length) add('fail', l.file, l.key, 'translation', l.zh ?? '', `empty: ${empty.join(', ')}`);
    if (!l.zh) { excluded.push({ file: l.file, id: l.key, reason: 'no Chinese text to check' }); continue; }
    glyphs(l.file, l.key, l.zh);
    clipCheck(l.file, l.key, l.key, l.zh);
    for (const key of l.words ?? []) {
      const word = spelled(key), known = readings(key), all = byHanzi.get(word);
      if (!l.zh.includes(word)) add('fail', l.file, l.key, 'reference', l.zh, `names the word ${key}, which is not in the text`);
      if (!known?.length) { add('warn', l.file, l.key, 'unknown_word', l.zh, `${key} is not in the word lists`); continue; }
      if (!l.py) continue;
      // 一 and 不 change their tone in a sentence, and a light syllable (ge in zhège) loses its mark.
      const sandhi = /[一不]/.test(word), exact = known.some(w => plain(l.py).includes(plain(w.pinyin)));
      const near = known.some(w => toneless(l.py).includes(toneless(w.pinyin)));
      const light = near && known.some(w => lightly(l.py, w.pinyin));
      if (!exact && !(sandhi && near) && !light) add('warn', l.file, l.key, 'reading', `${l.zh} ${l.py}`, `${key} is listed as ${known.map(w => w.pinyin).join(' / ')}; ${near ? 'only the tone differs' : 'that reading is not in the line'}`);
      if (all.length > 1) add('pending', l.file, l.key, 'polyphonic', `${l.zh} ${l.py}`, `${word} has ${all.length} readings: a person should listen to which one is said`);
    }
    manifest.push({ file: l.file, id: l.key, zh: l.zh, py: l.py ?? '', vi: l.vi ?? '', en: l.en ?? '', words: (l.words ?? []).map(w => ({ hanzi: spelled(w), ids: (readings(w) ?? []).map(x => x.id).sort() })), clip: l.key, recorded: input.clips.has(l.key), shipped: shipped(l.key) });
  }

  // The words these lines use: their own recordings, translations and readings.
  const used = [...new Map([...new Set(input.lines.flatMap(l => l.words ?? []))].sort(byText).flatMap(k => readings(k) ?? []).map(w => [w.id, w])).values()];
  for (const w of used) {
    for (const [name, t] of [['meaning', w.meaning], ['example meaning', w.example?.meaning]]) if (!t?.vi?.trim() || !t?.en?.trim()) add('fail', w.file, w.id, 'translation', w.hanzi, `empty ${name}`);
    if (w.example && !w.example.hanzi.includes(w.hanzi)) add('warn', w.file, w.id, 'example', w.example.hanzi, `the example does not hold ${w.hanzi}, so no sentence exercise can be made`);
    const listed = list => list.some(k => byKey.get(k)?.id === w.id);
    if (listed(input.voiceList.words)) clipCheck(w.file, w.id, w.id, w.hanzi);
    if (listed(input.voiceList.examples)) clipCheck(w.file, `${w.id}_ex`, `${w.id}_ex`, w.example.hanzi);
    for (const c of new Set(w.hanzi.match(HAN))) if (!input.hasStrokes(c)) add('fail', w.file, w.id, 'strokes', w.hanzi, `no stroke data for ${c}`);
  }

  for (const g of input.groups) { const chars = [...g]; if (new Set(chars).size !== chars.length) add('warn', 'data/confusions.json', g, 'duplicate_choice', g, 'a character is listed twice in one group'); }
  for (const q of input.questions) {
    const context = q.prompt?.en ?? q.prompt?.vi ?? '';
    if (!q.prompt?.vi?.trim() || !q.prompt?.en?.trim()) add('fail', 'questions.json', q.id, 'translation', context, 'the prompt lacks a language');
    if (new Set(q.options).size !== q.options.length) add('fail', 'questions.json', q.id, 'duplicate_choice', context, 'two choices are identical');
    if (!q.options.includes(q.answer)) add('fail', 'questions.json', q.id, 'answer_key', context, 'the answer is not among the choices');
    if (`${q.prompt?.vi} ${q.prompt?.en}`.includes(q.answer)) add('fail', 'questions.json', q.id, 'answer_leak', context, `the prompt shows the answer ${q.answer}`);
    const also = q.options.filter(o => o !== q.answer && (q.alsoNatural ?? []).includes(o));
    if (also.length) add('fail', 'questions.json', q.id, 'ambiguous', context, `${also.join(', ')} would be right too`);
  }

  for (const t of input.lessons) {
    const line = input.lines.find(l => l.key === t.line);
    const gone = [t.line, ...t.options, t.step].filter(x => !t.source.includes(x));
    if (!line) add('fail', t.stageFile, t.id, 'lesson', t.step, `the line ${t.line} does not exist`);
    if (gone.length) add('fail', t.stageFile, t.id, 'lesson', t.step, `not found in the stage's code: ${gone.join(', ')}`);
    if (!t.options.includes(t.answer)) add('fail', t.stageFile, t.id, 'answer_key', t.step, 'the expected answer is not among the choices');
  }

  const order = { fail: 0, warn: 1, pending: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || byText(a.file, b.file) || byText(a.id, b.id) || byText(a.check, b.check) || byText(a.reason, b.reason));
  const inspected = manifest.length + used.length + input.questions.length;
  if (!inspected) throw new MissingInput('nothing to inspect');
  const count = s => findings.filter(f => f.severity === s).length;
  return { counts: { lines: manifest.length, words: used.length, questions: input.questions.length, lessons: input.lessons.length, inspected, excluded: excluded.length, failed: count('fail'), warnings: count('warn'), pending: manifest.length, flaggedForListening: count('pending') }, findings, excluded, manifest };
}

export function summaryText(name, report, build) {
  const c = report.counts;
  return [`# Audit: ${name}`, '',
    `Inspected ${c.inspected} (${c.lines} lines, ${c.words} words, ${c.questions} questions); excluded ${c.excluded}. Failed ${c.failed}, warnings ${c.warnings}. Pending human review: all ${c.pending} lines, ${c.flaggedForListening} of them flagged for a second reading.`,
    build ? `Built game checked: ${report.manifest.filter(m => m.shipped).length} of ${report.manifest.length} line recordings are in it.` : 'The built game was not checked.',
    'A file being there says nothing about how it sounds. A line with no recording can only be said by a device that has a Chinese voice.', '',
    ...report.findings.length ? ['| Severity | File | ID | Check | Reason |', '|---|---|---|---|---|', ...report.findings.map(f => `| ${f.severity} | ${f.file} | ${f.id} | ${f.check} | ${f.reason.replace(/\|/g, '\\|')} |`)] : ['No findings.'], ''].join('\n');
}

const cell = v => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
/** The sheet a person fills in, one row a line. */
export function reviewSheet(report, hanViet, version) {
  const head = ['prompt', 'character/reading ID', 'pinyin', 'VI', 'EN', 'Han Viet', 'expected clip', 'context', 'provenance', 'reviewer', 'review date', 'result', 'severity', 'source version'];
  const rows = report.manifest.map(m => [m.zh, m.words.map(w => w.ids.join('/') || w.hanzi).join(' '), m.py, m.vi, m.en, m.words.map(w => hanViet[w.hanzi]).filter(Boolean).join(' '), `${m.clip}.mp3`, `${m.file} ${m.id}`, 'machine voice, see assets/provenance.yaml', '', '', 'pending', '', version]);
  return [head, ...rows].map(r => r.map(x => cell(String(x))).join(',')).join('\n') + '\n';
}
