// The page's first code: settle the account, where this build has accounts, then load the game.
import { accountsConfig } from './account/config';
import { askLost, lastAccount } from './account/lost';

/** Read here as well as in accountsConfig(), so that a build without accounts leaves their code out. */
const BUILT_IN = import.meta.env.VITE_ACCOUNTS === 'on' || import.meta.env.VITE_ACCOUNTS === 'test';

async function start(): Promise<void> {
  if (BUILT_IN && accountsConfig()) {
    try {
      const { openAccount } = await import('./account/boot');
      await openAccount();
    } catch (error) {
      // The guest's save and the account's are apart, so playing as a guest harms neither. A learner who was signed in
      // is asked first, or the guest game would look like their progress gone.
      console.error(error);
      const who = lastAccount();
      if (who) await askLost(who.email);
    }
  }
  await import('./main');
  if (BUILT_IN && accountsConfig()) (await import('./account/ingame')).wire();
}
void start();
