// The picnic of The Empty Seat (design/stage-9-plan.md): a meadow behind the village, a cloth under a tree, and a seat nobody sits on yet.
// Built when the player first goes in. What stands about is set by the step, so any step can be shown at once.
import { FONT } from '../fonts';
import * as THREE from 'three';
import { makeRng } from '../game/math';
import type { Loose } from '../game/types';
import { type Folk, type Kin, C, G, M, bake, ball, box, bucket, bunStall, canvasTex, cone, geo, hanziGeo, kin, lanternOn, many, mat, pill, ring, teaTable, tube, house, paintHanzi } from './models';
import { feelLittle, little } from './boss';
import { care, yard, type Care } from './clinic';
import { cat, dog } from './egg';
import { backLane, festival } from './fair';
import { KINS, feel, type Mood } from './house';
import { gear, reader, school, type Gear } from './school';
import { clockroom, counted, timepiece, type Timepiece } from './clock';
import { handset, wired, type Wired } from './phone';
import { afloat, riverbank, type Afloat, type Bank } from './river';
import { hotelHall, hotelProp, type HotelProp } from './hotel';
import { stopProp, stopSquare, type StopProp } from './stop';
import { crossingProp, crossroads, type CrossingProp } from './crossing';
import { classy, dayroom, type Classy, type Pupil } from './classphoto';
import { kitchen, kitchenProp, type KitchenProp } from './kitchen';
import { onemoreProp, type OnemoreProp } from './onemore';
import { doorBackdrop, doorProp, type DoorProp } from './door';
import { noodleProp, noodleStreet, type NoodleProp } from './noodle';
import { raceProp, sportsField, type RaceProp } from './race';
import { minuteProp, pharmacy, watch, type MinuteProp } from './minute';
import { airport, journeyProp, type JourneyProp } from './journey';
import { roomProp, zeroHall, type RoomProp } from './roomzero';
import { apartment, movingProp, type MovingProp } from './moving';
import { dinnerProp, diningRoom, type DinnerProp } from './dinner';
import { marketplace, marketProp, type MarketProp } from './cakestall';
import { puppetProp, workshopRoom, type PuppetProp } from './puppets';
import { animalPark, parkProp, type ParkProp } from './animalpark';
import { garden, seasonProp, type SeasonProp } from './seasons';
import { classProp, schoolYard, type ClassProp } from './sameclass';
import { library, libraryProp, type LibraryProp } from './library';
import { gym, sportsProp, type SportsProp } from './sports';
import { ward, wardProp, type WardProp } from './ward';
import { photoStudio, studioProp, type StudioProp } from './studio';
import { albumProp, kitchenWall, type AlbumProp } from './album';
import { paperProp, pressRoom, type PaperProp } from './newspaper';
import { officeProp, townOffice, type OfficeProp } from './office';
import { galaProp, galaStage, type GalaProp } from './gala';
import { ferryProp, quay, type FerryProp } from './ferry';
import { tallyProp, type TallyProp } from './tally';
import { pressProp, printRoom, type PressProp } from './press';
import { shutterProp, theatre, type ShutterProp } from './shutter';
import { portraitProp, wellSquare, type PortraitProp } from './portrait';
import { printsProp, type PrintsProp } from './prints';
import { atlasProp, type AtlasProp } from './atlas';
import { lastBusProp, type LastBusProp } from './lastbus';
import { tickingProp, type TickingProp } from './ticking';
import { junctionProp, type JunctionProp } from './junction';
import { airportProp, type AirportProp } from './airport';
import { innProp, type InnProp } from './inn';
import { parcelProp, type ParcelProp } from './parcel';
import { stampProp, type StampProp } from './stamp';
import { weatherProp, type WeatherProp } from './weather';
import { breakfastProp, type BreakfastProp } from './breakfast';
import { flavourProp, type FlavourProp } from './flavour';
import { pricesProp, type PricesProp } from './prices';
import { weightProp, type WeightProp } from './weight';
import { overtimeProp, type OvertimeProp } from './overtime';
import { manualProp, type ManualProp } from './manual';
import { uniformProp, type UniformProp } from './uniform';
import { familyProp, type FamilyProp } from './family';
import { toastProp, type ToastProp } from './toast';
import { bellProp, type BellProp } from './bell';
import { rollProp, type RollProp } from './rollcall';
import { nameProp, type NameProp } from './nickname';
import { examProp, type ExamProp } from './exam';
import { interviewProp, type InterviewProp } from './interview';
import { formProp, type FormProp } from './formdesk';
import { magazineProp, type MagazineProp } from './magazine';
import { matchProp, type MatchProp } from './match';
import { auditorium, recitalProp, type RecitalProp } from './recital';
import { backstage, backstageProp, type BackstageProp } from './backstage';
import { onair, onairProp, type OnairProp } from './onair';
import { weatherboardProp, type WeatherboardProp } from './weatherboard';
import { relayProp, type RelayProp } from './relay';
import { grove, groveProp, type GroveProp } from './grove';
import { channel, labelsProp, type LabelsProp } from './labels';
import { redProp, type RedProp } from './redannouncement';
import { surveyProp, type SurveyProp } from './survey';
import { apologyProp, type ApologyProp } from './apology';
import { bothEndsProp, type BothEndsProp } from './bothends';
import { twoRoutesProp, type TwoRoutesProp } from './tworoutes';
import { marginProp, type MarginProp } from './margin';
import { council, councilProp, type CouncilProp } from './council';
import { canteenProp, type CanteenProp } from './canteen';
import { diaryProp, type DiaryProp } from './diary';
import { carriage, mapProp, type MapProp } from './foldmap';
import { letterProp, sortingHall, type LetterProp } from './letter';
import { stationHall, stationProp, type StationProp, type StationState } from './land3stage30';
import { WEAR, WARES, shop, type Ware, type Wear } from './shop';
import { addPlace, cast, world } from './scene';
import { addedProp, isAdded, sceneHost, type Added } from './scenes';

export type Drink = 'tea' | 'milk' | 'water';
/** drink: what is in the hands. foam: milk above the lip. bite: an apple in the hands. bowl: a bowl of food. book: an open book in the hands. phone: a telephone receiver at the ear. full: the Word-Eater keeps its mouth shut over something. sit: legs crossed on the cloth. wears: what the Word-Eater has on. */
export interface Guest { x: number; z: number; /** Above the ground: on a landing of the stairs. */ y?: number; r?: number; mood?: Mood; drink?: Drink; foam?: boolean; bite?: boolean; bowl?: boolean; book?: boolean; phone?: boolean; full?: boolean; sit?: boolean; wears?: Wear }
/** eater: the Word-Eater, as small as a cat since the end of Land 1. mama: Xiaoming's mother. teacher: of the night school. doctor: of the hospital (Stage 15). keeper: of the clock tower. daughter, grandson: the keeper's (Stage 17). attendant: of the station (Stage 30). */
type Who = 'villager' | 'pigsy' | 'eater' | Folk | Kin;
/** Who stands where; whoever is not named is not there. Pigsy goes with the friends when he is not named. */
export const guests: Partial<Record<Who, Guest>> = {};
/** ricelow, two: only a little. ricehigh, heap: far too much. pot: a wok over a fire. */
export type Food = 'rice' | 'bread' | 'noodles' | 'dumplings' | 'dish' | 'ricelow' | 'ricehigh' | 'two' | 'heap' | 'pot';
/** A lantern with a name on it; a + behind the name adds how it is said, and without a name the paper is bitten. */
export type Lamp = `lamp${string}`;
/** A number tells several of one kind apart. */
export type Thing = TwoRoutesProp | ApologyProp | BothEndsProp | Lamp | Gear | Care | Timepiece | Wired | Afloat | StopProp | RaceProp | DoorProp | NoodleProp | HotelProp | Classy | MinuteProp | KitchenProp | 'mnseat1' | JourneyProp | OnemoreProp | LetterProp | StationProp | MapProp | CrossingProp | DiaryProp | CanteenProp | CouncilProp | MarginProp | SurveyProp | RedProp | LabelsProp | GroveProp | RelayProp | WeatherboardProp | OnairProp | BackstageProp | RecitalProp | MatchProp | MagazineProp | FormProp | InterviewProp | ExamProp | NameProp | RollProp | BellProp | ToastProp | FamilyProp | UniformProp | ManualProp | OvertimeProp | WeightProp | PricesProp | FlavourProp | BreakfastProp | WeatherProp | StampProp | ParcelProp | InnProp | AirportProp | JunctionProp | TickingProp | LastBusProp | AtlasProp | PrintsProp | PortraitProp | ShutterProp | PressProp | TallyProp | FerryProp | GalaProp | OfficeProp | PaperProp | AlbumProp | StudioProp | WardProp | SportsProp | LibraryProp | ClassProp | SeasonProp | ParkProp | PuppetProp | MarketProp | DinnerProp | MovingProp | RoomProp | `${'stopsign' | 'ticket' | 'bus' | 'metro' | 'taxi'}${1 | 2}` | `${'heatlow' | 'heatmid' | 'heathigh' | 'dayview' | 'nightview'}${1 | 2 | 3}` | `desk${1 | 2 | 3}` | Ware | `${Ware}${1 | 2 | 3}` | Food | `${Food}${1 | 2 | 3}` | Drink | 'apples' | 'buns' | 'cow' | 'cat' | 'dog' | 'home' | `${'cat' | 'dog' | 'home' | 'apples'}${1 | 2 | 3}` | 'spill' | 'hamper0' | 'hamper1' | 'hamper2' | 'hamper3';
/** Fails to compile when a thing of Stage 24 has the name of an older one: model() would show the older one. */
const apart: Extract<NoodleProp, Lamp | Gear | Care | Timepiece | Wired | Afloat | StopProp | RaceProp | DoorProp | HotelProp | Classy | MinuteProp | KitchenProp | Ware | Food | Drink> extends never ? true : false = true; void apart;
/** What stands where. open: a hamper with its lid up. crown: the cow is a guest now. */
export const spread = new Map<Thing | Added, { x: number; z: number; y?: number; r?: number; open?: boolean; crown?: boolean; size?: number }>();
/** The lantern at the end: the word on it, and how far it has risen, 0 to 1. The hour is as in setSky. */
export const evening: { word: string; rise: number; day: number } = { word: '', rise: 0, day: .4 };
/** Where all this stands (track: the sports field of the school, Stage 23): on the meadow, in the middle of the lantern festival, in the quiet lane behind it (Stage 11), in the tailor's shop (Stage 12), in the classroom of the night school (Stage 13), in the yard of the hospital (Stage 15), in the room behind the clock of the tower (Stage 16), on the bank of the river (Stage 18), at the village well bus stop (Stage 19), at the chalk doorway on the bus (Stage 20), in the street that unrolls at lunchtime (Stage 24), in the pharmacy (Stage 25), in the first driver's kitchen (Stage 26, where unfold is the street outside), in the hotel inside a bag (Stage 21), in the classroom of An's school by day (Stage 22), in the sorting hall under the well (Stage 29), at the departure board and tiny platform (Stage 30, where station is how these are), in the carriage under the folding map (Stage 31), at the zebra crossing in a photograph (Stage 32), or in the hotel with a room zero (Stage 33), or in the house that came out of a suitcase (Stage 34), or in the dining room of the empty chair (Stage 35), or in the market of the cake by the half kilo (Stage 36), or in the puppet workshop (Stage 37), or in the animal park (Stage 38), or in the garden of the four seasons (Stage 39), or in the yard of the school whose class never leaves (Stage 40), or in the library (Stage 41), or on the sports ground (Stage 42), or in the clinic ward (Stage 43), or in the photo studio (Stage 44), or in the kitchen with the album (Stage 45), or in the room of the newspaper (Stage 46), or in the town office (Stage 47), or at the gala (Stage 48), or on the quay (Stage 49), or in the print shop (Stage 51), or in the hall of the invitation (Stage 52), or in the square by the well (Stage 53). pupil: how the one outside its window is seen. bank: how it is at the river. robe: the coat still hangs in the shop's window. ticks: when the clock began to run again, or null while it stands. unfold: how far the paper bus ticket strip has unrolled (0..3). hotel: whether the upstairs luggage-rack hotel lights up. */
export const scenery: { now: 'field' | 'fair' | 'lane' | 'shop' | 'school' | 'yard' | 'clock' | 'river' | 'stop' | 'door' | 'noodle' | 'hotel' | 'class' | 'track' | 'chemist' | 'kitchen' | 'airport' | 'sorting' | 'station' | 'carriage' | 'crossing' | 'zero' | 'flat' | 'dining' | 'market' | 'puppets' | 'zoo' | 'seasons' | 'campus' | 'library' | 'gym' | 'ward' | 'studio' | 'album' | 'press' | 'office' | 'gala' | 'quay' | 'printshop' | 'shutter' | 'factory' | 'portrait' | 'recital' | 'backstage' | 'onair' | 'grove' | 'channel' | 'council'; /** Whether the lamps of the hotel have power, and what hangs at the end of its corridor (Stage 33). */ power: boolean; corridor: 'photo' | 'bare' | 'door'; pupil: Pupil; /** How high Wukong flies (Stage 27), 0 on the ground. */ fly: number; robe: boolean; ticks: number | null; unfold: number; hotel: boolean; /** The Word-Eater has its paw on the clocks of the pharmacy (Stage 25). */ paw: boolean; bank: Bank; station: StationState } = { now: 'field', power: true, corridor: 'photo', pupil: 0, fly: 0, robe: true, ticks: null, unfold: 0, hotel: false, paw: false, bank: { rain: false, roof: '', fleet: false }, station: { barrier: false, plane: false, clock: '8:15', rewind: false, photo: false } };
/** The empty seat, in the middle of the cloth. */
export const SEAT = { x: 0, z: -3.3 };

export interface PicnicPlace { root: THREE.Group; solids: number[][]; bounds: { x: number; z: number; r: number }; draw: (t: number) => void }

const live = <T extends THREE.Object3D>(o: T): T => { o.userData.live = true; return o; };
/** Joins a moving group's own parts into few meshes. */
const pack = <T extends THREE.Object3D>(o: T): T => { o.userData.live = false; bake(o); return live(o); };
const MILK = 0xfffdf4, WICKER = 0xc99a50, APPLE = 0xd8342b;
const POUR: Record<Drink, number> = { tea: 0xb5722a, milk: MILK, water: C.water };

function apple(g: THREE.Object3D, x: number, y: number, z: number, r = .19): void { M(g, ball(r, 14), APPLE, x, y, z, 0, 0, 0, [1.05, .95, 1.05]); M(g, tube(.015, .015, .1, 5), C.dark, x, y + r, z, .2); M(g, ball(.05, 8), 0x6fae4a, x + .06, y + r + .03, z, 0, 0, 0, [1.4, .4, .8]); }
function hamper(): THREE.Group {
  const g = new THREE.Group(); M(g, box(1.5, .8, 1), WICKER, 0, .4, 0); for (const y of [.2, .42, .64]) M(g, box(1.54, .05, 1.04), 0xa87a38, 0, y, 0); for (const x of [-.5, 0, .5]) M(g, box(.05, .8, 1.03), 0xa87a38, x, .4, 0);
  pack(g); const lid = g.userData.lid = live(G(g, 0, .82, -.5)) as THREE.Group; M(lid, box(1.58, .12, 1.08), 0xb98842, 0, .04, .5); M(lid, box(.3, .1, .08), C.verm, 0, .02, 1.05); pack(lid); return g;
}
/** A cow that has no idea why it was invited. */
function cow(): THREE.Group {
  const g = new THREE.Group(), white = 0xfbf5ea, black = 0x3a2a30, pink = 0xf2a8a0;
  M(g, pill(.62, 1.05), white, 0, 1.25, 0, Math.PI / 2); for (const [x, y, z, r] of [[.45, 1.5, .2, .36], [-.48, 1.35, -.35, .4], [.2, 1.72, -.5, .32]]) M(g, ball(r, 14), black, x, y, z, 0, 0, 0, [.7, .75, 1]);
  for (const x of [-.32, .32]) for (const z of [-.6, .6]) { M(g, tube(.13, .11, .85, 10), white, x, .5, z); M(g, tube(.12, .13, .16, 10), C.ink, x, .08, z); }
  M(g, ball(.24, 14), pink, 0, .72, -.45, 0, 0, 0, [1, .7, 1]); M(g, tube(.03, .03, .8, 6), white, 0, 1.2, -1.2, .25); M(g, ball(.1, 10), black, 0, .8, -1.32); pack(g);
  const h = g.userData.head = live(G(g, 0, 1.75, 1.05)) as THREE.Group;
  M(h, ball(.4, 18), white, 0, 0, .1, 0, 0, 0, [.9, 1.05, .95]); M(h, ball(.3, 16), pink, 0, -.2, .42, 0, 0, 0, [1.1, .75, .8]); for (const s of [-1, 1]) { M(h, ball(.04, 8), black, s * .1, -.18, .66); M(h, ball(.07, 10), C.ink, s * .19, .1, .43, 0, 0, 0, [1, 1.4, .6]); M(h, ball(.18, 12), s < 0 ? black : white, s * .47, .1, .02, 0, 0, s * -.4, [1.3, .6, .5]); M(h, cone(.07, .26, 8), 0xe6d3a8, s * .2, .47, .05, 0, 0, s * -.35); }
  pack(h); const crown = g.userData.crown = live(G(h, 0, .4, .1)) as THREE.Group; M(crown, ring(.31, .05, 20), 0x5fa85a, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 8; i++) { const a = i * .785; M(crown, ball(.1, 8), [0xf28fae, 0xf2b32c, 0xffffff][i % 3], Math.sin(a) * .31, .04, Math.cos(a) * .31); } pack(crown);
  return g;
}
const table = (g: THREE.Group): void => { M(g, tube(.62, .62, .1, 22), C.wood, 0, .7, 0); M(g, tube(.1, .28, .7, 12), C.dark, 0, .35, 0); };
const MADE: Record<string, () => THREE.Group> = {
  tea: teaTable, buns: bunStall, cow, hamper, cat, dog,
  home() { const g = new THREE.Group(), h = house(0xf3dcb0); h.scale.setScalar(.42); g.add(h); return g; },
  spill() { const g = new THREE.Group(); for (const [x, z] of [[-1.1, .1], [-.75, .75], [-.3, .35], [.35, .8], [.7, .2], [1.15, .65], [.1, 1.2]]) apple(g, x, .19, z); return g; },
  water() { const g = new THREE.Group(); table(g); const b = bucket(); b.position.y = .75; g.add(b); return g; },
  milk() { const g = new THREE.Group(); table(g); M(g, tube(.2, .3, .5, 18), 0xe8eef6, -.12, 1, 0); M(g, tube(.24, .2, .16, 18), 0xe8eef6, -.12, 1.3, 0); M(g, tube(.21, .21, .03, 18), MILK, -.12, 1.38, 0); M(g, ring(.17, .035, 16), C.blue, -.44, 1.08, 0); M(g, tube(.13, .1, .24, 14), 0xe8eef6, .34, .87, .15); M(g, tube(.11, .11, .02, 14), MILK, .34, .99, .15); return g; },
  apples() { const g = new THREE.Group(); table(g); M(g, tube(.5, .36, .26, 20), WICKER, 0, .87, 0); for (const [x, y, z] of [[0, 1.06, 0], [.27, 1.04, .1], [-.27, 1.04, .08], [.08, 1.04, -.28], [-.05, 1.05, .28], [.02, 1.32, .03]]) apple(g, x, y, z); return g; },
};
/** Rice in a bowl; h: how high it is heaped. */
const rice = (h: number, r = .4, lumps: number[][] = []) => (): THREE.Group => { const g = new THREE.Group(); table(g); M(g, tube(r + .05, r * .55, .3, 22), 0xe8eef6, 0, .9, 0); M(g, ring(r + .05, .025, 24), C.blue, 0, 1.05, 0, Math.PI / 2); M(g, ball(r, 20), 0xffffff, 0, 1.03, 0, 0, 0, 0, [1, h, 1]); for (const [x, y, z, b] of lumps) M(g, ball(b, 16), 0xffffff, x, 1.03 + y, z); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = .25 + (i % 3) * .22; M(g, pill(.022, .05), 0xe9e2cf, Math.sin(a) * r * k, 1.04 + r * h * Math.sqrt(1 - k * k), Math.cos(a) * r * k, 1.3, a, 0); } return g; };
/** Dumplings on a plate, each at its place. */
const dumplings = (at: number[][]) => (): THREE.Group => { const g = new THREE.Group(); table(g); M(g, tube(.6, .42, .08, 26), 0xe8eef6, 0, .8, 0); M(g, ring(.6, .025, 26), C.verm, 0, .84, 0, Math.PI / 2);
  for (const [x, y, z, a = 0] of at) { const d = G(g, x, y, z); d.rotation.y = a; M(d, ball(.17, 14), 0xfff0d2, 0, 0, 0, 0, 0, 0, [1.3, .75, .8]); for (let i = -2; i < 3; i++) M(d, ball(.045, 8), 0xecd09a, i * .075, .12 - Math.abs(i) * .02, 0, 0, 0, 0, [.8, 1, 1.5]); } return g; };
const RING = (n: number, r: number, y: number, t = 0): number[][] => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + t; return [Math.sin(a) * r, y, Math.cos(a) * r, a]; });
Object.assign(MADE, {
  rice: rice(.75), ricelow: rice(.22, .26), ricehigh: rice(1.05, .5, [[-.16, .42, .1, .3], [.18, .4, -.06, .28], [0, .66, 0, .27], [.05, .92, .02, .17]]), dumplings: dumplings([...RING(5, .36, .95), [0, 1.02, 0]]), two: dumplings([[-.2, .95, 0, .3], [.22, .95, .06, -.4]]), heap: dumplings([...RING(7, .42, .95), ...RING(5, .3, 1.17, .4), ...RING(3, .17, 1.39), [0, 1.58, 0]]),
  bread() { const g = new THREE.Group(); table(g); M(g, box(1.05, .06, .6), 0xb98842, 0, .78, 0); M(g, pill(.22, .5), 0xd08a3c, 0, 1, 0, 0, 0, Math.PI / 2, [1, 1, 1.1]); for (const x of [-.24, 0, .24]) M(g, pill(.03, .2), 0xf6dba6, x, 1.21, 0, Math.PI / 2, 0, .4); return g; },
  noodles() { const g = new THREE.Group(); table(g); M(g, tube(.5, .28, .34, 22), C.verm, 0, .92, 0); M(g, tube(.45, .45, .03, 22), 0xc98a3a, 0, 1.08, 0); for (const [x, z, r] of [[0, 0, .33], [.1, .06, .22], [-.1, .02, .24], [.02, -.1, .26], [0, .1, .14]]) M(g, ring(r, .035, 22), 0xffe08a, x, 1.12 + r * .12, z, Math.PI / 2 + x); for (const x of [.1, .22]) M(g, tube(.018, .024, 1.1, 6), C.dark, x, 1.42, .05, .35, 0, -.45); M(g, ball(.09, 10), 0x5fa85a, -.2, 1.16, .22, 0, 0, 0, [1.4, .4, 1]); return g; },
  dish() { const g = new THREE.Group(); table(g); M(g, tube(.6, .42, .08, 26), 0xe8eef6, 0, .8, 0); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = i / 11 * .42; M(g, ball(.17, 10), [0x5fa85a, 0x86c46a, 0x3f8a4a][i % 3], Math.sin(a) * r, .96 + (1 - r) * .16, Math.cos(a) * r, a, a, 0, [1.3, .4, .8]); } for (const [x, z] of [[.2, .2], [-.24, .06], [.05, -.22]]) M(g, ball(.08, 10), C.verm, x, 1.12, z); return g; },
  pot() { const g = new THREE.Group(); for (let i = 0; i < 7; i++) { const a = i * .9; M(g, ball(.2, 8), 0x8d8aa6, Math.sin(a) * .55, .14, Math.cos(a) * .55); } for (const [x, z, h] of [[0, 0, .5], [.2, .1, .38], [-.2, .06, .4]]) M(g, cone(.14, h, 7), mat(0xff8a2a, { glow: .8 }), x, .3, z); M(g, tube(.72, .4, .34, 24), C.ink, 0, .72, 0); M(g, tube(.64, .64, .03, 24), 0xc98a3a, 0, .88, 0); for (const x of [-.8, .8]) M(g, ring(.12, .035, 14), C.ink, x, .84, 0); return g; },
});
Object.assign(MADE, WARES);
const SAID: Record<string, string> = { 小月: 'Xiǎoyuè', 小雪: 'Xiǎoxuě', 小雨: 'Xiǎoyǔ', 小天: 'Xiǎotiān' };
/** A lantern on a stand, with a sheet of paper for the name. */
function nameLamp(text: string): THREE.Group {
  const g = new THREE.Group(), name = text.replace('+', ''), py = text.endsWith('+') ? SAID[name] : '';
  M(g, tube(.4, .5, .12, 18), C.wood, 0, .06, 0); M(g, tube(.06, .08, .9, 8), C.verm, 0, .5, 0); M(g, ball(.62, 20), mat(0xff5a34, { glow: .75 }), 0, 1.4, 0, 0, 0, 0, [1.1, .95, .8]); for (const y of [.83, 1.97]) M(g, tube(.3, .3, .12, 16), C.gold, 0, y, 0);
  const map = canvasTex(384, 256, c => {
    c.fillStyle = '#fff4d2'; c.fillRect(0, 0, 384, 256); c.strokeStyle = '#c9a34e'; c.lineWidth = 12; c.strokeRect(6, 6, 372, 244);
    [...name].forEach((ch, i, l) => paintHanzi(c, ch, 192 + (i - (l.length - 1) / 2) * 160, py ? 104 : 128, py ? 148 : 168, '#5a1020'));
    if (py) { c.fillStyle = '#5a1020'; c.font = `600 46px ${FONT}`; c.textAlign = 'center'; c.fillText(py, 192, 224); }
    if (!name) { c.fillStyle = '#7a1c20'; for (const [x, y, r] of [[384, 40, 62], [384, 118, 58], [340, 0, 56], [262, 0, 34]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  });
  live(M(g, geo('nametag', () => new THREE.PlaneGeometry(1.38, .92)), mat(0xffffff, { k: 'tag' + text, map }), 0, 1.4, .56)); return g;
}
const made = new Map<Thing | Added, THREE.Group>();
/** A prop of a scene a stage added (world/scenes.ts). One that breathes is left as it is; the others are packed. */
function addedModel(k: Added): THREE.Group {
  const g = addedProp(k); if (!g.userData.breathe) pack(g); g.visible = false; world.add(g); made.set(k, g); return g;
}
/** The model of a thing, made at the first call. */
function model(k: Thing | Added): THREE.Group {
  if (isAdded(k)) return made.get(k) ?? addedModel(k);
  let g = made.get(k);
  if (!g) { const what = counted(k) || k.startsWith('l30') || k.startsWith('mvdust') ? k : k.replace(/\d/, ''); g = what.startsWith('lamp') ? nameLamp(what.slice(4)) : gear(what) ?? care(what) ?? timepiece(what) ?? wired(what) ?? afloat(what) ?? stopProp(what) ?? raceProp(what) ?? doorProp(what) ?? noodleProp(what) ?? hotelProp(what) ?? classy(what) ?? minuteProp(what) ?? kitchenProp(what) ?? journeyProp(what) ?? onemoreProp(what) ?? letterProp(what) ?? stationProp(what) ?? mapProp(what) ?? crossingProp(what) ?? roomProp(what) ?? movingProp(what) ?? dinnerProp(what) ?? marketProp(what) ?? puppetProp(what) ?? parkProp(what) ?? seasonProp(what) ?? classProp(what) ?? libraryProp(what) ?? sportsProp(what) ?? wardProp(what) ?? studioProp(what) ?? albumProp(what) ?? paperProp(what) ?? officeProp(what) ?? galaProp(what) ?? ferryProp(what) ?? tallyProp(what) ?? pressProp(what) ?? shutterProp(what) ?? portraitProp(what) ?? printsProp(what) ?? atlasProp(what) ?? lastBusProp(what) ?? tickingProp(what) ?? junctionProp(what) ?? airportProp(what) ?? innProp(what) ?? parcelProp(what) ?? stampProp(what) ?? weatherProp(what) ?? breakfastProp(k) ?? flavourProp(k) ?? pricesProp(k) ?? weightProp(k) ?? overtimeProp(k) ?? manualProp(k) ?? uniformProp(k) ?? familyProp(k) ?? toastProp(k) ?? apologyProp(k) ?? bothEndsProp(k) ?? twoRoutesProp(k) ?? bellProp(k) ?? rollProp(k) ?? nameProp(k) ?? examProp(what) ?? interviewProp(k) ?? formProp(k) ?? magazineProp(k) ?? matchProp(k) ?? recitalProp(k) ?? backstageProp(k) ?? onairProp(k) ?? weatherboardProp(k) ?? relayProp(k) ?? groveProp(k) ?? labelsProp(k) ?? redProp(k) ?? surveyProp(k) ?? marginProp(k) ?? councilProp(k) ?? canteenProp(k) ?? diaryProp(k) ?? MADE[what](); if (!/^(om|mn|kn|jy|lt|mp|zc|rz|mv|dn|ck|tl|pk|fs|cg|lb|gm|wd|zl|al|np|tw|gl|fy|cp|iv|gw)/.test(what) && !['cow', 'hamper', 'cat', 'dog', 'stopsign', 'pigdoor', 'portersleep', 'thisone'].includes(what)) pack(g); g.visible = false; world.add(g); made.set(k, g); }
  return g;
}

function build(): PicnicPlace {
  const root = new THREE.Group(), field = new THREE.Group(), rnd = makeRng(97), px = (v: number): number => (v + 20) * 25.6;
  const map = canvasTex(1024, 1024, c => {
    c.fillStyle = '#8fb860'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 560; i++) { c.fillStyle = ['rgba(210,225,130,.25)', 'rgba(70,125,70,.18)', 'rgba(245,220,130,.14)'][i % 3]; c.beginPath(); c.ellipse(rnd() * 1024, rnd() * 1024, 10 + rnd() * 34, 8 + rnd() * 20, rnd() * 3, 0, 7); c.fill(); }
    // The cloth: red and cream squares.
    const s = 26; for (let y = 0; y < 6; y++) for (let x = 0; x < 13; x++) { c.fillStyle = (x + y) % 2 ? '#fff1cf' : '#d8564a'; c.fillRect(px(-6.6) + x * s * 1.02, px(-5.9) + y * s, s * 1.03, s + 1); }
    c.strokeStyle = '#a93a34'; c.lineWidth = 5; c.strokeRect(px(-6.6), px(-5.9), 13 * s * 1.02, 6 * s);
  });
  M(field, geo('pcground', () => new THREE.PlaneGeometry(40, 40)), mat(0xffffff, { k: 'picnic', map }), 0, 0, 0, -Math.PI / 2).castShadow = false;
  M(field, geo('mplain', () => new THREE.CircleGeometry(95, 40)), 0x8fb860, 0, -.05, 0, -Math.PI / 2).castShadow = false;
  // The old tree over the cloth, flowers, a wood around the meadow, and hills.
  M(field, tube(.34, .55, 3.6, 10), C.wood, 5.9, 1.8, -7.4); for (const [x, y, z, r] of [[5.9, 4.6, -7.4, 2], [4.4, 4.2, -7, 1.4], [7.5, 4.1, -7.7, 1.5], [5.6, 5.8, -7.9, 1.4]]) M(field, ball(r, 14), 0x5fa85a, x, y, z);
  const bloom: number[][] = []; for (let i = 0; i < 130; i++) { const a = rnd() * 6.283, r = 7.4 + rnd() * 9; bloom.push([Math.sin(a) * r, .12, Math.cos(a) * r, .07 + rnd() * .06]); } [0xffffff, 0xf2b32c, 0xf28fae].forEach((col, k) => many(field, ball(1, 7), col, bloom.filter((_, i) => i % 3 === k)));
  const trees: number[][] = []; for (let i = 0; i < 300 && trees.length < 36; i++) { const a = rnd() * 6.283, r = 15 + rnd() * 14, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > 6 && Math.abs(x) < 9 || trees.some(p => Math.hypot(p[0] - x, p[2] - z) < 2.4)) continue; trees.push([x, 0, z, .9 + rnd() * .6, rnd() * 6]); }
  const up = (y: number, k = 1): number[][] => trees.map(p => [p[0], y * p[3], p[2], p[3] * k, p[4]]); many(field, tube(.13, .22, 1.6, 7), C.wood, up(.8), 1); many(field, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x5fa85a, up(2.4, 1.35), 1); many(field, geo('ico', () => new THREE.IcosahedronGeometry(1, 1)), 0x86c46a, up(3.2, .9), 1);
  many(field, ball(1, 14), 0x7fa86a, Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283 + rnd() * .3; return [Math.sin(a) * (48 + rnd() * 9), -3, Math.cos(a) * (48 + rnd() * 9), 11 + rnd() * 5, 0, 8 + rnd() * 6]; }));
  // Lanterns on a string, and the seat.
  for (let i = 0; i < 8; i++) lanternOn(field, -6.4 + i * 1.75, 4.5 - Math.sin((i + .5) / 8 * Math.PI) * .7, -6.3); for (const x of [-7.4, 7.2]) M(field, tube(.07, .09, 4.9, 8), C.wood, x, 2.45, -6.3);
  M(field, tube(.62, .7, .22, 24), 0x8a3a6a, SEAT.x, .12, SEAT.z); M(field, ring(.62, .06, 26), C.gold, SEAT.x, .22, SEAT.z, Math.PI / 2);
  root.add(bake(field)); const fair = festival(), lane = backLane(), tailors = shop(), classroom = school(), hospital = yard(), tower = clockroom(), river = riverbank(), track = sportsField(), stop = stopSquare(), doorway = doorBackdrop(), street = noodleStreet(), hall = hotelHall(), dayclass = dayroom(), chemist = pharmacy(), galley = kitchen(), port = airport(), sorting = sortingHall(), station = stationHall(), wagon = carriage(), zebra = crossroads(), zero = zeroHall(), flat = apartment(), dining = diningRoom(), stalls = marketplace(), puppets = workshopRoom(), zoo = animalPark(), seasons = garden(), campus = schoolYard(), reading = library(), sports = gym(), clinic = ward(), studioRoom = photoStudio(), album = kitchenWall(), press = pressRoom(), office = townOffice(), gala = galaStage(), docks = quay(), printer = printRoom(), folds = theatre(), wellside = wellSquare(), concert = auditorium(), wings = backstage(), radioRoom = onair(), wood = grove(), riverRoom = channel(), meetingHall = council(); root.add(meetingHall, riverRoom, wood, radioRoom, wings, concert, wellside, folds, printer, docks, gala, office, press, album, studioRoom, clinic, sports, reading, campus, seasons, zoo, puppets, stalls, dining, flat, zero, zebra, wagon, station, sorting, galley, street, dayclass, port, hall, fair, lane, tailors, classroom, hospital, tower, river, stop, doorway, track, chemist);

  const family = new Map<Kin | Folk, THREE.Group>(), someone = (k: Kin | Folk): THREE.Group => { let f = family.get(k); if (!f) { f = live(kin(k)); root.add(f); family.set(k, f); } return f; };
  const cups = Object.fromEntries((Object.keys(POUR) as Drink[]).map(k => { const g = live(new THREE.Group()); M(g, tube(.17, .11, .22, 14), C.cream, 0, 0, 0); M(g, tube(.15, .15, .02, 14), POUR[k], 0, .11, 0); root.add(pack(g)); return [k, g]; })) as unknown as Record<Drink, THREE.Group>;
  const bite = live(new THREE.Group()); apple(bite, 0, 0, 0, .24); root.add(pack(bite));
  const bowl = live(new THREE.Group()); M(bowl, tube(.22, .12, .2, 18), 0xe8eef6, 0, 0, 0); M(bowl, ball(.19, 14), 0xffffff, 0, .09, 0, 0, 0, 0, [1, .5, 1]); root.add(pack(bowl));
  const books = Array.from({ length: 5 }, () => { const o = live(new THREE.Group()); o.add(...reader().children); root.add(pack(o)); return o; }); // several people read at once
  const calls = Array.from({ length: 3 }, () => { const o = live(handset()); root.add(pack(o)); return o; }); // who is on the telephone
  const eater = little(); root.add(eater.root);
  const clothes = Object.fromEntries(Object.entries(WEAR).map(([k, f]) => { const g = live(f()); eater.j.b.add(pack(g)); return [k, g]; })) as Record<Wear, THREE.Group>;
  const foam = live(new THREE.Group()); M(foam, pill(.075, .26), MILK, 0, 0, 0, 0, 0, Math.PI / 2); root.add(pack(foam));
  const steam = Array.from({ length: 3 }, () => { const p = live(M(root, ball(.075, 8), mat(0xffffff, { glow: .3 }))); p.castShadow = false; return p; });
  const lamp = live(new THREE.Group()); lanternOn(lamp, 0, 0, 0); pack(lamp); lamp.scale.setScalar(3.4); root.add(lamp);
  const words = new Map<string, THREE.Group>();
  const written = (w: string): THREE.Group => { let g = words.get(w); if (!g) { g = live(new THREE.Group()); [...w].forEach((ch, i, l) => M(g!, hanziGeo(ch), mat(0xfff1cf, { glow: .8 }), (i - (l.length - 1) / 2) * .62, 0, 0, 0, 0, 0, .62)); root.add(g); words.set(w, g); } return g; };
  const added = sceneHost(root);
  addPlace(root);

  return {
    root, solids: [[5.9, -7.4, .7]], bounds: { x: 0, z: 0, r: 8.6 },
    draw: t => {
      added(scenery.now, t);
      field.visible = scenery.now === 'field'; fair.visible = scenery.now === 'fair'; lane.visible = scenery.now === 'lane'; tailors.visible = scenery.now === 'shop'; classroom.visible = scenery.now === 'school'; hospital.visible = scenery.now === 'yard'; tower.visible = scenery.now === 'clock'; river.visible = scenery.now === 'river'; if (river.visible) river.userData.flow(t, scenery.bank); stop.visible = scenery.now === 'stop'; track.visible = scenery.now === 'track'; doorway.visible = scenery.now === 'door'; street.visible = scenery.now === 'noodle'; hall.visible = scenery.now === 'hotel'; chemist.visible = scenery.now === 'chemist'; galley.visible = scenery.now === 'kitchen'; if (galley.visible) galley.userData.run(t, scenery.unfold); tailors.userData.robe.visible = scenery.robe;
      if (tower.visible) { if (scenery.ticks === 0) scenery.ticks = t; tower.userData.run(t, scenery.ticks === null ? null : Math.min(1, (t - scenery.ticks) / 2) + Math.max(0, t - scenery.ticks - 2) / 60); }
      dayclass.visible = scenery.now === 'class'; if (dayclass.visible) dayclass.userData.pupil(t, scenery.pupil);
      zebra.visible = scenery.now === 'crossing'; if (zebra.visible) zebra.userData.run(t, !!guests.cyclist);
      station.visible = scenery.now === 'station'; if (station.visible) station.userData.set(t, scenery.station);
      if (stop.visible) stop.userData.unfold(t, scenery.unfold);
      zero.visible = scenery.now === 'zero'; if (zero.visible) zero.userData.power(t, scenery.power, scenery.corridor);
      flat.visible = scenery.now === 'flat';
      dining.visible = scenery.now === 'dining'; if (dining.visible) dining.userData.run(t);
      stalls.visible = scenery.now === 'market'; if (stalls.visible) stalls.userData.run(t);
      puppets.visible = scenery.now === 'puppets'; if (puppets.visible) puppets.userData.run(t);
      zoo.visible = scenery.now === 'zoo'; if (zoo.visible) zoo.userData.run(t);
      seasons.visible = scenery.now === 'seasons';
      campus.visible = scenery.now === 'campus';
      reading.visible = scenery.now === 'library';
      sports.visible = scenery.now === 'gym';
      clinic.visible = scenery.now === 'ward'; if (clinic.visible) clinic.userData.run(t);
      studioRoom.visible = scenery.now === 'studio'; if (studioRoom.visible) studioRoom.userData.run(t);
      album.visible = scenery.now === 'album';
      press.visible = scenery.now === 'press'; if (press.visible) press.userData.run(t);
      office.visible = scenery.now === 'office';
      gala.visible = scenery.now === 'gala';
      docks.visible = scenery.now === 'quay'; if (docks.visible) docks.userData.run(t);
      printer.visible = scenery.now === 'printshop' || scenery.now === 'factory'; if (printer.visible) printer.userData.run(t, scenery.now === 'factory');
      meetingHall.visible = scenery.now === 'council'; if (meetingHall.visible) meetingHall.userData.run(t);
      riverRoom.visible = scenery.now === 'channel'; if (riverRoom.visible) riverRoom.userData.run(t);
      wood.visible = scenery.now === 'grove'; if (wood.visible) wood.userData.run(t);
      radioRoom.visible = scenery.now === 'onair'; if (radioRoom.visible) radioRoom.userData.run(t);
      wings.visible = scenery.now === 'backstage'; if (wings.visible) wings.userData.run(t);
      concert.visible = scenery.now === 'recital';
      folds.visible = scenery.now === 'shutter'; if (folds.visible) folds.userData.run(t);
      wellside.visible = scenery.now === 'portrait'; if (wellside.visible) wellside.userData.run(t);
      wagon.visible = scenery.now === 'carriage'; if (wagon.visible) wagon.userData.run(t);
      sorting.visible = scenery.now === 'sorting'; if (sorting.visible) sorting.userData.run(t);
      port.visible = scenery.now === 'airport'; if (port.visible) port.userData.run(t);
      if (chemist.visible) chemist.userData.run(t, scenery.paw || watch.held);
      if (doorway.visible) doorway.userData.glow(t, scenery.hotel);
      for (const o of [...Object.values(cups), ...steam, bite, bowl, foam, lamp, ...books, ...calls, ...words.values()]) o.visible = false;
      for (const [k, f] of family) f.visible = !!guests[k];
      let held = 0, called = 0; const e = guests.eater; eater.root.visible = !!e;
      if (e) {
        const mood = e.mood === 'cheer' ? 'cheer' : e.mood === 'wave' ? 'talk' : e.mood ? 'sad' : '', r = e.r ?? 0;
        eater.root.position.set(e.x, (e.y ?? 0) + (mood === 'cheer' ? Math.abs(Math.sin(t * 6)) * .25 : 0), e.z); eater.root.rotation.y = r + (e.full ? Math.sin(t * 5) * .1 : 0); feelLittle(eater.j, mood, t);
        eater.j.b.scale.x = e.full ? 1.18 : 1; eater.j.mouth.visible = !e.full; for (const [k, o] of Object.entries(clothes)) o.visible = e.wears === k;
        const cup = e.drink ? cups[e.drink] : null; if (cup) { cup.visible = true; cup.position.set(e.x + Math.sin(r) * .78, .62, e.z + Math.cos(r) * .78); cup.rotation.y = r; cup.scale.setScalar(1.1); }
        if (e.book) { const o = books[held++]; o.visible = true; o.position.set(e.x + Math.sin(r) * .86, .44, e.z + Math.cos(r) * .86); o.rotation.y = r; o.scale.setScalar(1.15); }
      }
      for (const k of ['medalist', 'villager', 'pigsy', 'operator', 'dispatcher', 'hiker', 'rider', 'mama', 'tailor', 'teacher', 'doctor', 'keeper', 'daughter', 'grandson', 'an', 'cook', 'chemist', 'porter', 'tian', 'yu', 'granny', 'grandpa', 'sister', 'swimmer', 'attendant', 'seller', 'cyclist', 'carman', 'clerk', 'mover', 'chef', 'baker', 'ranger', 'panda', 'gardener', 'principal', 'messenger', 'librarian', 'runner', 'nurse', 'matron', 'painter', 'linsis', 'editor', 'manager', 'townclerk', 'visitor', 'lin', 'headmaster', 'likeness', 'conductor', 'clockmaker', 'officer', 'groundcrew', 'innkeeper', 'courier', 'guide', 'forecaster', 'teaseller', 'printer', 'nainai', 'postman', 'postlady', 'translator', 'graduate', 'examiner', 'professor', 'graduate', 'singer', 'pianist', 'stagehand', 'stager', 'comic', 'reporter', 'operator', 'graduate', 'warden', 'announcer', 'graduate', 'nightcourier', 'lawyer', 'diarist', ...KINS] as const) {
        const a = guests[k]; if (k === 'villager') cast[k].visible = !!a; if (!a) continue;
        const f = k === 'villager' || k === 'pigsy' ? cast[k] : someone(k); f.visible = true;
        const r = a.r ?? 0, size = f.scale.x, j: Loose = f.userData.j, out = (d: number, y: number, o: THREE.Object3D): void => { o.visible = true; o.position.set(a.x + Math.sin(r) * d * size, y * size, a.z + Math.cos(r) * d * size); o.rotation.y = r; o.scale.setScalar(Math.max(size, .72)); };
        f.position.set(a.x, (a.y ?? 0) - (a.sit ? .42 * size : 0), a.z); f.rotation.y = r; feel(f, a.mood ?? '', t);
        if (a.drink || a.bite || a.bowl || a.book) { j.armL.rotation.set(-1.5, 0, .45); if (!j.staff) j.armR.rotation.set(-1.5, 0, -.45); out(.62, (a.foam ? .92 : 1.12) + Math.sin(t * 2) * .02, a.drink ? cups[a.drink] : a.bowl ? bowl : a.book ? books[held++] : bite); }
        if (a.phone) { const o = calls[called++]; j.armL.rotation.set(-2.5, 0, .1); j.body.add(o); o.visible = true; o.position.set(-.43, 1.5, .08); o.rotation.set(0, 0, .12); o.scale.setScalar(1); }
        if (a.drink === 'tea' && a.mood === 'cheer') steam.forEach((p, i) => { const u = (t * .5 + i / 3) % 1; p.visible = true; p.position.set(a.x + Math.sin(r) * .62 * size + Math.sin(t * 2 + i * 2) * .06, (1.35 + u * .8) * size, a.z + Math.cos(r) * .62 * size); p.scale.setScalar(.4 + u * .8); });
        if (a.foam) { f.rotation.y = r + Math.sin(t * 6) * .28; out(.5, 1.36, foam); foam.position.x = a.x + Math.sin(f.rotation.y) * .5 * size; foam.position.z = a.z + Math.cos(f.rotation.y) * .5 * size; foam.rotation.y = f.rotation.y; }
      }
      for (const o of made.values()) o.visible = false;
      for (const [k, at] of spread) {
        const o = model(k), u = o.userData; o.visible = true; o.position.set(at.x, at.y ?? 0, at.z); o.rotation.y = at.r ?? 0; o.scale.setScalar(at.size ?? 1);
        u.breathe?.(t);
        if (u.lid) u.lid.rotation.x = at.open ? -2.75 : 0;
        if (u.tail) { u.head.rotation.y = Math.sin(t * .9 + at.x) * .2; u.tail.rotation.y = Math.sin(t * (k.startsWith('dog') ? 11 : 2.2)) * (k.startsWith('dog') ? .5 : .25); }
        if (u.crown) { u.crown.visible = !!at.crown; u.head.rotation.set(Math.sin(t * 1.3) * .08, Math.sin(t * .7) * .25, Math.sin(t * 6) * .02); }
      }
      if (evening.word) { const y = 1.6 + evening.rise * 3.1, sway = Math.sin(t * .9) * .15 * evening.rise, w = written(evening.word); for (const o of [lamp, w]) { o.visible = true; o.position.set(SEAT.x + sway, y, SEAT.z); } w.position.z += .82; }
    },
  };
}
let built: PicnicPlace | null = null;
/** The meadow, built at the first call. */
export const picnic = (): PicnicPlace => built ??= build();
/** For the checks: what of the picnic is still standing about. */
export const leftOut = (): string[] => [...made].filter(([, o]) => o.visible).map(([k]) => k);
/** Takes everybody and everything away: what a step needs, it puts out itself. */
export function clearCloth(): void { spread.clear(); for (const o of made.values()) o.visible = false; for (const k of Object.keys(guests) as Who[]) delete guests[k]; }
/** Takes the player's surroundings to a scene a stage added. Every step begins on the meadow again (play/meadow/life.ts). */
export const showScene = (name: Added): void => { (scenery as { now: string }).now = name; };
