// The modules tools/build/lands.ts makes.
declare module 'virtual:lands' {
  export const lands: Record<number, () => Promise<{ default: import('../game/words').LandData }>>;
}
