// What tests/integration/local_storage.spec.ts puts in a blank page, to try the device's database in a real browser.
export { newSave } from '../../src/game/progress';
export { browserTabs, makeCoordinator } from '../../src/storage/coordinator';
export { openDb } from '../../src/storage/idb';
export { newSnapshot } from '../../src/storage/types';
