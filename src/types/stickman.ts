export type ReelMode = 'wordless' | 'voiceover';

export type StudioStep = 'start' | 'ideas' | 'voiceover' | 'studio';

export type VideoFormat = 'reel' | 'long';

export type AspectRatio = '9:16' | '16:9';

export interface IdeaConstraints {
  genre: string;
  place: string;
  topic: string;
  mustInclude: string;
  forbidden: string;
  videoFormat?: VideoFormat;
  aspectRatio?: AspectRatio;
  selectedSets?: SetType[];
  selectedProps?: PropType[];
  selectedSymptoms?: string[];
  selectedCharacters?: string[];
}

export interface WordlessIdea {
  id: string;
  title: string;
  format: string;
  labels: string[];
  hook: string;
  escalation: string;
  punchline: string;
  targetDuration: number;
  suggestedSet?: SetType;
  suggestedCharacters?: string[];
  suggestedProps?: PropType[];
  suggestedElements?: SceneElementPrefab[];
  suggestedSymptoms?: string[];
}

export interface VoiceoverIdea {
  id: string;
  title: string;
  genre: string;
  hookImage: string;
  hookLine: string;
  premise: string;
  escalation: string;
  twist: string;
  charactersAndPlaces: string;
  targetDuration: number;
  suggestedSet?: SetType;
  suggestedCharacters?: string[];
  suggestedProps?: PropType[];
  suggestedElements?: SceneElementPrefab[];
  suggestedSymptoms?: string[];
}

export interface VoiceoverScript {
  plainText: string;
  ttsText: string;
  lines: string[];
  wordCount: number;
  estimatedSeconds: number;
}

export interface LineTiming {
  i: number;
  text: string;
  start: number;
  end: number;
}

export type StickEyeType =
  | 'open'
  | 'wide'
  | 'closed'
  | 'happy'
  | 'tired'
  | 'angry'
  | 'side'
  | 'dead';

export type StickMouthType =
  | 'smile'
  | 'grin'
  | 'flat'
  | 'frown'
  | 'wavy'
  | 'open'
  | 'O'
  | 'scream';

export type StickPoseName =
  | 'stand'
  | 'walk'
  | 'run'
  | 'sit'
  | 'sitFloor'
  | 'armsUp'
  | 'shrug'
  | 'point'
  | 'facepalm'
  | 'think'
  | 'shock'
  | 'headGrab'
  | 'phone'
  | 'lie'
  | 'slump'
  | 'wave'
  | 'drive'
  | 'give'
  | 'jump'
  | 'fall'
  | 'eat'
  | 'typeFast'
  | 'holdRail'
  | 'kick'
  | 'clap'
  | 'sneak'
  | 'march'
  | 'skip'
  | 'limp'
  | 'crawl'
  | 'moonwalk'
  | 'sprint'
  | 'tiptoe'
  | 'trip'
  | 'slide'
  | 'thumbsUp'
  | 'salute'
  | 'handshake'
  | 'hug'
  | 'highFive'
  | 'whisper'
  | 'shush'
  | 'crossArms'
  | 'handsOnHips'
  | 'beckon'
  | 'plead'
  | 'bow'
  | 'cheer'
  | 'reject'
  | 'laughHard'
  | 'crySob'
  | 'faint'
  | 'dizzySway'
  | 'cower'
  | 'yawn'
  | 'sneeze'
  | 'shiver'
  | 'angryStomp'
  | 'victoryDance'
  | 'dab'
  | 'dramaticKneel'
  | 'mindBlown'
  | 'cookStir'
  | 'sweep'
  | 'carryHeavy'
  | 'readBook'
  | 'selfie'
  | 'drinkCup'
  | 'writeNotes'
  | 'checkWatch'
  | 'punch'
  | 'blockGuard'
  | 'liftWeights'
  | 'swim'
  | 'yogaTree';

export type StickOutfitType =
  | 'none'
  | 'tshirt'
  | 'hoodie'
  | 'suit'
  | 'labcoat'
  | 'galabeya'
  | 'apron'
  | 'jersey'
  | 'vest'
  | 'police_uniform'
  | 'dress'
  | 'chef_double'
  | 'mechanic_overall'
  | 'construction_vest'
  | 'firefighter_suit'
  | 'pilot_uniform'
  | 'judge_robe'
  | 'doctor_scrubs'
  | 'delivery_jacket'
  | 'barista_apron'
  | 'graduation_gown'
  | 'tracksuit'
  | 'karate_gi'
  | 'boxing_robe'
  | 'swim_trunks'
  | 'scuba_suit'
  | 'astronaut_suit'
  | 'hiking_vest'
  | 'tuxedo'
  | 'trench_coat'
  | 'abaya_embroidered'
  | 'evening_gown'
  | 'sweater_vest'
  | 'saidi_galabeya'
  | 'pharaoh_tunic'
  | 'pirate_coat'
  | 'knight_armor'
  | 'leather_jacket'
  | 'denim_jacket'
  | 'winter_puffer'
  | 'superhero_cape'
  | 'princess_gown'
  | 'giant_fur'
  | 'dwarf_apron'
  | 'wizard_robe'
  | 'pharaoh_royal'
  | 'monster_scales';

export interface StickAccessories {
  outfit?: StickOutfitType;
  outfitColor?: string;
  cap?: string;
  tarboosh?: string;
  crown?: string;
  turban?: string;
  glasses?: string;
  sunglasses?: string;
  headphones?: string;
  mustache?: string;
  hair?: string;
  beard?: string;
  tie?: string;
  bowtie?: string;
  scarf?: string;
  medicalMask?: string;
  backpack?: string;
  hijab?: string;
  drool?: number;
  sweat?: number;
  tear?: number;
  lids?: number;
  blush?: number;
  dizzy?: number;
  fever?: number;
}

export type SetType =
  | 'bedroom_night'
  | 'bedroom_1760'
  | 'office_desk'
  | 'kitchen_fridge'
  | 'cairo_street'
  | 'exam_hall'
  | 'living_room_tv'
  | 'microbus_inside'
  | 'microbus_stop'
  | 'metro_station'
  | 'metro_inside'
  | 'ahwa_baladi'
  | 'car_interior'
  | 'supermarket'
  | 'clinic_hospital'
  | 'cairo_sky'
  | 'nile_corniche'
  | 'public_park'
  | 'beach_sea'
  | 'rooftop_night'
  | 'restaurant_koshary'
  | 'pharmacy_shop'
  | 'gym_club'
  | 'barber_shop'
  | 'wedding_hall'
  | 'football_pitch'
  | 'airport_terminal'
  | 'train_station'
  | 'bakery_oven'
  | 'classroom_school'
  | 'cinema_theater'
  | 'desert_pyramids'
  | 'police_station'
  | 'ramadan_street'
  | 'dentist_clinic'
  | 'courtroom'
  | 'tv_studio'
  | 'bank_branch'
  | 'car_wash'
  | 'mechanic_garage'
  | 'gas_station'
  | 'mall_escalator'
  | 'elevator_stuck'
  | 'museum_hall'
  | 'library_quiet'
  | 'wedding_street'
  | 'barbecue_balcony'
  | 'laundry_balcony'
  | 'gaming_cyber'
  | 'podcast_studio'
  | 'amusement_park'
  | 'zoo_cage'
  | 'aquarium_tunnel'
  | 'camping_forest'
  | 'snow_mountain'
  | 'space_station'
  | 'submarine_inside'
  | 'pirate_ship'
  | 'medieval_castle'
  | 'circus_tent'
  | 'concert_stage'
  | 'art_gallery'
  | 'jewelry_shop'
  | 'electronics_store'
  | 'clothes_boutique'
  | 'shoe_store'
  | 'icecream_shop'
  | 'shawarma_stand'
  | 'ful_cart_morning'
  | 'tea_balcony'
  | 'bathroom_mirror'
  | 'hallway_stairs'
  | 'roof_watertank'
  | 'village_farm'
  | 'nile_boat_deck'
  | 'oasis_palm'
  | 'mosque_courtyard'
  | 'university_campus'
  | 'graduation_stage'
  | 'job_interview'
  | 'factory_floor'
  | 'construction_site'
  | 'fire_station'
  | 'sauna_spa'
  | 'pyramid_construction'
  | 'pharaoh_palace'
  | 'giants_kingdom'
  | 'dwarf_village'
  | 'princess_tower'
  | 'dragon_cavern'
  | 'enchanted_forest'
  | 'treasure_vault';

export type PropType =
  | 'none'
  | 'phone'
  | 'four_phones'
  | 'candle'
  | 'alarm_clock'
  | 'coffee_cup'
  | 'exam_paper'
  | 'wallet'
  | 'laptop'
  | 'paper_note'
  | 'money'
  | 'ticket'
  | 'tea_glass'
  | 'bag'
  | 'steering_wheel'
  | 'mic'
  | 'keys'
  | 'plate_food'
  | 'box'
  | 'balloon'
  | 'umbrella'
  | 'briefcase'
  | 'broom'
  | 'trophy'
  | 'camera'
  | 'syringe'
  | 'thermometer'
  | 'medicine_box'
  | 'shopping_bag'
  | 'wings'
  | 'helmet'
  | 'stethoscope'
  | 'book'
  | 'newspaper'
  | 'wrench'
  | 'megaphone'
  | 'ice_cream'
  | 'fan_hand'
  | 'dumbbell'
  | 'scissors'
  | 'football'
  | 'oud_guitar'
  | 'frying_pan'
  | 'rolling_pin'
  | 'pizza_box'
  | 'gift_box'
  | 'flower_bouquet'
  | 'flashlight'
  | 'magic_wand'
  | 'passport'
  | 'remote_control'
  | 'magnifying_glass'
  | 'shawarma_wrap'
  | 'falafel_sandwich'
  | 'koshary_bowl'
  | 'watermelon_slice'
  | 'mango_fruit'
  | 'donut'
  | 'burger'
  | 'fries_box'
  | 'soda_can'
  | 'water_bottle'
  | 'juice_box'
  | 'popcorn_bucket'
  | 'birthday_cake'
  | 'cupcake'
  | 'croissant'
  | 'banana'
  | 'apple'
  | 'chili_pepper'
  | 'teapot'
  | 'shisha_pipe'
  | 'tablet'
  | 'smartwatch'
  | 'game_controller'
  | 'vr_headset'
  | 'power_bank'
  | 'charger_cable'
  | 'usb_drive'
  | 'calculator'
  | 'stapler'
  | 'clipboard'
  | 'stamp_seal'
  | 'id_badge'
  | 'credit_card'
  | 'speaker_bt'
  | 'ring_light'
  | 'bandage_roll'
  | 'pill_bottle'
  | 'crutch'
  | 'ice_pack'
  | 'first_aid_kit'
  | 'hot_water_bag'
  | 'tooth_model'
  | 'toothbrush'
  | 'eye_drops'
  | 'blood_pressure'
  | 'car_key_fob'
  | 'tire_wheel'
  | 'fuel_can'
  | 'warning_triangle'
  | 'compass'
  | 'map_folded'
  | 'boarding_pass'
  | 'suitcase_roller'
  | 'life_jacket'
  | 'anchor'
  | 'basketball'
  | 'tennis_racket'
  | 'boxing_glove'
  | 'whistle'
  | 'gold_medal'
  | 'skateboard'
  | 'violin'
  | 'drum_tabla'
  | 'trumpet'
  | 'electric_guitar'
  | 'yoga_mat'
  | 'jump_rope'
  | 'hammer'
  | 'screwdriver'
  | 'saw_tool'
  | 'paintbrush'
  | 'paint_bucket'
  | 'plunger'
  | 'spray_bottle'
  | 'mop_stick'
  | 'iron_press'
  | 'hairdryer'
  | 'comb_brush'
  | 'hand_mirror'
  | 'pillow'
  | 'teddy_bear'
  | 'watering_can'
  | 'cooking_pot'
  | 'chef_knife'
  | 'lantern_fanous'
  | 'gold_coin'
  | 'diamond_gem'
  | 'piggy_bank'
  | 'receipt_bill'
  | 'contract_scroll'
  | 'graduation_cap'
  | 'diploma_scroll'
  | 'wedding_ring'
  | 'handcuffs'
  | 'police_baton'
  | 'stop_sign_hand'
  | 'boxing_bell'
  | 'laser_pointer'
  | 'alien_raygun'
  | 'pirate_hook'
  | 'pyramid_stone'
  | 'giant_club'
  | 'royal_scepter'
  | 'sword_shield'
  | 'magic_staff'
  | 'treasure_map'
  | 'spell_book'
  | 'torch_fire'
  | 'dragon_egg'
  | 'chisel_mallet';

export type EffectMarkType = 'none' | 'pop' | 'zzz' | 'shakeLines' | 'speedLines' | 'thought';

export type SceneElementPrefab =
  | 'custom_svg'
  | 'microbus_vehicle'
  | 'metro_train'
  | 'toktok_vehicle'
  | 'taxi_vehicle'
  | 'ambulance_vehicle'
  | 'bus_vehicle'
  | 'helicopter'
  | 'luggage_cart'
  | 'traffic_light'
  | 'street_sign'
  | 'turnstile_gate'
  | 'ahwa_table'
  | 'wooden_chair'
  | 'vendor_cart'
  | 'crowd_silhouette'
  | 'flying_bills'
  | 'palm_tree'
  | 'atm_machine'
  | 'bench_seat'
  | 'shop_storefront'
  | 'police_car'
  | 'motorcycle'
  | 'bicycle'
  | 'magic_carpet'
  | 'nile_felucca'
  | 'airplane_jet'
  | 'koshary_pot'
  | 'school_desk'
  | 'hospital_bed'
  | 'tv_stand'
  | 'fan_stand'
  | 'ac_unit'
  | 'cat_pet'
  | 'dog_pet'
  | 'lamp_post'
  | 'trash_bin'
  | 'boombox'
  | 'flying_clouds'
  | 'rocket_flame'
  | 'sun_moon'
  | 'dinning_table'
  | 'gym_bench'
  | 'football_goal'
  | 'bakery_counter'
  | 'wedding_stage'
  | 'pyramid_monument'
  | 'fanous_lantern'
  | 'cinema_screen'
  | 'spotlight_beam'
  | 'rain_cloud'
  | 'fireworks_burst'
  | 'giant_pyramid_wip'
  | 'dragon_creature'
  | 'giant_monster'
  | 'giant_boulder'
  | 'royal_throne'
  | 'time_portal'
  | 'treasure_chest'
  | 'catapult_siege';

export interface SceneElement {
  id: string;
  layer: 'bg' | 'fg';
  prefab: SceneElementPrefab;
  x: number;
  y: number;
  xEnd?: number;
  yEnd?: number;
  scale?: number;
  rot?: number;
  rotEnd?: number;
  label?: string;
  color?: string;
  svg?: string;
}

export interface CamKeyframe {
  x: number;
  y: number;
  z: number;
  r?: number;
}

export interface CharacterActorConfig {
  id: string;
  name: string;
  x: number;
  y: number;
  xEnd?: number;
  yEnd?: number;
  s?: number;
  sEnd?: number;
  dir?: 1 | -1 | 0;
  pose: StickPoseName;
  poseEnd?: StickPoseName;
  poseSpeed?: number;
  lean?: number;
  leanEnd?: number;
  head?: number;
  headEnd?: number;
  eyes: StickEyeType;
  mouth: StickMouthType;
  mouthTalk?: boolean;
  acc: StickAccessories;
  hiddenLegs?: boolean;
  hiddenArms?: boolean;
  prop?: PropType;
  propHand?: 'handL' | 'handR' | 'world';
  propX?: number;
  propY?: number;
  propText?: string;
}

export interface LightConfig {
  x: number;
  y: number;
  r: number;
  color: string;
  dark: number;
  glow: number;
  followProp?: boolean;
}

export interface ShotConfig {
  id: string;
  index: number;
  start: number;
  end: number;
  label: string;
  framing: 'wide' | 'medium' | 'closeup' | 'detail';
  actionSummary: string;
  soundSummary: string;
  voiceLine?: string;
  set: SetType;
  timeProgress?: number; // 0..1 drives candle melt / sunrise / clock drift / train arrival
  camStart: CamKeyframe;
  camEnd: CamKeyframe;
  shakeAt?: number; // local time in shot to trigger camera shake
  actors: CharacterActorConfig[];
  light: LightConfig;
  effect?: {
    type: EffectMarkType;
    text?: string;
    x?: number;
    y?: number;
  };
  customElements?: SceneElement[];
  blanketCover?: boolean;
  deskCover?: boolean;
}

export type SfxName =
  | 'pop'
  | 'tap'
  | 'tick'
  | 'whoosh'
  | 'thud'
  | 'clink'
  | 'ding'
  | 'alarm'
  | 'buzz'
  | 'snore'
  | 'gasp'
  | 'boing'
  | 'riser'
  | 'heartbeat'
  | 'scratch'
  | 'sting'
  | 'car_horn'
  | 'cash_register'
  | 'splash'
  | 'applause'
  | 'laser_zap';

export interface SfxCue {
  t: number;
  name: SfxName;
  gainDb: number;
  d?: number;
}

export type AmbientTone = 'room' | 'night' | 'none';

export interface ReelProject {
  id: string;
  title: string;
  mode: ReelMode;
  videoFormat?: VideoFormat;
  aspectRatio?: AspectRatio;
  targetDuration: number;
  duration: number;
  tone: AmbientTone;
  shots: ShotConfig[];
  cues: SfxCue[];
  voiceScript?: VoiceoverScript;
  lineTimings?: LineTiming[];
  captionSuggestion?: string;
  hashtags?: string[];
}
