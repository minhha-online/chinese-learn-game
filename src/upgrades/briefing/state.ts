// Today's route told as a small adventure (docs/upgrades/world.md, U08). Pure: it reads the route it is given and says what to
// show and which intents to offer. It never picks, orders, adds or rewards anything; the caller does what an intent asks.

export interface Both { vi: string; en: string }
export type Lang = keyof Both;
/** Why an activity is offered, as safe words to show. A code it does not know shows no reason. */
export const REASONS = {
  due: { vi: 'Vài chữ đã đến lúc ôn lại.', en: 'A few words are due for another look.' },
  weak: { vi: 'Một việc để luyện thêm.', en: 'One to practise a bit more.' },
  goal: { vi: 'Hợp với mục tiêu bạn chọn.', en: 'It fits the goal you chose.' },
  probe: { vi: 'Thử xem mình làm được đến đâu.', en: 'See how far you can go with it.' },
  variety: { vi: 'Đổi không khí một chút.', en: 'A change of scene.' },
  unfinished: { vi: 'Việc này còn dở từ trước.', en: 'You started this one earlier.' },
  buyer: { vi: 'Người bán hàng đang cần một người mua.', en: 'The merchant needs a buyer.' },
  sign: { vi: 'Tấm biển đang chờ được sửa.', en: 'A sign is waiting to be repaired.' },
  delivery: { vi: 'Có một món đồ cần được giao.', en: 'Something needs delivering.' },
} as const;

export type Status = 'todo' | 'started' | 'done' | 'skipped';
export interface Item {
  id: string;
  title: Both;
  reason?: string;
  /** The caller's estimate. null: none, so none is shown. */
  minutes: number | null;
  status: Status;
  /** For a done one: on their own, or with help. Unknown counts as practice. */
  independent?: boolean;
}
export type Intent = 'start' | 'continue' | 'skip' | 'alternative' | 'review';
export type Moment = 'invite' | 'next' | 'recap';
export interface Input {
  status: 'loading' | 'ready' | 'unavailable';
  /** Rises with every new route. */
  version: number;
  moment: Moment;
  items: readonly Item[];
  /** The minutes left today, as the caller counts them. */
  budget: number | null;
  /** Only what the route says was earned. */
  rewards: readonly Both[];
  permitted: readonly Intent[];
  /** Offline, and which activities cannot be played now. */
  offline?: boolean;
  missing?: readonly string[];
  /** Something else has the player's attention or the truth is not settled: say nothing. */
  blocked?: 'account' | 'conflict' | 'gate' | 'answer' | null;
}

export type Kind = 'hidden' | 'loading' | 'unavailable' | 'empty' | 'invite' | 'resume' | 'next' | 'recap' | 'completed' | 'skipped';
export interface Action { intent: Intent | 'stop'; id: string | null; label: string; version: number }
export interface View { kind: Kind; title: string; lines: string[]; primary: Action | null; secondary: Action[] }

const V = (vi: string, en: string): Both => ({ vi, en });
const T = {
  today: V('Chuyến đi hôm nay', 'Today’s adventure'), next: V('Chặng tiếp theo', 'Next stop'), recap: V('Hôm nay bạn đã', 'Today you'), resume: V('Làm tiếp việc dở', 'Pick up where you were'),
  unavailable: V('Chưa xem được việc hôm nay. Bạn vẫn đi tiếp được.', 'Today’s list can’t be shown. You can still go on.'),
  empty: V('Hôm nay không có việc thêm.', 'Nothing extra today.'), allSkipped: V('Bạn đã để các việc lại sau. Không sao cả.', 'You left them for later. That’s fine.'),
  missing: V('Chưa tải về, cần có mạng.', 'Not downloaded; needs a connection.'), offline: V('Đang không có mạng.', 'You are offline.'),
  go: V('Đi tiếp', 'Continue'), start: V('Bắt đầu', 'Start'), carry: V('Làm tiếp', 'Resume'), skip: V('Để sau', 'Skip'), alternative: V('Đổi việc khác', 'Something else'),
  review: V('Ôn lại', 'Review'), stop: V('Nghỉ ở đây', 'Stop here'),
  alone: V('Tự làm được', 'Did on your own'), practised: V('Đã luyện', 'Practised'), later: V('Để sau', 'Left for later'), earned: V('Nhận được', 'Earned'),
} as const;

export const count = (lang: Lang, n: number, unit: 'mission' | 'minute'): string =>
  lang === 'vi' ? `${n} ${unit === 'mission' ? 'việc' : 'phút'}` : `${n} ${unit}${n === 1 ? '' : 's'}`;

const line = (i: Item, lang: Lang, missing: boolean): string => {
  const parts = [i.title[lang]];
  if (i.minutes !== null && i.minutes > 0) parts.push(count(lang, i.minutes, 'minute'));
  if (missing) parts.push(T.missing[lang]);
  return parts.join(' · ');
};
const why = (i: Item, lang: Lang): string[] => i.reason && Object.hasOwn(REASONS, i.reason) ? [REASONS[i.reason as keyof typeof REASONS][lang]] : [];

export function view(input: Input, lang: Lang): View {
  const { version, permitted } = input;
  const t = (k: keyof typeof T): string => T[k][lang];
  const act = (intent: Intent | 'stop', id: string | null, label: keyof typeof T): Action => ({ intent, id, label: t(label), version });
  const may = (intent: Intent, id: string | null, label: keyof typeof T): Action[] => permitted.includes(intent) ? [act(intent, id, label)] : [];
  // The story's own Continue is always there, whatever the route says.
  const goOn = act('continue', null, 'go');
  const out = (kind: Kind, title: string, lines: string[], primary: Action | null = goOn, secondary: Action[] = []): View => ({ kind, title, lines, primary, secondary });

  if (input.blocked) return out('hidden', '', [], null);
  if (input.status === 'loading') return out('loading', '', [], null);
  if (input.status === 'unavailable') return out('unavailable', t('today'), [t('unavailable')]);
  if (!input.items.length) return out('empty', t('today'), [t('empty')], goOn, [act('stop', null, 'stop')]);

  const missing = (i: Item): boolean => !!input.missing?.includes(i.id);
  const open = input.items.filter(i => i.status === 'todo' || i.status === 'started');
  const playable = open.filter(i => !missing(i));
  const pick = playable.find(i => i.status === 'started') ?? playable[0];
  const stop = act('stop', null, 'stop');

  if (input.moment === 'recap' || !open.length) {
    const done = input.items.filter(i => i.status === 'done'), skipped = input.items.filter(i => i.status === 'skipped');
    const lines = [
      ...done.map(i => `${t(i.independent === true ? 'alone' : 'practised')}: ${i.title[lang]}`),
      ...skipped.map(i => `${t('later')}: ${i.title[lang]}`),
      ...input.rewards.map(r => `${t('earned')}: ${r[lang]}`),
    ];
    const kind: Kind = input.moment === 'recap' ? 'recap' : done.length ? 'completed' : 'skipped';
    const review = done.length ? may('review', null, 'review') : [];
    return out(kind, t('recap'), kind === 'skipped' ? [t('allSkipped'), ...lines] : lines, goOn, [...review, stop]);
  }

  const note = input.offline ? [t('offline')] : [];
  // Nothing that is left can be played here: the story goes on.
  if (!pick) return out(input.moment === 'next' ? 'next' : 'invite', t('today'), [...note, ...open.map(i => line(i, lang, true))], goOn, [stop]);

  const resume = pick.status === 'started';
  const primary = permitted.includes(resume ? 'continue' : 'start') ? act(resume ? 'continue' : 'start', pick.id, resume ? 'carry' : 'start') : goOn;
  const secondary = [...may('skip', pick.id, 'skip'), ...may('alternative', pick.id, 'alternative'), ...primary === goOn ? [] : [goOn], stop];
  if (resume) return out('resume', t('resume'), [...note, line(pick, lang, false), ...why({ ...pick, reason: pick.reason ?? 'unfinished' }, lang)], primary, secondary);
  if (input.moment === 'next') return out('next', t('next'), [...note, line(pick, lang, false), ...why(pick, lang)], primary, secondary);
  const total = [count(lang, open.length, 'mission'), ...input.budget !== null && input.budget > 0 ? [count(lang, input.budget, 'minute')] : []].join(' · ');
  return out('invite', t('today'), [...note, total, ...open.map(i => line(i, lang, missing(i))), ...why(pick, lang)], primary, secondary);
}
