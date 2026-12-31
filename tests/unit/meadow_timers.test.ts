import { beforeEach, describe, expect, it } from 'vitest';
import { clearTimers, drop, later, runTimers } from '../../src/play/meadow/timers';

describe('what the meadow does later', () => {
  beforeEach(clearTimers);
  const log: string[] = [], run = (dt: number): string[] => { log.length = 0; runTimers(dt, () => log.push('did')); return log; };

  it('calls once, when its time has passed', () => {
    let n = 0; later(1, () => n++);
    run(.6); expect(n).toBe(0);
    run(.6); expect(n).toBe(1);
    run(5); expect(n).toBe(1);
  });
  it('says so after every call', () => { later(1, () => {}); later(1, () => {}); expect(run(1)).toEqual(['did', 'did']); });
  it('takes back one kind of call and leaves the rest', () => {
    let a = 0, b = 0; const f = (): void => { a++; };
    later(1, f); later(1, () => b++); later(1, f); drop(f); run(2);
    expect([a, b]).toEqual([0, 1]);
  });
  it('takes everything back', () => { let n = 0; later(1, () => n++); clearTimers(); run(2); expect(n).toBe(0); });
  it('keeps what a call adds for a later turn', () => {
    let n = 0; later(1, () => later(1, () => n++));
    run(1); expect(n).toBe(0);
    run(1); expect(n).toBe(1);
  });
});
