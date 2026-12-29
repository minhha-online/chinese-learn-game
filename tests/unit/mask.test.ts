import { expect, it } from 'vitest';
import { masked } from '../../src/game/mask';

it('no board shows a character that is being written from memory', () => {
  expect(masked('杯子里有东西', '没有')).toBe('杯子里□东西');
  expect(masked('桌子下有猫', '杯子东西')).toBe('桌□下有猫');
  expect(masked('狗在外边', '')).toBe('狗在外边');
});
