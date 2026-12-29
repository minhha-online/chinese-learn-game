import { describe, expect, it } from 'vitest';
import lines from '../../data/stages/day_lines.json';
import { DAWN, FOLK, NIGHT, ROUTINES, STOP, VISITS, digits, doesAt, lightAt, readTime, readingTakes, serves, skyAt, tryingTakes, windowOf, type Does } from '../../src/game/day';
import { EAR_GAGS, LINK1, LINK3, MORNING, PIGSY_WISHES, orderHour, pigsyGag, pigsyDoes, linkGag, visitSays } from '../../src/stages/day_says';

const zh = (key: string): string => (lines as Record<string, { zh: string }>)[key].zh;

describe('times in Chinese', () => {
  it('become an hour of the day', () => {
    for (const [text, h] of [['早上六点起床。', 6], ['上午九点半。', 9.5], ['中午十二点吃午饭。', 12], ['下午两点半', 14.5], ['晚上七点半吃晚饭。', 19.5], ['晚上十点', 22], ['晚上四点', 4], ['十二点去吃午饭。', 12], ['七点了。', 7]] as const) expect(readTime(text), text).toBe(h);
    expect(readTime('我很忙。')).toBeNull();
  });
  it('are shown as digits', () => { expect([9.5, 12, 14.5, 18].map(digits)).toEqual(['9:30', '12:00', '2:30', '6:00']); });
});

describe('the routines', () => {
  it('start at midnight and go on in order, on half hours', () => { for (const w of FOLK) { const at = ROUTINES[w].day.map(d => d[0]); expect(at[0]).toBe(0); expect([...at].sort((a, b) => a - b)).toEqual(at); expect(at.every(h => h % STOP === 0)).toBe(true); } });
  it('do what the notice at the door says, at the hour it says', () => {
    const means: [string, Does][] = [['起床', 'up'], ['睡觉', 'sleep'], ['上班', 'work'], ['下班', 'free'], ['午饭', 'lunch'], ['晚饭', 'dinner'], ['来', 'play']];
    for (const w of FOLK) for (const key of ROUTINES[w].notice) {
      const h = readTime(zh(key)); if (h === null) continue;
      const does = means.find(([word]) => zh(key).includes(word))![1];
      expect(ROUTINES[w].day.some(([from, d]) => from === h && d === does), `${w}: ${key}`).toBe(true);
    }
    for (const [key, h, does] of [['dy_n_ma1', 6, 'up'], ['dy_n_ma2', 12, 'lunch'], ['dy_n_ma3', 21, 'sleep']] as const) { expect(readTime(zh(key))).toBe(h); expect(ROUTINES.ma.day).toContainEqual([h, does]); }
    expect(doesAt('ba', 12)).toBe('work'); // 中午很忙
  });
});

describe('the favours', () => {
  const cost = { write: 7, walk: 2, read: 5, click: .5 };
  it('have a window wide enough to hit and narrow enough to matter', () => { for (const v of [VISITS.fire, VISITS.glass]) { expect(windowOf(v).length).toBeGreaterThanOrEqual(3); expect(windowOf(v).length).toBeLessThanOrEqual(5); } });
  it('never share an hour with the one before, so the sun must always move', () => { const list = [VISITS.tea, VISITS.paper, VISITS.fire, VISITS.glass].map(windowOf); expect(list[0].some(h => list[1].includes(h))).toBe(false); expect(list[2].some(h => list[3].includes(h))).toBe(false); });
  it('are found sooner by reading than by trying, whichever way one starts', () => {
    for (const [v, from] of [[VISITS.fire, 9.5], [VISITS.glass, windowOf(VISITS.fire)[0]]] as const) for (const later of [true, false]) expect(tryingTakes(from, v, later, cost)).toBeGreaterThan(1.5 * readingTakes(from, v, cost));
  });
  it('have an answer that is true to the hour at every wrong hour', () => {
    for (const name of ['fire', 'glass'] as const) for (let h = DAWN; h <= NIGHT; h += STOP) { const says = visitSays(name, h); if (serves(VISITS[name], h)) expect(says).toBeNull(); else expect(says?.does, `${name} ${h}`).toBe(doesAt(VISITS[name].who, h)); }
  });
});

describe('every order the boards can make', () => {
  it('to the sun is right, or gets an answer true to the routine', () => {
    for (const e of LINK1) {
      let right = 0;
      for (const part of e.slots[0]) for (const clock of e.slots[1]) {
        const h = orderHour(part + clock), isWant = part === e.want[0] && clock === e.want[1];
        expect(serves(VISITS[e.visit], h), `${part}${clock}`).toBe(isWant); // no sensible hour is called wrong
        if (isWant) { right++; continue; }
        const gag = linkGag(e.visit, part + clock); expect(gag.does).toBe(doesAt(VISITS[e.visit].who, h)); expect(gag.text.vi.length * gag.text.en.length).toBeGreaterThan(0);
      }
      expect(right).toBe(1);
    }
  });
  it('to Pigsy is carried out as it was said, and the answer names what was wished', () => {
    for (const w of PIGSY_WISHES) for (const part of MORNING[0]) for (const act of MORNING[1]) {
      const does = pigsyDoes([part, act]); expect(does.act).toBe(act); expect(does.hour).toBe({ 早上: 6.5, 中午: 12, 晚上: 21 }[part]);
      if (part === w.want[0] && act === w.want[1]) continue;
      const gag = pigsyGag(w)([part, act]); expect(gag.vi).toContain(w.need.vi); expect(gag.en).toContain(w.need.en); expect(`${gag.vi} ${gag.en}`).not.toMatch(/sai chữ|wrong Chinese/i);
    }
  });
});

describe('the clocks of the third favour', () => {
  it('have one clock for what is said, and a true answer at the others', () => {
    for (const r of LINK3) {
      const told = readTime(zh(r.line).replace(/^.*，/, '')), hour = (id: string): number => id === 'now' ? r.now : Number(id.slice(1));
      if (told === null) expect(r.need).toBe('now'); else expect(hour(r.need) - 12).toBe(told);
      for (const id of ['now', 'c18', 'c18.5', 'c21.5']) if (id !== r.need) { const gag = EAR_GAGS[r.key][id as 'now']!; expect(gag.does, `${r.key} ${id}`).toBe(doesAt(r.who, hour(id))); }
    }
  });
});

describe('the sky', () => {
  it('is dark at night, bright at noon, and never jumps', () => { expect(lightAt(0)).toBe(-1); expect(lightAt(12)).toBe(1); for (let h = 0; h < 24; h += .1) expect(Math.abs(lightAt(h + .1) - lightAt(h))).toBeLessThan(.12); });
  it('has the sun in the east in the morning, on top at noon and gone at night', () => { expect(skyAt(7).across).toBeLessThan(0); expect(skyAt(12).up).toBeCloseTo(1); expect(skyAt(17).across).toBeGreaterThan(0); expect(skyAt(21).up).toBeLessThan(0); expect(skyAt(21, true).up).toBeGreaterThan(0); });
});
