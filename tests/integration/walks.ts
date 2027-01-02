// The village's walks are on for everyone (src/walks/settings.json). A test of one walk turns the others off in the address,
// so that the walk's own button stands in the row by itself.
import settings from '../../src/walks/settings.json' with { type: 'json' };

/** The address, with every walk that it does not name turned off. */
export const alone = (query: string): string => query + Object.keys(settings).filter(n => !query.includes(`&${n}=`)).map(n => `&${n}=off`).join('');
