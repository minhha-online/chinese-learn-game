// Where today's route is kept: in an account's own field, or among a guest's flags (prefs.ts).
import { account } from '../account/active';
import { marked, readRoute, type ItemStatus, type Route } from '../learning/recommend';
import { save, store } from '../play/play';

export const keptRoute = (): Route | null => readRoute(account ? account.keptRoute() : save.at.path_route);

export function keepRoute(route: Route): void {
  if (account) account.keepRoute(route); else { save.at.path_route = JSON.stringify(route); store(); }
}

/** Notes how one activity of the route stands, if the route has it. */
export function mark(mission: string, status: ItemStatus): void {
  const route = keptRoute();
  if (route?.items.some(x => x.mission === mission && x.status !== status)) keepRoute(marked(route, mission, status));
}
