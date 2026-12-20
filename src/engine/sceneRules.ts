import type {
  PropType,
  SceneElementPrefab,
  SetType,
  StickAccessories,
  StickPoseName,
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
import { buildExtraSceneCastRules } from './extraSceneRules.ts';
import {
  DIRECTOR_MASTER_RULES,
  DIRECTOR_MASTER_RULES_LINES,
  SCRIPTWRITER_MASTER_RULES,
  SCRIPTWRITER_MASTER_RULES_LINES,
} from './directorRulebook.ts';

export interface SceneRoleBlueprint {
  roleId: string;
  name: string;
  keywords: string[];
  acc: StickAccessories;
  s: number;
  defaultX: number;
  defaultY: number;
  defaultDir: 1 | -1 | 0;
  defaultPose: StickPoseName;
  defaultProp: PropType;
  propHand?: 'handL' | 'handR' | 'world';
  hiddenLegs?: boolean;
}

export interface SceneCastRule {
  set: SetType;
  label: string;
  roles: SceneRoleBlueprint[];
  minActorsInWide: number;
  recommendedElements: SceneElementPrefab[];
  stagingTip: string;
}

export const ROLE_BLUEPRINTS: Record<string, SceneRoleBlueprint> = {
  hero: {
    roleId: 'hero',
    name: 'البطل',
    keywords: ['بطل', 'شاب', 'راكب', 'مريض', 'زبون', 'طالب', 'مسافر'],
    acc: { cap: '#c8231f', outfit: 'hoodie', outfitColor: '#dc2626' },
    s: 1.15,
    defaultX: 360,
    defaultY: 1200,
    defaultDir: 1,
    defaultPose: 'stand',
    defaultProp: 'none',
  },
  driver: {
    roleId: 'driver',
    name: 'السواق',
    keywords: ['سواق', 'سائق', 'اسطا', 'يسطا', 'أوبر', 'تاكسي', 'توكتوك', 'طيار'],
    acc: { cap: '#2b2d42', mustache: '#1f1b18', outfit: 'vest', outfitColor: '#475569' },
    s: 1.2,
    defaultX: 730,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'drive',
    defaultProp: 'steering_wheel',
  },
  doctor: {
    roleId: 'doctor',
    name: 'الدكتور',
    keywords: ['دكتور', 'طبيب', 'حكيم', 'ممرض', 'مسعف'],
    acc: { glasses: '#1d4ed8', beard: '#2b2623', hair: '#2b2623', outfit: 'labcoat', outfitColor: '#f8fafc' },
    s: 1.18,
    defaultX: 740,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'syringe',
  },
  waiter: {
    roleId: 'waiter',
    name: 'القهوجي',
    keywords: ['قهوجي', 'جرسون', 'صبي', 'معلم', 'كشري', 'مطعم', 'شيف', 'طباخ'],
    acc: { cap: '#7c2d12', mustache: '#1f1b18', outfit: 'apron', outfitColor: '#b91c1c' },
    s: 1.16,
    defaultX: 740,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'give',
    defaultProp: 'tea_glass',
    propHand: 'handR',
  },
  baker: {
    roleId: 'baker',
    name: 'الفران',
    keywords: ['فران', 'خباز', 'فرن', 'عيش', 'فطاطري'],
    acc: { cap: '#f8fafc', mustache: '#1f1b18', outfit: 'apron', outfitColor: '#d97706' },
    s: 1.18,
    defaultX: 730,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'give',
    defaultProp: 'rolling_pin',
    propHand: 'handR',
  },
  cashier: {
    roleId: 'cashier',
    name: 'الكاشير',
    keywords: ['كاشير', 'بياع', 'بائع', 'بقال'],
    acc: { cap: '#0f766e', glasses: '#2b2623', outfit: 'vest', outfitColor: '#0f766e' },
    s: 1.15,
    defaultX: 740,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'money',
  },
  pharmacist: {
    roleId: 'pharmacist',
    name: 'الصيدلي',
    keywords: ['صيدلي', 'اجزخانجي', 'أجزخانجي', 'روشتة'],
    acc: { glasses: '#0f766e', tie: '#14b8a6', outfit: 'labcoat', outfitColor: '#f8fafc' },
    s: 1.16,
    defaultX: 740,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'give',
    defaultProp: 'medicine_box',
    propHand: 'handR',
  },
  coach: {
    roleId: 'coach',
    name: 'الكابتن',
    keywords: ['مدرب', 'كوتش', 'كابتن جيم', 'تمرين', 'لاعب', 'حكم', 'كورة'],
    acc: { cap: '#111827', beard: '#2b2623', outfit: 'jersey', outfitColor: '#16a34a' },
    s: 1.22,
    defaultX: 740,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'megaphone',
    propHand: 'handR',
  },
  barber: {
    roleId: 'barber',
    name: 'الحلاق',
    keywords: ['حلاق', 'كوافير', 'حلاقة', 'الاسطى'],
    acc: { mustache: '#1f1b18', hair: '#2b2623', bowtie: '#ef4444', outfit: 'apron', outfitColor: '#1e293b' },
    s: 1.16,
    defaultX: 730,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'scissors',
    propHand: 'handR',
  },
  proctor: {
    roleId: 'proctor',
    name: 'المراقب',
    keywords: ['مراقب', 'استاذ', 'أستاذ', 'معيد', 'مدرس', 'أبلة'],
    acc: { glasses: '#2b2623', mustache: '#2b2623', tie: '#991b1b', outfit: 'suit', outfitColor: '#334155' },
    s: 1.18,
    defaultX: 740,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'exam_paper',
  },
  manager: {
    roleId: 'manager',
    name: 'المدير',
    keywords: ['مدير', 'رئيس', 'باشمهندس', 'محقق'],
    acc: { glasses: '#2b2623', tie: '#1d4ed8', beard: '#2b2623', outfit: 'suit', outfitColor: '#1e293b' },
    s: 1.2,
    defaultX: 740,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'paper_note',
  },
  police: {
    roleId: 'police',
    name: 'الظابط',
    keywords: ['ظابط', 'ضابط', 'أمين شرطة', 'عسكري', 'شرطة', 'مرور'],
    acc: { cap: '#0f172a', sunglasses: '#111827', mustache: '#1f1b18', outfit: 'police_uniform', outfitColor: '#1e293b' },
    s: 1.2,
    defaultX: 740,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'flashlight',
  },
  groom: {
    roleId: 'groom',
    name: 'العريس',
    keywords: ['عريس', 'معازيم', 'فرح', 'باشا', 'مأذون'],
    acc: { tarboosh: '#991b1b', bowtie: '#e11d48', outfit: 'suit', outfitColor: '#0f172a' },
    s: 1.16,
    defaultX: 380,
    defaultY: 1200,
    defaultDir: 1,
    defaultPose: 'clap',
    defaultProp: 'flower_bouquet',
  },
  elder: {
    roleId: 'elder',
    name: 'الحاج / العم',
    keywords: ['حاج', 'عم', 'جد', 'بلدي', 'صعيدي', 'مسحراتي'],
    acc: { turban: '#f1f5f9', beard: '#cbd5e1', outfit: 'galabeya', outfitColor: '#d97706' },
    s: 1.18,
    defaultX: 720,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'wave',
    defaultProp: 'tea_glass',
  },
  tourist: {
    roleId: 'tourist',
    name: 'المسافر / السائح',
    keywords: ['سائح', 'أجنبي', 'سفر', 'مطار', 'رحالة'],
    acc: { sunglasses: '#111827', cap: '#f59e0b', backpack: '#0284c7', outfit: 'tshirt', outfitColor: '#0ea5e9' },
    s: 1.14,
    defaultX: 380,
    defaultY: 1200,
    defaultDir: 1,
    defaultPose: 'walk',
    defaultProp: 'passport',
  },
  hijabi: {
    roleId: 'hijabi',
    name: 'الأم / الأخت',
    keywords: ['ام', 'أم', 'ماما', 'ست', 'اخت', 'أخت', 'حاجة', 'مدام', 'بنت', 'عروسة', 'ممرضة'],
    acc: { hijab: '#8e44ad', outfit: 'dress', outfitColor: '#7e22ce' },
    s: 1.1,
    defaultX: 720,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'armsUp',
    defaultProp: 'flower_bouquet',
  },
  employee: {
    roleId: 'employee',
    name: 'الموظف',
    keywords: ['موظف', 'محصل', 'تذاكر', 'كمسري', 'أمين', 'مضيف'],
    acc: { glasses: '#2b2623', tie: '#1d4ed8', outfit: 'suit', outfitColor: '#1e293b' },
    s: 1.15,
    defaultX: 730,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'give',
    defaultProp: 'ticket',
  },
  friend: {
    roleId: 'friend',
    name: 'صاحبه',
    keywords: ['صاحبه', 'صاحبي', 'زميل', 'صديق', 'أخوه', 'اخوه', 'مغني', 'فنان'],
    acc: { cap: '#1d4ed8', hair: '#2b2623', outfit: 'tshirt', outfitColor: '#2563eb' },
    s: 1.12,
    defaultX: 700,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'wave',
    defaultProp: 'phone',
  },
  giant: {
    roleId: 'giant',
    name: 'العملاق',
    keywords: ['عملاق', 'عمالقة', 'ضخم', 'جبّار', 'giant'],
    acc: { beard: '#451a03', hair: '#451a03', outfit: 'giant_fur', outfitColor: '#78350f' },
    s: 1.85,
    defaultX: 360,
    defaultY: 1200,
    defaultDir: 1,
    defaultPose: 'angryStomp',
    defaultProp: 'giant_club',
    propHand: 'handR',
  },
  dwarf: {
    roleId: 'dwarf',
    name: 'القزم',
    keywords: ['قزم', 'أقزام', 'اقزام', 'الاقزام', 'dwarf'],
    acc: { beard: '#d97706', cap: '#15803d', outfit: 'dwarf_apron', outfitColor: '#b45309' },
    s: 0.68,
    defaultX: 730,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'chisel_mallet',
    propHand: 'handR',
  },
  princess: {
    roleId: 'princess',
    name: 'الأميرة',
    keywords: ['أميرة', 'اميرة', 'الأميرة', 'الاميرة', 'ملكة', 'princess'],
    acc: { crown: '#fbbf24', hair: '#451a03', outfit: 'princess_gown', outfitColor: '#ec4899' },
    s: 1.1,
    defaultX: 360,
    defaultY: 1200,
    defaultDir: 1,
    defaultPose: 'wave',
    defaultProp: 'royal_scepter',
    propHand: 'handR',
  },
  monster: {
    roleId: 'monster',
    name: 'الوحش',
    keywords: ['وحش', 'غول', 'تنين', 'الوحش', 'monster', 'dragon'],
    acc: { crown: '#166534', outfit: 'monster_scales', outfitColor: '#15803d' },
    s: 1.72,
    defaultX: 730,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'armsUp',
    defaultProp: 'giant_club',
    propHand: 'handR',
  },
  pharaoh: {
    roleId: 'pharaoh',
    name: 'الفرعون',
    keywords: ['فرعون', 'ملوك', 'خوفو', 'فرعوني', 'pharaoh'],
    acc: { crown: '#fbbf24', beard: '#0f172a', outfit: 'pharaoh_royal', outfitColor: '#0284c7' },
    s: 1.2,
    defaultX: 720,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'point',
    defaultProp: 'royal_scepter',
    propHand: 'handR',
  },
  pyramid_builder: {
    roleId: 'pyramid_builder',
    name: 'بناء الأهرامات',
    keywords: ['بناء', 'نحات', 'مهندس الهرم', 'عمال الأهرامات', 'أهرامات', 'builder'],
    acc: { hair: '#1f1b18', outfit: 'pharaoh_tunic', outfitColor: '#d97706' },
    s: 1.14,
    defaultX: 360,
    defaultY: 1200,
    defaultDir: 1,
    defaultPose: 'carryHeavy',
    defaultProp: 'pyramid_stone',
    propHand: 'handR',
  },
  wizard: {
    roleId: 'wizard',
    name: 'الساحر',
    keywords: ['ساحر', 'حكيم', 'عراف', 'سحر', 'wizard'],
    acc: { beard: '#e2e8f0', hair: '#e2e8f0', outfit: 'wizard_robe', outfitColor: '#4c1d95' },
    s: 1.15,
    defaultX: 360,
    defaultY: 1200,
    defaultDir: 1,
    defaultPose: 'point',
    defaultProp: 'magic_staff',
    propHand: 'handR',
  },
  knight: {
    roleId: 'knight',
    name: 'الفارس',
    keywords: ['فارس', 'محارب', 'حارس القلعة', 'knight'],
    acc: { cap: '#64748b', outfit: 'knight_armor', outfitColor: '#dc2626' },
    s: 1.18,
    defaultX: 720,
    defaultY: 1200,
    defaultDir: -1,
    defaultPose: 'blockGuard',
    defaultProp: 'sword_shield',
    propHand: 'handR',
  },
};

export const SCENE_CAST_RULES: Record<SetType, SceneCastRule> = {
  ...buildExtraSceneCastRules(ROLE_BLUEPRINTS),
  clinic_hospital: {
    set: 'clinic_hospital',
    label: 'عيادة / مستشفى',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'المريض', defaultX: 350, defaultY: 1145, defaultPose: 'sit', defaultProp: 'thermometer' },
      { ...ROLE_BLUEPRINTS.doctor, defaultX: 740, defaultPose: 'point', defaultProp: 'syringe', propHand: 'handR' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['hospital_bed', 'ambulance_vehicle'],
    stagingTip: 'الدكتور ببالطو ونظارة + المريض على سرير المستشفى بأعراض سخونية أو دوخة',
  },
  pharmacy_shop: {
    set: 'pharmacy_shop',
    label: 'صيدلية',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'المريض', defaultX: 350, defaultPose: 'give', defaultProp: 'money' },
      { ...ROLE_BLUEPRINTS.pharmacist, defaultX: 740, defaultPose: 'give', defaultProp: 'medicine_box', propHand: 'handR' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['ac_unit'],
    stagingTip: 'الزبون جاي بصداع أو سخونية والصيدلي ببالطو أبيض بيديله علبة الدواء',
  },
  restaurant_koshary: {
    set: 'restaurant_koshary',
    label: 'محل كشري / مطعم',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'الزبون', defaultX: 340, defaultY: 1220, defaultPose: 'sit', defaultProp: 'plate_food' },
      { ...ROLE_BLUEPRINTS.waiter, name: 'معلم الكشري', defaultX: 740, defaultY: 1200, defaultPose: 'give', defaultProp: 'plate_food', propHand: 'handR' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['koshary_pot', 'dinning_table', 'wooden_chair'],
    stagingTip: 'حلة كشري بتطلع بخار + معلم الكشري بمريلة بيغرف للزبون على الترابيزة',
  },
  bakery_oven: {
    set: 'bakery_oven',
    label: 'فرن عيش بلدي',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'الزبون', defaultX: 350, defaultPose: 'give', defaultProp: 'money' },
      { ...ROLE_BLUEPRINTS.baker, defaultX: 730, defaultPose: 'give', defaultProp: 'rolling_pin', propHand: 'handR' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['bakery_counter', 'crowd_silhouette'],
    stagingTip: 'الفران بمريلة ونشابة عجين وطاولة عيش سخنة وزحمة طابور الصبح',
  },
  gym_club: {
    set: 'gym_club',
    label: 'جيم / نادي رياضي',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, acc: { cap: '#c8231f', outfit: 'jersey', outfitColor: '#0ea5e9' }, defaultX: 360, defaultPose: 'jump', defaultProp: 'dumbbell' },
      { ...ROLE_BLUEPRINTS.coach, defaultX: 740, defaultPose: 'point', defaultProp: 'megaphone', propHand: 'handR' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['gym_bench', 'boombox', 'fan_stand'],
    stagingTip: 'البطل بطقم رياضة ودمبل وبنش جيم + الكابتن بيزعق بمكبر الصوت',
  },
  football_pitch: {
    set: 'football_pitch',
    label: 'ملعب كرة قدم',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'المهاجم', acc: { outfit: 'jersey', outfitColor: '#dc2626', hair: '#2b2623' }, defaultX: 340, defaultPose: 'kick', defaultProp: 'football' },
      { ...ROLE_BLUEPRINTS.coach, name: 'الحارس / الكابتن', acc: { outfit: 'jersey', outfitColor: '#f59e0b', cap: '#111827' }, defaultX: 740, defaultPose: 'armsUp', defaultProp: 'trophy' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['football_goal', 'spotlight_beam'],
    stagingTip: 'ملعب أخضر بمرمى وكورة وشوطة حاسمة أو احتفال بكأس وتاج',
  },
  wedding_hall: {
    set: 'wedding_hall',
    label: 'قاعة أفراح وكوشة',
    roles: [
      { ...ROLE_BLUEPRINTS.groom, defaultX: 380, defaultPose: 'clap', defaultProp: 'flower_bouquet' },
      { ...ROLE_BLUEPRINTS.hijabi, name: 'العروسة', acc: { hijab: '#f8fafc', outfit: 'dress', outfitColor: '#ec4899' }, defaultX: 690, defaultPose: 'wave', defaultProp: 'flower_bouquet' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['wedding_stage', 'fireworks_burst', 'spotlight_beam'],
    stagingTip: 'كوشة فرح وورد وبدلة عريس وطربوش/فيونكة وألعاب نارية وصورة تذكارية',
  },
  airport_terminal: {
    set: 'airport_terminal',
    label: 'صالة المطار',
    roles: [
      { ...ROLE_BLUEPRINTS.tourist, defaultX: 360, defaultPose: 'walk', defaultProp: 'passport' },
      { ...ROLE_BLUEPRINTS.employee, name: 'موظف المطار', defaultX: 740, defaultPose: 'point', defaultProp: 'ticket' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['luggage_cart', 'airplane_jet'],
    stagingTip: 'مسافر بشنطة ضهر وباسبور وترولي شنط وطيارة في خلفية المطار',
  },
  train_station: {
    set: 'train_station',
    label: 'محطة القطار',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'المسافر', acc: { backpack: '#0284c7', outfit: 'hoodie', outfitColor: '#dc2626' }, defaultX: 350, defaultPose: 'run', defaultProp: 'bag' },
      { ...ROLE_BLUEPRINTS.employee, name: 'الكمسري', defaultX: 740, defaultPose: 'point', defaultProp: 'ticket' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['metro_train', 'luggage_cart'],
    stagingTip: 'رصيف قطار وشنط سفر وتذكرة ومحاولة اللحاق بالقطار قبل الصفارة',
  },
  classroom_school: {
    set: 'classroom_school',
    label: 'فصل مدرسة',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'الطالب', acc: { backpack: '#dc2626', outfit: 'tshirt', outfitColor: '#2563eb' }, defaultX: 370, defaultY: 1140, defaultPose: 'think', defaultProp: 'book' },
      { ...ROLE_BLUEPRINTS.proctor, name: 'الأستاذ', defaultX: 740, defaultPose: 'point', defaultProp: 'book' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['school_desk'],
    stagingTip: 'تختة فصل وسبورة وطالب بشنطة ضهر وكتاب قدام المدرس',
  },
  cinema_theater: {
    set: 'cinema_theater',
    label: 'سينما وعرض فيلم',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 380, defaultY: 1220, defaultPose: 'eat', defaultProp: 'pizza_box' },
      { ...ROLE_BLUEPRINTS.friend, defaultX: 690, defaultY: 1220, defaultPose: 'shock', defaultProp: 'phone' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['cinema_screen', 'spotlight_beam', 'wooden_chair'],
    stagingTip: 'شاشة سينما كبيرة وكراسي ومفاجأة أو ضحك أثناء عرض الفيلم',
  },
  desert_pyramids: {
    set: 'desert_pyramids',
    label: 'الصحراء والأهرامات',
    roles: [
      { ...ROLE_BLUEPRINTS.tourist, defaultX: 360, defaultPose: 'wave', defaultProp: 'camera' },
      { ...ROLE_BLUEPRINTS.elder, name: 'صاحب الجمل / المرشد', defaultX: 730, defaultPose: 'point', defaultProp: 'magic_wand' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['pyramid_monument', 'sun_moon', 'magic_carpet'],
    stagingTip: 'الأهرامات في الصحراء تحت الشمس مع سائح بكاميرا أو مغامرة بساط سحري',
  },
  police_station: {
    set: 'police_station',
    label: 'قسم / نقطة مرور',
    roles: [
      { ...ROLE_BLUEPRINTS.police, defaultX: 730, defaultPose: 'point', defaultProp: 'magnifying_glass' },
      { ...ROLE_BLUEPRINTS.hero, defaultX: 370, defaultPose: 'shrug', defaultProp: 'paper_note' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['police_car', 'traffic_light'],
    stagingTip: 'ظابط بزي رسمي ونظارة شمس وعدسة مكبرة + البطل بيشرح الموقف',
  },
  ramadan_street: {
    set: 'ramadan_street',
    label: 'شارع رمضان والفوانيس',
    roles: [
      { ...ROLE_BLUEPRINTS.elder, name: 'المسحراتي / الحاج', defaultX: 360, defaultPose: 'walk', defaultProp: 'oud_guitar' },
      { ...ROLE_BLUEPRINTS.friend, defaultX: 710, defaultPose: 'clap', defaultProp: 'gift_box' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['fanous_lantern', 'dinning_table', 'fireworks_burst'],
    stagingTip: 'فوانيس مضيئة وزينة رمضان وجلباب وعمامة وعزومة وسهرة دافية',
  },
  barber_shop: {
    set: 'barber_shop',
    label: 'محل حلاقة',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'الزبون', defaultX: 360, defaultY: 1220, defaultPose: 'sit', defaultProp: 'phone' },
      { ...ROLE_BLUEPRINTS.barber, defaultX: 720, defaultY: 1200, defaultPose: 'point', defaultProp: 'scissors', propHand: 'handR' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['wooden_chair', 'tv_stand'],
    stagingTip: 'الزبون قاعد على كرسي الحلاقة مصدوم + الحلاق بمريلة ومقص الحلاقة',
  },
  microbus_inside: {
    set: 'microbus_inside',
    label: 'داخل الميكروباص',
    roles: [
      { ...ROLE_BLUEPRINTS.driver, defaultX: 280, defaultY: 1140, defaultDir: 1, defaultPose: 'drive', defaultProp: 'steering_wheel', hiddenLegs: true },
      { ...ROLE_BLUEPRINTS.hero, name: 'الراكب', defaultX: 690, defaultY: 1140, defaultDir: -1, defaultPose: 'give', defaultProp: 'money', hiddenLegs: true },
    ],
    minActorsInWide: 2,
    recommendedElements: ['flying_bills'],
    stagingTip: 'السواق بيسوق في الأمام بالدركسيون + الراكب بيدفع الأجرة أو بيتفاعل مع الركاب',
  },
  microbus_stop: {
    set: 'microbus_stop',
    label: 'موقف الميكروباص',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 330, defaultPose: 'wave', defaultProp: 'money' },
      { ...ROLE_BLUEPRINTS.driver, defaultX: 740, defaultPose: 'point', defaultProp: 'none' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['microbus_vehicle', 'bus_vehicle', 'crowd_silhouette'],
    stagingTip: 'ميكروباص أو أتوبيس متحرك + البطل بيشاور بالأجرة + السواق جوه أو جنب المركبة',
  },
  car_interior: {
    set: 'car_interior',
    label: 'داخل العربية / التاكسي',
    roles: [
      { ...ROLE_BLUEPRINTS.driver, defaultX: 300, defaultY: 1140, defaultDir: 1, defaultPose: 'drive', defaultProp: 'steering_wheel', hiddenLegs: true },
      { ...ROLE_BLUEPRINTS.hero, name: 'الراكب', defaultX: 680, defaultY: 1140, defaultDir: -1, defaultPose: 'phone', defaultProp: 'phone', hiddenLegs: true },
    ],
    minActorsInWide: 2,
    recommendedElements: [],
    stagingTip: 'السواق على الدركسيون + الراكب ماسك موبايل أو محفظة',
  },
  ahwa_baladi: {
    set: 'ahwa_baladi',
    label: 'قهوة بلدي',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'الزبون', defaultX: 340, defaultY: 1220, defaultPose: 'sit', defaultProp: 'phone', propHand: 'handR' },
      { ...ROLE_BLUEPRINTS.waiter, defaultX: 740, defaultY: 1200, defaultPose: 'give', defaultProp: 'tea_glass', propHand: 'handR' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['ahwa_table', 'wooden_chair'],
    stagingTip: 'ترابيزة قهوة في النص + كرسي خشب تحت الزبون + القهوجي بمريلة وشاي',
  },
  supermarket: {
    set: 'supermarket',
    label: 'سوبر ماركت',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'الزبون', defaultX: 350, defaultPose: 'shock', defaultProp: 'shopping_bag' },
      { ...ROLE_BLUEPRINTS.cashier, defaultX: 740, defaultPose: 'point', defaultProp: 'money' },
    ],
    minActorsInWide: 2,
    recommendedElements: [],
    stagingTip: 'الزبون معاه شنطة مشتريات أو محفظة + الكاشير بيحسب الفاتورة',
  },
  exam_hall: {
    set: 'exam_hall',
    label: 'لجنة امتحان',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'الطالب', defaultX: 360, defaultY: 1140, defaultPose: 'think', defaultProp: 'exam_paper' },
      { ...ROLE_BLUEPRINTS.proctor, defaultX: 740, defaultPose: 'point', defaultProp: 'paper_note' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['school_desk'],
    stagingTip: 'الطالب قدام التختة وورقة الامتحان بعرق وتوتر + المراقب واقف ببدلة بيراقب اللجنة',
  },
  office_desk: {
    set: 'office_desk',
    label: 'مكتب عمل',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, name: 'الموظف', acc: { glasses: '#2b2623', tie: '#1d4ed8', outfit: 'suit', outfitColor: '#1e293b' }, defaultX: 380, defaultY: 1140, defaultPose: 'typeFast', defaultProp: 'laptop' },
      { ...ROLE_BLUEPRINTS.manager, defaultX: 740, defaultPose: 'point', defaultProp: 'paper_note' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['ac_unit'],
    stagingTip: 'الموظف على اللابتوب + المدير ببدلة جاي بأوراق أو قهوة',
  },
  metro_station: {
    set: 'metro_station',
    label: 'محطة المترو',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 340, defaultPose: 'run', defaultProp: 'ticket' },
      { ...ROLE_BLUEPRINTS.employee, name: 'موظف المترو', defaultX: 750, defaultPose: 'point', defaultProp: 'ticket' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['metro_train', 'turnstile_gate'],
    stagingTip: 'قطار المترو + بوابة التذاكر + البطل بيجري بالتذكرة + موظف أو ركاب',
  },
  metro_inside: {
    set: 'metro_inside',
    label: 'داخل المترو',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 350, defaultPose: 'holdRail', defaultProp: 'phone' },
      { ...ROLE_BLUEPRINTS.friend, name: 'راكب', defaultX: 700, defaultPose: 'holdRail', defaultProp: 'bag' },
    ],
    minActorsInWide: 2,
    recommendedElements: ['crowd_silhouette'],
    stagingTip: 'ركاب ماسكين العمود (holdRail) + ركاب بأزياء وإكسسوارات مختلفة',
  },
  cairo_street: {
    set: 'cairo_street',
    label: 'شارع القاهرة',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 350, defaultPose: 'walk', defaultProp: 'phone' },
      { ...ROLE_BLUEPRINTS.driver, name: 'سواق التوكتوك', defaultX: 740, defaultPose: 'wave', defaultProp: 'none' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['toktok_vehicle', 'traffic_light'],
    stagingTip: 'شارع حي بمركبات متحركة (توكتوك / أتوبيس / إسعاف / تاكسي / عجلة / موتوسيكل) وإشارة مرور',
  },
  cairo_sky: {
    set: 'cairo_sky',
    label: 'السماء وفوق السحاب (طيران)',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 460, defaultY: 720, defaultPose: 'armsUp', defaultProp: 'wings' },
      { ...ROLE_BLUEPRINTS.driver, defaultX: 720, defaultY: 760, defaultPose: 'drive', defaultProp: 'steering_wheel' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['helicopter', 'flying_clouds', 'sun_moon', 'rocket_flame'],
    stagingTip: 'لو في مركبة طايرة (هليكوبتر/طيارة/بساط سحري/ميكروباص) لازم الركاب جواها بيتحركوا معها بنفس المسار!',
  },
  nile_corniche: {
    set: 'nile_corniche',
    label: 'كورنيش النيل ومراكب',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 360, defaultPose: 'walk', defaultProp: 'tea_glass' },
      { ...ROLE_BLUEPRINTS.friend, defaultX: 700, defaultPose: 'wave', defaultProp: 'oud_guitar' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['nile_felucca', 'bench_seat', 'palm_tree'],
    stagingTip: 'تمشية أو عزف عود على الكورنيش أو ركوب فلوكة في النيل',
  },
  public_park: {
    set: 'public_park',
    label: 'حديقة عامة وشجر',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 360, defaultPose: 'walk', defaultProp: 'balloon' },
      { ...ROLE_BLUEPRINTS.friend, defaultX: 700, defaultPose: 'wave', defaultProp: 'camera' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['bench_seat', 'dog_pet', 'bicycle'],
    stagingTip: 'دكة حديقة وشجر مع حركة لعب أو عجلة أو كلب/قطة أو بوكيه ورد',
  },
  beach_sea: {
    set: 'beach_sea',
    label: 'الشاطئ والبحر',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 360, defaultPose: 'jump', defaultProp: 'umbrella' },
      { ...ROLE_BLUEPRINTS.friend, defaultX: 700, defaultPose: 'clap', defaultProp: 'ice_cream' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['sun_moon', 'palm_tree', 'nile_felucca'],
    stagingTip: 'شمس وبحر وشمسية وأيس كريم ونظارة شمس وحركة قفز أو فلوكة',
  },
  rooftop_night: {
    set: 'rooftop_night',
    label: 'سطوح العمارة (ليل)',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 380, defaultPose: 'think', defaultProp: 'oud_guitar' },
      { ...ROLE_BLUEPRINTS.friend, defaultX: 700, defaultY: 1220, defaultPose: 'sit', defaultProp: 'tea_glass' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['sun_moon', 'cat_pet', 'fanous_lantern'],
    stagingTip: 'سطوح ليلي مع قمر وقطة وكوباية شاي أو عود',
  },
  kitchen_fridge: {
    set: 'kitchen_fridge',
    label: 'مطبخ وتلاجة',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 380, defaultPose: 'eat', defaultProp: 'frying_pan' },
      { ...ROLE_BLUEPRINTS.hijabi, defaultX: 740, defaultPose: 'armsUp', defaultProp: 'broom' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['dinning_table'],
    stagingTip: 'البطل عند التلاجة بالليل مع طاسة أو بيتزا + الأم لو فاجأته',
  },
  living_room_tv: {
    set: 'living_room_tv',
    label: 'صالة وتلفزيون',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 380, defaultY: 1180, defaultPose: 'sit', defaultProp: 'remote_control' },
      { ...ROLE_BLUEPRINTS.hijabi, defaultX: 730, defaultPose: 'point', defaultProp: 'tea_glass' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['tv_stand', 'fan_stand', 'cat_pet'],
    stagingTip: 'صالة البيت مع ريموت وشاشة تلفزيون ومروحة أو عزومة بيتزا',
  },
  bedroom_night: {
    set: 'bedroom_night',
    label: 'غرفة نوم (ليل)',
    roles: [
      { ...ROLE_BLUEPRINTS.hero, defaultX: 520, defaultPose: 'lie', defaultProp: 'alarm_clock' },
    ],
    minActorsInWide: 1,
    recommendedElements: ['fan_stand', 'ac_unit'],
    stagingTip: 'غرفة نوم بضوء دافئ ومنبه أو موبايلات أو مروحة/تكييف',
  },
  bedroom_1760: {
    set: 'bedroom_1760',
    label: 'غرفة 1760 (خشب)',
    roles: [
      { ...ROLE_BLUEPRINTS.elder, name: 'الجد', defaultX: 520, defaultPose: 'lie', defaultProp: 'candle', propHand: 'world' },
    ],
    minActorsInWide: 1,
    recommendedElements: [],
    stagingTip: 'شمعة بمسمار حديد للمقارنة التاريخية',
  },
};

export function matchRoleBlueprint(actorName: string): SceneRoleBlueprint | undefined {
  const clean = String(actorName || '').trim().toLowerCase();
  if (!clean) return undefined;
  return Object.values(ROLE_BLUEPRINTS).find((role) =>
    role.keywords.some((kw) => clean.includes(kw))
  );
}

export function buildIdeaSystemInstruction(): string {
  const validSetIds = SET_CATALOG.map((s) => s.value).join(', ');
  const validPoseIds = POSE_CATALOG.map((p) => p.value).join(', ');
  const validPrefabs = SCENE_PREFAB_CATALOG.filter((e) => e.value !== 'custom_svg')
    .map((e) => e.value)
    .join(', ');
  const validProps = PROP_CATALOG.filter((p) => p.value !== 'none')
    .map((p) => p.value)
    .join(', ');
  const validOutfits = OUTFIT_CATALOG.filter((o) => o.value !== 'none')
    .map((o) => o.value)
    .join(', ');
  const validSfx = SFX_CATALOG.map((s) => s.value).join(', ');
  const validSymptoms = SYMPTOM_PRESETS.map((s) => s.id).join(', ');
  const coreScriptRules = SCRIPTWRITER_MASTER_RULES_LINES.slice(0, 8).join('\n');

  return `أنت رئيس فريق كتابة الأفكار لاستوديو ريلز وأفلام ستيك مان (2D SVG).
قاعدة حديدية: كل فكرة لازم تتنفذ 100% بالكتالوج المغلق للمحرك (1 إلى 4 شخصيات لكل لقطة، وركاب المركبات بيتحركوا معاها ككتلة واحدة).
قاعدة اللغة الصارمة: كل النصوص الظاهرة للمستخدم داخل الفكرة (title, format, genre, labels, hook, hookImage, hookLine, premise, escalation, punchline, twist, charactersAndPlaces, suggestedCharacters) يجب أن تكون بالعامية المصرية العربية 100% — ممنوع تماماً أي كلمة إنجليزية مثل vs أو hero أو boom أو taxi أو sale أو ألقاب إنجليزية! الإنجليزية مسموحة فقط داخل المعرّفات التقنية (suggestedSet, suggestedElements, suggestedProps, suggestedSymptoms).
1. المواقع المسموحة (${SET_CATALOG.length} — suggestedSet يجب أن يطابق أحدها حرفياً): [${validSetIds}]
2. العناصر والمركبات (${SCENE_PREFAB_CATALOG.length - 1} — suggestedElements): [${validPrefabs}]
3. الأدوات (${PROP_CATALOG.length - 1} — suggestedProps): [${validProps}]
4. الأزياء (${OUTFIT_CATALOG.length - 1}): [${validOutfits}]
5. المؤثرات الصوتية (${SFX_CATALOG.length}): [${validSfx}]
6. الأعراض (${SYMPTOM_PRESETS.length} — suggestedSymptoms): [${validSymptoms}]
7. الحركات المتاحة (${POSE_CATALOG.length}): [${validPoseIds}]
8. الشخصيات والأزياء: استخدم شخصيات مميزة وأحجام متفاوتة (عمالقة s=1.85 ووحوش s=1.72 مقابل أقزام s=0.68 وأبطال/أميرة/فرعون/ساحر) واكتب بالعامية المصرية الذكية.
${coreScriptRules}`;
}

export function buildIdeaGenerationRulebookPrompt(): string {
  const sceneCompact = Object.values(SCENE_CAST_RULES)
    .map((r) => `${r.set}:${r.label}`)
    .join(' | ');
  const poseCompact = POSE_CATALOG.map((p) => p.value).join(', ');
  const sfxCompact = SFX_CATALOG.map((s) => s.value).join(', ');
  const charCompact = CHARACTER_TEMPLATES.map((c) => `${c.id}:${c.label}`).join('، ');

  return `=== دليل المشاهد والقوالب السريع ===
- المواقع (${SET_CATALOG.length}): ${sceneCompact}
- الحركات (${POSE_CATALOG.length}): ${poseCompact}
- المؤثرات (${SFX_CATALOG.length}): ${sfxCompact}
- قوالب الشخصيات (${CHARACTER_TEMPLATES.length}): ${charCompact}
- لكل فكرة املأ: suggestedSet (معرّف واحد من المواقع)، suggestedElements (1-3 معرّفات عناصر)، suggestedCharacters (2-3 شخصيات بأسماء عربية)، suggestedProps (1-3 معرّفات أدوات)، suggestedSymptoms (0-2 عند اللزوم).
- وزّع الأفكار على عوالم متنوعة بدون تكرار نفس الموقع في نفس الدفعة (بناء الأهرامات، قصر الفرعون، العمالقة والأقزام، الأميرة والتنين والوحش، الساحر وبوابة الزمن، خزنة الكنوز، فضاء، قراصنة، محكمة، كوميديا مصرية).`;
}

export function buildScriptSystemInstruction(): string {
  const validSetIds = SET_CATALOG.map((s) => s.value).join(', ');
  const validPoseIds = POSE_CATALOG.map((p) => p.value).join(', ');
  const validPrefabs = SCENE_PREFAB_CATALOG.filter((e) => e.value !== 'custom_svg')
    .map((e) => e.value)
    .join(', ');
  const validProps = PROP_CATALOG.filter((p) => p.value !== 'none')
    .map((p) => p.value)
    .join(', ');
  const validOutfits = OUTFIT_CATALOG.filter((o) => o.value !== 'none')
    .map((o) => o.value)
    .join(', ');
  const validSfx = SFX_CATALOG.map((s) => s.value).join(', ');

  return `أنت كاتب سكريبت تعليق صوتي لستيك مان مصري محترف (تعمل مع الموديل الأساسي وجميع البدائل).
كل سطر يتحول فوراً إلى كادر ستيك مان مرسوم بالكتالوج المغلق دون اختراع عناصر خارجية:
- المشاهد (${SET_CATALOG.length}): ${validSetIds}
- الحركات (${POSE_CATALOG.length}): ${validPoseIds}
- العناصر والمركبات (${SCENE_PREFAB_CATALOG.length - 1}): ${validPrefabs}
- الأدوات (${PROP_CATALOG.length - 1}): ${validProps}
- الأزياء (${OUTFIT_CATALOG.length - 1}): ${validOutfits}
- المؤثرات الصوتية (${SFX_CATALOG.length}): ${validSfx}

=== دستور كتابة السكريبت البصري والإخراج الصارم (إلزامي على الأساسي والبدائل) ===
${SCRIPTWRITER_MASTER_RULES}

قاعدة اللغة الصارمة: اكتب كل كلمة في lines و ttsLines بالعامية المصرية العربية 100% — ممنوع تماماً أي كلمة إنجليزية أو توجيه مسرحي بين أقواس مثل (laughs) أو (whispering). الإنجليزية مسموحة فقط في وسوم الانفعال المربعة مثل [surprise] داخل بداية سطور ttsLines فقط!
اجعل كل سطر يصف حدثاً بصرياً واضحاً يلتزم بعدد الكلمات المطلوب بالكامل.`;
}

export function buildProduceSystemInstruction(): string {
  const validSetIds = SET_CATALOG.map((s) => s.value).join(', ');
  const validPoseIds = POSE_CATALOG.map((p) => p.value).join(', ');
  const validPrefabs = SCENE_PREFAB_CATALOG.map((e) => e.value).join(', ');
  const validProps = PROP_CATALOG.map((p) => p.value).join(', ');
  const validOutfits = OUTFIT_CATALOG.map((o) => o.value).join(', ');
  const validSfxIds = SFX_CATALOG.map((s) => s.value).join(', ');
  const validSymptoms = SYMPTOM_PRESETS.map((s) => s.id).join(', ');

  return `أنت مخرج أنيميشن ستيك مان بشري محترف (يدعم 9:16 عمودي 1080x1920 و 16:9 عريض 1920x1080). كل قاعدة هنا إلزامية على الموديل الأساسي وجميع الموديلات البديلة بدون استثناء:

=== دستور المخرج الشامل (${DIRECTOR_MASTER_RULES_LINES.length} قاعدة هندسية وبصرية وإخراجية صارمة) ===
${DIRECTOR_MASTER_RULES}

=== قانون الالتزام الصارم بسكربت الصوت والواقعية (إلزامي على الأساسي والبدائل 100%) ===
- في وضع التعليق الصوتي، كل لقطة رقم i MUST تطابق سطر voiceLines[i] حرفياً: نفس المكان (set)، نفس الشخصيات، نفس الفعل (pose/poseEnd)، نفس الأدوات (prop/sceneElements)، ونفس الانفعال! ممنوع دمج أو حذف أو تجاهل أي سطر صوتي.
- في الشارع والميكروباص والمترو والموقف والقهوة والمخبز والفرح والملعب والمطار والمحطة: صمّم المشهد بواقعية مصرية حقيقية وحركة وتفاصيل وزحمة مركبات وركاب حول البطل (ممنوع كوادر ميتة أو فاضية).

=== قاعدة اللغة العربية الصارمة داخل الفيلم (100% بدون أي إنجليزي ظاهر) ===
- كل النصوص الظاهرة للمشاهد أو المستخدم داخل JSON الفيلم (label, actionSummary, soundSummary, captionSuggestion, hashtags, effectText, propText, actors[].name, characterCast[].name, sceneElements[].label) يجب أن تكون بالعربية المصرية 100% فقط!
- ممنوع وضع أي كلمات إنجليزية مثل BOOM, WAIT, STOP, CRASH, OPEN, OFF, SALE, TAX, ERROR, Hero, Giant, Dwarf, Princess, vs داخل هذه الحقول.
- الإنجليزية مسموحة فقط في المعرّفات التقنية للمحرك (set, framing, pose, poseEnd, prefab, prop, propHand, outfit, eyes, mouth, effectType, sfxName, sfxName2, tone, lightColor).

=== الكتالوج المغلق فقط (ممنوع اختراع أي اسم خارجه) ===
- set (${SET_CATALOG.length}): [${validSetIds}]
- pose و poseEnd (${POSE_CATALOG.length}): [${validPoseIds}]
- prefab (${SCENE_PREFAB_CATALOG.length}): [${validPrefabs}]
- prop (${PROP_CATALOG.length}): [${validProps}]
- outfit (${OUTFIT_CATALOG.length}): [${validOutfits}] + إكسسوارات (tarboosh, crown, turban, sunglasses, headphones, bowtie, scarf, medicalMask, backpack, cap, glasses, mustache, hair, beard, tie, hijab)
- أعراض [${validSymptoms}]، عيون [open, wide, closed, happy, tired, angry, side, dead]، فم [smile, grin, flat, frown, wavy, open, O, scream]
- المؤثرات sfxName/sfxName2 (${SFX_CATALOG.length}): [${validSfxIds}].`;
}

export function buildProduceRulebookPrompt(focusSets?: SetType[]): string {
  const focusSetLookup =
    focusSets && focusSets.length > 0 ? new Set<SetType>(focusSets) : null;
  const rules = Object.values(SCENE_CAST_RULES).filter((r) => {
    if (focusSetLookup) return focusSetLookup.has(r.set);
    return r.minActorsInWide >= 2 || r.recommendedElements.length > 0;
  });

  const targetRules =
    rules.length > 0
      ? rules
      : Object.values(SCENE_CAST_RULES).slice(0, 12);

  const sceneCastSummary = targetRules
    .map(
      (r) =>
        `- ${r.set}: [${r.roles.map((role) => `${role.name} (s=${role.s}, ${role.acc.outfit || 'classic'}, ${role.defaultPose}, ${role.defaultProp !== 'none' ? role.defaultProp : 'بدون أداة'})`).join(' + ')}] | عناصر: ${r.recommendedElements.join(', ') || 'حسب القصة'} | إخراج: ${r.stagingTip}`
    )
    .join('\n');

  return `قاعدة طاقم الشخصيات وعناصر المشاهد (${focusSetLookup ? `${targetRules.length} مشهد ذو صلة` : `${SET_CATALOG.length} مشهد`}):
${sceneCastSummary}`;
}

export function getSetLabel(setId?: string): string {
  return SET_CATALOG.find((s) => s.value === setId)?.label || String(setId || '');
}
