import type {
  AmbientTone,
  AspectRatio,
  CharacterActorConfig,
  IdeaConstraints,
  LineTiming,
  PropType,
  ReelMode,
  ReelProject,
  SceneElement,
  SceneElementPrefab,
  SetType,
  SfxCue,
  SfxName,
  ShotConfig,
  StickAccessories,
  StickEyeType,
  StickMouthType,
  StickOutfitType,
  StickPoseName,
  VideoFormat,
} from '../types/stickman.ts';
import {
  CHARACTER_TEMPLATES,
  OUTFIT_CATALOG,
  POSE_CATALOG,
  PROP_CATALOG,
  SCENE_PREFAB_CATALOG,
  SET_CATALOG,
  SFX_CATALOG,
  SYMPTOM_PRESETS,
} from './catalog.ts';
import {
  ROLE_BLUEPRINTS,
  SCENE_CAST_RULES,
  matchRoleBlueprint,
} from './sceneRules.ts';
import {
  cleanArabicHashtag,
  cleanArabicTextField,
} from './aiResponseParser.ts';

const VALID_SETS = new Set<string>(SET_CATALOG.map((s) => s.value));
const VALID_PROPS = new Set<string>(PROP_CATALOG.map((p) => p.value));
const VALID_PREFABS = new Set<string>(SCENE_PREFAB_CATALOG.map((e) => e.value));
const VALID_OUTFITS = new Set<string>(OUTFIT_CATALOG.map((o) => o.value));
const VALID_POSES = new Set<string>(POSE_CATALOG.map((p) => p.value));
const LOCOMOTION_POSES = new Set<string>([
  'walk', 'run', 'sneak', 'march', 'skip', 'limp', 'crawl', 'sprint', 'tiptoe',
]);
const VALID_EYES = new Set<string>(['open', 'wide', 'closed', 'happy', 'tired', 'angry', 'side', 'dead']);
const VALID_MOUTHS = new Set<string>(['smile', 'grin', 'flat', 'frown', 'wavy', 'open', 'O', 'scream']);
const VALID_SFX = new Set<string>(SFX_CATALOG.map((s) => s.value));

const VALID_SYMPTOMS = new Set<string>(SYMPTOM_PRESETS.map((s) => s.id));

const DISTINCT_SIGNATURES: StickAccessories[] = [
  { cap: '#c8231f', outfit: 'hoodie', outfitColor: '#dc2626' },
  { cap: '#2b2d42', mustache: '#1f1b18', outfit: 'vest', outfitColor: '#475569' },
  { glasses: '#2b2623', tie: '#1d4ed8', outfit: 'suit', outfitColor: '#1e293b' },
  { hijab: '#8e44ad', outfit: 'dress', outfitColor: '#7e22ce' },
  { hair: '#2b2623', headphones: '#f59e0b', outfit: 'tshirt', outfitColor: '#2563eb' },
  { beard: '#2b2623', glasses: '#1d4ed8', outfit: 'labcoat', outfitColor: '#f8fafc' },
  { turban: '#f1f5f9', beard: '#cbd5e1', outfit: 'galabeya', outfitColor: '#d97706' },
  { sunglasses: '#111827', scarf: '#dc2626', outfit: 'tshirt', outfitColor: '#0ea5e9' },
];

const VEHICLE_PREFABS = new Set<SceneElementPrefab>([
  'microbus_vehicle',
  'bus_vehicle',
  'ambulance_vehicle',
  'helicopter',
  'luggage_cart',
  'toktok_vehicle',
  'taxi_vehicle',
  'police_car',
  'motorcycle',
  'bicycle',
  'magic_carpet',
  'nile_felucca',
  'airplane_jet',
  'metro_train',
]);

const RIDEABLE_VEHICLE_PREFABS = new Set<SceneElementPrefab>([
  'microbus_vehicle',
  'bus_vehicle',
  'ambulance_vehicle',
  'helicopter',
  'luggage_cart',
  'toktok_vehicle',
  'taxi_vehicle',
  'police_car',
  'motorcycle',
  'bicycle',
  'magic_carpet',
  'nile_felucca',
  'airplane_jet',
]);

const EXTERIOR_VEHICLE_SHELLS = new Set<SceneElementPrefab>([
  'microbus_vehicle',
  'bus_vehicle',
  'ambulance_vehicle',
  'helicopter',
  'toktok_vehicle',
  'taxi_vehicle',
  'police_car',
  'metro_train',
  'airplane_jet',
]);

const INTERIOR_VEHICULAR_SETS = new Set<SetType>([
  'microbus_inside',
  'car_interior',
  'metro_inside',
]);

interface VehicleSeatSpec {
  minScale: number;
  riderScale: number;
  hiddenLegs: boolean;
  seats: Array<{ dx: number; dy: number }>;
}

const VEHICLE_SEAT_SPECS: Record<string, VehicleSeatSpec> = {
  microbus_vehicle: {
    minScale: 1.65,
    riderScale: 0.5,
    hiddenLegs: true,
    seats: [
      { dx: 225, dy: -22 },
      { dx: 70, dy: -22 },
      { dx: -90, dy: -22 },
      { dx: -245, dy: -22 },
    ],
  },
  bus_vehicle: {
    minScale: 1.65,
    riderScale: 0.45,
    hiddenLegs: true,
    seats: [
      { dx: 255, dy: -40 },
      { dx: 110, dy: -40 },
      { dx: -40, dy: -40 },
      { dx: -195, dy: -40 },
    ],
  },
  ambulance_vehicle: {
    minScale: 1.62,
    riderScale: 0.46,
    hiddenLegs: true,
    seats: [
      { dx: 155, dy: -16 },
      { dx: -55, dy: -16 },
    ],
  },
  helicopter: {
    minScale: 1.55,
    riderScale: 0.46,
    hiddenLegs: true,
    seats: [
      { dx: 85, dy: -2 },
      { dx: -55, dy: -2 },
    ],
  },
  luggage_cart: {
    minScale: 1.35,
    riderScale: 0.78,
    hiddenLegs: false,
    seats: [
      { dx: -110, dy: 0 },
      { dx: 35, dy: -28 },
    ],
  },
  toktok_vehicle: {
    minScale: 1.55,
    riderScale: 0.48,
    hiddenLegs: true,
    seats: [
      { dx: 48, dy: -5 },
      { dx: -85, dy: -5 },
    ],
  },
  taxi_vehicle: {
    minScale: 1.65,
    riderScale: 0.46,
    hiddenLegs: true,
    seats: [
      { dx: 100, dy: -8 },
      { dx: -105, dy: -8 },
    ],
  },
  police_car: {
    minScale: 1.6,
    riderScale: 0.45,
    hiddenLegs: true,
    seats: [
      { dx: 75, dy: -6 },
      { dx: -75, dy: -6 },
    ],
  },
  motorcycle: {
    minScale: 1.45,
    riderScale: 0.72,
    hiddenLegs: false,
    seats: [
      { dx: 26, dy: -42 },
      { dx: -94, dy: -46 },
    ],
  },
  bicycle: {
    minScale: 1.45,
    riderScale: 0.8,
    hiddenLegs: false,
    seats: [{ dx: -12, dy: -56 }],
  },
  magic_carpet: {
    minScale: 1.5,
    riderScale: 0.82,
    hiddenLegs: false,
    seats: [
      { dx: 95, dy: -12 },
      { dx: -95, dy: -12 },
      { dx: 0, dy: -14 },
    ],
  },
  nile_felucca: {
    minScale: 1.5,
    riderScale: 0.72,
    hiddenLegs: true,
    seats: [
      { dx: 95, dy: -14 },
      { dx: -95, dy: -14 },
      { dx: 0, dy: -14 },
    ],
  },
  airplane_jet: {
    minScale: 1.65,
    riderScale: 0.28,
    hiddenLegs: true,
    seats: [
      { dx: 270, dy: 35 },
      { dx: 120, dy: 35 },
      { dx: -35, dy: 35 },
      { dx: -180, dy: 35 },
    ],
  },
};

const FLYING_REGEX =
  /(يطير|بيطير|بتطير|طير|طار|طارت|طيران|طائر|طاير|طايرة|يحلق|تحلق|فوق السحاب|في السما|في السماء|السحاب|صاروخ|هليكوبتر|مروحية|أجنحة|اجنحه|جناح|في الهوا|في الجو|fly|flying|helicopter)/i;
const SKY_SET_REGEX = /(فوق السحاب|في السما|في السماء|بين السحاب|في الفضاء|عالي في الجو)/i;
const AIRPORT_TERMINAL_CUE_REGEX =
  /(صالة|المطار|مطار|بوابة المطار|شباك التذاكر|كاونتر|ترولي|باسبور|جواز السفر|خارج الصالة|airport|terminal)/i;
const EXPLICIT_SKY_FLIGHT_REGEX =
  /(فوق السحاب|في السما|في السماء|بين السحاب|طايرين|بيطير|بتطير|يحلق|تحلق|في الفضاء|هليكوبتر|بساط سحري|صاروخ)/i;
const MICROBUS_REGEX = /(ميكروباص|مقرباس|الميكروباص|المقرباس|مكروباص)/i;
const BUS_REGEX = /(أتوبيس|اتوبيس|باص|الأتوبيس)/i;
const AMBULANCE_REGEX = /(إسعاف|اسعاف|الإسعاف)/i;
const HELICOPTER_REGEX = /(هليكوبتر|مروحية)/i;
const LUGGAGE_CART_REGEX = /(ترولي|عربية الشنط|شنط السفر)/i;
const TOKTOK_REGEX = /(توك توك|توكتوك|تكتوك)/i;
const MAGIC_CARPET_REGEX = /(بساط|سجادة طايرة|بساط سحري)/i;
const AIRPLANE_REGEX = /(طيارة|طائرة|طيارات|الطيارات|إيرباص|كابتن طيار)/i;
const FELUCCA_REGEX = /(فلوكة|مركب|قارب)/i;
const MOTORCYCLE_REGEX = /(موتوسيكل|دليفري|دراجة نارية)/i;
const BICYCLE_REGEX = /(عجلة|دراجة|بسكلتة)/i;
const TAXI_REGEX = /(تاكسي|أوبر|عربية)/i;
const RIDING_TEXT_REGEX =
  /(راكب|ركاب|راكبين|بيسوق|سائق|سواق|جوه الميكروباص|الميكروباص بيطير|الأتوبيس|الهليكوبتر|الإسعاف|التوكتوك بيطير|فوق البساط|على الموتوسيكل|في الفلوكة|في الطيارة|على العجلة|بيركب)/i;

function normalizeCharKey(name: string): string {
  return String(name || 'البطل')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^ال(?=[أ-ي])/, '')
    .toLowerCase();
}

function hasAnyVisualTrait(acc: StickAccessories): boolean {
  return Boolean(
    (acc.outfit && acc.outfit !== 'none') ||
      acc.cap ||
      acc.tarboosh ||
      acc.crown ||
      acc.turban ||
      acc.glasses ||
      acc.sunglasses ||
      acc.headphones ||
      acc.mustache ||
      acc.hair ||
      acc.beard ||
      acc.tie ||
      acc.bowtie ||
      acc.scarf ||
      acc.medicalMask ||
      acc.backpack ||
      acc.hijab
  );
}

function signatureKey(acc: StickAccessories): string {
  return [
    acc.outfit || '',
    acc.outfitColor || '',
    acc.cap || '',
    acc.tarboosh || '',
    acc.crown || '',
    acc.turban || '',
    acc.glasses || '',
    acc.sunglasses || '',
    acc.headphones || '',
    acc.mustache || '',
    acc.hair || '',
    acc.beard || '',
    acc.tie || '',
    acc.bowtie || '',
    acc.scarf || '',
    acc.medicalMask || '',
    acc.backpack || '',
    acc.hijab || '',
  ].join('|');
}

function extractVisualTraits(rawObj: Partial<Record<string, unknown>>): StickAccessories {
  const str = (key: string): string | undefined => {
    const v = rawObj[key];
    return typeof v === 'string' && v.trim() ? v.trim() : undefined;
  };
  const rawOutfit = str('outfit');
  const outfit =
    rawOutfit && VALID_OUTFITS.has(rawOutfit) && rawOutfit !== 'none'
      ? (rawOutfit as StickOutfitType)
      : undefined;
  return {
    outfit,
    outfitColor: str('outfitColor'),
    cap: str('cap'),
    tarboosh: str('tarboosh'),
    crown: str('crown'),
    turban: str('turban'),
    glasses: str('glasses'),
    sunglasses: str('sunglasses'),
    headphones: str('headphones'),
    mustache: str('mustache'),
    hair: str('hair'),
    beard: str('beard'),
    tie: str('tie'),
    bowtie: str('bowtie'),
    scarf: str('scarf'),
    medicalMask: str('medicalMask'),
    backpack: str('backpack'),
    hijab: str('hijab'),
  };
}

function numOr(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

const SEATED_INTERIOR_SETS = new Set<SetType>([
  'microbus_inside',
  'car_interior',
  'bedroom_night',
  'bedroom_1760',
]);

const UNSEATED_GROUND_SETS = new Set<SetType>([
  'ahwa_baladi',
  'restaurant_koshary',
  'bakery_oven',
  'barber_shop',
  'pharmacy_shop',
  'gym_club',
  'football_pitch',
  'wedding_hall',
  'airport_terminal',
  'train_station',
  'classroom_school',
  'cinema_theater',
  'desert_pyramids',
  'police_station',
  'ramadan_street',
  'cairo_street',
  'nile_corniche',
  'public_park',
  'beach_sea',
  'rooftop_night',
  'supermarket',
  'dentist_clinic',
  'courtroom',
  'tv_studio',
  'bank_branch',
  'car_wash',
  'mechanic_garage',
  'gas_station',
  'mall_escalator',
  'elevator_stuck',
  'museum_hall',
  'library_quiet',
  'wedding_street',
  'barbecue_balcony',
  'laundry_balcony',
  'gaming_cyber',
  'podcast_studio',
  'amusement_park',
  'zoo_cage',
  'aquarium_tunnel',
  'camping_forest',
  'snow_mountain',
  'space_station',
  'submarine_inside',
  'pirate_ship',
  'medieval_castle',
  'circus_tent',
  'concert_stage',
  'art_gallery',
  'jewelry_shop',
  'electronics_store',
  'clothes_boutique',
  'shoe_store',
  'icecream_shop',
  'shawarma_stand',
  'ful_cart_morning',
  'tea_balcony',
  'bathroom_mirror',
  'hallway_stairs',
  'roof_watertank',
  'village_farm',
  'nile_boat_deck',
  'oasis_palm',
  'mosque_courtyard',
  'university_campus',
  'graduation_stage',
  'job_interview',
  'factory_floor',
  'construction_site',
  'fire_station',
  'sauna_spa',
  'pyramid_construction',
  'pharaoh_palace',
  'giants_kingdom',
  'dwarf_village',
  'princess_tower',
  'dragon_cavern',
  'enchanted_forest',
  'treasure_vault',
]);

const AIR_POSES = new Set<StickPoseName>(['jump', 'fall', 'sitFloor']);

const EXTENDED_RIGHT_PROPS = new Set<PropType>([
  'tea_glass',
  'coffee_cup',
  'money',
  'ticket',
  'passport',
  'syringe',
  'stethoscope',
  'thermometer',
  'medicine_box',
  'paper_note',
  'exam_paper',
  'book',
  'newspaper',
  'wallet',
  'plate_food',
  'ice_cream',
  'fan_hand',
  'megaphone',
  'wrench',
  'scissors',
  'rolling_pin',
  'frying_pan',
  'pizza_box',
  'gift_box',
  'flower_bouquet',
  'flashlight',
  'magic_wand',
  'remote_control',
  'magnifying_glass',
  'dumbbell',
  'shawarma_wrap',
  'falafel_sandwich',
  'burger',
  'soda_can',
  'water_bottle',
  'juice_box',
  'clipboard',
  'stamp_seal',
  'credit_card',
  'tooth_model',
  'toothbrush',
  'car_key_fob',
  'boarding_pass',
  'whistle',
  'hammer',
  'screwdriver',
  'paintbrush',
  'spray_bottle',
  'lantern_fanous',
  'receipt_bill',
  'contract_scroll',
  'diploma_scroll',
  'wedding_ring',
  'handcuffs',
  'police_baton',
  'stop_sign_hand',
  'laser_pointer',
  'alien_raygun',
  'pyramid_stone',
  'giant_club',
  'royal_scepter',
  'sword_shield',
  'magic_staff',
  'treasure_map',
  'spell_book',
  'torch_fire',
  'dragon_egg',
  'chisel_mallet',
]);

const BRIGHT_DAYLIGHT_SETS = new Set<SetType>([
  'cairo_sky',
  'beach_sea',
  'desert_pyramids',
  'public_park',
  'airport_terminal',
  'clinic_hospital',
  'pharmacy_shop',
  'supermarket',
  'classroom_school',
  'exam_hall',
  'office_desk',
  'barber_shop',
  'police_station',
  'football_pitch',
  'dentist_clinic',
  'bank_branch',
  'car_wash',
  'gas_station',
  'mall_escalator',
  'museum_hall',
  'library_quiet',
  'laundry_balcony',
  'amusement_park',
  'zoo_cage',
  'snow_mountain',
  'pirate_ship',
  'circus_tent',
  'art_gallery',
  'clothes_boutique',
  'shoe_store',
  'icecream_shop',
  'shawarma_stand',
  'ful_cart_morning',
  'bathroom_mirror',
  'hallway_stairs',
  'roof_watertank',
  'village_farm',
  'nile_boat_deck',
  'oasis_palm',
  'mosque_courtyard',
  'university_campus',
  'job_interview',
  'construction_site',
  'fire_station',
  'pyramid_construction',
  'pharaoh_palace',
  'giants_kingdom',
  'princess_tower',
]);

const DRAMATIC_NIGHT_SETS = new Set<SetType>([
  'bedroom_night',
  'bedroom_1760',
  'rooftop_night',
  'cinema_theater',
  'kitchen_fridge',
  'living_room_tv',
  'wedding_hall',
  'car_interior',
  'courtroom',
  'tv_studio',
  'elevator_stuck',
  'wedding_street',
  'barbecue_balcony',
  'gaming_cyber',
  'podcast_studio',
  'aquarium_tunnel',
  'camping_forest',
  'space_station',
  'submarine_inside',
  'medieval_castle',
  'concert_stage',
  'jewelry_shop',
  'electronics_store',
  'graduation_stage',
  'sauna_spa',
  'dwarf_village',
  'dragon_cavern',
  'enchanted_forest',
  'treasure_vault',
]);

const SKY_CEILING_PREFABS = new Set<SceneElementPrefab>([
  'flying_clouds',
  'rain_cloud',
  'sun_moon',
  'fireworks_burst',
  'spotlight_beam',
  'ac_unit',
]);

export function enforceCameraComposition(
  cam: { x: number; y: number; z: number; r?: number },
  actors: Array<{ x: number; y: number; xEnd?: number; yEnd?: number; s?: number; dir?: number; pose?: StickPoseName; eyes?: StickEyeType; mouth?: StickMouthType; prop?: PropType; propHand?: 'handL' | 'handR' | 'world'; propX?: number; propY?: number; acc?: StickAccessories }>,
  framing: ShotConfig['framing'],
  isGrounded: boolean,
  options: {
    phase?: 'start' | 'end';
    primaryVehicle?: { x: number; y: number; xEnd?: number; yEnd?: number; scale?: number };
    aspectRatio?: AspectRatio;
  } = {}
): { x: number; y: number; z: number; r: number } {
  const phase = options.phase ?? 'start';
  const isWide = options.aspectRatio === '16:9';
  const effZScale = isWide ? 0.94 : 1;
  const viewW = isWide ? 1920 : 1080;
  const viewH = isWide ? 1080 : 1920;
  const safeScreenTop = isWide ? 195 : 250;
  const safeScreenBottom = isWide ? 1045 : 1860;
  const hasGiantActor = actors.some((a) => (a.s ?? 1.15) >= 1.55);

  const maxZ =
    framing === 'wide'
      ? (isWide ? 1.28 : 1.44)
      : framing === 'medium'
        ? (isWide ? 1.54 : 1.76)
        : framing === 'closeup'
          ? (isWide ? 1.85 : 2.18)
          : (isWide ? 2.8 : 3.3);
  const minZ =
    framing === 'detail'
      ? (isWide ? 1.35 : 1.55)
      : framing === 'closeup'
        ? (isWide ? 1.25 : 1.42)
        : framing === 'medium'
          ? (hasGiantActor ? (isWide ? 0.72 : 0.8) : (isWide ? 0.84 : 0.92))
          : (hasGiantActor ? (isWide ? 0.68 : 0.76) : (isWide ? 0.78 : 0.85));

  let x = cam.x;
  let y = cam.y;
  let z = clampNum(cam.z, minZ, maxZ);

  const actorPos = (a: (typeof actors)[number]) => ({
    x: phase === 'end' && typeof a.xEnd === 'number' ? a.xEnd : a.x,
    y: phase === 'end' && typeof a.yEnd === 'number' ? a.yEnd : a.y,
    s: a.s ?? 1.15,
  });

  if (actors.length > 0) {
    if (framing === 'detail') {
      const worldPropActor = actors.find((a) => a.prop && a.prop !== 'none' && a.propHand === 'world' && typeof a.propX === 'number');
      const heldPropActor = actors.find((a) => a.prop && a.prop !== 'none');
      const targetActor = worldPropActor ?? heldPropActor ?? actors[0];
      const tp = actorPos(targetActor);
      const targetX = worldPropActor && typeof worldPropActor.propX === 'number'
        ? worldPropActor.propX
        : heldPropActor
          ? tp.x + (targetActor.dir ?? 1) * 72 * tp.s
          : tp.x;
      const targetY = worldPropActor && typeof worldPropActor.propY === 'number'
        ? worldPropActor.propY - 24
        : tp.y - 125 * tp.s;
      if (Math.abs(x - targetX) > 130) x = targetX;
      if (Math.abs(y - targetY) > 160) y = targetY;
    } else if (framing === 'closeup') {
      const reactor =
        actors.find(
          (a) =>
            a.pose === 'shock' ||
            a.pose === 'headGrab' ||
            a.pose === 'armsUp' ||
            a.pose === 'phone' ||
            a.eyes === 'wide' ||
            a.mouth === 'scream' ||
            (a.acc?.dizzy ?? 0) > 0 ||
            (a.acc?.fever ?? 0) > 0
        ) ?? actors[0];
      const fp = actorPos(reactor);
      if (Math.abs(x - fp.x) > 130) {
        x = fp.x;
      }
      const headCenterY = fp.y - 175 * fp.s;
      if (Math.abs(y - headCenterY) > 190) {
        y = headCenterY;
      }
      const minActorTopY = fp.y - 420 * fp.s;
      const maxSafeCamY = minActorTopY + (viewH / 2 - safeScreenTop) / (z * effZScale);
      if (y > maxSafeCamY) y = maxSafeCamY;
    } else {
      const xs: number[] = [];
      for (const a of actors) {
        const p = actorPos(a);
        xs.push(p.x - 108 * p.s, p.x + 108 * p.s);
      }
      if (options.primaryVehicle) {
        const vx =
          phase === 'end' && typeof options.primaryVehicle.xEnd === 'number'
            ? options.primaryVehicle.xEnd
            : options.primaryVehicle.x;
        const vs = options.primaryVehicle.scale ?? 1.5;
        xs.push(vx - 210 * vs, vx + 210 * vs);
      }
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const spanX = Math.max(420, maxX - minX + 90);
      const maxHorizZ = viewW / (spanX * effZScale);

      const minActorTopY = Math.min(...actors.map((a) => actorPos(a).y - 420 * (a.s ?? 1.15)));
      const maxActorFootY = Math.max(...actors.map((a) => actorPos(a).y + 28));
      const spanY = Math.max(320, maxActorFootY - minActorTopY);
      const maxVertZ = (safeScreenBottom - safeScreenTop) / (spanY * effZScale);

      const capZ = Math.min(maxHorizZ, maxVertZ);
      if (z > capZ) {
        z = Math.max(isWide ? 0.68 : 0.75, Math.min(maxZ, capZ));
      }

      const midX = (minX + maxX) / 2;
      const visHalfW = viewW / (2 * z * effZScale);
      const leftBound = x - visHalfW + 32;
      const rightBound = x + visHalfW - 32;
      if (minX < leftBound || maxX > rightBound || Math.abs(x - midX) > 170) {
        x = midX;
      }

      // Top label pill ends around screenY = 195 (9:16) or 155 (16:9); keep clear headroom + feet inside frame
      const maxSafeCamY = minActorTopY + (viewH / 2 - safeScreenTop) / (z * effZScale);
      const minSafeCamY = maxActorFootY - (safeScreenBottom - viewH / 2) / (z * effZScale);
      if (y > maxSafeCamY) {
        y = maxSafeCamY;
      }
      if (y < minSafeCamY && minSafeCamY <= maxSafeCamY) {
        y = minSafeCamY;
      }
    }
  }

  y = clampNum(y, isGrounded ? 560 : 340, isGrounded ? 1200 : 1340);

  return {
    x: Math.round(clampNum(x, 180, 900)),
    y: Math.round(y),
    z: Number(z.toFixed(2)),
    r: clampNum(cam.r ?? 0, -18, 18),
  };
}

export function enforceCameraHeadroom(
  cam: { x: number; y: number; z: number; r?: number },
  actors: Array<{ y: number; s?: number }>,
  framing: ShotConfig['framing'],
  isGrounded: boolean,
  aspectRatio?: AspectRatio
): { x: number; y: number; z: number; r: number } {
  return enforceCameraComposition(
    cam,
    actors.map((a) => ({ x: 540, y: a.y, s: a.s })),
    framing,
    isGrounded,
    { aspectRatio }
  );
}

export interface CastIdentity {
  canonicalName: string;
  acc: StickAccessories;
  s: number;
}

export interface NormalizeProduceOptions {
  mode: ReelMode;
  duration: number;
  title?: string;
  idea?: unknown;
  voiceLines?: string[];
  lineTimings?: LineTiming[];
  constraints?: Partial<IdeaConstraints>;
  videoFormat?: VideoFormat;
  aspectRatio?: AspectRatio;
}

export function normalizeAiProduceResponse(
  raw: Record<string, unknown>,
  opts: NormalizeProduceOptions
): ReelProject {
  const safeDur = Math.max(8, Math.min(900, Number(opts.duration) || 30));
  const resolvedAspect: AspectRatio =
    (opts.aspectRatio ?? opts.constraints?.aspectRatio) === '16:9' ? '16:9' : '9:16';
  const rawShots = Array.isArray(raw.shots) ? (raw.shots as Array<Record<string, unknown>>) : [];
  const count = Math.max(1, rawShots.length);
  const stepDur = safeDur / count;

  // 1. Build unified character identity bible from raw.characterCast + user templates + first appearances
  const castMap = new Map<string, CastIdentity>();
  const usedSignatures = new Set<string>();

  const registerIdentity = (nameRaw: string, rawAcc: Partial<StickAccessories>, rawScale?: number) => {
    const cleanName = cleanArabicTextField(nameRaw, 'البطل');
    const key = normalizeCharKey(cleanName);
    const existing = castMap.get(key);
    const cleanedTrait = extractVisualTraits(rawAcc as Partial<Record<string, unknown>>);

    if (existing) {
      // Fill any missing traits on the existing identity only if not conflicting
      if (!hasAnyVisualTrait(existing.acc) && hasAnyVisualTrait(cleanedTrait)) {
        existing.acc = cleanedTrait;
        usedSignatures.add(signatureKey(cleanedTrait));
      } else if (!existing.acc.outfit && cleanedTrait.outfit) {
        existing.acc = {
          ...existing.acc,
          outfit: cleanedTrait.outfit,
          outfitColor: cleanedTrait.outfitColor || existing.acc.outfitColor,
        };
      }
      return existing;
    }

    // Check matching character template or scene role blueprint
    const templateMatch = CHARACTER_TEMPLATES.find(
      (tpl) =>
        normalizeCharKey(tpl.name) === key ||
        key.includes(normalizeCharKey(tpl.name)) ||
        (tpl.id === 'driver' && key.includes('سواق')) ||
        (tpl.id === 'doctor' && key.includes('دكتور')) ||
        (tpl.id === 'hijabi' && (key.includes('ست') || key.includes('بنت') || key.includes('ام')))
    );
    const roleMatch = matchRoleBlueprint(cleanName);

    let finalAcc: StickAccessories = hasAnyVisualTrait(cleanedTrait)
      ? cleanedTrait
      : roleMatch
        ? { ...roleMatch.acc }
        : templateMatch
          ? { ...templateMatch.acc }
          : {};

    // Ensure every new distinct character has a distinct visual silhouette & default outfit
    if (!finalAcc.outfit && (roleMatch?.acc.outfit || templateMatch?.acc.outfit)) {
      finalAcc.outfit = roleMatch?.acc.outfit || templateMatch?.acc.outfit;
      finalAcc.outfitColor =
        finalAcc.outfitColor || roleMatch?.acc.outfitColor || templateMatch?.acc.outfitColor;
    }
    if (!hasAnyVisualTrait(finalAcc) || usedSignatures.has(signatureKey(finalAcc))) {
      const candidate =
        DISTINCT_SIGNATURES.find((sig) => !usedSignatures.has(signatureKey(sig))) ||
        DISTINCT_SIGNATURES[castMap.size % DISTINCT_SIGNATURES.length];
      if (!hasAnyVisualTrait(finalAcc) || castMap.size > 0) {
        finalAcc = hasAnyVisualTrait(finalAcc)
          ? {
              ...finalAcc,
              ...(!finalAcc.tie && !finalAcc.hijab ? { tie: '#1d4ed8' } : {}),
              ...(!finalAcc.outfit ? { outfit: candidate.outfit, outfitColor: candidate.outfitColor } : {}),
            }
          : { ...candidate };
      }
    }

    usedSignatures.add(signatureKey(finalAcc));
    const entry: CastIdentity = {
      canonicalName: cleanName,
      acc: finalAcc,
      s: clampNum(numOr(rawScale, roleMatch?.s ?? templateMatch?.s ?? 1.15), 0.58, 2.25),
    };
    castMap.set(key, entry);
    return entry;
  };

  if (Array.isArray(raw.characterCast)) {
    for (const c of raw.characterCast as Array<Record<string, unknown>>) {
      registerIdentity(
        String(c.name || 'البطل'),
        extractVisualTraits(c),
        typeof c.s === 'number' ? c.s : undefined
      );
    }
  }

  // First pass to register any character names introduced inside shots
  for (const s of rawShots) {
    const rawActors = Array.isArray(s.actors) ? (s.actors as Array<Record<string, unknown>>) : [];
    for (const a of rawActors.slice(0, 4)) {
      registerIdentity(
        String(a.name || 'البطل'),
        extractVisualTraits(a),
        typeof a.s === 'number' ? a.s : undefined
      );
    }
  }

  const ideaSummaryStr =
    typeof opts.idea === 'string'
      ? opts.idea
      : opts.idea
        ? JSON.stringify(opts.idea)
        : '';

  // 2. Build normalized shots with continuity + story-aware physics
  const shots: ShotConfig[] = rawShots.map((s, idx) => {
    const timing = Array.isArray(opts.lineTimings) ? opts.lineTimings[idx] : undefined;
    const nextTiming = Array.isArray(opts.lineTimings) ? opts.lineTimings[idx + 1] : undefined;
    const start = timing
      ? idx === 0
        ? 0
        : Number(Math.max(0, timing.start - 0.1).toFixed(2))
      : Number((idx * stepDur).toFixed(2));
    const end =
      idx === count - 1
        ? safeDur
        : nextTiming
          ? Number(Math.max(start + 0.4, nextTiming.start - 0.1).toFixed(2))
          : Number(((idx + 1) * stepDur).toFixed(2));

    const voiceLine = Array.isArray(opts.voiceLines) ? opts.voiceLines[idx] : undefined;
    const shotText = [
      String(s.label || ''),
      String(s.actionSummary || ''),
      String(s.soundSummary || ''),
      String(voiceLine || ''),
    ].join(' ');

    const hasTerminalCue = AIRPORT_TERMINAL_CUE_REGEX.test(shotText);
    const hasExplicitSkyFlight = EXPLICIT_SKY_FLIGHT_REGEX.test(shotText);

    let isFlyingShot =
      !hasTerminalCue &&
      (FLYING_REGEX.test(shotText) ||
        (FLYING_REGEX.test(String(opts.title || '') + ' ' + ideaSummaryStr) &&
          idx >= Math.floor(count / 2)));

    let validSet: SetType = VALID_SETS.has(String(s.set))
      ? (s.set as SetType)
      : 'cairo_street';

    if (hasTerminalCue && !hasExplicitSkyFlight && validSet === 'cairo_sky') {
      validSet = 'airport_terminal';
    } else if (SKY_SET_REGEX.test(shotText) && !hasTerminalCue && validSet !== 'cairo_sky') {
      validSet = 'cairo_sky';
    }
    if (opts.mode === 'voiceover' && voiceLine && voiceLine.trim()) {
      const vl = voiceLine;
      const lockedSet: SetType | null =
        /(موقف\s+الميكروباص|موقف\s+الموكرباص|موقف\s+المقرباس|موقف\s+العربيات)/i.test(vl)
          ? 'microbus_stop'
          : /(ميكروباص|موكرباص|مقرباس|سرفيس|عربية\s+الأجرة)/i.test(vl)
            ? 'microbus_inside'
            : /(محطة\s+المترو|رصيف\s+المترو)/i.test(vl)
              ? 'metro_station'
              : /(جوه\s+المترو|داخل\s+المترو|في\s+المترو|بالمترو|المترو)/i.test(vl)
                ? 'metro_inside'
                : /(مطار|صالة\s+السفر)/i.test(vl)
                  ? 'airport_terminal'
                  : /(محطة\s+القطار|محطة\s+القطر|القطر|القطار)/i.test(vl)
                    ? 'train_station'
                    : /(القهوة|قهوة\s+بلدي|ع\s*القهوة|على\s+القهوة)/i.test(vl)
                      ? 'ahwa_baladi'
                      : /(فرن|مخبز|عيش\s+بلدي|طابور\s+العيش)/i.test(vl)
                        ? 'bakery_oven'
                        : /(كشري|مطعم\s+كشري)/i.test(vl)
                          ? 'restaurant_koshary'
                          : /(عيادة|مستشفى|دكتور|طوارئ)/i.test(vl)
                            ? 'clinic_hospital'
                            : /(مطبخ|تلاجة|ثلاجة|حلة)/i.test(vl)
                              ? 'kitchen_fridge'
                              : /(جيم|دمبل|عضلات|تمرين)/i.test(vl)
                                ? 'gym_club'
                                : /(حلاق|محل\s+الحلاقة|مقص\s+الحلاق)/i.test(vl)
                                  ? 'barber_shop'
                                  : /(فرح|عريس|عروسة|زفاف|قاعة\s+الأفراح)/i.test(vl)
                                    ? 'wedding_hall'
                                    : /(فصل|مدرسة|السبورة|الأستاذ)/i.test(vl)
                                      ? 'classroom_school'
                                      : /(لجنة\s+الامتحان|الامتحان)/i.test(vl)
                                        ? 'exam_hall'
                                        : /(ملعب|استاد|ماتش|الكورة)/i.test(vl)
                                          ? 'football_pitch'
                                          : /(سوبر\s*ماركت|كاشير)/i.test(vl)
                                            ? 'supermarket'
                                            : /(صيدلية|دوا|أدوية)/i.test(vl)
                                              ? 'pharmacy_shop'
                                              : /(رمضان|فانوس|فوانيس|سحور)/i.test(vl)
                                                ? 'ramadan_street'
                                                : /(محكمة|قاضي|قضية)/i.test(vl)
                                                  ? 'courtroom'
                                                  : /(البنك|فرع\s+البنك|صراف|سحب\s+فلوس)/i.test(vl)
                                                    ? 'bank_branch'
                                                    : /(قصر\s+الفرعون|الفرعون|عرش)/i.test(vl)
                                                      ? 'pharaoh_palace'
                                                      : /(كهف\s+التنين|التنين)/i.test(vl)
                                                        ? 'dragon_cavern'
                                                        : /(برج\s+الأميرة|الأميرة)/i.test(vl)
                                                          ? 'princess_tower'
                                                          : /(قرية\s+الأقزام|الأقزام|قزم)/i.test(vl)
                                                            ? 'dwarf_village'
                                                            : /(مملكة\s+العمالقة|العمالقة|عملاق)/i.test(vl)
                                                              ? 'giants_kingdom'
                                                              : /(بناء\s+الهرم|الأهرامات|الهرم)/i.test(vl)
                                                                ? 'pyramid_construction'
                                                                : /(شارع|الزحمة|توك\s*توك|تاكسي|عربيات)/i.test(vl)
                                                                  ? 'cairo_street'
                                                                  : null;
      if (lockedSet && VALID_SETS.has(lockedSet)) {
        const allowMicrobusPair =
          (lockedSet === 'microbus_inside' && validSet === 'microbus_stop') ||
          (lockedSet === 'microbus_stop' && validSet === 'microbus_inside');
        const allowMetroPair =
          (lockedSet === 'metro_inside' && validSet === 'metro_station') ||
          (lockedSet === 'metro_station' && validSet === 'metro_inside');
        const allowSkyOverride = validSet === 'cairo_sky' && hasExplicitSkyFlight;
        if (!allowMicrobusPair && !allowMetroPair && !allowSkyOverride) {
          validSet = lockedSet;
        }
      }
    }
    if (validSet === 'airport_terminal' && !hasExplicitSkyFlight) {
      isFlyingShot = false;
    }

    const framingVal = ['wide', 'medium', 'closeup', 'detail'].includes(String(s.framing))
      ? (String(s.framing) as ShotConfig['framing'])
      : 'wide';

    // Strict cover validation: only allow blanketCover in bedrooms and deskCover in desk/exam rooms
    const validBlanketCover =
      Boolean(s.blanketCover) && (validSet === 'bedroom_night' || validSet === 'bedroom_1760');
    const validDeskCover =
      Boolean(s.deskCover) &&
      (validSet === 'exam_hall' || validSet === 'office_desk' || validSet === 'classroom_school');

    const camX = clampNum(numOr(s.camX, 540), 180, 900);
    const camY = clampNum(numOr(s.camY, resolvedAspect === '16:9' ? 960 : 1040), 340, 1340);
    const camEndX = clampNum(numOr(s.camEndX, camX), 180, 900);
    const camEndY = clampNum(numOr(s.camEndY, isFlyingShot ? Math.max(460, camY - 260) : camY - 12), 340, 1340);
    const camStartZ = clampNum(numOr(s.camStartZ, resolvedAspect === '16:9' ? 1.06 : 1.32), 0.72, 3.2);
    const camEndZ = clampNum(numOr(s.camEndZ, camStartZ + 0.08), 0.72, 3.4);
    const camStartR = clampNum(numOr(s.camStartR, 0), -18, 18);
    const camEndR = clampNum(numOr(s.camEndR, isFlyingShot ? -4 : 0), -18, 18);

    const isGroundedSet = !isFlyingShot && validSet !== 'cairo_sky';

    const rawActors = Array.isArray(s.actors) ? (s.actors as Array<Record<string, unknown>>) : [];
    const actors: CharacterActorConfig[] = rawActors.slice(0, 4).map((a, aIdx) => {
      const identity = registerIdentity(String(a.name || (aIdx === 0 ? 'البطل' : `شخصية ${aIdx + 1}`)), {});
      const ax = clampNum(numOr(a.x, aIdx === 0 ? 440 : 680), 120, 960);

      let pose: StickPoseName = VALID_POSES.has(String(a.pose))
        ? (a.pose as StickPoseName)
        : 'stand';
      const poseEnd: StickPoseName | undefined = VALID_POSES.has(String(a.poseEnd))
        ? (a.poseEnd as StickPoseName)
        : undefined;
      let voiceSyncedEyes: StickEyeType | null = null;
      let voiceSyncedMouth: StickMouthType | null = null;
      let voiceSyncedTear = 0;
      if (opts.mode === 'voiceover' && aIdx === 0 && voiceLine && voiceLine.trim()) {
        if (pose === 'stand') {
          if (/(يجري|بتجري|أجري|اجري|بجري|نجري|جريت|جري|هرب|يهرب|هربت|هارب)/i.test(voiceLine)) {
            pose = 'run';
          } else if (/(نايم|نام|بينام|أنام|انام|بنام|نمت|نعسان|غفي)/i.test(voiceLine)) {
            pose = 'lie';
            voiceSyncedEyes = 'closed';
          } else if (/(اتفاجئ|مفاجأة|صدمة|انصدم|مصدوم|برّق|برق)/i.test(voiceLine)) {
            pose = 'shock';
            voiceSyncedEyes = 'wide';
            voiceSyncedMouth = 'O';
          } else if (/(يعيط|بيعيط|أعيط|اعيط|بعيط|عيطت|عيط|بكاء|دموع|تبكي)/i.test(voiceLine)) {
            pose = 'crySob';
            voiceSyncedTear = 0.85;
            voiceSyncedMouth = 'wavy';
          } else if (/(يضحك|بيضحك|أضحك|اضحك|بضحك|ضحكت|ضحك|فطس|موت\s*ضحك)/i.test(voiceLine)) {
            pose = 'laughHard';
            voiceSyncedEyes = 'happy';
            voiceSyncedMouth = 'grin';
          } else if (/(وقع|وقعت|اتكعبل|اتكعبلت|اتزحلق|اتزحلقت|اترمى|اترميت)/i.test(voiceLine)) {
            pose = 'fall';
          } else if (/(غضب|غضبان|زعق|بيزعق|أزعق|ازعق|بزعق|اتعصب|اتعصبت|متعصب|خناقة)/i.test(voiceLine)) {
            pose = 'angryStomp';
            voiceSyncedEyes = 'angry';
            voiceSyncedMouth = 'scream';
          }
        }
      }

      // Ground actors cleanly onto the floor/furniture on non-flying sets so nobody floats in the ceiling
      let ay: number;
      if (!isGroundedSet) {
        ay = clampNum(numOr(a.y, 720), 220, 1460);
      } else if (
        SEATED_INTERIOR_SETS.has(validSet) ||
        (validBlanketCover && ['lie', 'slump', 'sit', 'phone'].includes(pose)) ||
        a.hiddenLegs
      ) {
        ay = clampNum(numOr(a.y, 1140), 1080, 1230);
      } else if (validSet === 'clinic_hospital' && (pose === 'sit' || pose === 'lie')) {
        ay = clampNum(numOr(a.y, 1145), 1120, 1185);
      } else if (validSet === 'living_room_tv' && pose === 'sit') {
        ay = clampNum(numOr(a.y, 1180), 1150, 1220);
      } else if (validSet === 'barber_shop' && pose === 'sit' && Math.abs(ax - 540) < 150) {
        ay = clampNum(numOr(a.y, 1175), 1150, 1210);
      } else if ((validSet === 'exam_hall' || validSet === 'office_desk') && (pose === 'sit' || pose === 'typeFast')) {
        ay = clampNum(numOr(a.y, 1145), 1120, 1210);
      } else if (AIR_POSES.has(pose) || (poseEnd && AIR_POSES.has(poseEnd))) {
        ay = clampNum(numOr(a.y, 1200), 1020, 1280);
      } else {
        ay = clampNum(numOr(a.y, 1205), 1150, 1255);
      }

      const rawYEnd = typeof a.yEnd === 'number'
        ? clampNum(a.yEnd, isGroundedSet ? 1020 : 220, isGroundedSet ? 1290 : 1460)
        : undefined;

      let propVal: PropType = VALID_PROPS.has(String(a.prop)) ? (a.prop as PropType) : 'none';
      if (opts.mode === 'voiceover' && aIdx === 0 && propVal === 'none' && voiceLine && voiceLine.trim()) {
        const autoProp: PropType | null =
          /(موبايل|تليفون|فون|تلفون)/i.test(voiceLine)
            ? 'phone'
            : /(فلوس|جنيه|أجرة|اجرة|مرتب|فكة|ورقة\s*مية|ورقة\s*متين)/i.test(voiceLine)
              ? 'money'
              : /(شاي|كوباية\s*شاي)/i.test(voiceLine)
                ? 'tea_glass'
                : /(فنجان\s*قهوة|قهوة\s*سادة|قهوة\s*مظبوط|القهوة)/i.test(voiceLine) && validSet === 'ahwa_baladi'
                  ? 'coffee_cup'
                  : /(منبه|الساعة\s+رنّت|المنبّه)/i.test(voiceLine)
                    ? 'alarm_clock'
                    : /(محفظة|المحفظة)/i.test(voiceLine)
                      ? 'wallet'
                      : /(بيتزا|علبة\s*بيتزا)/i.test(voiceLine)
                        ? 'pizza_box'
                        : /(باسبور|جواز\s*السفر|جواز)/i.test(voiceLine)
                          ? 'passport'
                          : /(تذكرة|التذكرة)/i.test(voiceLine)
                            ? 'ticket'
                            : /(كورة|الكورة|كرة\s*قدم)/i.test(voiceLine)
                              ? 'football'
                              : /(دمبل|حديد|أوزان)/i.test(voiceLine)
                                ? 'dumbbell'
                                : /(حقنة|ابرة|إبرة)/i.test(voiceLine)
                                  ? 'syringe'
                                  : /(فانوس|فوانيس)/i.test(voiceLine)
                                    ? 'lantern_fanous'
                                    : /(سيف|درع)/i.test(voiceLine)
                                      ? 'sword_shield'
                                      : /(صولجان)/i.test(voiceLine)
                                        ? 'royal_scepter'
                                        : /(خريطة|كنز)/i.test(voiceLine)
                                          ? 'treasure_map'
                                          : null;
        if (autoProp && VALID_PROPS.has(autoProp)) {
          propVal = autoProp;
        }
      }
      const hasExplicitWingsMention = /(أجنحة|اجنحة|اجنحه|جناح|ملاك|wings|angel)/i.test(shotText);
      if (propVal === 'wings' && isGroundedSet && !hasExplicitWingsMention) {
        propVal = 'none';
      }
      if (
        propVal === 'steering_wheel' &&
        pose !== 'drive' &&
        poseEnd !== 'drive' &&
        !INTERIOR_VEHICULAR_SETS.has(validSet) &&
        !isFlyingShot
      ) {
        propVal = 'none';
      }

      let propHandVal: 'handL' | 'handR' | 'world' = ['handL', 'handR', 'world'].includes(String(a.propHand))
        ? (String(a.propHand) as 'handL' | 'handR' | 'world')
        : propVal === 'candle' || propVal === 'four_phones' || propVal === 'alarm_clock'
          ? 'world'
          : propVal === 'phone' && pose === 'phone'
            ? 'handL'
            : 'handR';

      if ((propVal === 'phone' && (pose === 'phone' || pose === 'selfie')) && propHandVal !== 'world') {
        propHandVal = 'handL';
      } else if (pose === 'holdRail' && propVal !== 'none' && propHandVal !== 'world') {
        propHandVal = 'handR';
      } else if (
        propHandVal !== 'world' &&
        (pose === 'give' ||
          pose === 'point' ||
          pose === 'wave' ||
          pose === 'eat' ||
          pose === 'drinkCup' ||
          pose === 'cookStir' ||
          pose === 'sweep' ||
          pose === 'thumbsUp' ||
          pose === 'writeNotes' ||
          pose === 'readBook' ||
          pose === 'checkWatch') &&
        propVal !== 'none'
      ) {
        propHandVal = 'handR';
      } else if (pose === 'think' && propHandVal === 'handL' && propVal !== 'none') {
        propHandVal = 'handR';
      } else if (
        propHandVal !== 'world' &&
        (pose === 'give' || pose === 'point') &&
        EXTENDED_RIGHT_PROPS.has(propVal)
      ) {
        propHandVal = 'handR';
      }

      const acc: StickAccessories = {
        ...identity.acc,
        drool: typeof a.drool === 'number' && a.drool > 0 ? clampNum(a.drool, 0, 1) : undefined,
        sweat: typeof a.sweat === 'number' && a.sweat > 0 ? clampNum(a.sweat, 0, 1) : undefined,
        tear: typeof a.tear === 'number' && a.tear > 0 ? clampNum(a.tear, 0, 1) : undefined,
        lids: typeof a.lids === 'number' && a.lids > 0 ? clampNum(a.lids, 0, 1) : undefined,
        blush: typeof a.blush === 'number' && a.blush > 0 ? clampNum(a.blush, 0, 1) : undefined,
        dizzy: typeof a.dizzy === 'number' && a.dizzy > 0 ? clampNum(a.dizzy, 0, 1) : undefined,
        fever: typeof a.fever === 'number' && a.fever > 0 ? clampNum(a.fever, 0, 1) : undefined,
      };

      // Symptom keywords auto-enrichment
      const eyes: StickEyeType =
        voiceSyncedEyes ?? (VALID_EYES.has(String(a.eyes)) ? (a.eyes as StickEyeType) : 'open');
      const mouth: StickMouthType =
        voiceSyncedMouth ?? (VALID_MOUTHS.has(String(a.mouth)) ? (a.mouth as StickMouthType) : 'flat');
      if (voiceSyncedTear > 0 && !acc.tear) {
        acc.tear = voiceSyncedTear;
      }
      if (/(دوخة|دايخ|دوران|هيهي)/i.test(shotText) && !acc.dizzy) {
        acc.dizzy = 0.9;
      }
      if (/(سخن|سخونية|حرارة|حمى|حمّى)/i.test(shotText) && !acc.fever) {
        acc.fever = 0.9;
        acc.sweat = Math.max(acc.sweat ?? 0, 0.8);
      }
      if (/(دموع|بيعيط|عيط|بكاء|تبكي)/i.test(shotText) && !acc.tear) {
        acc.tear = 0.9;
      }
      if (/(عرق|عرقان|متوتر|رعب)/i.test(shotText) && !acc.sweat) {
        acc.sweat = 0.85;
      }

      const actorDir = (Number(a.dir) === -1 ? -1 : Number(a.dir) === 0 ? 0 : 1) as 1 | -1 | 0;
      const isSleepingOrClosed = pose === 'lie' || pose === 'faint' || eyes === 'closed' || eyes === 'dead';
      const hideLegsOnActor =
        (validBlanketCover && ['lie', 'slump', 'sit', 'phone'].includes(pose)) ||
        (validDeskCover && ['sit', 'think', 'typeFast', 'facepalm', 'writeNotes', 'readBook'].includes(pose)) ||
        (Boolean(a.hiddenLegs) && ['lie', 'slump', 'drive', 'sit', 'sitFloor', 'writeNotes'].includes(pose));

      return {
        id: `actor-${idx}-${aIdx}`,
        name: identity.canonicalName,
        x: ax,
        y: ay,
        xEnd: typeof a.xEnd === 'number' ? clampNum(a.xEnd, 100, 980) : undefined,
        yEnd: rawYEnd,
        s: clampNum(numOr(a.s, identity.s), 0.5, 2.2),
        sEnd: typeof a.sEnd === 'number' ? clampNum(a.sEnd, 0.5, 2.2) : undefined,
        dir: actorDir,
        pose,
        poseEnd,
        poseSpeed: typeof a.poseSpeed === 'number' ? clampNum(a.poseSpeed, 0.3, 3.5) : undefined,
        lean: typeof a.lean === 'number' ? clampNum(a.lean, -45, 45) : undefined,
        leanEnd: typeof a.leanEnd === 'number' ? clampNum(a.leanEnd, -45, 45) : undefined,
        head: typeof a.head === 'number' ? clampNum(a.head, -45, 45) : undefined,
        headEnd: typeof a.headEnd === 'number' ? clampNum(a.headEnd, -45, 45) : undefined,
        eyes,
        mouth,
        mouthTalk:
          opts.mode === 'voiceover'
            ? !isSleepingOrClosed
            : Boolean(a.mouthTalk) && !isSleepingOrClosed,
        acc,
        hiddenLegs: hideLegsOnActor,
        hiddenArms: Boolean(a.hiddenArms),
        prop: propVal,
        propHand: propHandVal,
        propX:
          typeof a.propX === 'number'
            ? a.propX
            : propHandVal === 'world'
              ? validSet === 'bedroom_night' || validSet === 'bedroom_1760'
                ? 205
                : clampNum(ax + (actorDir || 1) * 115, 160, 920)
              : 220,
        propY:
          typeof a.propY === 'number'
            ? a.propY
            : propHandVal === 'world'
              ? validSet === 'bedroom_night' || validSet === 'bedroom_1760'
                ? 1125
                : clampNum(ay - 20, 960, 1260)
              : 1120,
        propText: typeof a.propText === 'string' ? cleanArabicTextField(a.propText) || undefined : undefined,
      };
    });

    // Scene-based character casting enforcement: ensure scene-appropriate counterpart characters appear
    const sceneRule = SCENE_CAST_RULES[validSet];
    const isSoloIntent =
      framingVal === 'closeup' ||
      framingVal === 'detail' ||
      /(لوحده|وحدي|بمفرده|alone|solo)/i.test(shotText);

    if (sceneRule && !isSoloIntent && actors.length < sceneRule.minActorsInWide) {
      for (const role of sceneRule.roles) {
        if (actors.length >= sceneRule.minActorsInWide) break;
        const alreadyPresent = actors.some((existing) => {
          const existingRole = matchRoleBlueprint(existing.name);
          if (existingRole && existingRole.roleId === role.roleId) return true;
          return normalizeCharKey(existing.name) === normalizeCharKey(role.name);
        });
        if (!alreadyPresent) {
          const roleIdentity = registerIdentity(role.name, role.acc, role.s);
          const candidateX =
            actors.length > 0 && Math.abs(actors[0].x - role.defaultX) < 160
              ? actors[0].x < 540
                ? 740
                : 340
              : role.defaultX;
          const faceDir: 1 | -1 | 0 =
            actors.length > 0 ? (candidateX > actors[0].x ? -1 : 1) : role.defaultDir;
          actors.push({
            id: `actor-${idx}-cast-${role.roleId}`,
            name: roleIdentity.canonicalName,
            x: candidateX,
            y: role.defaultY,
            s: roleIdentity.s,
            dir: faceDir,
            pose: role.defaultPose,
            eyes: 'open',
            mouth: 'flat',
            mouthTalk: opts.mode === 'voiceover',
            acc: { ...roleIdentity.acc },
            hiddenLegs: validBlanketCover || Boolean(role.hiddenLegs),
            prop: role.defaultProp,
            propHand: role.propHand ?? 'handR',
          });
        }
      }
    }

    // Guarantee non-overlapping horizontal spacing when multiple actors stand in the same shot
    for (let i = 1; i < actors.length; i++) {
      const prev = actors[i - 1];
      const curr = actors[i];
      if (!prev.hiddenLegs && !curr.hiddenLegs && Math.abs(curr.x - prev.x) < 130 && Math.abs(curr.y - prev.y) < 100) {
        curr.x = clampNum(prev.x < 540 ? prev.x + 200 : prev.x - 200, 160, 920);
        if (curr.x > prev.x && curr.dir === 1) curr.dir = -1;
        if (curr.x < prev.x && curr.dir === -1) curr.dir = 1;
      }
    }

    const rawElements = Array.isArray(s.sceneElements)
      ? (s.sceneElements as Array<Record<string, unknown>>)
      : [];
    let customElements: SceneElement[] = rawElements
      .slice(0, 7)
      .filter((el) => VALID_PREFABS.has(String(el.prefab)))
      .map((el, eIdx) => ({
        id: `el-${idx}-${eIdx}`,
        layer: (el.layer === 'fg' ? 'fg' : 'bg') as 'bg' | 'fg',
        prefab: el.prefab as SceneElementPrefab,
        x: numOr(el.x, 540),
        y: numOr(el.y, 1250),
        xEnd: typeof el.xEnd === 'number' ? el.xEnd : undefined,
        yEnd: typeof el.yEnd === 'number' ? el.yEnd : undefined,
        scale: typeof el.scale === 'number' ? clampNum(el.scale, 0.35, 2.2) : 1,
        rot: typeof el.rot === 'number' ? el.rot : 0,
        rotEnd: typeof el.rotEnd === 'number' ? el.rotEnd : undefined,
        label: typeof el.label === 'string' ? cleanArabicTextField(el.label) || undefined : undefined,
        color: typeof el.color === 'string' ? el.color : undefined,
        svg: typeof el.svg === 'string' ? el.svg : undefined,
      }));

    // Enforce flying physics on vehicles / shots described as flying!
    let effectTypeVal: NonNullable<ShotConfig['effect']>['type'] = [
      'none', 'pop', 'zzz', 'shakeLines', 'speedLines', 'thought',
    ].includes(String(s.effectType))
      ? (String(s.effectType) as NonNullable<ShotConfig['effect']>['type'])
      : 'none';

    // Remove stray exterior vehicle shells from enclosed interior sets
    if (INTERIOR_VEHICULAR_SETS.has(validSet)) {
      customElements = customElements.filter((el) => !EXTERIOR_VEHICLE_SHELLS.has(el.prefab));
    }

    // Determine whether this shot involves an exterior rideable vehicle and riding characters
    const inferVehicleFromText = (): SceneElementPrefab | undefined => {
      if (HELICOPTER_REGEX.test(shotText)) return 'helicopter';
      if (MAGIC_CARPET_REGEX.test(shotText)) return 'magic_carpet';
      if (AIRPLANE_REGEX.test(shotText)) return 'airplane_jet';
      if (AMBULANCE_REGEX.test(shotText)) return 'ambulance_vehicle';
      if (BUS_REGEX.test(shotText)) return 'bus_vehicle';
      if (MICROBUS_REGEX.test(shotText)) return 'microbus_vehicle';
      if (TOKTOK_REGEX.test(shotText)) return 'toktok_vehicle';
      if (LUGGAGE_CART_REGEX.test(shotText)) return 'luggage_cart';
      if (FELUCCA_REGEX.test(shotText)) return 'nile_felucca';
      if (MOTORCYCLE_REGEX.test(shotText)) return 'motorcycle';
      if (BICYCLE_REGEX.test(shotText)) return 'bicycle';
      if (TAXI_REGEX.test(shotText)) return 'taxi_vehicle';
      return undefined;
    };

    const hasDrivingActor = actors.some(
      (a) => a.pose === 'drive' || a.poseEnd === 'drive' || a.prop === 'steering_wheel'
    );
    const hasSoloWings = actors.some((a) => a.prop === 'wings') && !inferVehicleFromText();

    if (!INTERIOR_VEHICULAR_SETS.has(validSet)) {
      let existingVehicle = customElements.find((el) => RIDEABLE_VEHICLE_PREFABS.has(el.prefab));
      if (!existingVehicle && (hasDrivingActor || (isFlyingShot && !hasSoloWings))) {
        const inferred = inferVehicleFromText() || (hasDrivingActor ? 'microbus_vehicle' : undefined);
        if (inferred) {
          existingVehicle = {
            id: `el-${idx}-veh-auto`,
            layer: 'bg',
            prefab: inferred,
            x: 260,
            y: isFlyingShot || validSet === 'cairo_sky' ? 1160 : 1315,
            xEnd: 740,
            yEnd: isFlyingShot || validSet === 'cairo_sky' ? 540 : 1315,
            scale: VEHICLE_SEAT_SPECS[inferred]?.minScale ?? 1.55,
            rot: isFlyingShot || validSet === 'cairo_sky' ? -4 : 0,
            rotEnd: isFlyingShot || validSet === 'cairo_sky' ? -16 : 0,
            label: inferred === 'microbus_vehicle' && isFlyingShot ? 'السماء - المطار' : undefined,
          };
          customElements.unshift(existingVehicle);
        }
      }
    }

    if (isFlyingShot) {
      const hasAnyFlyingVehicle = customElements.some((el) => VEHICLE_PREFABS.has(el.prefab));
      if (hasAnyFlyingVehicle) {
        if (!customElements.some((el) => el.prefab === 'flying_clouds')) {
          customElements.push({
            id: `el-${idx}-cloud`,
            layer: 'bg',
            prefab: 'flying_clouds',
            x: 820,
            y: 540,
            xEnd: 260,
            yEnd: 560,
            scale: 1,
          });
        }
      }
      if (effectTypeVal === 'none') {
        effectTypeVal = 'speedLines';
      }
    }

    // Populate a default living scene element if shot has none and the set specifies a core element
    if (customElements.length === 0 && sceneRule && sceneRule.recommendedElements.length > 0 && !isSoloIntent) {
      const prefab = sceneRule.recommendedElements[0];
      const isVeh = VEHICLE_PREFABS.has(prefab);
      const midX =
        actors.length >= 2 ? Math.round((actors[0].x + actors[1].x) / 2) : 540;
      const defaultElY =
        prefab === 'airplane_jet' || prefab === 'helicopter'
          ? 520
          : prefab === 'magic_carpet'
            ? 760
            : isVeh
              ? 1315
              : prefab === 'flying_clouds' || prefab === 'rain_cloud' || prefab === 'ac_unit'
                ? 540
                : prefab === 'sun_moon' || prefab === 'fireworks_burst' || prefab === 'spotlight_beam'
                  ? 380
                  : prefab === 'ahwa_table' ||
                      prefab === 'dinning_table' ||
                      prefab === 'school_desk' ||
                      prefab === 'bakery_counter' ||
                      prefab === 'gym_bench'
                    ? 1220
                    : prefab === 'hospital_bed' || prefab === 'football_goal'
                      ? 1210
                      : prefab === 'tv_stand' || prefab === 'cinema_screen'
                        ? 1050
                        : prefab === 'wedding_stage' || prefab === 'pyramid_monument' || prefab === 'giant_pyramid_wip'
                          ? 1190
                          : prefab === 'dragon_creature' || prefab === 'time_portal'
                            ? 1080
                            : prefab === 'giant_monster' || prefab === 'royal_throne' || prefab === 'catapult_siege'
                              ? 1210
                              : prefab === 'treasure_chest' || prefab === 'giant_boulder'
                                ? 1295
                                : prefab === 'fanous_lantern'
                                  ? 1160
                                  : prefab === 'turnstile_gate' || prefab === 'vendor_cart'
                                    ? 1280
                                    : prefab === 'bench_seat' || prefab === 'atm_machine'
                                      ? 1330
                                      : 1255;

      customElements.push({
        id: `el-${idx}-scene-def`,
        layer: prefab === 'ahwa_table' || prefab === 'dinning_table' ? 'fg' : 'bg',
        prefab,
        x: isVeh
          ? 220
          : prefab === 'flying_clouds' || prefab === 'rain_cloud'
            ? 820
            : prefab === 'ahwa_table' || prefab === 'dinning_table'
              ? midX
              : 540,
        y: defaultElY,
        xEnd: isVeh ? 760 : prefab === 'flying_clouds' || prefab === 'rain_cloud' ? 240 : undefined,
        scale:
          VEHICLE_SEAT_SPECS[prefab]?.minScale ??
          (prefab === 'ahwa_table' || prefab === 'dinning_table' ? 1.05 : 0.95),
        rot: 0,
      });
    }

    // Strict furniture, sky/ceiling, layering, and non-overlap grounding on all sets
    const dedupedElements: SceneElement[] = [];
    for (const rawEl of customElements) {
      let el = { ...rawEl };

      if (isGroundedSet && SKY_CEILING_PREFABS.has(el.prefab)) {
        el.layer = 'bg';
        // Only rescue sky/ceiling prefabs wrongly dropped onto the floor zone (y > 850)
        if (el.y > 850) {
          el.y =
            el.prefab === 'ac_unit'
              ? 430
              : el.prefab === 'sun_moon' || el.prefab === 'fireworks_burst'
                ? 380
                : el.prefab === 'spotlight_beam'
                  ? 390
                  : 520;
        }
      } else if (isGroundedSet) {
        switch (el.prefab) {
          case 'ahwa_table':
          case 'dinning_table': {
            el.layer = 'fg';
            el.y = clampNum(el.y, 1205, 1245);
            el.scale = clampNum(el.scale ?? 1.05, 0.9, 1.2);
            break;
          }
          case 'hospital_bed':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1215, 1265);
            el.x = clampNum(el.x, 260, 760);
            break;
          case 'school_desk':
            el.y = clampNum(el.y, 1210, 1255);
            break;
          case 'wooden_chair':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1235, 1275);
            break;
          case 'bench_seat':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1295, 1345);
            break;
          case 'tv_stand':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1235, 1280);
            break;
          case 'cinema_screen':
            el.layer = 'bg';
            el.y = clampNum(el.y, 580, 760);
            break;
          case 'bakery_counter':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1230, 1275);
            break;
          case 'gym_bench':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1255, 1300);
            break;
          case 'wedding_stage':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1295, 1345);
            break;
          case 'football_goal':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1185, 1265);
            break;
          case 'pyramid_monument':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1245, 1310);
            break;
          case 'fan_stand':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1245, 1285);
            break;
          case 'fanous_lantern':
            el.layer = 'bg';
            if (el.y > 780 && el.y < 1230) el.y = 1260;
            break;
          case 'koshary_pot':
          case 'turnstile_gate':
          case 'vendor_cart':
            el.y = clampNum(el.y, 1235, 1290);
            break;
          case 'atm_machine':
          case 'shop_storefront':
          case 'lamp_post':
            el.y = clampNum(el.y, 1295, 1345);
            break;
          case 'palm_tree':
            el.y = clampNum(el.y, 1340, 1385);
            break;
          case 'traffic_light':
          case 'street_sign':
            el.y = clampNum(el.y, 1120, 1180);
            break;
          case 'cat_pet':
          case 'dog_pet':
          case 'trash_bin':
          case 'boombox':
          case 'treasure_chest':
          case 'giant_boulder':
            el.y = clampNum(el.y, 1270, 1365);
            break;
          case 'giant_pyramid_wip':
          case 'royal_throne':
          case 'catapult_siege':
            el.layer = 'bg';
            el.y = clampNum(el.y, 1170, 1300);
            break;
          case 'giant_monster':
          case 'time_portal':
          case 'dragon_creature':
            el.layer = 'bg';
            el.y = clampNum(el.y, 960, 1260);
            break;
          default:
            break;
        }
      }

      const isDup = dedupedElements.some(
        (prev) =>
          prev.prefab === el.prefab &&
          !VEHICLE_PREFABS.has(el.prefab) &&
          Math.abs(prev.x - el.x) < 90 &&
          Math.abs(prev.y - el.y) < 90
      );
      if (!isDup) {
        dedupedElements.push(el);
      }
    }
    customElements = dedupedElements;

    const finalActors =
      actors.length > 0
        ? actors
        : [
            {
              id: `actor-${idx}-0`,
              name: 'البطل',
              x: 540,
              y: 1200,
              s: 1.15,
              dir: 1 as const,
              pose: 'stand' as const,
              eyes: 'open' as const,
              mouth: 'flat' as const,
              acc: { cap: '#c8231f' },
            },
          ];

    // CRITICAL LOCKSTEP RULE: Couple riding/driving/flying characters directly onto their rideable vehicle!
    let adjustedCamStart = { x: camX, y: camY, z: camStartZ, r: camStartR };
    let adjustedCamEnd = { x: camEndX, y: camEndY, z: camEndZ, r: camEndR };
    const primaryVehicle = !INTERIOR_VEHICULAR_SETS.has(validSet)
      ? customElements.find((el) => RIDEABLE_VEHICLE_PREFABS.has(el.prefab))
      : undefined;
    let hasActiveRiders = false;

    if (primaryVehicle) {
      const seatSpec = VEHICLE_SEAT_SPECS[primaryVehicle.prefab];
      const hasExplicitWingsCue = /(أجنحة|اجنحة|اجنحه|جناح|ملاك|wings|angel)/i.test(shotText);
      if ((isFlyingShot || validSet === 'cairo_sky') && !hasExplicitWingsCue) {
        for (const a of finalActors) {
          if (a.prop === 'wings') a.prop = 'none';
        }
      }
      const ridingActors = finalActors.filter((a) => {
        if (a.prop === 'wings') return false;
        const hasSeatElNearby = customElements.some(
          (el) =>
            (el.prefab === 'wooden_chair' || el.prefab === 'bench_seat') &&
            Math.abs(el.x - a.x) < 120
        );
        const isDriverOrSteering =
          a.pose === 'drive' ||
          a.poseEnd === 'drive' ||
          a.prop === 'steering_wheel';
        const isSeatedPassenger =
          !hasSeatElNearby &&
          (a.hiddenLegs || a.pose === 'sit' || a.poseEnd === 'sit' || a.pose === 'sitFloor');
        const isTextualRider =
          RIDING_TEXT_REGEX.test(shotText) &&
          (matchRoleBlueprint(a.name)?.roleId === 'driver' ||
            a.pose === 'stand' ||
            a.pose === 'sit' ||
            a.pose === 'drive');
        if (isFlyingShot || validSet === 'cairo_sky') return true;
        return isDriverOrSteering || isSeatedPassenger || isTextualRider;
      });

      if (seatSpec && ridingActors.length > 0) {
        hasActiveRiders = true;
        const vScale = Math.max(seatSpec.minScale, primaryVehicle.scale ?? 1);
        const scaleRatio = vScale / seatSpec.minScale;
        const flyVehicle = isFlyingShot || validSet === 'cairo_sky';

        const vx0 = clampNum(
          primaryVehicle.x,
          flyVehicle ? 240 : 220,
          flyVehicle ? 580 : 720
        );
        const vy0 = flyVehicle
          ? clampNum(primaryVehicle.y >= 880 ? primaryVehicle.y : 1140, 820, 1260)
          : primaryVehicle.prefab === 'airplane_jet'
            ? clampNum(primaryVehicle.y, 460, 680)
            : primaryVehicle.prefab === 'magic_carpet'
              ? clampNum(primaryVehicle.y, 680, 980)
              : clampNum(primaryVehicle.y, 1210, 1345);

        const vx1 = clampNum(
          primaryVehicle.xEnd !== undefined ? primaryVehicle.xEnd : vx0 + 240,
          260,
          820
        );
        const vy1 = flyVehicle
          ? primaryVehicle.yEnd !== undefined && primaryVehicle.yEnd <= vy0 - 280
            ? clampNum(primaryVehicle.yEnd, 420, 740)
            : clampNum(vy0 - 600, 420, 660)
          : primaryVehicle.yEnd !== undefined
            ? clampNum(primaryVehicle.yEnd, vy0 - 80, vy0 + 40)
            : vy0;

        primaryVehicle.layer = 'bg';
        primaryVehicle.scale = Number(vScale.toFixed(2));
        primaryVehicle.x = Math.round(vx0);
        primaryVehicle.y = Math.round(vy0);
        primaryVehicle.xEnd = Math.round(vx1);
        primaryVehicle.yEnd = Math.round(vy1);
        if (flyVehicle) {
          primaryVehicle.rot = primaryVehicle.rot ?? -3;
          primaryVehicle.rotEnd =
            primaryVehicle.rotEnd !== undefined && primaryVehicle.rotEnd < -3
              ? clampNum(primaryVehicle.rotEnd, -10, -4)
              : -8;
        }

        const travelDx = primaryVehicle.xEnd - primaryVehicle.x;
        const travelDy = primaryVehicle.yEnd - primaryVehicle.y;

        // Sort driver/steering character first so they always sit in cab seat 0
        const orderedRiders = [...ridingActors].sort((a, b) => {
          const aDriver =
            a.pose === 'drive' || a.prop === 'steering_wheel' || matchRoleBlueprint(a.name)?.roleId === 'driver'
              ? 0
              : 1;
          const bDriver =
            b.pose === 'drive' || b.prop === 'steering_wheel' || matchRoleBlueprint(b.name)?.roleId === 'driver'
              ? 0
              : 1;
          return aDriver - bDriver;
        });

        orderedRiders.forEach((rider, rIdx) => {
          const slot = seatSpec.seats[rIdx] ?? {
            dx: seatSpec.seats[seatSpec.seats.length - 1].dx - (rIdx - seatSpec.seats.length + 1) * 110,
            dy: seatSpec.seats[0].dy,
          };
          const riderScale = Number((seatSpec.riderScale * scaleRatio).toFixed(2));
          const rx0 = Math.round(primaryVehicle.x + slot.dx * scaleRatio);
          const ry0 = Math.round(primaryVehicle.y + slot.dy * scaleRatio);
          rider.x = rx0;
          rider.y = ry0;
          rider.xEnd = Math.round(rx0 + travelDx);
          rider.yEnd = Math.round(ry0 + travelDy);
          rider.s = riderScale;
          rider.sEnd = riderScale;
          rider.hiddenLegs = seatSpec.hiddenLegs;
          rider.dir = travelDx >= -20 ? 1 : -1;
          if (rIdx === 0 && (rider.pose === 'stand' || rider.pose === 'walk' || rider.pose === 'run')) {
            rider.pose = 'drive';
          } else if (rIdx > 0 && (rider.pose === 'stand' || rider.pose === 'walk' || rider.pose === 'run')) {
            rider.pose = 'sit';
          }
        });

        // Keep rocket_flame anchored cleanly below/behind flying vehicle chassis so it blasts out of the rear underside
        customElements.forEach((el) => {
          if (el.prefab === 'rocket_flame') {
            el.layer = 'bg';
            el.x = Math.round(primaryVehicle.x - 190 * scaleRatio);
            el.y = Math.round(primaryVehicle.y + 92 * scaleRatio);
            el.xEnd = Math.round((primaryVehicle.xEnd ?? primaryVehicle.x) - 190 * scaleRatio);
            el.yEnd = Math.round((primaryVehicle.yEnd ?? primaryVehicle.y) + 92 * scaleRatio);
            el.rot = 25;
            el.rotEnd = 22;
          }
        });

        // Track camera smoothly onto the moving vehicle + riders so nothing clips off-screen
        adjustedCamStart = {
          x: clampNum(Math.round(primaryVehicle.x), 300, 780),
          y: clampNum(Math.round(primaryVehicle.y - (resolvedAspect === '16:9' ? 140 : 220)), 420, 1080),
          z: clampNum(camStartZ, resolvedAspect === '16:9' ? 0.82 : 0.92, resolvedAspect === '16:9' ? 1.12 : 1.24),
          r: camStartR,
        };
        adjustedCamEnd = {
          x: clampNum(Math.round(primaryVehicle.xEnd ?? primaryVehicle.x), 300, 780),
          y: clampNum(Math.round((primaryVehicle.yEnd ?? primaryVehicle.y) - (resolvedAspect === '16:9' ? 120 : 180)), 380, 1060),
          z: clampNum(camEndZ, resolvedAspect === '16:9' ? 0.85 : 0.95, resolvedAspect === '16:9' ? 1.18 : 1.32),
          r: flyVehicle ? -5 : camEndR,
        };
      }
    }

    // Never allow a stickman to stand stiffly in mid-air inside cairo_sky without wings or active vehicle
    if (validSet === 'cairo_sky' && !hasActiveRiders) {
      for (const a of finalActors) {
        if (!a.prop || a.prop === 'none') {
          a.prop = 'wings';
        }
        if (a.pose === 'stand' || a.pose === 'walk' || a.pose === 'sit') {
          a.pose = 'armsUp';
        }
        a.y = clampNum(a.y, 760, 960);
      }
    }

        // Auto-add a wooden_chair behind any sitting actor in unseated grounded sets so nobody floats in mid-air
    if (isGroundedSet && UNSEATED_GROUND_SETS.has(validSet)) {
      finalActors.forEach((actor, aIdx) => {
        const coveredByBarberChair =
          validSet === 'barber_shop' && Math.abs(actor.x - 540) < 145;
        const coveredByCinemaSeats =
          validSet === 'cinema_theater' && actor.x >= 140 && actor.x <= 940;
        if (
          actor.pose === 'sit' &&
          !actor.hiddenLegs &&
          !coveredByBarberChair &&
          !coveredByCinemaSeats
        ) {
          const hasNearbySeat = customElements.some(
            (el) =>
              (el.prefab === 'wooden_chair' || el.prefab === 'bench_seat' || el.prefab === 'gym_bench') &&
              Math.abs(el.x - actor.x) < 120
          );
          if (!hasNearbySeat) {
            const seatOffset = actor.dir === -1 ? 14 : -14;
            customElements.unshift({
              id: `el-${idx}-chair-${aIdx}`,
              layer: 'bg',
              prefab: 'wooden_chair',
              x: Math.round(actor.x + seatOffset),
              y: clampNum(Math.round(actor.y + 32), 1235, 1275),
              scale: 1,
              rot: 0,
            });
          }
        }
      });
    }

    // Align patient cleanly onto hospital_bed & center tables between conversing actors without collisions
    if (isGroundedSet && !primaryVehicle) {
      const hospBed = customElements.find((el) => el.prefab === 'hospital_bed');
      if (validSet === 'clinic_hospital' && hospBed) {
        const patient = finalActors.find(
          (a) =>
            (a.pose === 'sit' || a.pose === 'lie') &&
            matchRoleBlueprint(a.name)?.roleId !== 'doctor'
        );
        if (patient) {
          patient.x = Math.round(hospBed.x - (patient.pose === 'lie' ? 15 : 20));
          patient.y = clampNum(Math.round(hospBed.y - 95), 1125, 1175);
          if (patient.pose === 'lie') patient.hiddenLegs = true;
          const doctor = finalActors.find((a) => a !== patient);
          if (doctor && Math.abs(doctor.x - hospBed.x) < 220) {
            doctor.x = hospBed.x < 540 ? 760 : 300;
          }
        }
      }

      for (const el of customElements) {
        if (el.prefab === 'ahwa_table' || el.prefab === 'dinning_table') {
          if (finalActors.length >= 2) {
            const collidingWithActor = finalActors.some((a) => Math.abs(el.x - a.x) < 75);
            if (collidingWithActor) {
              const sortedX = [...finalActors].sort((a, b) => a.x - b.x);
              el.x = Math.round((sortedX[0].x + sortedX[sortedX.length - 1].x) / 2);
            }
          } else if (finalActors.length === 1 && Math.abs(el.x - finalActors[0].x) < 75) {
            el.x = clampNum(Math.round(finalActors[0].x + (finalActors[0].dir || 1) * 145), 180, 900);
          }
        }
      }
    }

    // Human Eye-Line & Locomotion Direction + Anti-Treadmill Motion
    if (!hasActiveRiders) {
      for (const a of finalActors) {
        if (LOCOMOTION_POSES.has(a.pose) && a.xEnd === undefined && isGroundedSet) {
          const stepDir = a.dir === -1 ? -1 : 1;
          const stepAmt = a.pose === 'sprint' ? 240 : a.pose === 'run' || a.pose === 'skip' ? 210 : 140;
          a.xEnd = clampNum(Math.round(a.x + stepDir * stepAmt), 140, 940);
        } else if (a.pose === 'moonwalk' && a.xEnd === undefined && isGroundedSet) {
          const faceDir = a.dir === -1 ? -1 : 1;
          a.xEnd = clampNum(Math.round(a.x - faceDir * 140), 140, 940);
        }
        if (
          a.xEnd !== undefined &&
          Math.abs(a.xEnd - a.x) > 35 &&
          !['fall', 'lie', 'holdRail', 'faint', 'moonwalk'].includes(a.pose)
        ) {
          a.dir = a.xEnd > a.x ? 1 : -1;
        }
      }

      if (finalActors.length >= 2) {
        const stationaryDialogueActors = finalActors.filter(
          (a) =>
            (a.xEnd === undefined || Math.abs(a.xEnd - a.x) <= 35) &&
            !['fall', 'lie', 'holdRail', 'drive', 'faint'].includes(a.pose)
        );
        if (stationaryDialogueActors.length >= 2) {
          const leftMost = [...stationaryDialogueActors].sort((a, b) => a.x - b.x)[0];
          const rightMost = [...stationaryDialogueActors].sort((a, b) => b.x - a.x)[0];
          if (rightMost.x - leftMost.x >= 120) {
            if (validSet === 'cinema_theater') {
              // Cinema audience faces the screen gently or each other if reacting
              if (leftMost.pose === 'point' || leftMost.pose === 'give') leftMost.dir = 1;
            } else {
              leftMost.dir = 1;
              rightMost.dir = -1;
            }
          }
        }
      } else if (finalActors.length === 1 && validSet === 'living_room_tv') {
        const solo = finalActors[0];
        if (solo.pose === 'sit' && (solo.prop === 'remote_control' || solo.prop === 'plate_food' || solo.prop === 'pizza_box')) {
          solo.dir = -1; // TV stands on the left in drawSet('living_room_tv')
        }
      }
    }

    // Prevent dead frozen camera frames across any shot
    if (
      Math.abs(adjustedCamEnd.x - adjustedCamStart.x) < 4 &&
      Math.abs(adjustedCamEnd.y - adjustedCamStart.y) < 4 &&
      Math.abs(adjustedCamEnd.z - adjustedCamStart.z) < 0.03
    ) {
      adjustedCamEnd = {
        ...adjustedCamEnd,
        z: Number(Math.min(3.2, adjustedCamStart.z + 0.09).toFixed(2)),
        y: Math.round(adjustedCamStart.y - 12),
      };
    }

    const safeCamStart = enforceCameraComposition(
      adjustedCamStart,
      finalActors,
      framingVal,
      isGroundedSet,
      { phase: 'start', primaryVehicle, aspectRatio: resolvedAspect }
    );
    const safeCamEnd = enforceCameraComposition(
      adjustedCamEnd,
      finalActors,
      framingVal,
      isGroundedSet,
      { phase: 'end', primaryVehicle, aspectRatio: resolvedAspect }
    );

    const heroActor = finalActors[0];
    const reactorActor =
      finalActors.find(
        (a) =>
          a.pose === 'shock' ||
          a.pose === 'headGrab' ||
          a.pose === 'fall' ||
          a.eyes === 'wide' ||
          a.mouth === 'scream' ||
          (a.acc?.dizzy ?? 0) > 0
      ) ?? heroActor;

    const hasNightCue = /(ليل|ظلام|نور مقطوع|فجر|كابوس|سهر|night|dark)/i.test(shotText);
    const phoneGlowActor = finalActors.find((a) => a.prop === 'phone');
    const isBrightDaylight = BRIGHT_DAYLIGHT_SETS.has(validSet) && !hasNightCue;
    const isDramaticDark = DRAMATIC_NIGHT_SETS.has(validSet) || hasNightCue;

    const lightColorHex =
      typeof s.lightColor === 'string' && s.lightColor.startsWith('#') ? s.lightColor : undefined;

    let finalLight: ShotConfig['light'];
    if (isBrightDaylight) {
      finalLight = {
        x: heroActor ? heroActor.x : safeCamStart.x,
        y: heroActor ? Math.max(400, heroActor.y - 180) : safeCamStart.y - 40,
        r: 1250,
        color: '#fff6d8',
        dark:
          typeof s.lightDark === 'number'
            ? clampNum(Math.min(s.lightDark, 0.34), 0.18, 0.34)
            : 0.25,
        glow: 0.32,
      };
    } else if (isDramaticDark) {
      const usePhoneGlow = Boolean(
        phoneGlowActor && (s.lightFollowProp === true || (!lightColorHex && (validSet === 'bedroom_night' || validSet === 'rooftop_night' || validSet === 'cinema_theater')))
      );
      finalLight = {
        x: (usePhoneGlow ? phoneGlowActor!.x : heroActor?.x) ?? safeCamStart.x,
        y: (usePhoneGlow ? Math.max(400, phoneGlowActor!.y - 160) : heroActor ? Math.max(400, heroActor.y - 180) : safeCamStart.y - 40),
        r: usePhoneGlow ? 860 : 950,
        color: usePhoneGlow ? '#4aa3ff' : (lightColorHex || '#ffb35c'),
        dark:
          typeof s.lightDark === 'number'
            ? clampNum(s.lightDark, 0.45, 0.8)
            : usePhoneGlow
              ? 0.74
              : 0.66,
        glow: 0.56,
        followProp: Boolean(s.lightFollowProp) || usePhoneGlow,
      };
    } else {
      finalLight = {
        x: heroActor ? heroActor.x : safeCamStart.x,
        y: heroActor ? Math.max(400, heroActor.y - 180) : safeCamStart.y - 40,
        r: 1050,
        color: lightColorHex || '#ffc878',
        dark: typeof s.lightDark === 'number' ? clampNum(s.lightDark, 0.28, 0.56) : 0.44,
        glow: 0.45,
        followProp: Boolean(s.lightFollowProp) || undefined,
      };
    }

    const impactCue =
      /(خبط|انفجار|صدمة|وقعت|وقع|صرخة|بيصرخ|منبه|بيرن|تخبيط|شوطة|كسر|جرس|ليزر|crash|slam|bang|scream|alarm|laser)/i.test(
        shotText
      ) ||
      ['thud', 'alarm', 'boing', 'laser_zap'].includes(String(s.sfxName));

    const effectY = reactorActor
      ? Math.max(290, Math.round(reactorActor.y - 310 * (reactorActor.s ?? 1.15)))
      : 780;

    return {
      id: `sh-${idx + 1}`,
      index: idx + 1,
      start,
      end,
      label: cleanArabicTextField(s.label),
      framing: framingVal,
      actionSummary: cleanArabicTextField(s.actionSummary),
      soundSummary: cleanArabicTextField(s.soundSummary),
      voiceLine: voiceLine ? cleanArabicTextField(voiceLine) : undefined,
      set: validSet,
      timeProgress: typeof s.timeProgress === 'number' ? clampNum(s.timeProgress, 0, 1) : undefined,
      camStart: safeCamStart,
      camEnd: safeCamEnd,
      shakeAt: s.shake || impactCue ? 0.18 : undefined,
      actors: finalActors,
      light: finalLight,
      effect:
        effectTypeVal !== 'none'
          ? {
              type: effectTypeVal,
              text: typeof s.effectText === 'string' ? cleanArabicTextField(s.effectText, '!') : '!',
              x: reactorActor ? Math.round(reactorActor.x) : 540,
              y: effectY,
            }
          : undefined,
      customElements: customElements.length > 0 ? customElements : undefined,
      blanketCover: validBlanketCover,
      deskCover: validDeskCover,
    };
  });

  // Break 3+ consecutive identical framing streaks for natural cinematic pacing
  for (let i = 2; i < shots.length; i++) {
    if (
      shots[i].framing === shots[i - 1].framing &&
      shots[i - 1].framing === shots[i - 2].framing &&
      !shots[i - 1].customElements?.some((el) => RIDEABLE_VEHICLE_PREFABS.has(el.prefab))
    ) {
      const targetShot = shots[i - 1];
      const hasWorldProp = targetShot.actors.some((a) => a.prop && a.prop !== 'none' && a.propHand === 'world');
      const nextFraming: ShotConfig['framing'] =
        targetShot.framing === 'wide'
          ? targetShot.actors.length === 1
            ? 'closeup'
            : 'medium'
          : hasWorldProp
            ? 'detail'
            : 'wide';
      targetShot.framing = nextFraming;
      targetShot.camStart = enforceCameraComposition(
        targetShot.camStart,
        targetShot.actors,
        nextFraming,
        targetShot.set !== 'cairo_sky',
        { phase: 'start', aspectRatio: resolvedAspect }
      );
      targetShot.camEnd = enforceCameraComposition(
        targetShot.camEnd,
        targetShot.actors,
        nextFraming,
        targetShot.set !== 'cairo_sky',
        { phase: 'end', aspectRatio: resolvedAspect }
      );
    }
  }

  // 3. Apply explicit user constraints fallback if AI skipped selected sets/props/symptoms
  const selSets = opts.constraints?.selectedSets;
  if (selSets && selSets.length > 0) {
    const anyMatch = shots.some((sh) => selSets.includes(sh.set));
    if (!anyMatch && shots[0]) {
      shots[0].set = selSets[0];
      if (shots.length > 1 && selSets[1]) shots[1].set = selSets[1];
    }
  }

  const selProps = opts.constraints?.selectedProps?.filter(
    (p): p is Exclude<PropType, 'none'> => p !== 'none'
  );
  if (selProps && selProps.length > 0) {
    const anyProp = shots.some((sh) =>
      sh.actors.some((a) => a.prop && a.prop !== 'none' && selProps.includes(a.prop))
    );
    if (!anyProp && shots[0]?.actors[0]) {
      shots[0].actors[0].prop = selProps[0];
    }
  }

  const selSymptoms = opts.constraints?.selectedSymptoms;
  if (selSymptoms && selSymptoms.length > 0) {
    const preset = SYMPTOM_PRESETS.find((sp) => selSymptoms.includes(sp.id));
    if (preset && shots[0]?.actors[0]) {
      shots[0].actors[0].acc = {
        ...shots[0].actors[0].acc,
        ...preset.accPatch,
      };
    }
  }

  // Ensure user-requested characters appear in the reel
  const selChars = opts.constraints?.selectedCharacters;
  if (selChars && selChars.length > 0 && shots[0]) {
    for (const charId of selChars) {
      const tpl = CHARACTER_TEMPLATES.find((c) => c.id === charId);
      if (!tpl) continue;
      const appearsAnywhere = shots.some((sh) =>
        sh.actors.some(
          (a) =>
            normalizeCharKey(a.name) === normalizeCharKey(tpl.name) ||
            matchRoleBlueprint(a.name)?.roleId === charId
        )
      );
      if (!appearsAnywhere) {
        const bp = ROLE_BLUEPRINTS[charId];
        const existingActors = shots[0].actors;
        const posX = existingActors[0]?.x && existingActors[0].x < 540 ? 730 : 340;
        const id = registerIdentity(tpl.name, tpl.acc, tpl.s);
        existingActors.push({
          id: `actor-0-req-${charId}`,
          name: id.canonicalName,
          x: posX,
          y: 1200,
          s: id.s,
          dir: existingActors[0] && posX > existingActors[0].x ? -1 : 1,
          pose: bp?.defaultPose ?? 'stand',
          eyes: 'open',
          mouth: 'flat',
          mouthTalk: opts.mode === 'voiceover',
          acc: { ...id.acc },
          prop: bp?.defaultProp ?? 'none',
          propHand: bp?.propHand ?? 'handR',
        });
      }
    }
  }

  // 4. Build SFX cues
  const cues: SfxCue[] = [];
  rawShots.forEach((s, idx) => {
    const shot = shots[idx];
    const sfxName: SfxName = VALID_SFX.has(String(s.sfxName))
      ? (s.sfxName as SfxName)
      : 'pop';
    const baseGain =
      typeof s.sfxGainDb === 'number' ? s.sfxGainDb : opts.mode === 'voiceover' ? -10 : -2;
    cues.push({
      t: Number((shot.start + 0.08).toFixed(2)),
      name: sfxName,
      gainDb: clampNum(baseGain, -20, 3),
    });
    if (s.sfxName2 && VALID_SFX.has(String(s.sfxName2))) {
      const midT = shot.start + (shot.end - shot.start) * 0.48;
      cues.push({
        t: Number(midT.toFixed(2)),
        name: s.sfxName2 as SfxName,
        gainDb: clampNum(baseGain - 2, -20, 3),
      });
    }
  });
  cues.sort((a, b) => a.t - b.t);

  return {
    id: `reel-${Date.now()}`,
    title: cleanArabicTextField(opts.title, 'ريل ستيك مان جديد'),
    mode: opts.mode === 'voiceover' ? 'voiceover' : 'wordless',
    videoFormat: opts.videoFormat ?? opts.constraints?.videoFormat ?? (safeDur > 120 ? 'long' : 'reel'),
    aspectRatio: opts.aspectRatio ?? opts.constraints?.aspectRatio ?? '9:16',
    targetDuration: safeDur,
    duration: safeDur,
    tone: (['room', 'night', 'none'].includes(String(raw.tone)) ? raw.tone : 'room') as AmbientTone,
    shots,
    cues,
    captionSuggestion: cleanArabicTextField(raw.captionSuggestion),
    hashtags: Array.isArray(raw.hashtags)
      ? (() => {
          const cleaned = raw.hashtags.map(cleanArabicHashtag).filter(Boolean);
          return cleaned.length > 0 ? cleaned : ['#ستيك_مان', '#كوميديا'];
        })()
      : ['#ستيك_مان', '#كوميديا'],
  };
}

export function sanitizeIdeaToCatalog<T extends Record<string, unknown>>(
  rawIdea: T,
  mode: ReelMode,
  targetDuration: number,
  constraints?: Partial<IdeaConstraints>
): T & {
  id: string;
  targetDuration: number;
  suggestedSet: SetType;
  suggestedElements: SceneElementPrefab[];
  suggestedProps: PropType[];
  suggestedSymptoms: string[];
  suggestedCharacters: string[];
} {
  const combinedText = [
    rawIdea.title,
    rawIdea.hook,
    rawIdea.hookImage,
    rawIdea.hookLine,
    rawIdea.premise,
    rawIdea.escalation,
    rawIdea.punchline,
    rawIdea.twist,
    rawIdea.charactersAndPlaces,
  ]
    .filter(Boolean)
    .join(' ');

  const rawSet = String(rawIdea.suggestedSet || '').trim();
  let suggestedSet: SetType = VALID_SETS.has(rawSet)
    ? (rawSet as SetType)
    : constraints?.selectedSets?.[0] && VALID_SETS.has(constraints.selectedSets[0])
      ? constraints.selectedSets[0]
      : 'cairo_street';

  if (!VALID_SETS.has(rawSet)) {
    const matchedByText = SET_CATALOG.find(
      (s) => combinedText.includes(s.label) || combinedText.includes(s.value)
    );
    if (matchedByText) suggestedSet = matchedByText.value;
    else if (FLYING_REGEX.test(combinedText)) suggestedSet = 'cairo_sky';
  }

  const sceneRule = SCENE_CAST_RULES[suggestedSet];

  const rawElements = Array.isArray(rawIdea.suggestedElements) ? rawIdea.suggestedElements : [];
  let suggestedElements = rawElements
    .map((e) => String(e).trim())
    .filter((e): e is SceneElementPrefab => VALID_PREFABS.has(e) && e !== 'custom_svg')
    .slice(0, 3);

  if (suggestedElements.length === 0 && sceneRule?.recommendedElements.length) {
    suggestedElements = sceneRule.recommendedElements.slice(0, 2);
  }

  const rawProps = Array.isArray(rawIdea.suggestedProps) ? rawIdea.suggestedProps : [];
  let suggestedProps = rawProps
    .map((p) => String(p).trim())
    .filter((p): p is PropType => VALID_PROPS.has(p) && p !== 'none')
    .slice(0, 3);
  if (suggestedProps.length === 0 && constraints?.selectedProps?.length) {
    suggestedProps = constraints.selectedProps
      .filter((p): p is PropType => VALID_PROPS.has(p) && p !== 'none')
      .slice(0, 3);
  }

  const rawSymptoms = Array.isArray(rawIdea.suggestedSymptoms) ? rawIdea.suggestedSymptoms : [];
  const suggestedSymptoms = rawSymptoms
    .map((s) => String(s).trim())
    .filter((s) => VALID_SYMPTOMS.has(s))
    .slice(0, 2);

  const rawChars = Array.isArray(rawIdea.suggestedCharacters) ? rawIdea.suggestedCharacters : [];
  let suggestedCharacters = rawChars
    .map((c) => cleanArabicTextField(c))
    .filter(Boolean)
    .slice(0, 4);
  if (suggestedCharacters.length === 0 && sceneRule?.roles.length) {
    suggestedCharacters = sceneRule.roles.slice(0, 2).map((r) => r.name);
  }

  const sanitizedTextFields: Record<string, unknown> = {};
  for (const field of [
    'title',
    'format',
    'genre',
    'hook',
    'hookImage',
    'hookLine',
    'premise',
    'escalation',
    'punchline',
    'twist',
    'charactersAndPlaces',
  ]) {
    if (typeof rawIdea[field] === 'string') {
      sanitizedTextFields[field] = cleanArabicTextField(rawIdea[field], String(rawIdea[field]));
    }
  }
  if (Array.isArray(rawIdea.labels)) {
    sanitizedTextFields.labels = rawIdea.labels
      .map((l) => cleanArabicTextField(l))
      .filter(Boolean);
  }

  return {
    ...rawIdea,
    ...sanitizedTextFields,
    id: String(rawIdea.id || `${mode === 'voiceover' ? 'vo' : 'wl'}-${Date.now()}`),
    targetDuration,
    suggestedSet,
    suggestedElements,
    suggestedProps,
    suggestedSymptoms,
    suggestedCharacters,
  };
}
