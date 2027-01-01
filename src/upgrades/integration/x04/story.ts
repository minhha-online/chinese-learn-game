// X04a: the little story told on the suggestion card (docs/upgrades/release.md). It only words what the route already holds:
// it never picks, orders, counts or rewards anything, and it names no answer.
import { view, type Both, type Lang } from '../../briefing/state';
import type { MissionId } from '../../../missions/catalogue';
import type { Route } from '../../../learning/recommend';

/** The switch: off, the card is as it was before. */
export const STORY_NOTES = true;

const NOTES: Partial<Record<MissionId, Both>> = {
  'village.water.listen': { vi: 'Có người trong làng đang nhờ mang đồ.', en: 'Someone in the village is asking for something.' },
  'village.water.write': { vi: 'Cái giếng đang chờ một chữ.', en: 'The well is waiting for a character.' },
  'village.signs.read': { vi: 'Biển hiệu trong làng đang chờ người đọc.', en: 'The village signs are waiting to be read.' },
  'village.market.buysell': { vi: 'Quầy táo ở chợ đang đợi bạn.', en: 'The apple stall is waiting for you.' },
  'village.listen.recall': { vi: 'Có người muốn nhờ bạn nghe giúp một câu.', en: 'Someone has a line for you to hear.' },
  'village.read.recall': { vi: 'Có một mẩu giấy nhắn đang chờ bạn đọc.', en: 'A short note is waiting to be read.' },
  'village.pair.drink': { vi: 'Có người đi đường xa đang ngồi nghỉ.', en: 'A traveller is resting by the road.' },
  'village.pair.again': { vi: 'Có lời nhắn đang chờ bạn viết.', en: 'A message is waiting to be written.' },
  'village.pair.person': { vi: 'Có tấm biển cần nhìn lại cho kỹ.', en: 'A sign needs a second look.' },
  'village.pair.please': { vi: 'Nhà có khách đến chơi.', en: 'A guest has come to visit.' },
};
export const noteFor = (mission: MissionId): Both | null => STORY_NOTES ? NOTES[mission] ?? null : null;

/** What was done and left today, one line each (U08's recap). Empty when nothing was. */
export function dayLines(route: Route, title: (mission: MissionId) => Both | undefined, lang: Lang): string[] {
  if (!STORY_NOTES) return [];
  const items = route.items.flatMap(x => {
    const t = title(x.mission);
    return t && (x.status === 'done' || x.status === 'skipped') ? [{ id: x.mission, title: t, minutes: x.minutes, status: x.status }] : [];
  });
  return items.length ? view({ status: 'ready', version: 1, moment: 'recap', items, budget: null, rewards: [], permitted: [] }, lang).lines : [];
}
