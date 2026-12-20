import type {
  PropType,
  SceneElementPrefab,
  SetType,
  StickAccessories,
  StickEyeType,
  StickMouthType,
  StickOutfitType,
} from '../types/stickman.ts';
import {
  EXTRA_OUTFITS,
  EXTRA_PROPS,
  EXTRA_SETS,
  POSE_CATALOG,
  SFX_CATALOG,
  type OutfitCategory,
  type PoseCategory,
  type PropCategory,
  type SetCategory,
  type SfxCategory,
} from './extraCatalogData.ts';

export type { OutfitCategory, PoseCategory, PropCategory, SetCategory, SfxCategory };
export { POSE_CATALOG, SFX_CATALOG };

export type PrefabCategory =
  | 'مركبات وطيران'
  | 'أثاث وديكور'
  | 'أجهزة ومعدات'
  | 'شارع وبيئة ومخلوقات';

const BASE_OUTFITS: Array<{
  value: StickOutfitType;
  label: string;
  defaultColor: string;
  category: OutfitCategory;
}> = [
  { value: 'none', label: 'بدون ملابس (كلاسيك)', defaultColor: '#2563eb', category: 'كاجوال وأساسي' },
  { value: 'tshirt', label: 'تيشيرت كاجوال', defaultColor: '#2563eb', category: 'كاجوال وأساسي' },
  { value: 'hoodie', label: 'هودي بسوستة وكابيشو', defaultColor: '#dc2626', category: 'كاجوال وأساسي' },
  { value: 'suit', label: 'بدلة رسمية', defaultColor: '#1e293b', category: 'رسمي وسهرة' },
  { value: 'labcoat', label: 'بالطو دكتور / معمل', defaultColor: '#f8fafc', category: 'عمل ومهن' },
  { value: 'galabeya', label: 'جلباب مصري أصيل', defaultColor: '#d97706', category: 'تقليدي وفانتازيا' },
  { value: 'apron', label: 'مريلة شيف / قهوجي', defaultColor: '#b91c1c', category: 'عمل ومهن' },
  { value: 'jersey', label: 'طقم رياضة / كورة', defaultColor: '#16a34a', category: 'رياضة ومغامرة' },
  { value: 'vest', label: 'فيست / جاكيت بدون أكمام', defaultColor: '#475569', category: 'كاجوال وأساسي' },
  { value: 'police_uniform', label: 'زي شرطة / مرور', defaultColor: '#0f172a', category: 'عمل ومهن' },
  { value: 'dress', label: 'عباية / فستان', defaultColor: '#7e22ce', category: 'رسمي وسهرة' },
];

export const OUTFIT_CATALOG: Array<{
  value: StickOutfitType;
  label: string;
  defaultColor: string;
  category: OutfitCategory;
}> = [...BASE_OUTFITS, ...EXTRA_OUTFITS];

const BASE_SETS: Array<{ value: SetType; label: string; category: SetCategory }> = [
  { value: 'cairo_sky', label: 'السماء وفوق السحاب (طيران)', category: 'مناظر طبيعية وسماء' },
  { value: 'nile_corniche', label: 'كورنيش النيل ومراكب', category: 'مناظر طبيعية وسماء' },
  { value: 'public_park', label: 'حديقة عامة وشجر', category: 'مناظر طبيعية وسماء' },
  { value: 'beach_sea', label: 'الشاطئ والبحر', category: 'مناظر طبيعية وسماء' },
  { value: 'rooftop_night', label: 'سطوح العمارة (ليل)', category: 'مناظر طبيعية وسماء' },
  { value: 'desert_pyramids', label: 'الصحراء والأهرامات', category: 'مناظر طبيعية وسماء' },
  { value: 'microbus_stop', label: 'موقف الميكروباص', category: 'مواصلات وشارع' },
  { value: 'microbus_inside', label: 'داخل الميكروباص', category: 'مواصلات وشارع' },
  { value: 'metro_station', label: 'محطة المترو', category: 'مواصلات وشارع' },
  { value: 'metro_inside', label: 'داخل المترو', category: 'مواصلات وشارع' },
  { value: 'train_station', label: 'محطة القطار', category: 'مواصلات وشارع' },
  { value: 'airport_terminal', label: 'صالة المطار', category: 'مواصلات وشارع' },
  { value: 'cairo_street', label: 'شارع القاهرة', category: 'مواصلات وشارع' },
  { value: 'ramadan_street', label: 'شارع رمضان والفوانيس', category: 'مواصلات وشارع' },
  { value: 'car_interior', label: 'داخل العربية / التاكسي', category: 'مواصلات وشارع' },
  { value: 'ahwa_baladi', label: 'قهوة بلدي', category: 'محلات ومطاعم' },
  { value: 'restaurant_koshary', label: 'محل كشري / مطعم', category: 'محلات ومطاعم' },
  { value: 'bakery_oven', label: 'فرن عيش بلدي', category: 'محلات ومطاعم' },
  { value: 'supermarket', label: 'سوبر ماركت', category: 'محلات ومطاعم' },
  { value: 'barber_shop', label: 'محل حلاقة', category: 'محلات ومطاعم' },
  { value: 'pharmacy_shop', label: 'صيدلية', category: 'عمل وتعليم وصحة' },
  { value: 'clinic_hospital', label: 'عيادة / مستشفى', category: 'عمل وتعليم وصحة' },
  { value: 'gym_club', label: 'جيم / نادي رياضي', category: 'عمل وتعليم وصحة' },
  { value: 'classroom_school', label: 'فصل مدرسة', category: 'عمل وتعليم وصحة' },
  { value: 'exam_hall', label: 'لجنة امتحان', category: 'عمل وتعليم وصحة' },
  { value: 'office_desk', label: 'مكتب عمل', category: 'عمل وتعليم وصحة' },
  { value: 'police_station', label: 'قسم / نقطة مرور', category: 'عمل وتعليم وصحة' },
  { value: 'bedroom_night', label: 'غرفة نوم (ليل)', category: 'أماكن يومية' },
  { value: 'bedroom_1760', label: 'غرفة 1760 (خشب)', category: 'أماكن يومية' },
  { value: 'kitchen_fridge', label: 'مطبخ وتلاجة', category: 'أماكن يومية' },
  { value: 'living_room_tv', label: 'صالة وتلفزيون', category: 'أماكن يومية' },
  { value: 'wedding_hall', label: 'قاعة أفراح وكوشة', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'football_pitch', label: 'ملعب كرة قدم', category: 'فعاليات ومغامرة وفانتازيا' },
  { value: 'cinema_theater', label: 'سينما وعرض فيلم', category: 'فعاليات ومغامرة وفانتازيا' },
];

export const SET_CATALOG: Array<{ value: SetType; label: string; category: SetCategory }> = [
  ...BASE_SETS,
  ...EXTRA_SETS,
];

const BASE_PROPS: Array<{ value: PropType; label: string; category: PropCategory }> = [
  { value: 'none', label: 'بدون غرض', category: 'كوميديا ومغامرة' },
  { value: 'money', label: 'فلوس / أجرة', category: 'فلوس وأوراق' },
  { value: 'ticket', label: 'تذكرة مترو / سفر', category: 'سفر ومواصلات' },
  { value: 'passport', label: 'باسبور / جواز سفر', category: 'سفر ومواصلات' },
  { value: 'tea_glass', label: 'كوباية شاي', category: 'طعام ومشروبات' },
  { value: 'coffee_cup', label: 'كوباية قهوة', category: 'طعام ومشروبات' },
  { value: 'bag', label: 'شنطة / كيس', category: 'منزل وأدوات' },
  { value: 'shopping_bag', label: 'شنطة مشتريات', category: 'منزل وأدوات' },
  { value: 'steering_wheel', label: 'دركسيون', category: 'سفر ومواصلات' },
  { value: 'helmet', label: 'خوذة دليفري / موتوسيكل', category: 'سفر ومواصلات' },
  { value: 'wings', label: 'أجنحة طيران', category: 'كوميديا ومغامرة' },
  { value: 'syringe', label: 'حقنة طبية', category: 'طب وطوارئ' },
  { value: 'stethoscope', label: 'سماعة دكتور', category: 'طب وطوارئ' },
  { value: 'thermometer', label: 'ترمومتر حرارة', category: 'طب وطوارئ' },
  { value: 'medicine_box', label: 'علبة دواء', category: 'طب وطوارئ' },
  { value: 'dumbbell', label: 'دمبل حديد', category: 'رياضة وموسيقى' },
  { value: 'scissors', label: 'مقص حلاقة', category: 'منزل وأدوات' },
  { value: 'football', label: 'كرة قدم', category: 'رياضة وموسيقى' },
  { value: 'oud_guitar', label: 'عود / جيتار', category: 'رياضة وموسيقى' },
  { value: 'frying_pan', label: 'طاسة أكل', category: 'منزل وأدوات' },
  { value: 'rolling_pin', label: 'نشابة عجين', category: 'منزل وأدوات' },
  { value: 'pizza_box', label: 'علبة بيتزا', category: 'طعام ومشروبات' },
  { value: 'gift_box', label: 'علبة هدية', category: 'كوميديا ومغامرة' },
  { value: 'flower_bouquet', label: 'بوكيه ورد', category: 'كوميديا ومغامرة' },
  { value: 'flashlight', label: 'كشاف نور', category: 'منزل وأدوات' },
  { value: 'magic_wand', label: 'عصا سحرية', category: 'كوميديا ومغامرة' },
  { value: 'remote_control', label: 'ريموت تلفزيون', category: 'تقنية ومكتب' },
  { value: 'magnifying_glass', label: 'عدسة مكبرة', category: 'كوميديا ومغامرة' },
  { value: 'phone', label: 'موبايل', category: 'تقنية ومكتب' },
  { value: 'four_phones', label: '4 موبايلات منبه', category: 'تقنية ومكتب' },
  { value: 'candle', label: 'شمعة بمسمار 1760', category: 'منزل وأدوات' },
  { value: 'alarm_clock', label: 'منبه رقمي', category: 'منزل وأدوات' },
  { value: 'exam_paper', label: 'ورقة امتحان', category: 'فلوس وأوراق' },
  { value: 'book', label: 'كتاب / مذكرة', category: 'فلوس وأوراق' },
  { value: 'newspaper', label: 'جورنال', category: 'فلوس وأوراق' },
  { value: 'wallet', label: 'محفظة', category: 'فلوس وأوراق' },
  { value: 'laptop', label: 'لابتوب', category: 'تقنية ومكتب' },
  { value: 'paper_note', label: 'ورقة ملحوظة', category: 'فلوس وأوراق' },
  { value: 'mic', label: 'مايكروفون', category: 'تقنية ومكتب' },
  { value: 'megaphone', label: 'مكبر صوت / ميكروفون بياع', category: 'كوميديا ومغامرة' },
  { value: 'keys', label: 'مفاتيح', category: 'منزل وأدوات' },
  { value: 'wrench', label: 'مفتاح صيانة', category: 'منزل وأدوات' },
  { value: 'plate_food', label: 'طبق أكل', category: 'طعام ومشروبات' },
  { value: 'ice_cream', label: 'أيس كريم', category: 'طعام ومشروبات' },
  { value: 'fan_hand', label: 'مروحة يد', category: 'منزل وأدوات' },
  { value: 'box', label: 'كارتونة / طرد', category: 'منزل وأدوات' },
  { value: 'balloon', label: 'بالونة', category: 'كوميديا ومغامرة' },
  { value: 'umbrella', label: 'شمسية', category: 'منزل وأدوات' },
  { value: 'briefcase', label: 'شنطة شغل', category: 'فلوس وأوراق' },
  { value: 'broom', label: 'مقشة', category: 'منزل وأدوات' },
  { value: 'trophy', label: 'كأس فوز', category: 'رياضة وموسيقى' },
  { value: 'camera', label: 'كاميرا', category: 'تقنية ومكتب' },
];

export const PROP_CATALOG: Array<{ value: PropType; label: string; category: PropCategory }> = [
  ...BASE_PROPS,
  ...EXTRA_PROPS,
];

export const SCENE_PREFAB_CATALOG: Array<{
  value: SceneElementPrefab;
  label: string;
  category: PrefabCategory;
}> = [
  { value: 'microbus_vehicle', label: 'ميكروباص متحرك', category: 'مركبات وطيران' },
  { value: 'metro_train', label: 'قطار مترو / سكة حديد', category: 'مركبات وطيران' },
  { value: 'bus_vehicle', label: 'أتوبيس نقل عام', category: 'مركبات وطيران' },
  { value: 'toktok_vehicle', label: 'توك توك', category: 'مركبات وطيران' },
  { value: 'taxi_vehicle', label: 'تاكسي أبيض', category: 'مركبات وطيران' },
  { value: 'police_car', label: 'عربية شرطة', category: 'مركبات وطيران' },
  { value: 'ambulance_vehicle', label: 'عربية إسعاف', category: 'مركبات وطيران' },
  { value: 'motorcycle', label: 'موتوسيكل', category: 'مركبات وطيران' },
  { value: 'bicycle', label: 'عجلة / دراجة', category: 'مركبات وطيران' },
  { value: 'magic_carpet', label: 'بساط سحري طائر', category: 'مركبات وطيران' },
  { value: 'nile_felucca', label: 'فلوكة / مركب نيل', category: 'مركبات وطيران' },
  { value: 'airplane_jet', label: 'طيارة ركاب', category: 'مركبات وطيران' },
  { value: 'helicopter', label: 'طيارة هليكوبتر', category: 'مركبات وطيران' },
  { value: 'luggage_cart', label: 'ترولي شنط سفر', category: 'مركبات وطيران' },
  { value: 'rocket_flame', label: 'دفع صاروخي / لهب', category: 'مركبات وطيران' },
  { value: 'ahwa_table', label: 'ترابيزة قهوة', category: 'أثاث وديكور' },
  { value: 'dinning_table', label: 'سفرة أكل / عزومة', category: 'أثاث وديكور' },
  { value: 'wooden_chair', label: 'كرسي خشب / قهوة', category: 'أثاث وديكور' },
  { value: 'bench_seat', label: 'دكة / كرسي انتظار', category: 'أثاث وديكور' },
  { value: 'school_desk', label: 'تختة / مكتب مدرسة', category: 'أثاث وديكور' },
  { value: 'hospital_bed', label: 'سرير / ترولي مستشفى', category: 'أثاث وديكور' },
  { value: 'gym_bench', label: 'بنش جيم وبار حديد', category: 'أثاث وديكور' },
  { value: 'football_goal', label: 'مرمى كرة قدم', category: 'أثاث وديكور' },
  { value: 'bakery_counter', label: 'طاولة فرن وعيش', category: 'أثاث وديكور' },
  { value: 'wedding_stage', label: 'كوشة فرح وورد', category: 'أثاث وديكور' },
  { value: 'fanous_lantern', label: 'فانوس رمضان مضيء', category: 'أثاث وديكور' },
  { value: 'koshary_pot', label: 'حلة / قدرة كشري', category: 'أثاث وديكور' },
  { value: 'vendor_cart', label: 'عربية فول / بائع', category: 'أثاث وديكور' },
  { value: 'cinema_screen', label: 'شاشة سينما', category: 'أجهزة ومعدات' },
  { value: 'tv_stand', label: 'شاشة تلفزيون', category: 'أجهزة ومعدات' },
  { value: 'fan_stand', label: 'مروحة عمود', category: 'أجهزة ومعدات' },
  { value: 'ac_unit', label: 'تكييف سبليت', category: 'أجهزة ومعدات' },
  { value: 'atm_machine', label: 'ماكينة ATM', category: 'أجهزة ومعدات' },
  { value: 'boombox', label: 'سماعة / كاسيت', category: 'أجهزة ومعدات' },
  { value: 'spotlight_beam', label: 'كشاف إضاءة / مسرح', category: 'أجهزة ومعدات' },
  { value: 'turnstile_gate', label: 'بوابة تذاكر مترو', category: 'شارع وبيئة ومخلوقات' },
  { value: 'traffic_light', label: 'إشارة مرور', category: 'شارع وبيئة ومخلوقات' },
  { value: 'street_sign', label: 'لافتة شارع', category: 'شارع وبيئة ومخلوقات' },
  { value: 'shop_storefront', label: 'واجهة محل', category: 'شارع وبيئة ومخلوقات' },
  { value: 'pyramid_monument', label: 'هرم وأبو الهول', category: 'شارع وبيئة ومخلوقات' },
  { value: 'flying_clouds', label: 'سحاب طائر', category: 'شارع وبيئة ومخلوقات' },
  { value: 'rain_cloud', label: 'سحابة ومطر', category: 'شارع وبيئة ومخلوقات' },
  { value: 'sun_moon', label: 'شمس / قمر', category: 'شارع وبيئة ومخلوقات' },
  { value: 'fireworks_burst', label: 'ألعاب نارية واحتفال', category: 'شارع وبيئة ومخلوقات' },
  { value: 'crowd_silhouette', label: 'زحمة ركاب', category: 'شارع وبيئة ومخلوقات' },
  { value: 'flying_bills', label: 'فلوس بتطير', category: 'شارع وبيئة ومخلوقات' },
  { value: 'palm_tree', label: 'نخلة شارع', category: 'شارع وبيئة ومخلوقات' },
  { value: 'lamp_post', label: 'عمود نور', category: 'شارع وبيئة ومخلوقات' },
  { value: 'trash_bin', label: 'سلة مهملات', category: 'شارع وبيئة ومخلوقات' },
  { value: 'cat_pet', label: 'قطة', category: 'شارع وبيئة ومخلوقات' },
  { value: 'dog_pet', label: 'كلب', category: 'شارع وبيئة ومخلوقات' },
  { value: 'giant_pyramid_wip', label: 'هرم تحت البناء بسقالات', category: 'شارع وبيئة ومخلوقات' },
  { value: 'dragon_creature', label: 'تنين ضخم بينفث نار', category: 'شارع وبيئة ومخلوقات' },
  { value: 'giant_monster', label: 'وحش غابة ضخم بقرون', category: 'شارع وبيئة ومخلوقات' },
  { value: 'giant_boulder', label: 'صخرة عملاقة ضخمة', category: 'شارع وبيئة ومخلوقات' },
  { value: 'royal_throne', label: 'عرش ملكي / فرعوني ذهبي', category: 'أثاث وديكور' },
  { value: 'time_portal', label: 'بوابة زمن وسحر دوّارة', category: 'شارع وبيئة ومخلوقات' },
  { value: 'treasure_chest', label: 'صندوق كنز وذهب', category: 'أثاث وديكور' },
  { value: 'catapult_siege', label: 'منجنيق ورافعة حجرية', category: 'أجهزة ومعدات' },
  { value: 'custom_svg', label: 'رسم SVG مخصص', category: 'أجهزة ومعدات' },
];

export interface SymptomPreset {
  id: string;
  label: string;
  eyes: StickEyeType;
  mouth: StickMouthType;
  accPatch: Partial<StickAccessories>;
}

export const SYMPTOM_PRESETS: SymptomPreset[] = [
  {
    id: 'fever',
    label: 'سخونية وحرارة',
    eyes: 'tired',
    mouth: 'wavy',
    accPatch: { fever: 0.9, sweat: 0.9, blush: 0.8 },
  },
  {
    id: 'dizzy',
    label: 'دوخة ودوران',
    eyes: 'side',
    mouth: 'wavy',
    accPatch: { dizzy: 1, sweat: 0.4 },
  },
  {
    id: 'crying',
    label: 'دموع وبكاء',
    eyes: 'closed',
    mouth: 'frown',
    accPatch: { tear: 1, blush: 0.4 },
  },
  {
    id: 'exhausted',
    label: 'إرهاق ونعاس',
    eyes: 'tired',
    mouth: 'open',
    accPatch: { lids: 0.8, drool: 0.7 },
  },
  {
    id: 'panic',
    label: 'توتر وصدمة',
    eyes: 'wide',
    mouth: 'scream',
    accPatch: { sweat: 1 },
  },
  {
    id: 'blush',
    label: 'كسوف واحمرار',
    eyes: 'happy',
    mouth: 'smile',
    accPatch: { blush: 1 },
  },
];

export interface CharacterTemplate {
  id: string;
  name: string;
  label: string;
  s: number;
  acc: StickAccessories;
}

export const CHARACTER_TEMPLATES: CharacterTemplate[] = [
  {
    id: 'hero',
    name: 'البطل',
    label: 'البطل (كاب وهودي أحمر)',
    s: 1.15,
    acc: { cap: '#c8231f', outfit: 'hoodie', outfitColor: '#dc2626' },
  },
  {
    id: 'driver',
    name: 'السواق',
    label: 'السواق (شنب وفيست)',
    s: 1.2,
    acc: { cap: '#2b2d42', mustache: '#1f1b18', outfit: 'vest', outfitColor: '#475569' },
  },
  {
    id: 'hijabi',
    name: 'الأم / الأخت',
    label: 'محجبة بعباية',
    s: 1.1,
    acc: { hijab: '#8e44ad', outfit: 'dress', outfitColor: '#7e22ce' },
  },
  {
    id: 'employee',
    name: 'الموظف',
    label: 'موظف ببدلة وكرافتة',
    s: 1.15,
    acc: { glasses: '#2b2623', tie: '#1d4ed8', outfit: 'suit', outfitColor: '#1e293b' },
  },
  {
    id: 'doctor',
    name: 'الدكتور',
    label: 'دكتور ببالطو أبيض',
    s: 1.18,
    acc: { glasses: '#1d4ed8', beard: '#2b2623', hair: '#2b2623', outfit: 'labcoat', outfitColor: '#f8fafc' },
  },
  {
    id: 'friend',
    name: 'صاحبه',
    label: 'صاحبه (تيشيرت أزرق وكاب)',
    s: 1.12,
    acc: { cap: '#1d4ed8', hair: '#2b2623', outfit: 'tshirt', outfitColor: '#2563eb' },
  },
  {
    id: 'chef',
    name: 'الشيف / المعلم',
    label: 'شيف بمريلة وشنب',
    s: 1.18,
    acc: { mustache: '#1f1b18', cap: '#f8fafc', outfit: 'apron', outfitColor: '#b91c1c' },
  },
  {
    id: 'athlete',
    name: 'اللاعب / الكابتن',
    label: 'رياضي بطقم كورة',
    s: 1.16,
    acc: { hair: '#2b2623', outfit: 'jersey', outfitColor: '#16a34a' },
  },
  {
    id: 'groom',
    name: 'العريس / الباشا',
    label: 'عريس ببدلة وفيونكة وطربوش',
    s: 1.16,
    acc: { tarboosh: '#991b1b', bowtie: '#e11d48', outfit: 'suit', outfitColor: '#111827' },
  },
  {
    id: 'galabeya_elder',
    name: 'العم / الحاج',
    label: 'حاج بجلباب وعمامة ودقن',
    s: 1.18,
    acc: { turban: '#f1f5f9', beard: '#cbd5e1', outfit: 'galabeya', outfitColor: '#d97706' },
  },
  {
    id: 'police',
    name: 'الظابط',
    label: 'ظابط مرور بزي رسمي',
    s: 1.2,
    acc: { cap: '#0f172a', sunglasses: '#111827', mustache: '#1f1b18', outfit: 'police_uniform', outfitColor: '#1e293b' },
  },
  {
    id: 'tourist',
    name: 'السائح / المسافر',
    label: 'مسافر بنظارة شمس وشنطة ضهر',
    s: 1.14,
    acc: { sunglasses: '#111827', cap: '#f59e0b', backpack: '#0284c7', outfit: 'tshirt', outfitColor: '#0ea5e9' },
  },
  {
    id: 'gamer_dj',
    name: 'الموسيقي / الدي جي',
    label: 'كول بسماعة رأس وهودي',
    s: 1.14,
    acc: { headphones: '#f59e0b', sunglasses: '#1e293b', outfit: 'hoodie', outfitColor: '#4f46e5' },
  },
  {
    id: 'royal_king',
    name: 'الملك / الفائز',
    label: 'متوّج بتاج وكوفية',
    s: 1.18,
    acc: { crown: '#fbbf24', scarf: '#dc2626', outfit: 'suit', outfitColor: '#312e81' },
  },
  {
    id: 'giant',
    name: 'العملاق',
    label: 'عملاق ضخم (حجم 1.85x بفرو وهراوة)',
    s: 1.85,
    acc: { beard: '#451a03', hair: '#451a03', outfit: 'giant_fur', outfitColor: '#78350f' },
  },
  {
    id: 'dwarf',
    name: 'القزم',
    label: 'قزم ذكي صغير (حجم 0.68x بدقن ومريلة)',
    s: 0.68,
    acc: { beard: '#d97706', cap: '#15803d', outfit: 'dwarf_apron', outfitColor: '#b45309' },
  },
  {
    id: 'princess',
    name: 'الأميرة',
    label: 'أميرة بتاج ذهبي وفستان ملكي',
    s: 1.1,
    acc: { crown: '#fbbf24', hair: '#451a03', outfit: 'princess_gown', outfitColor: '#ec4899' },
  },
  {
    id: 'monster',
    name: 'الوحش',
    label: 'وحش مرعب لطيف (حجم 1.72x بحراشف)',
    s: 1.72,
    acc: { crown: '#166534', outfit: 'monster_scales', outfitColor: '#15803d' },
  },
  {
    id: 'pharaoh',
    name: 'الفرعون / الملك المصري',
    label: 'فرعون برداء ذهبي وتاج ملكي',
    s: 1.2,
    acc: { crown: '#fbbf24', beard: '#0f172a', outfit: 'pharaoh_royal', outfitColor: '#0284c7' },
  },
  {
    id: 'pyramid_builder',
    name: 'بناء الأهرامات',
    label: 'مهندس/بناء أهرامات بزي فرعوني',
    s: 1.14,
    acc: { hair: '#1f1b18', headband: undefined, outfit: 'pharaoh_tunic', outfitColor: '#d97706' } as StickAccessories,
  },
  {
    id: 'wizard',
    name: 'الساحر الحكيم',
    label: 'ساحر بعباءة نجوم ودقن بيضاء',
    s: 1.15,
    acc: { beard: '#e2e8f0', hair: '#e2e8f0', outfit: 'wizard_robe', outfitColor: '#4c1d95' },
  },
  {
    id: 'knight',
    name: 'الفارس الشجاع',
    label: 'فارس بدرع حديدي وخوذة',
    s: 1.18,
    acc: { cap: '#64748b', outfit: 'knight_armor', outfitColor: '#dc2626' },
  },
];
